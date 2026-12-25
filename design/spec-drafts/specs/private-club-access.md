# Members-only clubs

## Summary

Golf, curling, tennis and faculty clubs keep a real membership register. The player can apply, wait for a place, pay the fee, be signed in as somebody's guest, or walk in uninvited and see how long that lasts. Floor staff notice strangers and unsuitable clothes, and a stranger who will not leave is reported to security. Members are ordinary residents, so an afternoon as a guest can lead to a sponsor, an introduction or a job referral. The Waterloo Tennis Club and the K-W Granite Club work first because their buildings are in the game. The Westmount and Deer Ridge golf clubs attach when their landmark items supply the grounds, and the University Club stays closed.

## References

I accessed all web sources on 24 December 2026. I could not play video or run the game, so no timing below is measured from footage. I say where I read only a search summary.

* [Waterloo Tennis Club memberships](https://www.waterlootennis.com/memberships), undated. The page says "We currently have a waitlist for memberships". Take the waiting list, the full-year, summer and winter terms and their prices.
* [Waterloo Tennis Club court rules](https://www.waterlootennis.com/wp-content/uploads/2026/04/COURT-RULES-AND-REGULATIONS-20260401-Summer.pdf), dated 1 April 2026 by its file name. Members check in at the front desk 15 minutes before play. A member must accompany a guest, a guest fee is $15 per visit, and an unpaid fee may be charged to the member. The public may book indoor courts up to 24 hours ahead. Denim, shirts with inappropriate language, a sports bra worn alone and marking soles are refused. Rule 1(b) allows a guest three visits a month, while a note and rule 3(f) say "more than once a month". Take three.
* [K-W Granite Club rates for 2026–27](https://kwgranite.com/index.php/curling/rates-2026-2027). It lists fee classes, a $75 capital fee per curler, a $10 prize fund per league, a $25 non-member spare fee, 13% HST on everything except prize funds, and a closure from 25 December to 1 January. I found no waiting list. Take all of these.
* [Westmount Golf and Country Club visitors](https://westmountgolf.com/Visitors), undated. Non-members may dine, play or hold an event "if a member invites or sponsors them and provided that the host member is in attendance during the visit". Take the rule that the host must be present. The club does not publish its joining fee.
* [Westmount curling policy](https://wgccice.com/index.php/news-info/westmount-policy), undated. Hats come off in the curling lounge, and the Curling Manager may refuse entry to people who are not properly dressed. Take both.
* [Deer Ridge Golf Club guests](https://deerridgegolfclub.com/guests/), 200 Deer Ridge Drive, Kitchener, undated. Guests register at the Golf Shop and are accompanied by a member. Take its separate dress codes for the course and the clubhouse, shown in the dress table. The clubhouse allows tidy denim and T-shirts. A search summary gave yearly dues of $7,385 with six guest rounds.
* University of Waterloo [Daily Bulletin, 29 August 2024](https://uwaterloo.ca/daily-bulletin/2024-08-29) and [WATtimes, fall 2025](https://uwaterloo.ca/retirees-association/sites/default/files/uploads/documents/wattimes-fall-2025.pdf). I read search summaries only. They say that the University Club ended memberships in 2015 and closed for good on 31 July 2025. Take the closure.
* Ontario's [Trespass to Property Act](https://www.ontario.ca/laws/statute/90t21/v2) and the court's [set fine schedule 85](https://www.ontariocourts.ca/ocj/provincial-offences/set-fines/set-fines-i/schedule-85/). I read search summaries only. An occupier or a person they authorise may direct someone to leave, and that person must then leave. Take that order: a clear direction first, then an offence for staying. The law items own fines and arrest.
* A [Hitman discussion on trespassing](https://steamcommunity.com/app/1659040/discussions/0/4038104133469907572/), read as a search summary. Guards escort a trespasser out before they turn hostile. Take that calm first stage. A search summary of GTA V's golf club mission says that golf clothes let the player get close, while lingering earns a request to leave. Suitable clothes buy time but no permission. Neither gave a timing.
* Service specs: [building access](building-access-and-locks.md), [property access](property-access-and-keys.md), [economy](economy.md), [perception](perception.md), [relationships](relationships.md), [business hours](business-hours-and-staffing.md) and [clothing](clothing-layer-system.md).

### What the current game does

Both clubs in the map data can be entered. [park-tennis.ts](../../src/park-tennis.ts) builds the tennis lobby, lounge, lockers and six indoor courts for building 193325266. [park-curling.ts](../../src/park-curling.ts) builds the curling office, lockers, banquet room, bar and six sheets for building 151955106. Each has a standing figure behind the front desk, made by `r.patron`, and the Granite Club has a second one behind its bar. [crowd.ts](../../src/crowd.ts) gives each figure a city ID and `residentPatron` gives it a named resident identity. The ordinary Talk action already works on them within 2.95 m, with a general greeting, directions and Leave, but nothing about the club. They never walk or turn their bodies. Anyone can walk onto any court or sheet. University Club, building 43250617, can also be entered. I found no building named Westmount or Deer Ridge in `public/assets/campus.json`.

## Player experience

Push through the tennis club door in jeans. The clerk says hello and asks whether you have a court. You say that you want to join. The clerk tells you how many households are ahead of you and writes your name down. Weeks later a message says that a place has come up and how long it will be held. Pay at the desk, and from then on the clerk greets you by name.

Come back with a friend who belongs. The clerk writes both names on the day sheet, and you walk through together. Play a set, stay for a drink, and the friend introduces you to someone from her office. When she goes home your welcome ends too, and the clerk says so politely.

Or walk straight past the desk. Nothing blocks you. A coach glances over and comes across to ask whether you are a member. In tennis whites you get longer before that happens than in jeans. You can tell the truth, name someone you know, bluff or say nothing. If you are told to leave, you have time to walk out normally. If you stay, the coach asks once more, then steps back and makes a call.

The good version feels like a room full of people who know each other. Staff look before they walk, walk before they speak, and never repeat a question that you have already answered. Everything that affects you is visible or audible.

The bad version has an invisible wall at the lobby, a red zone on the map, a suspicion meter, omniscient guards, or a clerk who forgets a member. It also fails if a paid member is thrown out, a guest is trapped when the host leaves, or a button says "Join club" before the clerk has mentioned membership.

## Behaviour and numbers

All values are **chosen** for play unless a source is named beside them. Money is in integer cents. Distances are in metres. Short waits, up to the 300 s host timer and the 600 s exit timer, add up the `dt` of `update(frame)` while the game is not paused. Do not take them from the game clock, which stands still while the player has chosen a manual time and while a test pins it. Dates, terms, offers and bookings use the Toronto civil calendar from the game clock.

### Club records

Each club has one record with a stable key, its host building or grounds, its policy type, terms, fee classes, zones, dress rules, guest rules, desk points and sources. Use these policies.

| Club | Admission | Sponsor | Waiting list | Guests | State at launch |
|---|---|---|---|---|---|
| `waterloo-tennis` | Apply at the desk | None | Yes (club page) | 3 visits per guest per calendar month, $15 each (court rules) | Live |
| `kw-granite` | Register and pay at the desk | None | None found | Lounge guests free, spare curler $25 plus HST (rates page) | Live |
| `westmount` | Application with sponsors | 2 members | Yes | Host must be present (visitors page) | Waits for its host |
| `deer-ridge` | Application with sponsors | 2 members | Yes | Host must be present (guests page) | Waits for its host |
| `university-club` | None | None | None | None | Closed since 31 July 2025 |

Two sponsors is chosen, because one friendship should not be enough for the most exclusive clubs. No source gives a sponsor count.

The faculty policy type exists even though the only real example is closed. It admits a person whose current employer is a university and whose role is faculty or staff, without a sponsor or a waiting list. Prove it on a labelled test club. Never sell a University Club membership or reopen the building.

### Fee classes

Use the published amounts. Register them through `Economy.registerPrices(seller, rows)`. Each row needs seller, city, product, variant, unit, channel, start, end, cents, minimum, revision, an https `url`, `observed` and a `tax` code. Use `included` with `rate` 13 for tennis, `ordinary` for Granite and golf, and `zero` for the prize fund. Rows for one product must not overlap in time.

| Class | Amount | Tax |
|---|---:|---|
| Tennis adult 24–59, full year / summer / winter | 54,600 / 31,400 / 31,400 | Included |
| Tennis senior 60 and over | 49,100 / 28,200 / 28,200 | Included |
| Tennis intermediate 19–23 | 43,700 / 25,100 / 25,100 | Included |
| Tennis junior 18 and under | 35,500 / 20,400 / 20,400 | Included |
| Tennis couple, full year only | 98,300 | Included |
| Tennis family, full year / summer / winter | 109,200 / 68,200 / 68,200 | Included |
| Granite adult full | 79,500 + 7,500 capital | 13% added |
| Granite student | 36,500 + 7,500 capital | 13% added |
| Granite social | 13,000 | 13% added |
| Granite league prize fund | 1,000 per league | None |
| Golf full, both golf clubs | 500,000 joining + 738,500 yearly | 13% added |
| Golf social, both golf clubs | 50,000 joining + 120,000 yearly | 13% added |

The tennis membership page does not mention tax. Treating it as included is chosen, because the club quotes its court prices with HST included. The yearly golf amount of 738,500 comes from the Deer Ridge search summary and is chosen for Westmount. The other golf amounts are chosen. Label all of them as estimates by giving the price row its `comparable` and `basis` fields, which make `quote` report `estimated`.

A Granite student pays 36,500 + 7,500 = 44,000, plus 44,000 × 0.13 = 5,720, for 49,720 cents. One league adds 1,000 untaxed, for 50,720. A social member pays 13,000 + 1,690 = 14,690, with no capital fee, because the page charges it per curler.

Choose the age class from the person's age on the first day of the term. At 18 use junior, at 19 and 23 intermediate, at 24 and 59 adult, at 60 senior. If the player's age is unknown, use intermediate for an enrolled student and adult for anyone else. Do not reduce a price for joining late (chosen).

### Terms, renewal and lapse

A tennis full-year term runs from 1 May through 30 April. Summer runs from 1 May through 30 September and winter from 1 October through 30 April. All come from the membership page. A Granite term runs from 1 October through 31 March, chosen to match the league months in the kw-granite-club wishlist entry. Golf terms run from 1 April through 31 March.

Issue a renewal bill through `Economy.issue` 30 days before the next equivalent term starts, due on the first day of that term. The member keeps every right for 14 days after the due date. At 00:00 on the fifteenth day the membership becomes `lapsed`. A bill due on 1 May therefore lapses at 00:00 on 15 May. Payment at 23:59 on 14 May renews it. Paying a lapsed bill within 60 days of the due date restores the same member number. After that the person applies again. `issue` adds no tax, so pass the amount with tax.

Use automatic payment only if the player asked for it at the desk. `mandate` works on a `schedule` contract and never on an issued bill, and a schedule makes its invoice on the due date. For that renewal, therefore, do not call `issue`. The club posts a `schedule` for one payment of the full amount with tax, the player posts the `mandate`, and a message gives the amount 30 days ahead. If the account is short on the due date the invoice stays open and the same 14 days apply.

### Applying and waiting

An application needs a conversation at the desk, a name and a chosen class. It costs nothing. One person can hold one open application per club. The clerk states the price and the number of households ahead.

For the tennis club, use the resident model's `seed` function. When the first live application is made on day key D, set the number of households ahead to 4 + ((seed("waterloo-tennis|queue|" + D) >>> 16) mod 5), which gives 4 through 8. Later applicants join behind everyone already waiting. Every Monday at 10:00 the club releases 1 + ((seed("waterloo-tennis|release|" + day key) >>> 16) mod 2) places, so one or two. The mean is 1.5 a week. Offers go strictly in order.

With 4 ahead, the applicant needs a fifth place, which takes 3 to 5 Mondays. With 8 ahead, the applicant needs a ninth, which takes 5 to 9. These waits are chosen so that a player who skips days sees the result within one term. Golf clubs use the same rule with their own key, and their list starts only after both sponsors have confirmed.

An offer is delivered as a message and repeated by the clerk in person. The messaging backend has fixed topic kinds, none of which fits a club, and it accepts senders only from the player's phone contacts. Milestone 1 therefore adds a `club` kind to it and makes the desk worker a contact when the player applies. If that command is refused, show the text with `city.notify` and keep the offer at the desk. The offer stays open for 7 × 24 hours, and payment at exactly the last instant is too late. An expired offer goes to the next household on the same Monday schedule. Knowing a member never moves anyone up a list. A vouch counts only where the club requires sponsors.

### The desk

A desk conversation starts with the existing Talk action on the desk worker, which reaches 2.95 m. `Connections.talk` opens it, and Milestone 1 adds the club choices to that list. If the club is open and the desk worker perceives the player within 4 m, the worker's head turns and the worker greets them once per visit. The player may ignore this. Membership, guests and prices become things the player can say only after the worker or a member has mentioned them, or after the player has read the posted notice.

* **Member arrives.** The worker recognises a member whose relationship record says that the two have met. Otherwise the worker asks for a name. Looking up the name takes 3.0 s. The worker then writes the person on the day sheet, which takes 1.5 s.
* **Host signs in a guest.** The host must be an active member within 3 m of the desk point and the guest within 5 m. Each guest takes 1.5 s to write down. The fee for a tennis guest is 1,500 cents and is offered to the guest first, then to the host. Residents have no economy accounts today, so Milestone 2 opens one for each host or guest who must pay.
* **Public booking.** At the tennis club a person with a confirmed court booking signs in without a host. Rights start 15 minutes before the booking and end 10 minutes after it. The court price belongs to the booking owner.
* **Rental or event.** A published event admits spectators to its named zones from 30 minutes before the start until 30 minutes after the end. The events calendar always supplies an end: varsity rows run for 3 hours, and a row with no published time starts at noon and is marked estimated. Use 4 hours only for another publisher's event that lists no end.

Moving away more than 5 m, or being out of the worker's sight for 5 s, ends the conversation. An entry on the sheet becomes final only when its 1.5 s are complete. Cancelling earlier leaves no entry and takes no money.

### Guests and hosts

A member can bring at most 3 guests at a time, chosen to fill a golf foursome. At the tennis club each guest has at most 3 visits per calendar month across all hosts. The count uses the date of sign-in. The fourth request in a month is refused before any fee is taken.

A guest's rights last while the host is on the premises. When the host crosses the club's outer boundary, start a 300 s timer. Cancel it if the host returns. At 300 s the rights end. Staff act only when one of them learns about it by seeing the host leave, seeing the guest alone or reading the sheet at the desk. The first words are always an explanation, and the guest gets the normal time to leave.

A resident member agrees to host the player when the member has met the player with F at least 1, L at least 2 and T at least 0, is free, and has an active membership. These are the relationships scores for exchanging texts, without the alternative through obligations. The offer comes up in conversation. The member names a day and time and travels there normally.

### Zones

Each club divides its premises into directed zones and registers them with `BuildingAccess`. The lobby is public while the club is open. All other member zones need one current right: membership, a signed guest entry, a booking, an event or staff duty. `BuildingAccess` is not built. When it is, it decides, and this item supplies the grants.

At the tennis club, in the clubhouse coordinates of `bubble.at(u, v)`, the courts zone begins at u = 58.477, the wall line where the sign "COURTS 1 – 6" already hangs. The existing `Lockers` zone lies on the court side of that line, so it sits inside the courts zone. The lounge begins at v = −15.3, south of the desk front and north of the first sofa. Do not reuse the existing `Club lounge` zone, because it also contains the desk. At the Granite Club, in room coordinates, the existing entrance zone is public. The lockers, the ice beyond v = −9.349 and the banquet room with its bar are member zones. The `Viewing lounge` also lies beyond v = −9.349 and uses the lounge dress rule, not the ice rule. A banquet rental makes the banquet room and its washroom route open to that party only.

None of these boundaries gets a new door, gate or collision. Crossing into a zone without permission will produce the crossing event that the `PropertyAccess` spec defines. Until that is built, this item detects the crossing itself. The person can always go back out.

### Dress

Read only visible garments from `outfitFor`. Each rule lists tags that are refused or required.

| Place | Refused | Required |
|---|---|---|
| Tennis courts | Denim, offensive lettering, bare chest, sports bra worn alone, marking soles | Any other shirt and court shoes |
| Tennis lobby and lounge | Bare chest, bare feet | None |
| Granite ice | Bare feet, outdoor footwear with grit or snow | Clean shoes |
| Granite lounge | Bare chest, bare feet | None |
| Golf course | Denim, T-shirt, tank top, cut-offs, cargo pockets | Collar, mock neck or turtleneck |
| Golf clubhouse | Gym shorts, sweatpants, bare chest | None |
| Westmount curling lounge | Any hat | None |

The tennis court row comes from the court rules, the golf rows from Deer Ridge (chosen for Westmount) and the hat row from the Westmount curling policy. The Granite and tennis lounge rows are chosen. Religious head coverings, medical items and mobility aids are never refused.

A worker checks clothes only while perception gives a clothing result, which means a clear view within 20Q m. Q includes the light at the observed point. Indoors that is the room's baked light picture, which reads 0 until it has loaded, and at 0 nobody notices anything. At Q = 1 a shirt can be judged at 20 m, and through one clear pane at 16 m. Today `liveScene.hits` marks every indoor barrier as opaque, so glass and court dividers block sight until Milestone 3 marks the clear ones. A coat that covers a refused shirt hides it. Soles can be judged only within 5Q m. Unknown clothes always pass.

For a member or signed guest, a refused garment gives a polite request naming the garment and the locker room. The person has 120 s to change, remove the item or leave that zone. After that the worker asks once more and gives 60 s. Ignoring the second request ends that visit's rights and starts the normal direction to leave. A person refused at the desk pays nothing. The change itself belongs to change-clothes.

### Noticing a stranger

The worker who notices and walks is a floor worker, not the desk figure. At the tennis club the desk figure cannot see into the courts passage, and the slot behind the counter is too narrow for a walking body. No floor worker exists today. Milestone 3 supplies one at each live club, as a registered resident with a body that can turn, walk and be drawn.

A worker on duty recognises a person who has a current right if the worker signed them in, has met them as a member, or has already asked them during this visit. Anyone else is a stranger. A right that the worker does not know about still protects the person once they answer.

Count only the time during which the worker perceives the stranger in a member zone. Use these thresholds.

* 2.0 s if a visible garment breaks the zone's dress rule.
* 8.0 s if the clothes suit the zone or are unknown.
* Add 8.0 s while the stranger is within 3 m of a member or guest whom the worker recognises.

The shortest threshold is 2.0 s and the longest 16.0 s. The count pauses when sight is lost and resets after 60 s unseen. If the companion walks away, the threshold drops back at once, so a count of 9.0 s then passes 8.0 s immediately. The turn of the head follows perception's own 0.56 s response and is the player's first warning.

A member who sees a stranger alone in a member zone for 15.0 s tells a worker once per visit. The member must reach a point within 12 m of the worker with a clear path for speech, or use a phone if the phone items support it. The worker then walks to the last place the member reported, and knows only what the member said.

In the lobby nobody is a trespasser during opening hours. After 20 s without talking, the worker asks whether the person wants help, and asks once more after another 120 s. There is no further step unless the person causes trouble.

### Asking a stranger

The worker walks at 1.4 m/s and stops 2.0 m away, never blocking the only exit. The worker speaks when within 2.5 m. If no route exists, or the worker's body cannot walk, the worker speaks from where they stand as long as the stranger is within 6 m, the clear distance at which conversation can be understood. Beyond that nothing is said.

The worker asks whether the person is a member or a guest. The player has 8.0 s after the line ends to answer. The possible outcomes are as follows.

* **A true right.** The worker checks it with the desk or recognises the name, apologises briefly and does not ask again during that visit.
* **Wants to join or is lost.** The worker points to the desk. The person has the same time to reach the lobby as they would to leave.
* **Names a member as host.** If that member is on the premises, the worker asks them. The member agrees under the hosting rule above and signs the guest in at the desk. If the member refuses or is absent, the worker directs the person to leave.
* **Gives another member's name as their own.** The worker accepts it only if they have never met that member. The false right covers one visit. If that member arrives, or anyone present who has met them hears the name, the worker learns of the lie and directs the person to leave.
* **Refuses, says nothing or walks deeper in.** The worker directs the person to leave.

### Leaving, warnings and security

The direction to leave names the club and the nearest exit. It is a notice under `PropertyAccess` from an authorised worker. Let d be the walking distance from the person to the nearest public exit. The time allowed is G = max(20, 1.5 × d / 1.4) seconds. At d = 0 it is 20 s. The two terms are equal at d = 18.67 m. At 30 m it is 32.14 s, and across 600 m of golf course it is 642.86 s. It has no upper limit. If no exit can be reached, the timer waits.

The worker follows 3 m behind. When the person crosses the outer boundary, the matter ends. Nobody is called and no offence is recorded. The worker remembers the face and what happened. On a later visit the lobby desk is still open to that person unless they were banned.

If the time runs out, the worker repeats the direction and allows 10.0 s more. Then the worker steps back to 4 m and makes a call that takes 4.0 s. The call can be interrupted under witness-reporting's rules. When it completes, publish `securityRequested` once with the place, the time and the description that the worker perceived. The guard, any detention, the ban and the police belong to private-security-and-bouncers, trespass-and-bans and emergency-dispatch.

Until those items exist, record the request and mark it unanswered. The worker keeps 4 m away, repeats the direction every 20 s while the person stays, and never touches or moves them. No guard appears. Violence, theft or damage goes straight to the existing fight, crime and perception owners and skips the remaining polite steps.

### Standing and discipline

A club warns a member in writing for three things: ignoring two dress requests, hosting a guest who had to be reported to security, or leaving a guest fee unpaid for 14 days. Two warnings within 365 days suspend the membership for 30 days. A third within 365 days ends it. A person whose membership was ended cannot apply again for 365 days. No refund is given. Violence or theft proven to the club ends the membership at once.

The clerk or a letter states every warning and the number that now stands. No warning counts until the player is told.

### Members as contacts

Members come from the real resident population. The resident model loads people by neighbourhood page, so make the draw for each person when that person is loaded or named. Never wait for a full city list. For each club, an eligible resident aged 19 or over is a member when ((seed(club + "|" + resident ID) >>> 16) mod 100) is below 2 for tennis, 3 for the Granite Club, and 1 for each golf club. These shares are chosen. Named characters may override the draw through a dated record. For the golf clubs, require an income band of 3 or more once the resident model supplies real bands. All current households have band 0, so ignore the band until then and report that.

The routine planner decides when members visit. Until it exists, a member visits on a day when ((seed(club + "|visit|" + ID + "|" + day key) >>> 16) mod 7) is below 2. The arrival is at 17:00 plus 15 minutes times ((seed(club + "|start|" + ID + "|" + day key) >>> 16) mod 13), so between 17:00 and 20:00. The stay is 90 minutes at the tennis club and 150 minutes elsewhere. If the club is closed there is no visit.

A visiting member needs a body inside the club that the player can talk to. Talk reaches only people in `crowd.selected` with a numeric city ID, and nothing can add a chosen resident there today. Milestone 2 adds a small optional `crowd.guests` hook that lists a resident at a given indoor point in the same form as a patron. Personal-records proposes the same hook, so build it once. Walking between points is part of Milestone 3's body work.

A shared visit is one completed outing under the relationships spec, worth 2 L and 1 T each way, given once per encounter. The desk talk, the visit and the goodbye share one encounter ID, so F rises by 1 for the whole visit. Agreeing to host is part of that visit and is not scored as a separate promise. Beyond that, members offer three things, and each arises in talk.

* **Introduction.** A host with F at least 2, L at least 3 and T at least 2 towards the player introduces them to one other member who is present and within 6 m. This is a direct encounter between the two, worth 1 F each way. It happens at most once per visit.
* **Sponsorship.** Ask `relationships.decide('vouch', member, player, context)`. The context names the shared visits as first-hand experience. One member can sponsor a person once per club. An accepted request is a promise, and confirming it with the club takes effect at the member's next visit.
* **Work and favours.** A member who really employs or manages people may give a referral through the `hire` or `vouch` decision. The club supplies the meeting and the topic. The employer or mission item owns the job.

If a guest is reported to security, the host learns of it only by seeing it or being told by staff through `perception.relay`. Gossip carries only the station shove story and cannot do this. Then send one `insult` outcome with the guest as `actor` and the host as `subject`, worth −2 L and −1 T from the host towards the guest. An outcome also needs the current resident `minute`, a `receipt` and a `fact`. The host's own warning is separate.

### One visit in order

For a player who walks into the courts zone in denim while a worker 4.0 m away is watching, and who says nothing, time runs as follows. Lines are taken as 2.0 s each.

1. At 0.00 s the worker first perceives the player. The head turns by 0.56 s.
2. At 2.00 s the threshold is reached and the worker sets off. Closing from 4.0 to 2.0 m takes 2.0 / 1.4 = 1.43 s.
3. At 3.43 s the question starts. It ends at 5.43 s, and the reply window closes at 13.43 s.
4. The direction ends at 15.43 s and becomes final then. From 9.02 m, G is 20 s, so it runs out at 35.43 s.
5. The second direction ends at 37.43 s and runs out at 47.43 s.
6. The call completes at 51.43 s, and `securityRequested` is published.

Leaving at any point before 47.43 s ends the sequence without a call. Leaving during the call ends the call. An answer that begins before the window closes is heard in full.

## States and edge cases

A membership is `none`, `applied`, `sponsoring`, `waiting`, `offered`, `active`, `suspended`, `lapsed`, `ended` or `resigned`. An application goes to `sponsoring` only where sponsors are required, to `waiting` where a list exists, and straight to `offered` otherwise. `offered` becomes `active` with a settled payment and returns to `none` when it expires. Only `active` gives rights. Renewal grace stays `active` with a payment warning.

A challenge is `unaware`, `counting`, `approaching`, `asking`, `checking`, `directed`, `final`, `calling`, `requested` or `closed`. One person has at most one challenge per club, however many workers see them. The nearest free worker takes it. If that worker is knocked out, called away or loses sight for 60 s, the challenge passes to another worker who saw it, or closes.

* **Payment fails.** The offer stays open and the clerk says so. No membership or visit is created. Save the pending purchase, with its producer, serial and command, before calling `settle`. If the page closes after the payment and before the membership is saved, look up `receipt(producer, serial)` on load and finish the activation once.
* **Rights end inside.** Nobody becomes a trespasser silently. A lapse, suspension, end of booking or host's departure takes effect in the register at once, but the person must be told before any time limit starts.
* **Closing time.** The desk announces closing 15 minutes before. At closing, everyone except staff gets G seconds from being told. The tennis club's outdoor courts close at 22:00 (court rules). Exits always work.
* **Holiday closure.** The Granite Club has no visits, sign-ins or offers from 25 December through 1 January. Programs return on 2 January. Its waiting periods and bill dates still run.
* **Bans.** A ban from trespass-and-bans beats membership, guest entries and public admission. The register keeps the membership but gives no grant.
* **Host changes.** Another member present may take over a guest at the desk before the 300 s run out. The month's visit count does not rise and no second fee is charged.
* **Double sign-in.** Signing in twice on one visit returns the first entry. A visit ends when the person has been outside for 600 s, so stepping out for air is free.
* **Children.** A junior can be a member or guest. A worker never directs a child under 16 out alone. The worker keeps them at the desk and tells the household owner.
* **Carrying or being carried.** A person who is unconscious, injured or carried is never timed. Emergency crews, delivery workers and trades on a job have staff rights for their route.
* **Fire or evacuation.** All challenges stop. Everyone may leave through any exit, and nobody inside is asked for membership until the building owner declares it open.
* **No worker on duty.** The desk gives no sign-ins. Nobody notices strangers except members, and there is nobody for them to tell. Locks and closed doors still apply.
* **Weather.** Rain and snow do not change permission. Wet or gritty shoes matter only at the ice.
* **Time skips.** A skip first ends the player's visit normally. Then process bill dates, Mondays and offer expiries in order. Skipping past an offer's last instant loses the offer, and the message remains to explain why.
* **Walls and glass.** A worker cannot notice, judge clothes or hear through a wall. One clear pane reduces sight as perception defines, once Milestone 3 marks indoor glass as clear. A closed door blocks sight. The floor above or below is a different place.
* **Contact.** Workers do not push. If the player walks into one, the ordinary body collision applies to both, and the worker steps aside if there is room.

On reload, restore memberships, applications, queue positions, offers, warnings, monthly guest counts, current visits and the stage of a challenge. A challenge restored in `asking` starts its question again. One restored in `directed` or `final` keeps the time left. One restored in `calling` starts the call again. Never save a gaze, a walking path or a line in progress.

## Interfaces

Put the default Thing, the exported `PrivateClubs` type, rules and tests in `src/things/private-club-access/`. Put the checks and the data audit in `tools/things/private-club-access/`. Any compiled club data goes in `public/assets/things/private-club-access/`. Use the [feature modules](feature-modules.md) host: `requires`, `ctx.get`, `ctx.saved`, `save()`, `ctx.checkpoint()`, `ctx.signal`, `ctx.onCleanup`, `update(frame)` and `teardown`.

### What it provides

* `bindClub(owner, revision, record)` registers a club, its zones, desk points, outer boundary, exits and hours, and returns an idempotent release. Revisions start at 1 and increase by 1. An identical repeat does nothing. A bad record is rejected whole.
* `club(key)`, `clubs(city)`, `membership(person, club)`, `visit(person, club)` and `present(club)` return immutable values. `view(observer, club)` returns only posted facts and what that observer has learned. It never reveals the member list.
* `apply(command)` takes a producer, a serial starting at 1, an instant, expected revisions and one change: application, sponsor confirmation, payment receipt, sign-in, sign-out, takeover, resignation, warning, suspension, ending or closure. A repeated serial returns the first result.
* `rights(person, zone, instant)` returns the grants that apply, with their reason and expiry. `dress(person, zone, observer)` returns pass, refused with the visible garment, or unknown.
* `subscribe(filter, listener)` delivers `applied`, `sponsored`, `offered`, `activated`, `lapsed`, `suspended`, `ended`, `signedIn`, `hostLeft`, `signedOut`, `noticed`, `asked`, `answered`, `dressRequested`, `directed`, `left`, `securityRequested`, `introduced` and `clubChanged`. Each carries an instant, a sequence and a cause.
* `audit(city)` lists every known club with its host, policy, sources, chosen values and missing providers.

### What it uses

`requires` may name only installed features. An unknown ID there stops the whole game from starting, and `ctx.get` works only for IDs listed there. Start with the installed owners: save-state, game-clock, economy, phone-network-and-numbers, resident-model, relationships, perception, messaging-backend and events-calendar. When one of the unbuilt owners below is installed, add its ID in the same change that starts using it.

* **Building access.** Not built. When it is, send zones through `BuildingAccess.bind` and grants through `apply`, and let its `decide` give the final answer. Until then use this item's `rights` as the only decision and report the missing owner.
* **Property access.** Not built. When it is, use `commit` for notices and visits, and `subscribe` for crossings, unauthorised entries and revocations. It owns offences. Until then detect a crossing when the person's centre passes the zone line, and record no offence.
* **Economy.** Use `registerPrices`, `quote`, `settle`, `issue`, `obligations`, `pay`, `mandate` and `refund`. Never change a balance directly. Charge an unpaid guest fee to the host with `issue`. The clubs have no till accounts today, so Milestone 1 opens one per club as the actor `world`, owned by the club that is the merchant on its price rows. Each producer's serials have no gaps, and each command carries the expected account revisions, so read them again after a `stale` result. Only cash rounds to 5 cents. Post money and resident changes from the clock's `subscribe` callback or the next update, never inside a clock participant or a resident listener.
* **Perception.** Use `track` for workers on duty while someone they do not recognise is in a member zone. It only supplies the worker's pose, so ask what the worker sees with `probe`, also for clothing. Use `listen` and `relay` for speech and reports. Actors must be `player` or known residents. Stop tracking when the zone is empty.
* **Relationships.** Use `read`, `decide` and `apply` as described above. Give each outcome one durable source ID.
* **Residents and staff.** Read identities from the resident model. Duty will come from `roster(service, instant)` of employers-and-workplaces, which is not built. Until it is, the permanent desk worker is the figure that already stands there. Find it by its position at the desk, take its city ID and use `resolve('city', id)`. Do not store the patron slot number, which changes with the room layout, and do not create a second identity. Staff it from 07:00 to 23:00 at the tennis club and from 09:00 to 23:00 at the Granite Club during its term. These hours are chosen and labelled as estimates. That standing body can turn its head a little, wave and speak, but cannot turn round or walk.
* **Clothing.** Read `outfitFor` and pattern tags. Clothing-layer-system must add the tags in the dress table to its pattern records. Without the service every outfit is unknown and passes.
* **Conversation.** Supply topics and facts to conversation-interface and resident-dialogue. Neither is built. Until they are, do not register a second "Talk" prompt, because one already appears. Add an optional hook, `city.clubs?.(r, choices)`, inside `Connections.talk` in `src/connections.ts`, beside `devices.conversation` and `numbers.topic`. It adds the club's choices for that person. Show each page with `city.show(title, text, choices)`.
* **Messages, clock and events.** Use the messaging backend for offers and letters through the new `club` kind, the game clock for terms and Mondays, and the calendar's `atSite` for spectators. The calendar already lists varsity tennis at the Waterloo Tennis Club and a curling championship at the Granite Club on 12 February 2027. That row has no published time, so the calendar estimates noon to 15:00.
* **Strings.** Put all wording in the localized text system.

### Who uses it

* westmount-golf-country-club and kitchener-golf-courses call `bindClub` with their gate, desk, course and clubhouse zones. Rockway and Doon Valley are public courses and must not bind.
* oktoberfest-festhallen and kitchener-clubs-and-halls bind their members' rooms. They publish an event for public festival days and rentals, and research their own fees and admission.
* kw-granite-club, waterloo-tennis-club, sport-curling, sport-tennis and sport-golf read `rights` and visits, and own courts, leagues, scores and bookings.
* mission-contacts and outings-with-friends read `introduced`, `signedIn` and `present`. private-security-and-bouncers, trespass-and-bans and witness-reporting read `directed`, `left` and `securityRequested`.
* change-clothes reads `dressRequested`. crime-fake-ids may add forged proof later. This item recognises names, not cards.

### Existing behaviour to keep

Do not delete or move any file. Keep both drink counters, the curling throw, the seats, the zone names and the desk labels in `park-tennis.ts` and `park-curling.ts`. Keep the building IDs in `park-club-plan.ts`, the "University Club" stop name in `duty.ts`, the drink listing in `food-and-drink-items/directory.ts` and the varsity rows. The checks in `tests/park-clubs.test.mjs`, `tools/park.mjs` and `tests/bus-duty.test.mjs` must pass unchanged. A stranger can still buy a drink or throw a stone if they reach it, and staff react to them being there.

Save version 1 under this item's host record. If a save fails, keep the session state and retry at the next checkpoint. A `setup` that throws stops every feature and the map, so it must never throw for club data. Catch a bad record or price row, report it in the audit and still bind the other clubs. With no valid club the service still starts and both buildings stay as open as they are today. An `update` that throws releases this item and the features that require it, and the game continues. On teardown release every binding, listener, tracker and conversation hook. Ignore a result that arrives from an earlier setup.

## Coverage

Two clubs are live from the start, both in Waterloo, with one desk each. The University Club is a third record, closed, with no zones or desk. `public/assets/campus.json` has one record and one entrance for each of the three buildings.

Westmount at 50 Inverness Drive and Deer Ridge at 200 Deer Ridge Drive, both in Kitchener, have policies but no host. They stay off the maps app and take no applications until their owners bind. The audit lists both as missing hosts. Halls in kitchener-clubs-and-halls and oktoberfest-festhallen appear as awaiting an owner.

The final audit walks the wishlist entries that depend on this item and every building or grounds record whose name contains "club", "golf" or "curling" in both cities' supplied data. Each result is bound, public, closed, not a members' club or missing. Student clubs, nightclubs, gyms and open service clubs do not count.

## Art direction

This item adds zero meshes, triangles, draw calls, lights and textures of its own. Floor workers and guests are drawn as ordinary crowd people within the crowd's existing limit. The day sheet, notice boards and desk belong to the landmark items. Until they add a day sheet, the worker's spoken confirmation carries the information. Staff clothes belong to work-uniforms. Do not add markers, coloured zone outlines or icons over people's heads.

## Milestones

```json
[
  {
    "title": "Join a club at its desk",
    "goal": "Bind both live clubs, open their accounts, add club choices to the existing Talk action and a club kind to messages, then apply, wait, receive an offer, pay the correct class and keep, renew or lose the membership across a reload."
  },
  {
    "title": "Sign in members, guests and bookings",
    "goal": "Add the guests hook that places a resident indoors, open payers' accounts, and give zone rights from memberships, hosts, bookings and events, with monthly guest limits, fees charged once and an explained end when the host leaves."
  },
  {
    "title": "Notice strangers and unsuitable clothes",
    "goal": "Add a walking floor worker at each live club and mark clear indoor glass, then let staff perceive, approach, ask, check answers, direct people to leave with enough time and request security once, with dress requests judged only from visible garments."
  },
  {
    "title": "Turn members into contacts",
    "goal": "Select members from real residents, run their visits with bodies from the guests hook, and let them host, introduce, sponsor and refer the player through the relationships service, with discipline for misconduct."
  },
  {
    "title": "Cover every club in both cities",
    "goal": "Prove sponsored golf and faculty policies on labelled fixtures, record the closed and missing clubs, finish the audit and meet the performance budget."
  }
]
```

## Acceptance checks

### Common setup

Milestone 1 supplies `node tools/things/private-club-access/check.mjs N DIR`, where N is the milestone and DIR is a new folder outside the source. On the local `?qa` page only, expose `walk.clubProbe` with `reset`, `pin`, `person`, `apply`, `answer`, `advanceTo`, `cross`, `trace`, `fault`, `capturePair` and `audit`. Later milestones add their own inputs. None of these exists today. Register the fixture with `registerCapture('private-club-access', …)`, so that the existing capture harness can drive it. Fixture people carry a `club-test-` ID and are supplied to the resident model as known residents, because perception and relationships refuse unknown ones. Keep them in a separate test save that survives the reloads below and never enters a normal save. A missing event, picture or value fails the run.

I checked the places below with a script that builds the current rooms and collision data. No pose is inside a wall or furniture, floor heights match, and the lines from each camera to its subject are clear, except that the ordinary chase views and the Gate U view were not traced. I have not seen any of them in the game. The builder must confirm the views at Milestone 1 and correct a pose that fails.

Unless a check says otherwise, pin Clear, dry weather on Tuesday 6 October 2026 at 13:00 Toronto. Its day key is 20732 and its absolute minute is 29855100. Set this with the capture case fields `when` (`2026-10-06T13:00:00-04:00`), `seed` and `level`, not by replacing `Date.now`. The harness then pins the game clock and advances frames by 1/60 s. To cross days, `advanceTo` calls `walk.clockQA.live()` and then the clock's `skip` with a new ID each time, repeating after `interrupted`. The clock never goes back, so an earlier date needs its own case.

Wait for `body.ready`, `things.ready`, the named room and zero loading opacity. Freeze unrelated people, set Q to 1 with a labelled test light and make every spoken line last exactly 2.0 s. The player is an enrolled student of 20 with 4,500 cents in cash and 100,000 in chequing. A new player has the cash but 0 in chequing, so the fixture transfers the 100,000 from a labelled test account. Positions are east and south in metres, and angles are yaw and pitch in radians. For an indoor place, call `walk.go` to the door, then `walk.rooms.load` and `walk.rooms.enter`, await `room.ready`, and set the pose with chase distance 2.7 m.

* **Desk T** is (907.682, 79.611), 0.4683, 0.12, on floor height 3.865 m, facing the tennis desk. The worker stands at (906.414, 77.489), so the distance is √(1.268² + 2.122²) = 2.472 m. The wide camera is at (919.102, 6.465, 79.886), in east, height and south, looking at (906.856, 4.965, 77.977).
* **Desk G** is (757.999, −13.624), −0.8820, 0.12, on floor height 2.385 m, facing the curling office. The worker stands at (759.981, −15.249), 2.563 m away. The wide camera is at (751.770, 4.785, −14.424) looking at (759.410, 3.485, −14.786).
* **Passage** is (900.261, 77.201), −2.6733, 0.12, facing the floor worker of check 8, in the tennis courts zone, 58.477 − 56.6 = 1.877 m beyond its boundary. The wide camera is at (902.221, 6.465, 85.063) looking at (900.261, 5.0, 77.201).
* **Gate U** is (−454.680, −259.350), −1.8169, 0.10, outside the University Club on ground of about 10.11 m. The wide camera is at (−461, 15, −263) looking at (−451.767, 12, −258.619).

At the start and after each named result, `capturePair` saves the ordinary player view and the wide view. The wide camera moves separately and never changes the player's aim.

1. Milestone 1 at Desk T chooses Talk on the desk worker at 0.10 s, picks the new club choice and applies for the winter intermediate class. The queue draw is 6, so the clerk must say that 6 households are ahead. Releases on 12, 19 and 26 October and 2 and 9 November are 1, 1, 2, 2 and 1. The totals are 1, 2, 4, 6 and 7, and the applicant needs the seventh place. Expect no offer at 10:00 on 2 November and one offer at 10:00 on 9 November, open until 10:00 on 16 November, with one `club` message in the phone thread. Return to the desk on 9 November at 13:00 and pay 25,100 by debit. Expect 100,000 − 25,100 = 74,900 in chequing, one `activated` event, and the clerk using the player's name on the next visit. Both views show the clerk behind the desk, on the side facing the player.
2. Milestone 1 repeats check 1 but pays at 09:59:59 on 16 November in one run and at 10:00:00 in another. Expect an active membership in the first and an expired offer with zero charge in the second. In a third run set `fault` to close the page after settlement and before the membership is saved. After reload expect the saved pending purchase to match the economy's `receipt`, with one payment and one active membership.
3. Milestone 1 at Desk G registers the student class with one league. Expect a total of 44,000 + 5,720 + 1,000 = 50,720 and 100,000 − 50,720 = 49,280 left, with no waiting list. Repeat with 40,000 in chequing for one spoken refusal, no charge and an offer that is still open. Repeat the visit on 27 December and expect a closed desk.
4. Milestone 1 seeds an active full-year tennis membership with a bill due on 1 May 2027. Expect `active` at 23:59 on 14 May and one `lapsed` event at 00:00 on 15 May. Repeat with automatic payment and enough money, and expect one payment on 1 May, one message 30 days before and no issued bill. Seed the ages 18, 19, 23, 24, 59 and 60 and expect junior, intermediate, intermediate, adult, adult and senior.
5. Milestone 2 at Desk T uses the new guests hook to place active member H 1.0 m from the desk point and 1.0 m from the player. H requests a guest entry at 0.10 s. Expect both names on the sheet after two entries of 1.5 s, one 1,500 cent fee and rights to the courts zone for both. Repeat for visits on 6, 13 and 20 October and expect the fourth, on 27 October, to be refused with no fee. A visit on 1 November succeeds. Cancel one run at 1.00 s and expect no entry and no fee.
6. Milestone 2 at Passage starts with that guest entry valid and uses `cross` to put H outside the outer boundary at 10.0 s. Expect guest rights at 309.9 s and none at 310.0 s. The desk worker cannot see Passage and no floor worker exists until Milestone 3, so expect no words and no time limit there. Back at Desk T the worker explains that the visit has ended. Return H at 200 s in a second run and expect the rights to continue. Walk the player back to the lobby in both runs and expect no obstacle.
7. Milestone 2 at Passage gives the player no membership and a public court booking at 14:00 for one hour. Expect no right at 13:44, a right at 13:45 and at 15:09, and none at 15:10. The booking is a fixture, because no booking service exists. In a separate case set `when` to Saturday 26 September 2026, when the calendar lists a varsity match from 12:00 to 15:00. Expect spectator rights from 11:30 until 15:00 + 30 min = 15:30, and none at 15:30.
8. Milestone 3 at Passage puts its new floor worker at (902.067, 80.770), yaw 0.4683, 4.0 m from the player and facing them. The sight distance is 4.005 m, so clothes need Q of at least 4.005 / 20 = 0.2003. Record Q with the room's real light first, and fail the run if it is below 0.21, before setting Q to 1. The probe declares visible denim trousers, because no clothing service exists. The player says nothing and stands still. Expect the question to start at 3.43 s, the direction to be final at 15.43 s, the second direction to end at 37.43 s and one `securityRequested` at 51.43 s, each within 0.10 s. The straight distance to the gate is √(8.990² + 0.718²) = 9.02 m. A route traced through the collision data is about 9.3 m. The time allowed is 20 s for any route up to 18.67 m, so record the length the game finds. Both views show the worker walking over, following and calling.
9. Milestone 3 repeats check 8 with suitable clothes. The threshold rises from 2.0 to 8.0 s, so every later time moves by 6.0 s and the request comes at 57.43 s. Repeat with a recognised member 1.0 m beside the player for a threshold of 16.0 s. Repeat with an opaque test wall between worker and player for zero events in 120 s. Repeat check 8 with the player walking out through the lobby from 20.0 s and expect one `left`, no request and no offence.
10. Milestone 3 repeats check 8 with answers supplied at 7.0 s. A true signed guest gets one apology and no second question in 120 s. The name of a member whom the worker has met is refused. The name of a member whom the worker has never met is accepted for that visit, and the direction comes after that member arrives and the worker hears the name. An answer of "I want to join" sends the player to the desk.
11. Milestone 3 at Passage gives the player a valid guest entry and visible denim. Expect one dress request naming the trousers and no trespass notice. Change the declared trousers at 60 s and expect the matter to close. Without a change, expect the second request at 120 s after the first ends and the visit's rights to end 60 s after the second ends. Cover the denim with long overtrousers, or report the outfit as unknown, and expect no request.
12. Milestone 3 at Desk T stands the player silent in the lobby for 300 s. Expect an offer of help at 20 s, one more 120 s after the first ends, and no direction to leave. With no installed security owner, extend check 8 to 95 s. Expect the direction repeated every 20 s after the request, a distance of at least 4 m, no contact, and an audit row naming the missing owner.
13. Milestone 4 tests member selection on 10,000 fixture IDs from `club-test-0` to `club-test-9999`, all adults. I ran the draw in a script and it selected 204 for `waterloo-tennis`, 307 for `kw-granite`, 98 for `westmount` and 98 for `deer-ridge`. Require the same counts in forward and reverse order. Report the live counts for real residents separately.
14. Milestone 4 at Desk T, with bodies from the guests hook, starts member H with F 1, L 2, T 0 towards the player. H agrees to host. After one completed visit expect 1 + 1 = 2 F, 2 + 2 = 4 L and 0 + 1 = 1 T. An introduction still needs T 2, so none occurs. After a second visit on the next day expect F 3, L 6 and T 2, and one introduction to member K, who stands 2 m away. K and the player then have F 1 each way. At L 1 H declines to host. Both views show H, K and the player together at the second visit.
15. Milestone 4 lets a guest of H be reported to security while H watches. Expect one `insult` outcome, actor guest and subject H, of −2 L and −1 T from H towards the guest, and one warning. Repeat with H in another room and never told, and expect no score change until staff tell H. A second warning within 365 days suspends H for 30 days, and a third ends the membership. Reload between each and expect no duplicate.
16. Milestone 5 binds a labelled golf fixture at Desk G for 13:00. An application with one confirmed sponsor stays in `sponsoring`. The second moves it to `waiting`. A member with F 2, L 3 and T 1 cannot vouch, and with T 2 and a shared visit can. Price the full class at (500,000 + 738,500) × 1.13 = 1,399,505. A second fixture with the faculty policy admits a current university employee and refuses a student.
17. Milestone 5 at Gate U shows the University Club as it stands, with no desk, offer or members, at 13:00 and 20:00. Run `audit` for both cities. Require two live clubs, one closed club and two missing golf hosts, unless their owners have bound by then. Require a reason for every other matching name. Take a normal and a wide view at Desk T, Desk G and Gate U.
18. Milestone 5 at Desk T measures cost on an ordinary `?qa` page with the real browser clock, because the capture harness replaces `performance.now`. Warm up for 5 s, then time 600 updates of this item alone with 8 workers tracking 8 strangers and 40 people signed in. Repeat the loop in batches of 100 if the browser clock is too coarse. Require a mean of at most 0.05 ms and a 95th percentile of at most 0.20 ms per update on Ralph, both chosen and not timed. The builder first records the cost of 8 idle `probe` calls alone. Compare with this item's update disabled and the same people present, and require zero added draw calls, triangles and textures. With nobody in a member zone, require zero active trackers.

## Out of scope

* Courts, sheets, holes, leagues, scores, equipment and booking screens belong to sport-tennis, sport-curling, sport-golf and their landmark items.
* Club buildings, gates, grounds, signs and furniture belong to waterloo-tennis-club, kw-granite-club, westmount-golf-country-club, kitchener-golf-courses and university-club.
* Locks, doors and offences belong to building-access-and-locks and property-access-and-keys. Bans belong to trespass-and-bans, guards to private-security-and-bouncers, calls to witness-reporting, and police to emergency-dispatch and police-response.
* Garments and changing belong to clothing-layer-system and change-clothes. Forged cards belong to crime-fake-ids.
* Student clubs belong to social-join-a-club, and service clubs and shooting clubs to their own items. Nightclub entry belongs to private-security-and-bouncers.
* The jobs and missions that members lead to belong to the employer items and mission-contacts.
