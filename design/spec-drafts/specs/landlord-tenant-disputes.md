# Late rent, repairs and evictions

## Summary

Every rented home has a landlord who expects rent on time and a tenant who expects repairs and privacy. When either side fails, a dated case moves through messages, paper notices, a remote hearing at the Landlord and Tenant Board, an order and sometimes an eviction by the sheriff. Landlords differ in character. Tenants can complain, withhold rent, move out or apply to the Board, and proof decides what they win. The player follows the same rules on either side. Cases continue while the player is elsewhere.

## References

Pages marked "summary" were read only through a search summary. Nothing was timed from video.

- [Auditor General of Ontario, LTB Caseload Management, 2026](https://www.auditor.on.ca/en/content/annualreports/arreports/en26/pa_LTB_en26.pdf). In 2025/26 there were about 91,000 applications, 13,100 from tenants, and 52% were for unpaid rent. Average waits were 2.8 months for unpaid rent, 5.6 for other landlord cases, 9.6 for tenant cases and 5 weeks for urgent ones. About 14% needed a second hearing, 21% were withdrawn or discontinued, and mediation resolved almost a quarter. Hearings are booked for 5 to 10 minutes for unpaid rent and 30 to 60 for others. Order targets are 20 and 35 days, met in 84% of cases.
- [Landlord and Tenant Board backgrounder, 27 November 2026](https://tribunalsontario.ca/documents/ltb/Brochures/OAGO_Backgrounder_EN.html). It claims shorter waits, not used here.
- [Openroom on the changes of 21 September 2026](https://openroom.ca/learn/post/bill-60-ltb-changes-september-21/) and an [Ontario landlord guide to the 2026 changes](https://ontariolandlord.ca/guides/ontario-rta-changes-2026). They give the 7-day N4, mailing, persistent lateness and half-payment rules.
- Residential Tenancies Act, unofficial copy read in December 2026: [section 20](https://ontariolandlordhelp.ca/rta/s-20) on repair, [section 24](https://ontariolandlordhelp.ca/rta/s-24) on locks, [section 26](https://ontariolandlordhelp.ca/rta/s-26) and [section 27](https://ontariolandlordhelp.ca/rta/s-27) on entry, and [section 74](https://ontariolandlordhelp.ca/rta/s-74) on paying to stop an eviction. The official ontario.ca page refused access.
- [Guideline 6, tenants' rights, updated 1 July 2026](https://tribunalsontario.ca/documents/ltb/Interpretation%20Guidelines/06%20-%20Tenants%20Rights.html). A six-hour entry window is too vague, and claims must be made within one year.
- [Guideline 11, rent arrears](https://tribunalsontario.ca/documents/ltb/Interpretation%20Guidelines/11%20-%20Rent%20Arrears.html) (summary). The Board must consider delay or a payment plan, and the standard order gives 11 days to pay.
- [Board fees, read December 2026](https://tribunalsontario.ca/ltb/forms-filing-and-fees/). Through the portal, landlord applications cost $186, tenant T2 and T6 $48, and L4 is free.
- [Board Rules of Procedure](https://tribunalsontario.ca/documents/ltb/Rules/LTB-Rules_of_Procedure.html) (summary), for how notices may be given.
- [2026 guide to eviction notices](https://www.ltbready.ca/blog/how-to-evict-tenant-ontario-2026) (summary), for the N5, N8, N12 and N13 periods.
- Sheriff practice from [Get Legal Results](https://getlegalresults.ca/resources/enforcement-office-eviction), [Keilty](https://www.keilty.com/post/who-enforces-ltb-eviction-order-ontario-sheriff) and the [Landlord's Self-Help Centre, 2024](https://landlordselfhelp.com/media/2024-Eviction-by-Sheriff.pdf). They give the $75 and $240 charges, about 7 days' notice, 1 to 6 weeks from filing to enforcement, and 72 hours for belongings.
- [Statistics Canada, 2021 Census](https://www12.statcan.gc.ca/census-recensement/2021/as-sa/fogs-spg/Page.cfm?lang=E&topic=7&dguid=2021A000235) (summary). 31.4% of Ontario households rent. Of 5.49 million households (general knowledge, not retrieved) that is about 1,724,000.
- [Region of Waterloo report CSD-HOU-25-003, 4 March 2025](https://pub-regionofwaterloo.escribemeetings.com/filestream.ashx?DocumentId=11408). Eviction notices are not publicly tracked here.
- [The Sims 4 For Rent developer FAQ, 27 November 2023](https://www.ea.com/games/the-sims/the-sims-4/news/for-rent-faq-with-devs) and a [property owner guide, 9 December 2023](https://simscommunity.info/2023/12/09/sims-4-property-owner/). Take the chain from ignored maintenance to withheld rent, not the rating meter or pop-up cards.

## Player experience

Nora is standing outside 308 Lester Street with a sheet of paper in her hand. If I ask, she says the rent was due on the first and Bea's hours were cut. I can hold the paper close and read its date and amount. If I lend her the money, the case ends that day and she remembers it. If I walk on, I may pass in February and see a man with a clipboard and a locksmith at the door.

As a tenant I get a short text, then a firmer one, then an envelope inside my door. I can pay, answer, argue or ignore it. At the hearing a member asks what happened and I answer. A week before enforcement a sheriff's notice is taped to my door. The last paper always shows the next date and what would stop it.

As a landlord I receive requests such as "The kitchen ceiling is dripping". I can fix it, send somebody or say nothing. If I open their door without telling them, that visit comes back at a hearing.

In a good version messages name the real leak and date, papers arrive by believable routes, and proof matters. A bad version shows a quest marker over a tenant, a button labelled "Evict", an eviction meter, an eviction the day after a missed payment, or a player thrown out by a screen fade.
## Behaviour and numbers

### Words and time

A **case** joins one lease, its landlord party and tenants, and one cause: arrears, repair, entry, conduct, persistent lateness or landlord's use. All times are Toronto civil time from `game-clock`. "Day N" means N calendar days after the due date. A **business day** is Monday to Friday, except a day marked `closed` by the clock's `calendar('ontario', first, last)`. The default `uw` calendar adds university closures. Money is integer cents, rounded half up once at the end.

The rules in force from 21 September 2026 apply to every date in the game (chosen).

### Landlord characters

A landlord gets one character for life from a seeded draw on its party ID. All values are chosen.

| Character | Share | First contact about rent | N4 given | Repair time, × target | Repairs ignored | Unlawful entry per visit |
|---|---|---|---|---|---|---|
| Attentive | 45% | Day 2, 12:00 | Day 10 | 0.5 | 0% | 0% |
| Slow | 35% | Day 5, 12:00 | Day 14 | 1.5 | 0% | 3% |
| Tight | 15% | Day 3, 9:00 | Day 4 | 3 | 40% | 10% |
| Rogue | 5% | Day 1, 8:00 | Day 1 | 3 | 70% | 30% |

Rogue landlords also attempt an illegal lockout in 2% of arrears cases still unpaid on day 14 (chosen). Landlords contact tenants only between 8:00 and 21:00 (chosen). A player landlord has no character, and nothing is sent for the player.

### Rent and lateness

Rent becomes late at 00:00 on the day after its due date. An Economy invoice turns `overdue` 1 ms after its due instant, so set that to the due date's last millisecond. Economy publishes no lateness event, so this item reads `obligations` at 00:00.

A **live lease** has Economy invoices, and Economy alone decides whether they are paid. These belong to the player, fixtures and residents with an Economy account. Every other lease is **derived**: its late months come from seeded draws without invoices, because Economy never folds old ones. A derived lease becomes live only at the start of a rental month.

A household renting alone draws one payer class: reliable 82%, occasional 14% or struggling 4%, with monthly chances of paying late of 1%, 10% and 35%. The average is 0.0362 (chosen to produce the filing rate in Coverage). A late payment is settled on day 1 to 3 in 60% of cases, on day 4 to 10 in 25%, on day 11 to 20 in 8% and not voluntarily in 7%, uniformly within each band (chosen).

A tenant in a shared home uses the steady, loose and poor classes of `rental-market-and-leases`, which leave 1.375% of a housemate's months unpaid after day 21. In 93% of those months the housemates cover the gap on day 20 (chosen). A payment drawn for day 21 posts at 00:00, before any filing.

Contact 1 is a neutral reminder at the time in the table. Contact 2, 2 days later, asks for a date. Contact 3, 2 days after that, says that a notice is next. Contact stops at payment or notice. For 25% of landlords (chosen) with a body on the map, contact 3 is a visit of at most 3 minutes that does not cross the threshold.

If the tenant answers contact 1 or 2 with a promised date no later than day 10, an Attentive or Slow landlord waits until 12:00 on the day after that date and then resumes the ladder. A Tight or Rogue landlord ignores the promise. A broken promise is recorded once as `miss`.

### Notices

A notice is a paper with its date, sender, recipient, address, reason, any amount and effective date.

| Notice | Reason | Earliest day | Period | How it ends early |
|---|---|---|---|---|
| N4 | Unpaid rent | Day after due date | 7 days | All rent owing is paid before filing |
| First N5 | Damage, serious disturbance | Incident | 20 days | Behaviour stops or damage is paid within 7 days |
| Second N5 within 6 months | New incident | Incident | 14 days | Never |
| N8 | Over 7 days late 3 times in 6 months | Third lateness | 60 days | Never |
| N12 | Landlord or close family moves in | Any | 60 days | Landlord withdraws |
| N13 | Demolition, conversion, major renovation | Any | 120 days | Landlord withdraws |

An N8, N12 or N13 must also run to the end of a rental period and of any fixed term. An N12 with less than 120 days' notice also owes the tenant one month's rent by the effective date.

Handing over, a mailbox, a mail slot and sliding a sheet under the door all count on the same day. Mailing adds 5 days before the period starts. Taping to the door is valid only for a notice of entry and the sheriff's notice. Resident landlords slide a notice under the door in 45% of cases, use the mailbox in 30%, hand it over in 20% and mail it in 5% (chosen).

A notice is defective if the amount exceeds the rent owing, the effective date is too early, it was given before its earliest day, the address or tenant is wrong, or it was taped to the door. Rogue landlords make a defective notice in 30% of cases and others in 3.7%, 5% overall (chosen). A player's defects come only from what the player wrote and did.

A notice is not an order, so the tenant may stay after its date. Of residents given a valid N12 or N13, 60% leave by the date and 40% wait for a hearing (chosen).

### Filing with the Board

A landlord may file for unpaid rent from the day after the N4's effective date, for a first N5 once 7 days have passed uncorrected, and for other notices on any day after giving them.

Resident landlords file an arrears application at 9:00 on day 21 or the first legal day, whichever is later. If payment is still missing then, 90% file and 10% keep asking for money (day and shares chosen). The landlord's fee is 18600 cents and the tenant's fee is 4800 cents. A filing with an unpaid fee is not accepted.

The phone has no Board contact, and `messaging-backend` sends only between the player and residents. Milestone 6 adds a "Landlord and Tenant Board" row to the phone panel in `src/connections.ts`, which opens a page through `city.show`. The player chooses the cause and facts. The page shows the form name, missing facts, fee and claim. The player confirms once, because the fee cannot be refunded, and pays through Economy.

### Waits and hearings

Each wait is drawn once at filing with weights 10%, 20%, 25%, 20%, 15% and 10%, and moved forward to the next business day.

- **Unpaid rent:** 49, 63, 77, 91, 112 or 134 days from filing, mean 85.15 (Auditor 85).
- **Other landlord:** 98, 126, 154, 182, 224 or 268 days, mean 170.3 (170).
- **Tenant:** 168, 216, 264, 312, 384 or 460 days, mean 292 (292).

A case is urgent when the tenant is locked out or a vital service is cut off. It waits 21, 35 or 49 days with weights 25%, 50% and 25%, and an interim order that restores the lock or service arrives 4 days after filing.

Hearings are remote. The notice of hearing arrives by message and mail 21 days before (chosen), with a start time drawn from 9:00, 10:00, 11:00, 13:00, 14:00 and 15:00. An unpaid rent hearing lasts 8 minutes and any other hearing 40 minutes (chosen inside the Auditor's booked lengths). In 14% of cases the first hearing is adjourned by 28 days (delay chosen).

A resident attends 85% of the time (chosen). The player can answer for 10 minutes from the start time. The game has no incoming calls, and `phone-calls` is specified but not built and rings for only 20 s. Until it can carry a Board call, a notice and an Answer row in the phone panel open the hearing through `city.show`. With it, the Board rings at the start and every 2 minutes (chosen). Without an answer, the case is decided on the record. A party who missed the hearing for a recorded reason, such as custody, hospital or an unchosen time skip, may ask for one review within 15 days of the order. It sets a new hearing 28 days later (chosen).

### Deciding a case

The facts are applied first, in this order:

1. If the notice is defective or the landlord filed too early, the application is dismissed. The landlord may start again.
2. If everything owing was paid before the order, including new rent and the filing fee, the case is discontinued.
3. If the tenant raised repairs or entry at an arrears hearing, gave 7 days' notice and paid at least half of the claimed arrears, any amount proved is subtracted. Otherwise the tenant must file separately.
4. For N5, N8, N12 and N13 the stated reason must be true in the event record. A false one is dismissed and becomes evidence of bad faith.

For a valid arrears case that is still open, one draw decides: 26% agree a payment plan in mediation, 11% receive a plan or a delay from the Board, and 63% receive the standard order (chosen; after 5% dismissals, about 25%, 10% and 60% overall). When the player is a party, their stated position replaces the draw. A player landlord who agrees to a plan gets one, and so does a player tenant who offers at most 6 months and paid at least one month's rent since filing. Otherwise the standard order applies.

A payment plan divides the arrears and fee into equal parts over 4 months, due with the rent, with any remainder on the last part (chosen). A missed part more than 2 days late lets the landlord file for an order without a hearing at no fee, and that order arrives in 14 days. A delay postpones the last payment day by 30 days (chosen).

Orders arrive 7, 14, 20 or 30 days after the hearing with weights 20%, 45%, 19% and 16%, which puts 84% inside the 20-day target. For other cases double each of these days.

The standard arrears order gives 11 days to pay. It states the amount that stops the eviction, which is all rent due so far plus the landlord's fee, and a second amount if another rent day falls inside the 11 days. The landlord then issues the fee as one more invoice to each tenant, split equally, with odd cents on the first tenant by ID. Paying the amount for that date by 23:59 on the last day cancels the order. After that and before enforcement, the tenant may stop the eviction once per tenancy by paying everything owing plus the landlord's sheriff charge. Resident tenants under a standard order pay in time in 30% of cases, leave before enforcement in 45%, and stay until the sheriff comes in 25% (chosen).

### The sheriff

A landlord with an enforceable order files it at the enforcement office on the next business day. Filing costs 7500 cents and one attempt costs 24000 cents. Mileage is not charged (chosen). An order not filed within 6 months lapses.

Enforcement is booked 14, 21 or 28 days after filing with weights 25%, 50% and 25%, moved to the next business day, starting at 10:00 (chosen inside the 1 to 6 weeks reported). A Notice to Vacate is taped to the unit door 7 days before at 10:00.

The sequence is fixed:

1. At 9:55 an officer, the landlord or an agent, and a locksmith arrive.
2. At 10:00 the officer knocks three times, waits 60 s, and knocks again. After another 60 s the landlord's key opens the door.
3. The officer says the tenancy has ended and asks anyone inside to leave. Residents gather a coat, bag, phone and any pet for up to 10 minutes and walk out.
4. The locksmith changes the lock in 12 minutes (chosen). If `job-locksmith` is installed its duration decides.
5. The officer tapes a notice to the door and hands possession to the landlord. Possession changes then, normally at 10:30.
6. Belongings stay for 72 hours. The former tenant may collect them between 8:00 and 20:00, and the landlord must open the door within 15 minutes of being asked. After that whatever remains belongs to the landlord.

The officer uses no force. If someone refuses for 10 minutes the officer calls the police, and `police-response` decides what follows. After 60 minutes the attempt is rebooked 7 days later for another 24000 cents.

The final bill counts occupied days only. From the first of the month of the order's last day, each day before possession changes costs monthly rent × 12 ÷ 365. Economy cannot prorate or reissue an invoice, so the creditor uses `adjust` with `reduce` to take off the difference. A last month's rent deposit is then credited. The debt stays in Economy.

### Repairs

A repair request names one object or service in one unit, its severity and the moment the landlord could first know. Targets and reductions are chosen, because the law asks only for a reasonable time.

- **Vital:** target 24 hours, reduction 50%. No heat from 1 September to 15 June, no water, no power, or a door that does not lock.
- **Major:** 7 days, 25%. Leaking ceiling, dead fridge or stove, pests.
- **Moderate:** 21 days, 10%. Dripping tap, stuck window, broken fan.
- **Minor:** 60 days, 3%. Cupboard door, worn paint, loose handle.

In the heating period a reading below 20 °C for 2 hours with the thermostat at 20 °C or above opens a vital request. No home reports either value today, so a heating item must call `report` with both.

A renter home makes 1.2 requests a year on average: 5% vital, 25% major, 45% moderate and 25% minor (chosen). When another item reports real damage, that opens the request and skips the home's background draw for 30 days.

A landlord who will fix finishes at target × the character's multiplier. The visit needs lawful entry, and a finish between 20:00 and 8:00 moves to the next 8:00. An ignored repair waits until something below forces it. At 1 × target the tenant sends a reminder, and at 2 × target a complaint that names the first request's date. At 3 × target a resident tenant with an ignored request does one thing: live with it 63%, call by-law 20%, give notice and move 10%, apply to the Board 5% or withhold rent 2% (chosen). A repair finished at exactly 3 × target comes before that choice.

A by-law complaint goes to `bylaw-enforcement`. Until that exists, a simulated order 10 days later makes the landlord finish within 14 more days with an 80% chance (chosen).

Withholding means not paying a named rent bill because of a named repair. The bill still becomes late, the landlord may give an N4 on the usual dates, and the tenant can still pay at any step.

The rent reduction is monthly rent × 12 ÷ 365 × the percentage × the days from the target to the repair or hearing. Open repairs in one home add their percentages up to 100%. Only the last 365 days count. A repair finished exactly on its target gives 0 cents. The Board also orders an unfinished repair to be done within 14 days (chosen). If it is not, the percentage doubles, up to 100%, until it is done.

### Proof

Each of these is one item of evidence: a dated written request, a photo, an unrelated witness, a by-law inspection, a door crossing record, or the other side's written admission. Two different kinds, or an inspection alone, prove a claim. One other item alone succeeds in 50% of cases, drawn at filing, and no evidence always fails. A verbal complaint counts only if a witness heard it.

### Entry by the landlord

A landlord may enter an occupied unit in these cases only:

- With a written notice at least 24 hours before, stating the reason, date and a window of at most 4 hours (chosen) between 8:00 and 20:00. The reason must be repair, inspection, a viewing by a buyer, lender or insurer, or another reason in the lease.
- With the tenant's consent at the moment of entry.
- In an emergency, which means fire, smoke, gas, flooding or a person in danger at that address in the last 60 minutes (duration chosen).
- To show the unit to a new tenant after either side has given notice to end the tenancy, between 8:00 and 20:00, after trying to tell the tenant.

Any other crossing by the landlord or somebody sent by them is an unlawful entry. The rule covers the threshold of the leased unit only, never a shared entrance, a hall, a vacant unit or the landlord's own home. Knocking or talking through the door is lawful. At the end of the window the landlord has 10 minutes to leave (chosen).

If the tenant is at home they object within 3 s of perceiving the landlord (chosen). This item calls `perception.emit` once at the crossing with points on the landlord's body at 0.9, 1.3 and 1.6 m. The landlord must be a registered resident or the player. Perception does not save its serials, so they start at 1 in each session. It sees nothing behind a wall or closed door, more than 55° to the side or 45° up or down. It recognises a face only within 10 m and an appearance within 20 m, both multiplied by light and weather, so in a dark hall a tenant may notice only movement.

If the tenant is away, a resident who perceived the crossing can pass it on with `perception.relay`, which needs a confirmed conversation or message and a resident receiver. It cannot reach the player, so a witness tells a player tenant in a `tenancy` message. `reputation-and-gossip` carries only its own story and must not be used. A moved object or a camera informs the tenant only when its owner calls `evidence`. The tenant's relationship records one `betrayal` for each unlawful entry they learn of.

A proved claim awards 25000 cents for the first entry and 50000 for each later one within 365 days, up to 200000 cents. From the second entry the landlord also pays a 50000 cent fine to the Board (amounts chosen). Of residents who discover an unlawful entry, 6% file and the others complain by message (chosen).

### Illegal lockout

Changing a lock without giving every tenant a working key, removing belongings, or cutting a vital service to force a tenant out is an illegal eviction. The tenant can file an urgent application at any hour, and a resident does so in 70% of cases within 24 hours (chosen). After the interim order the landlord must give keys within 24 hours. The final award is two months' rent plus 300000 cents (chosen). `police-response` decides whether police attend a call. Housing keeps the tenant's rights throughout.

### Timeline of one action

- **Player tenant withholds rent.** The press sends a message that says the rent will not be paid and why. It is final, and the landlord knows, on delivery. Paying before the due date ends cancels it, and paying in full before enforcement recovers it.
- **Player landlord enters.** The press is E on the unit door. It is final when the body's centre crosses the threshold, and stepping back before that cancels it. Witnesses and the door record know of it. An apology changes no award.

No action is held, buffered or timed for skill.

### Effects on people

Outcomes go to `relationships` through `apply(producer, serial, expected, outcomes)`. The serial is the producer's next integer, `serial(producer) + 1`. The case ID and step go in `receipt` and `fact`, and each `fact` is used once. `minute` is the resident cursor. Both sides must be living residents, including `role` contacts, or the player. A landlord with neither gets no outcome. Only cases with the player or a resident drawn near the player are reported.

- A repair finished before its target gives `share`, landlord to tenant. `help` would make the tenant owe a favour.
- A repair finished after 2 × target, or a broken rent promise, gives `miss` with the case step as `promise`.
- An enforced order with debt left gives `miss` by the tenant, with the lease as `promise`.
- An unlawful entry or lockout that the tenant learns of gives `betrayal` by the landlord.
- Lending money that ends a case gives `loan`, then `repay`, `partial` or `default` with the same producer and `loan` ID. The lender is the actor in all four. Without an earlier `loan` these are refused, so a paid rent bill gives no outcome.

## States and edge cases

**Arrears states.** `current` → `late` → `noticed` → `filed` → `scheduled` → `heard` → `ordered` → `enforceable` → `booked` → `enforced`. A case can leave to `paid`, `withdrawn`, `dismissed`, `plan`, `left` or `lapsed`. From `plan` it goes to `paid` or `ordered`.

**Repair states.** `reported` → `accepted` or `silent` → `overdue` → `complained` → `escalated` → `ordered` → `done`. Anyone who really repairs the object moves any state to `done`.

**Entry states.** `requested` → `open` → `used`, `expired` or `cancelled`. An unlawful crossing creates a record without a state.

**Payment races.** A payment accepted by Economy at 23:59 on the last day is in time, and one at 00:00 is not. When a payment and a step share an instant, the payment is applied first. A partial payment lowers the debt but never cancels a notice or order.

**Two reasons at once.** One lease has at most one open arrears case, and a later unpaid month joins it. Repair and entry cases join its hearing only under the half-payment rule.

**Roommates.** Tenants on one joint lease owe the whole rent together, and one tenant's payment counts for all. With separate leases for rooms, each room has its own case, and the sheriff changes only that room's lock.

**Not covered by the Board.** A roommate who is not on the lease, a tenant who must share a kitchen or bathroom with the owner, and university residences are exempt. Only the contact ladder runs there.

**The tenant dies, goes to jail or moves away.** Rent continues, but a tenancy whose last tenant died ends 30 days later. After a move, repair cases close as `left` and arrears stay as a debt.

**The landlord changes.** A sale moves open cases to the new owner, whose character applies from the next step. Rent owed before that day stays with the old owner. A dead landlord's estate acts as Slow.

**The building is destroyed.** A destroyed unit ends repair targets and starts a vital request. If Housing retires the unit, every case closes and rent stops at that minute.

**The player is evicted.** The player keeps control, carried items and any parked vehicle. Stored items follow the 72-hour rule. `player-home` supplies the next place to sleep and save. Until it is installed the ordinary start point stays available. If the player is away, the phone shows one message from the enforcement office.

**Time skips.** A clock skip never passes a player's hearing, the start of the last payment day or enforcement. `nextBoundary` does not stop a skip, so at those moments the participant must return an event with `kind: 'interrupt'` or call `view.interrupt(reason)`. Resident cases do not stop it. Event IDs may hold only letters, digits, `_`, `.`, `:` and `-`. A participant that throws fails the whole skip, so an error in one case is caught and recorded as `stuck`. Steps due in one skip run in time order, then by case ID.

**Time of day, weather and season.** Enforcement continues in rain and snow. It is postponed 7 days without charge when the outdoor temperature at 10:00 is −20 °C or lower (chosen). Heat claims exist only from 1 September to 15 June.

**Failure and restart.** Every external effect has the outbox key `ltd:<case>:<step>`. Economy, Relationships and Residents take gapless whole-number serials for each producer, so the outbox gives each entry its service's next serial and saves the exact request before the call. After a stop, loading repeats the same call without a second effect: Economy returns `duplicate` with the first receipt and Residents only `duplicate`. Inside a listener Economy answers `busy`, Residents answers `invalid` and the clock throws, so listeners only add to the outbox, which is sent from the next `update`. Read revisions just before each call, one call at a time. A `stale` or refused call uses up no serial, so read again and retry with it. If a service is missing or refuses, the case keeps its state and retries at the next game hour. After 72 failed hours it records `stuck`. A reply for a step that is no longer current is ignored. Stopping the module removes its actors, papers and subscriptions, and keeps the saved cases.

An error thrown in `setup` stops every feature and the map, so `setup` only reads the save and registers. Work that can fail runs in `update` and catches its errors.

**Reload.** Cases, evidence, draws, notices, plans and records are saved. A visiting actor is rebuilt at the current minute's stage. After a malformed or newer save, `save-state` keeps the bytes and ignores later writes. The ledger then starts empty, rebuilds live arrears from Economy and lasts for that session only.

**Retention.** After 30 days a closed case becomes one summary row with the lease, cause, result, closing date and amount, deleted after 24 months.

## Interfaces

### What exists today

`src/` has no residential rent, repair or eviction code, so nothing is deleted. Economy can hold schedules and mandates, but no code calls `schedule` or `mandate` and nothing issues rent.

- **Nora and Bea** (`src/neighbours.ts`) are authored bodies outside `crowd.selected`, so `connections.talk` does not reach them. E within 1.65 m of Nora opens her own greeting, and Bea only makes the player wave. `update` sets their places every frame while the player is within 58 m, and Bea is away from 14:00 to 21:00. Milestone 1 adds `lines(person, provider)`, which adds a row to Nora's page and gives Bea a page, and `claim(person, owner)`, which returns a release. While a claim is held, this item draws, moves and `perception.track`s the body, and the greeting is off. A second claim is refused.
- **Chosen times.** A time chosen by hand, as in the capture harness, blocks the greeting and pauses the book-box story. A clock skip clears it and restores both.
- **Other residents** can be spoken to only while they are in `crowd.selected` with a numeric city ID. Officers, landlords and locksmiths made by this item are not, so each gets its own E offer through `interaction-arbitration` until its body is removed.
- **Doors.** The front of 308 Lester is painted on. Hinged house doors are bound only in the `exterior-door-family` QA fixture, and no rented home has an interior.

### Provided

All code is in `src/things/landlord-tenant-disputes/`. The service is named `disputes`.

- `cases(party)` and `get(id)`: the cases a party may know about, with next date, amount and what would stop it.
- `report(command)`: open or add to a repair request.
- `serve(command)`: give a notice by a named method.
- `requestEntry(command)`: create an entry window. `mayEnter(person, unit, at)`: whether a crossing is lawful and why.
- `file(command)`: file an application or an unpaid part of a plan.
- `answer(command)`: a promise, statement, offered plan, consent or withdrawal.
- `evidence(command)`: a photo, message, witness or inspection by reference.
- `enforcement(unit)`: booked time, staff roles and stage.
- `subscribe(listener)`: the events below.

Every command carries the producer, serial, actor, instant and expected case revision. Repeating a serial returns the first result, or is refused if the content changed. An unknown cause, method, severity or evidence kind throws.

Events are `late`, `contacted`, `noticeServed`, `repairReported`, `repairOverdue`, `repairDone`, `unlawfulEntry`, `lockout`, `filed`, `hearingSet`, `hearingStarted`, `ordered`, `paidOut`, `enforcementBooked`, `enforced`, `belongingsReleased` and `closed`. Each has the case ID, unit, parties, instant and revision. They are delivered in the `update` after the save, with errors caught, so a listener never delays a commit.

### Hooks for other items

No wishlist item lists this one as a dependency. Related items get these hooks:

- `player-home` reads `cases` and subscribes to `enforced`.
- `job-property-manager` calls `serve`, `requestEntry` and `report` as an agent.
- `strand-landlord` uses `lockout`, `unlawfulEntry` and the landlord's character.
- `quest-roommate-dispute` and `social-roommates` read the shared debt.
- `job-locksmith` gets the enforcement booking and unit, and `enforced` is its proof for the lock change.
- `job-handyman-tasks` receives open repair requests and calls `report` with `done`.
- `mail-and-parcel-delivery` and `email-and-notices` receive the notice record.
- `bylaw-enforcement` receives complaints and returns an inspection.
- `civil-disputes-and-small-claims` and `lawyers-and-legal-aid` read closed orders and unpaid debts.
- `social-services-and-shelters` and `homelessness-and-outreach` subscribe to `enforced`.
- `population-turnover` and `event-move-out` subscribe to `closed` with result `left` or `enforced`.
- `news-outlets` may read counts by month and never names.

### Used from dependencies

`rental-market-and-leases` has a spec but is not built. This item reads its `lease(id)`, `leases(person)` and `account(lease, minute)`, subscribes to `lease`, `ended` and `arrears`, and calls `settle(lease, outcome)` for a plan, an end date or a rent reduction. That item issues one invoice for each tenant and month, so this item adds up the invoices of a joint lease. Its `arrears` event never starts a second case, and its day 1, 7 and 14 messages stop when this item registers.

**Fallback.** `fixtures.ts` holds declared test leases with the same fields and issues their invoices. City leases are built from the 387 tenant households in `population.json`. Only h0002 has a home. The other 386 have no building or city, so they are off-map records without a door, paper or visit. Every four consecutive households share a synthetic landlord (chosen, as in `property-condition-and-wear`), and each pays 144000 cents, Housing's Waterloo fallback. These are marked `inferred`.

An unknown ID in `requires` or `ctx.get` stops the whole game at startup, so never name an unbuilt feature there. This item exports `attachRental`, `attachHousing`, `attachAccess`, `attachCalls` and `attachPolice`. Each takes a provider, refuses a second one and returns a remover.

Built items:

- `economy`: `issue`, `pay`, `adjust`, `obligations` and `watch`. Only `world` may open an account, the actor of `issue` must own the creditor account, both accounts must be open, and `pay` cannot exceed what remains.
- `game-clock`: `participate`, `resolve` and `calendar`.
- `resident-model`, `relationships` and `perception`: observations, outcomes, sight and accounts passed on.
- `messaging-backend`: a new `tenancy` topic with `rent`, `repair`, `entry` and `board` details. Topic kinds are a closed list, so add it to `Detail`, `validFact`, `opening`, `eligible`, `priority` and the `producers` set in `live.ts`, and add its sentences to `voice.ts`. The fallback is `command('send')` with intent `note` between two people who hold each other's numbers. The `task` topic is refused without a group.

Items not built, with the fallback:

- Photo attachments: nothing grants the `media` consumer today, so the message describes the fault and the photo exists only as case evidence.
- `housing-registry` (spec only), for `rights` and a vacate `commit` with the order as evidence: the fixture's own end minute.
- `property-access-and-keys` (spec only), for dated entry grants, `crossed` and `unauthorisedEntry`: a threshold test at fixture doors on this item's own bodies, because the door family tracks only the player and `crowd.selected`.
- `phone-calls` (spec only), for hearings: the phone panel page above.
- `writing-and-notes` (spec only), for reading: this item's own sheet and Read view.
- `police-response` (no spec), for refusals: record the call and rebook the attempt.

A landlord without a person, such as a company, sends through a contact made with `resident-model` `role`. A role without a saved row is lost on reload, so call `role` again with the same keys. Resident messages are sent only from 7:00 to 23:00, which covers landlords' hours.

**Who decides.** Economy decides whether money was paid. Housing decides who may live in a unit, and changes it only on this item's `enforced` or `left` evidence. Access decides whether a door opens. This item decides whether the entry was lawful, so a landlord's key can open a door for an unlawful entry. Crimes belong to the police items.

**Saved state.** One world-scope record, version 1, holds open cases, summaries, characters and classes that differ from their seeds, fixture leases and the outbox. Background cases are not written to Residents, whose journal keeps every commit. An open case may use at most 1,200 bytes and a summary at most 120 bytes as JSON (chosen).

## Coverage

The rules cover every residential tenancy in Waterloo and Kitchener that is not exempt. Town data today has 387 renter households among 1,000: 353 alone and 34 shared homes with 84 members. The housing spec's full allocation, not built, has 58,428 renter homes: 40,224 in Kitchener and 18,204 in Waterloo. Its column assumes the same share of shared homes.

Ontario's 47,320 arrears applications (52% of 91,000) are 2.74% of its renter households a year, and 13,100 tenant applications are 0.76%. Local rates are inferred from these:

| Expected per year | 387 homes | 58,428 homes |
|---|---|---|
| Late rent, rented alone, 353×0.0362×12 | 153.3 | 23,151 |
| Late or short shares, shared homes, 84×0.1065×12 | 107.4 | 16,208 |
| Arrears applications (target 2.74%) | 10.5 (10.6) | 1,590 (1,601) |
| Other landlord applications, 34/52 of arrears | 6.9 | 1,047 |
| Repair requests, 1.2 per home | 464 | 70,114 |
| Tenant applications, 0.76% | 2.9 | 444 |
| Sheriff enforcements, about | 1.2 | 190 |

Homes rented alone file 153.3×7%×90% = 9.66 arrears applications and shared homes 84×12×0.01375×7%×90% = 0.87. Ignored repairs are 464×(0.15×0.40+0.05×0.70) = 44.1, of which 5% are filed: 2.2. Unlawful entries are 464×(0.35×0.03+0.15×0.60×0.10+0.05×0.30×0.30) = 11.1, of which 6% are filed: 0.7. Enforcements are 10.5×79%×60%×25% = 1.2.

The 79% remains because 21% of filed arrears cases, the Auditor's share, are paid or withdrawn at a uniformly drawn moment before the hearing. Other landlord applications are 45% N12, 15% N13, 25% N5 and 15% N8 (chosen). Without a recorded cause no notice is given, and the shortfall is accepted.

A new game starts with cases in progress: the ledger runs the 18 months before the start date with the same seeds and no messages, which covers the longest wait of 460 days. No paper is placed as decoration.

## Art direction

This item makes only paper.

**Forms.** There are 9 printed layouts: N4, N5, N8, N12, N13, notice of entry, notice of hearing, Board order, and the sheriff's notice, which has a second version for after enforcement. Sheets are US Letter, 216×279 mm. The layouts are our own, with a form code, title, ruled boxes and the case's real values. Do not copy official artwork, crest or signature. The title is 6 mm high, values 4 mm and small text 2.5 mm. Landlords' own entry notes are handwritten on a half sheet in 40% of cases (chosen).

**Material and wear.** The material library has no paper family, so use roughness 0.9 and base colour #F4F2EC (chosen). A handed sheet has two fold creases. A sheet under a door lies flat within ±25°. A taped sheet has four strips of 19 mm clear tape and lifts 6 mm at one lower corner. Outdoors it yellows to #EDE6D2 and curls 12 mm after 14 days, and rain wrinkles it. Removal leaves two tape marks. Envelopes are white, 241×105 mm.

**Text.** Text is drawn into the sheet's own texture, never as a floating label, and strings go through the localized text system. From the chase camera, 3.5 m away in a 540-pixel view, a 4 mm value is about 0.6 pixels high. E within 1.65 m of a sheet therefore offers Read, from milestone 2. It holds the camera square to the sheet at 0.28 m with a 56° field of view, where that value is 7.3 pixels high and the sheet fills 506 rows. E or Escape closes it.

**Detail and budget.** A sheet has 24 triangles and an envelope has 28. The two nearest sheets each use a 512×660 canvas texture, uncompressed RGBA with mip levels: 1.80 MB each, 3.6 MB for two. All other sheets share one 1024×1024 UASTC KTX2 texture of 1.4 MB with mip levels. Its 4×3 grid of 256×330 cells holds the 10 layouts, counting the sheriff's second version. Each cell shows typical filled lines with matching ink coverage. The near texture replaces the far cell closer than 4 m. The worst case is 24 sheets in view (chosen): 576 triangles, 3 draw calls and 5.0 MB. Envelopes add one instanced draw call. Compare the notice with the approved plates in `public/assets/things/room-plates/`.

## Milestones

```json
[
  {"title": "Case ledger and chasing late rent", "goal": "Leases, characters and payer classes feed one saved ledger joined to the clock and Economy. Rent becomes late at midnight, landlords contact tenants, promises are kept or broken, and payment closes the case."},
  {"title": "Notices, the Board and orders", "goal": "An N4 is a readable paper with a correct date. Unpaid rent goes through filing, a hearing, plans, dismissals and orders with exact amounts, and payment stops it at every allowed moment."},
  {"title": "Eviction by the sheriff", "goal": "An unpaid order is filed, booked, announced on the door and enforced by an officer, the landlord and a locksmith. Possession, the final bill, belongings and refusal are handled."},
  {"title": "Repairs, complaints and withheld rent", "goal": "Faults open repair requests with targets. Landlords fix, delay or ignore them, tenants remind, complain, withhold, move or apply, and the Board reduces rent and orders the work."},
  {"title": "Entry rules and illegal lockouts", "goal": "Entry windows, consent and emergencies decide whether a landlord's crossing is lawful. Unlawful entries are discovered and compensated, and a lockout brings an urgent interim order."},
  {"title": "The player as tenant and landlord, and the other notices", "goal": "The player can answer, pay, file, attend, serve, repair and be evicted under the same rules as residents. N5, N8, N12 and N13 work with true and false reasons."},
  {"title": "Every rented home on the map", "goal": "All tenancies in Waterloo and Kitchener run from real or inferred leases with an 18-month history, expected yearly rates, papers at reduced detail and a passing performance budget."}
]
```

## Acceptance checks

### Shared setup

Milestone 1 delivers a capture adapter named `landlord-tenant-disputes` through `registerCapture`. It works only in the QA build with an isolated save. It can load a fixture lease, force any draw, evidence and outdoor temperature, claim and place named people, turn off fleeing and fighting, and return the case, its events and its invoices as JSON. It also delivers `tools/things/landlord-tenant-disputes/check.mjs`.

Stills and clips are capture harness cases with seed 12345, clear sky, a 960×540 view, a fixed camera, and the gates `game`, `fonts`, `terrain`, `pose` and `landlord-tenant-disputes/ready`. The field `when` holds a Toronto time with its offset. The harness replaces `Date`, so with an empty save the live clock starts at `when` and is held there. A skip only goes forward, so set `when` at least one minute before the check's first step. The adapter then calls `skip` with this item as owner, which releases the clock and reopens Nora's greeting. Repeat a skip that an interrupt stops early. A case is at most 216,000 ticks at 60 per second and cannot reload the page, so checks that reload, stop the game or load a bad save run in `check.mjs`. It keeps one browser context and must also replace `Date` before the page loads.

- **Pose L, normal camera.** `walk.go(461.62,-688.55,-0.32,0.17)` outside 308 Lester Street with the chase camera at 2.7 m. Nora (p0003) stands at (462.8, 11.44325, −689.15), about 1.32 m from the player.
- **Pose LW, wide.** Fixed camera at (459, 15.22875, −685), angles yaw −0.7414 and pitch 0.4617, looking at (462.8, 12.42875, −689.15).
- **Pose H, normal camera.** The player stands at (−626.195355, 6.015514, 705.733436), yaw −0.587558, pitch 0.095, facing the front door of building 220675428.
- **Pose HW, wide.** Fixed camera at (−632.151963, 11.11, 714.947562), yaw −0.5876, pitch 0.3067, looking at (−625.50, 7.31, 704.96).

Fixed harness cameras have a 56° field of view, and a positive pitch looks down. The chase camera starts at 4.85 m, so the adapter sets 2.7 m. The door at 220675428 is painted on and has no room behind it. At H and HW the case also prepares the `exterior-door-family` fixture with `stock: 'wood'`, `locked: true` and `host: true`, which puts a working door and a level bay there, 8 m wide and 5.4 m deep. That fixture hides the player, so this adapter, prepared after it, shows the player again. Its `authorize` accepts everyone today, so milestone 3 adds an `authorize` option to `src/things/exterior-door-family/qa.ts` for the landlord, the tenants and changed locks.

**Fixture A** is a joint lease for Nora and Bea with rent of 144000 cents due on the 1st, no deposit, no mandate, and a landlord "Fixture A", made with `role` and forced to Tight. Each month has two invoices of 72000 cents, and every amount below is their total. `world` opens one cash account each for Nora, Bea and the landlord. The adapter forces residents' payments with enough money, because Nora's household starts with only 5000 cents. At poses H and HW the lease is attached to building 220675428, and Nora and Bea are claimed and moved there. The first unpaid bill is due on Thursday 1 October 2026. **The standard run** forces hand delivery, a 77-day wait, no adjournment, the standard order, a 14-day order delay and a 21-day enforcement delay.

### Checks

1. **Milestone 1, normal view at L.** Start fixture A on 1 October 2026 at 23:59 with the bill unpaid. Expect `current`. Advance to 2 October 00:00 and expect `late` with exactly one `late` event. Advance in steps to 8 October 12:00 with notices disabled. Expect contacts on 4, 6 and 8 October at 9:00. Press E beside Nora at 12:00 and choose the new rent row. She names the rent and $1,440.00.
2. **Milestone 1, wide view at LW.** Repeat with the landlord's body present and contact 3 forced to a visit on 8 October at 9:00. Expect the landlord to walk up, speak with Nora for at most 3 minutes and leave without crossing the door, with no quest marker, meter or prompt containing "evict".
3. **Milestone 1, edge case at L, in `check.mjs`.** Force Attentive. Contact 1 comes on 3 October at 12:00 and Nora promises 9 October. Expect no contact before 10 October 12:00. In run A she pays 144000 cents on 9 October at 23:59. Expect `paid` and no `miss`. In run B she pays 143999. Expect 1 cent remaining, `late`, one `miss` and one contact on 10 October at 12:00. Reload run B and expect the same case and no second contact.
4. **Milestone 1, rates, in `check.mjs`.** Run the 353 leases of homes rented alone for 120 months, all derived, with seed 12345 and class counts forced to 290, 49 and 14. Expect 120×(290×0.01+49×0.10+14×0.35) = 1,524 late months and accept ± 142, four standard deviations. Expect no new Economy invoice. Run twice and require identical JSON.
5. **Milestone 2, normal view at L.** On 5 October 2026 at 9:00, which is day 4, the Tight landlord hands Nora an N4. Expect the effective date 12 October, 7 days later, and a sheet in her hand, visible but too small to read. Aim at the sheet, not at Nora, press E and choose Read. Expect a legible title, date and $1,440.00. Repeat with mailing and expect 17 October.
6. **Milestone 2, edge case at L.** File on 12 October and expect refusal. File on 13 October and expect acceptance with a fee of 18600 cents. In separate runs, tape the N4 to the door, date it 11 October, and claim 144001 cents. Force each to a hearing and expect dismissal with the matching reason.
7. **Milestone 2, standard run at L.** Let the resident landlord act alone. Expect filing on Thursday 22 October 2026 at 9:00, day 21, and the hearing on Thursday 7 January 2027, 77 days later. Four rents are then due, 576000 cents. The order arrives on Thursday 21 January. It states 576000+18600 = 594600 cents until 31 January, and 738600 cents, with one more rent, on 1 February, the last of its 11 days.
8. **Milestone 2, payment at L.** From check 7, make separate runs. Pay 432000+18600 = 450600 cents on 1 December 2026 and expect `paid` and no hearing. Pay 594600 on 31 January and expect the order cancelled, but on 1 February expect it to stand. Pay 738600 on 1 February at 23:59 and expect it cancelled, but at 00:00 on 2 February expect `enforceable`, with a stop only through the later payment rule.
9. **Milestone 2, wide view at LW and plan.** On 7 January at the hearing time Nora, held by `claim`, stands outside in a phone pose for 8 clock minutes. Force a mediated plan. Expect 594600÷4 = 148650 cents in each of 4 months on top of rent. Miss the second part by 3 days and expect an application with no hearing and no fee.
10. **Milestone 3, wide view at HW.** Continue the standard run. The landlord files on Tuesday 2 February 2027 and is charged 7500 cents. Enforcement is 21 days later, on Tuesday 23 February at 10:00. On Tuesday 16 February at 10:00 one sheriff's notice appears on the door. Record 9:54 to 10:35 on 23 February, 147,600 ticks. Expect the visitors by 9:55, two sets of three knocks 60 s apart, Nora and Bea walking out, 12 minutes at the lock, a new notice and exactly one `enforced` event.
11. **Milestone 3, normal view at H.** From check 10, stand at the door on 23 February at 11:00. The old key fails and the notice is legible in the Read view. The February bill for 22 days becomes 144000×12÷365×22 = 104153.42, rounded to 104153 cents. The total debt is 594600+104153 = 698753 cents. The landlord has paid 7500+24000 = 31500 cents. Nora is refused her belongings on 24 February at 7:59 and may collect them at 8:00. Expect release to the landlord on 26 February, 72 hours after `enforced`.
12. **Milestone 3, edge cases at H, in `check.mjs`.** Stop the game after the intent to end the tenancy is saved and before its receipt. Reload and expect one ended tenancy and one attempt fee. In a second run Nora refuses and is still inside at 11:00. Expect one recorded police call, no force by the officer, and a rebooking for 2 March 2027. In a third run set the temperature to −20 °C at 10:00 and expect 2 March with no extra fee. At −19 °C expect no change.
13. **Milestone 4, normal view at L.** On Thursday 17 September 2026 at 12:03, before the book-box story opens at 17:02, Nora reports a leaking ceiling with a photo as evidence. It is major, so the target is 24 September at 12:03. Force Attentive and expect completion after 3.5 days, 21 September at 0:03, moved to 8:00. Force Slow and expect 10.5 days, 28 September at 0:03, moved to 8:00. In both runs the fixture's leak record becomes repaired and Nora's messages mention the leak. The home has no interior to show.
14. **Milestone 4, Board application at L.** Force Tight, ignored and an application. Expect a reminder on 24 September, a complaint on 1 October and filing on 8 October 2026, all at 12:03, with a fee of 4800 cents. Force a 264-day wait and expect the hearing on Tuesday 29 June 2027. The photo and written request prove the claim. From 24 September to 29 June is 278 days, so expect 144000×12÷365×0.25×278 = 329030.14, rounded to 329030 cents, and an order to repair within 14 days. With no evidence expect 0 cents.
15. **Milestone 4, withheld rent at L.** Nora withholds from 1 October because of the same leak, and the standard run follows. In run A she pays half of the claimed 144000 cents, 72000, and gives notice on 31 December 2026, exactly 7 days before the hearing. The reduction for the 105 days from 24 September to 7 January is 432000×105÷365 = 124273.97, rounded to 124274 cents. Expect an order of 576000−72000−124274+18600 = 398326 cents. In run B she pays 71999 cents. Expect the repair claim not to be heard and an order of 576000−71999+18600 = 522601 cents.
16. **Milestone 4, wide view and edge cases at LW.** Finish a major repair exactly at its target and expect a reduction of 0. Open two vital and one major request and expect the combined percentage to be 100, not 125. Through the adapter, report 18 °C indoors for 2 hours with the thermostat at 20 °C. On 15 June 2027 expect a vital request and on 16 June none. Record a contractor arriving with tools for a lawful repair and leaving, with no paper left behind.
17. **Milestone 5, normal view at H.** The landlord tapes an entry notice to the door on 5 October 2026 at 10:00 for 6 October, 10:00 to 12:00. Expect `mayEnter` false at 9:59 on 6 October, true from 10:00 to 12:00, and the landlord outside by 12:10. With notice given at 10:01 expect a crossing at 10:00 to be unlawful. With a window of 4 hours and 1 minute expect an invalid notice.
18. **Milestone 5, wide view at HW.** On 5 October 2026 with no notice, the landlord crosses at 14:00. Nora stands in the fixture bay, 3 m from the door and facing it. Movement is noticed within at least 4 m even with no light, so expect the objection within 3 s and one `unlawfulEntry`. With Nora facing away, expect the record but no objection from sight. Knocking without crossing creates none. A smoke alarm at the address at 13:30 makes the crossing lawful, and one at 12:59 does not.
19. **Milestone 5, edge case at H.** Prove five unlawful entries in one year. Expect 25000+4×50000 = 225000, limited to 200000 cents, and a separate fine of 50000 cents. Then force a lockout on 26 October 2026 at 18:00 and an urgent filing at 19:00. Expect the interim order on 30 October, keys within 24 hours, Housing or fixture rights unchanged throughout, and a final award of 2×144000+300000 = 588000 cents.
20. **Milestone 6, normal view at H, player as tenant.** Put the player on fixture A, ignore every message and let the standard run proceed. On 7 January at the hearing time expect a notice and an Answer row for 10 minutes. Do not answer and expect a decision on the record. On 14 February the adapter asks the live clock to `skip` 10 days. Expect it to stop at the enforcement start on 23 February. Hold W for 2 s at 10:05 and expect normal movement. Afterwards, in `check.mjs`, the carried inventory is unchanged and the game reloads at a valid place.
21. **Milestone 6, wide view at HW, player as landlord.** Nora reports a dead fridge. Say nothing for 7 days and expect one reminder at the target. Enter with the landlord key and no notice, and expect one unlawful entry. File for unpaid rent on the phone's Board row without an N4. Expect a refusal that names the missing notice and no charge.
22. **Milestone 6, edge cases at H.** Make the October, November and December 2026 rents each arrive 8 days late and expect N8 to be available on 9 December. Make one of them 7 days late and expect refusal. Give an N12 on 5 October 2026 for a month-to-month lease. Its 60 days end on 4 December, so expect 31 December as the earliest valid date, and 144000 cents owing for only 87 days' notice. Give a false reason and expect dismissal and one bad-faith record.
23. **Milestone 7, coverage at LW and in `check.mjs`.** With `population.json` alone expect 387 leases, 353 alone and 34 shared, one with a building and 386 listed as off-map. Print exempt and inferred homes as lists. Run 40 years with seed 12345, the classes of check 4, and 59 steady, 21 loose and 4 poor housemates. Homes rented alone are late 1,524×4 = 6,096 times, which gives 6,096×0.063 = 384 applications. Housemates leave 480×(21×0.05+4×0.30)×0.5 = 540 months unpaid, which gives 34. Accept 418 ± 85 in total. Months that join an open case lower this by about 14. Every N5, N8 and N12 must point to a true cause or be marked false. When the full housing allocation exists, expect 58,428 private renter homes before exemptions.
24. **Milestone 7, normal view and reduced detail at H.** Tape one sheriff's notice to the door. Capture the ordinary version and a forced full-detail version from the same pose at 1.5, 3.9, 4.1, 8, 16 and 32 m from the door. Expect a maximum difference of 6 of 255 per channel in every pixel (chosen) and no change of position or colour at 4 m.
25. **Milestone 7, performance at L and LW.** Outside the capture harness, render 60 warm-up frames and then 20 timed frames with a synchronous readback, in three alternating pairs with the item disabled and enabled, with 24 sheets placed in view. Compare the 19th of the 20 sorted times. Expect at most 0.3 ms, 3 draw calls and 576 triangles more. Time a 30-day advance ten times with `performance.now` and expect a median of at most 50 ms for 387 leases and 1,500 ms for 58,428 synthetic ones. Normal play splits the work into slices of at most 8 ms. A clock skip cannot be split, so report its longest step. These limits are chosen and nothing has been measured. Record the disabled baseline on Ralph first. A saved record with 60 open cases and 500 summaries must be at most 132,000 bytes.
26. **Milestone 7, edge case at L, in `check.mjs`.** Make this item's own messaging adapter refuse for 48 game hours during check 7 and then accept. Leave the real messaging feature on. Expect one delivery of each due message and unchanged legal dates. Load a malformed save and expect the bytes kept, a fresh ledger for that session, and arrears rebuilt from Economy with no duplicate bill. Stop the module twice, restart it and release a late reply. Expect no leftover paper or actor and no state change.

## Out of scope

- Finding a home, issuing or raising rent, subletting: `rental-market-and-leases`, `rental-listings-site`.
- Who lives where, titles, licences: `housing-registry`.
- Keys and locks: `property-access-and-keys`, `job-locksmith`.
- Sleep and storage: `player-home`.
- Breaking and fixing things: `property-condition-and-wear`, `job-handyman-tasks`.
- Inspections: `bylaw-enforcement`.
- Arrest, charges and debt collection: `police-response`, `criminal-court-process`, `civil-disputes-and-small-claims`.
- Support after eviction: `social-services-and-shelters`, `homelessness-and-outreach`.
- Roommate arguments and scripted landlord stories: `quest-roommate-dispute`, `strand-landlord`.
- The courthouse and enforcement office, 85 Frederick Street: `waterloo-region-courthouse`.
