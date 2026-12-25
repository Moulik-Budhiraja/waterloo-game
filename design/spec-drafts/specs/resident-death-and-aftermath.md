# When a resident dies

## Summary

A resident who dies stays dead, and the people around them carry on. Family, housemates and friends hear the news one after another, take time off work, change their days and gather for a funeral. An obituary is published, a job opens, a home is emptied and passed on, and a dog goes to a new keeper. A death that was not natural opens a police file, which holds only what someone could have found out. The same rules cover both cities. This item owns the timetable. Others own the rooms, vehicles, screens and officers that show it.

## References

No footage was timed, because the writing computer cannot play video. Every delay comes from a dated source or is marked chosen.

- [The Sims 4 death moodlets, The Sims Wiki](https://www.thesimswiki.com/wiki/List_of_Moodlets_(The_Sims_4)/Death), read 24 December 2026, lists mourning a loved one at +5 Sad for 2 days, a widowed Sim at +4 for 2 days, a loss in the family at +3 (+1 after a poor relationship) and a bystander at +2 for 12 hours. Take grief scaled by closeness and weaker after a bad relationship.
- [Funerals in The Sims 4: Life & Death, Screen Rant](https://screenrant.com/sims-4-life-death-expansion-funeral-activites-features/) (pack of 31 October 2024) describes a venue, guest list, eulogies and a gathering. Take that order, without its planning screen.
- [Player accounts of Red Dead Redemption 2](https://steamcommunity.com/app/1174180/discussions/0/3191363817374029965), read as a search summary on 24 December 2026, say a killed shopkeeper's shop shuts for about 24 hours, then the same keeper returns in bandages. Take the shut counter and reject the return.
- [Coroners Act, R.S.O. 1990, c. C.37, section 10](https://www.ontario.ca/laws/statute/90c37/v2), read as a search summary on 24 December 2026, requires violent, accidental or sudden deaths to be reported to a coroner or police officer immediately. So every death that was not natural opens a police file.
- [Ontario coroner cases and funeral delay](https://funeralcanada.com/ontario-coroner-funeral-delay/), updated 10 December 2026, says a body is often released 1 to 3 days after an autopsy, and later with an active criminal file. Take 3 days for an accident and longer for a suspicious death.
- [How long after death is a funeral held, Eirene](https://eirene.ca/articles/how-long-after-death-is-funeral-held), read 24 December 2026, gives 1 to 4 days for most Canadian funerals. Take day 4 for a natural death.
- Three 2026 obituaries from a Waterloo funeral home ([first](https://erbgood.com/tribute/details/18081/Patricia-Barry/obituary.html), [second](https://erbgood.com/tribute/details/18146/Jim-Goodyear/obituary.html), [third](https://erbgood.com/tribute/details/18330/Tom-Foster/obituary.html)), read as search summaries, put visitation on the day before the service at 14:00 to 16:00 and either 18:00 to 20:00 or 19:00 to 21:00, with services at 10:00 or 11:00. Take the pattern only, never a real name or wording.
- Waterloo Regional Police releases of [15 September 2025](https://wrps.ca/news/waterloo-regional-police-investigating-homicide-kitchener-residence) and [17 November 2025](https://wrps.ca/news/police-continue-investigate-after-individual-located-deceased-kitchener) show calls at about 09:30 and 12:50 and releases at 14:08 and 16:37. Both give age and city but no name, and mention a canvass. The gaps are 278 and 227 minutes. Take a first release after 240 minutes and the withheld name.
- [Residential Tenancies Act, 2006, section 91](https://ontariolandlordhelp.ca/rta/s-91), read 24 December 2026, ends a sole tenant's tenancy 30 days after the death. Until then the landlord must keep the belongings and let family in. Take both rules.
- [Bereavement leave in the Ontario employment standards manual](https://www.ontario.ca/document/employment-standard-act-policy-and-interpretation-manual/part-xiv-leaves-absence), read as a search summary on 24 December 2026, gives up to 2 unpaid days per calendar year after 2 weeks of work, for a spouse, parent, child, grandparent, grandchild, sibling or dependent relative. Take both.
- [Succession Law Reform Act, R.S.O. 1990, c. S.26, Part II](https://www.ontario.ca/laws/statute/90s26), read as a search summary on 24 December 2026, gives a spouse the first $350,000 and half of the rest beside one child or a third beside more. Then come children, parents and siblings. Take the shares.
- [Deaths, 2024, Statistics Canada](https://www150.statcan.gc.ca/n1/en/daily-quotidien/260113/dq260113b-eng.pdf?st=GcPVlUPd), 13 January 2026, gives 7.9 deaths per 1,000 people. Take it for the load test only.
- [The humane society's surrender page](https://kwsphumane.ca/services/surrender) and the [Waterloo pet licence page](https://waterloo.docupet.com/en_CA/licensing), read as search summaries on 24 December 2026, describe surrender by appointment and at most 3 dogs per home, as in Kitchener. Take both.
- [Direction](../direction.md), [relationships](relationships.md), [housing registry](housing-registry.md), [employers and workplaces](employers-and-workplaces.md), [moods and emotions](moods-and-emotions.md) and [damage model](damage-model.md), with their code where it exists, were read on 24 December 2026.

## Player experience

Nora is dead. You do not get a message box about it. The next time you walk up Lester Street her place beside the glass doors is empty, and pressing E there does nothing. Bea finishes her shift, goes straight home and stays in.

If Nora was your friend, Ivo texts you the next day after work. "Nora died yesterday. I wanted you to hear it from me." Two days after her death the obituary is up with the time of the service, and he texts again to ask if you can come. On the day, the people who knew her are at the funeral. Her dog, if she had one, walks the same path with someone else.

If you killed her, nobody knows by magic. A witness who saw your face can name you. A witness who heard a shout cannot. Police ask questions at nearby doors and the first news story says only that a 28-year-old woman was found. If your name comes out, her friends turn against you and you are not invited. If not, you may get Ivo's text like anyone else.

There is no morality score, sad music, cutscene, grief meter or prompt to pay respects. The player never has to attend and never loses control.

## Behaviour and numbers

All instants are absolute world minutes on the game clock. A day offset means a calendar day in Toronto. T0 is the minute of death. F0 is the minute the body is found. Where a wall-clock time falls in a spring gap, use the clock's own `boundary` result.

### Which deaths count

One case opens for every resident whose `death` is set, whatever set it. The case ID is `death/` plus the resident ID, so one person has only one case. The player, who cannot die, and animals never open one.

Read the manner once, when the case opens, from the last blow in the damage model. Use the first row that matches.

|Manner|Test|
|---|---|
|natural|a registered natural report names this incident|
|collision|the cause is `impact` and the actor starts with `cars:` or `transit:`, or is `vehicle`|
|suspicious|the actor is the player or another resident, for any other cause, including a thrown object, which is also `impact`|
|accident|any other actor, such as the environment or the person, for example a fall, fire, glass or lost breath|
|undetermined|no last blow can be read|

A shove off a ledge is `landing` with a person as actor, so it is suspicious. A slip with no other actor is an accident. Vehicle contacts never name a driver: with the player driving the actor is still `cars:N`, and only the `mine` flag given to `city.collision` knows it. Undetermined follows the accident timetable. The manner is the world's truth, which the police file does not start with.

Nothing in the game causes a natural death yet. This item supplies `reportNatural`, and later items decide who and when. The report submits one `explicit` dose of 200 damage points to the `systemic` zone with the environment as actor. Full health is 20 × stamina, so 60, 80 or 100 points. Because 200 is over the damage model's instant limit of 120, the person is dead at once instead of critical for 10 minutes. The damage model refuses an unknown body and an unbound producer. First bind this producer with `bindOwner`, and when `hasBody` is false call `registerBody` with key `resident:` plus the ID, owner and kind `resident`, and that maximum. The death is committed in the damage model's next `update`, which needs a frame longer than 0 seconds. This keeps one route to death.

### Being found

|Situation at T0|F0|
|---|---|
|a living person perceived the sample this item emits at the death, or was a forced witness|T0|
|the body lies outdoors or in an open public room, unseen|T0 + 30 minutes from 07:00 up to 23:00, otherwise the next 07:00|
|at home with others living there|the first minute a living household member is at home and awake, at latest T0 + 1,440 minutes|
|at work, unseen|T0 + 60 minutes while the place is open, otherwise its next opening|
|alone at home|120 minutes after the start of the first missed shift, at latest T0 + 2,880 minutes|
|off the map or place unknown|T0|

The delays and the 07:00 and 23:00 bounds are chosen. Someone who sees the body earlier than planned moves F0 to that minute and never back.

Perception has no event for a fall, an illness or a corpse. So this item emits one sample at the death and probes again each game minute while an unfound body is loaded, with a motion point 0.25 m above the floor under it. Leave out the actor, because perception accepts only the player or a registered resident there. Motion is seen within 4 + 36q metres, at most 40, where q is light × visibility × weather × transmission, and inside a field of 55 degrees each side and 45 up and down. Walls, closed doors and floors block it. Building glass blocks it too today, because the live scene labels every barrier `wall`. Only car windows count as clear. Light reads 0 on a floor that is not the active room, so a body there is seen only within 4 m.

A body does not stay in the world today. Once the death is committed, `resident-model/sources.ts` hides the figure and the crowd drops it, unless the physics fall owns it, and no pose is saved. Milestone 1 therefore saves the body's place, floor, heading and lying pose, and draws the person's own model there until it is collected. It leaves the world at the first update after F0 + 90 minutes, or F0 + 360 minutes for a suspicious death or collision, when it is outside the player's view and more than 60 m away. Both times are chosen. There is no upper limit while the player stays near. Once incident-scenes or paramedic-response sends a crew, that crew removes the body instead. An unloaded place counts as out of view.

### Who is told, and when

Take the ties from the relationships snapshot frozen at T0. Use the first row that matches each living person.

|Group|Who|Feeling scale|
|---|---|---|
|close family|label `partners` or `parentOf`, a grandparent or grandchild in the household, a person who shares a parent, or a partnership agreed in play|1.0|
|close friend|stage was close friend|0.8|
|friend|stage was friend, label `friend`, or any other member of the same household|0.6|
|others|acquaintances with familiarity 5 or more, and workmates|0|

Use the label first. A tie from the town data starts at familiarity 1 with liking and trust 0, and its starting credit is cleared after 10,080 minutes, so an old friend such as Ivo then reads as `stranger`. The stage also tests rival before partner. A partnership agreed in play has no label and is found in `relationships.save().rows`. `contacts` lists only ties going out from a person, so read the dead person's view of the player with `read(dead, 'player')`.

Halve the scale for close family who regarded the dead person as a rival. Leave out a rival who is not family. A person with scale 0 hears the news and can attend, but does not grieve. Scales are chosen.

A person who was there knows at T0. Close family and everyone in the household are told at F0 + 120 minutes, which is chosen and falls before the first news release. Friends are told 180 minutes after that. If this lands outside 08:00 to 21:00, they are told at the next 09:00. Workmates and the employer are told with the friends. Other acquaintances learn from the obituary. With no close family or household, tell the first friend 180 minutes before the others, as the family contact below.

Telling is an event between two named people. The first person told in each group tells the next. If they are unreachable, use the next living close family member by resident ID, then an unnamed officer or hospital worker.

The player is told by text if they were at the friend or close friend stage from the dead person's side, or have a mourner who is at least a friend and has their number. Publish it at the friends' instant from the highest-ranked such mourner. Messaging then holds it while the sender is at work or asleep, or outside 07:00 to 23:00, so work the wording out from the day it is sent. Send nothing if the player is the publicly named suspect, or that mourner saw them do it. With no working phone the message is stored under the normal phone rules.

### Grief

At the moment each person is told, send moods-and-emotions one `bereaved` event with the scale above. The feeling is that item's own row: sad 0.90, fading over 120 hours. The starting strengths are 0.90, 0.72 and 0.54, and 0.45 for a halved family tie. Never send a cause.

A bereaved person's day changes as follows.

|When|Close family|Close friend or friend|
|---|---|---|
|minute told|leave the current shift or outing and go home|finish the shift, then go home|
|until the funeral ends|no optional outings|no optional outings on the day told|
|18:00 on the day after they are told|receive one visit of 60 minutes|the nearest one able to come makes the visit|
|funeral end to day 30 after it|every second optional outing is dropped|normal|
|days 7 and 30 after the funeral, and each anniversary of the death|30 minutes at the grave at 14:00|none|

Work, school, meals, sleep, childcare and urgent errands continue. Optional means the planner's own class for pleasure shopping, recreation and social visits. The pattern is chosen. Count outings from the funeral: the first is dropped and the second kept.

Close family with a job take bereavement leave as the law allows: 2 unpaid days in a calendar year, after 14 days in the job. Use one for the first shift that starts after they are told and one for a shift overlapping the funeral or reception. If no shift overlaps, use it on the next shift. If only one day is left, keep it for the funeral. Friends attend if they are off, or if the employer grants the absence. Until the employers item exists it is always granted, and everybody counts as past 14 days, because the data has no hiring date. Its shifts repeat every day. Each absence goes to the employer as an ordinary uncovered shift.

For each chore and lift the dead person did, give the planner one replacement request, with the household's surviving adults as candidates.

### Obituary and funeral

Count calendar days from the date of F0.

|Manner|Release of the body|Obituary|Visitation|Funeral|
|---|---|---|---|---|
|natural|day 1|day 2, 09:00|day 3|day 4, 11:00|
|accident, collision, undetermined|day 3|day 4, 09:00|day 5|day 6, 11:00|
|suspicious|day 5|day 6, 09:00|day 7|day 8, 11:00|

Release on day 1 and 3 and the funeral on day 4 come from the references. The other gaps are chosen. Visitation is at 14:00 to 16:00 and 18:00 to 20:00, following the obituaries.

Each venue has two service slots a day, 11:00 and 14:00. Choose the venue in the dead person's home city with the fewest bookings that day, then the lowest venue ID. If both slots in that city are full, try the other city. If that is full too, move to the next day. Move any funeral that falls on a Sunday, or on Christmas Day, New Year's Day or Good Friday in the clock's own `holidays`, to the next day, and move its visitation with it. Today's town data records no home city. Until housing-registry gives one, a home without a city counts as Waterloo. After 14 days without a slot, hold a graveside service at 11:00 on the 15th day, which needs no room. Two slots, the closed days and the limit are chosen. Write the obituary after the booking.

The service and the reception after it last 60 minutes each, which is chosen. Burial follows the service, and the grave record names the nearest open cemetery to the home.

Every close family member and friend who can travel attends the funeral. Injured, jailed and unreachable people do not. Someone with scale 0 attends when a fixed draw from the case and person IDs is below 0.25. Family attend both visitation sessions and friends the later one. The list stops at 120 people, close family first, then by scale and ID. Both numbers are chosen. Leave out the publicly named suspect.

The player may walk in during the published hours, invited or not. Anyone there who knows they are the killer reacts under their own fight or flight rules.

A person with no mourners still gets a notice and a graveside service at the same time, with staff alone.

The obituary has the name, age, home city, up to four close family names, the job, the date of death and the service times. It never states a cause, and prints no family names for someone under 18. It is one record with a stable ID.

### The job

When the employer is told, send one `end` command per job with the reason `death`. The employers item then ends the contract, pays work already done and opens the post in one step. Until then the post is an uncovered shift. If a colleague saw the death, or the person was found at work, the employer is told at F0. Send the command once, even after a reload. Never pick the replacement here.

A post held by one person alone, such as a counter with one worker, stays shut until the employer finds relief. The new worker never takes the dead person's ID, name, memories or contacts.

### The home and what was in it

Choose the person who settles matters, called the executor: the first living adult among partner, children, parents, siblings and then a close friend with at least 4 trust points. Break ties by the lower resident ID. With nobody, a public trustee with no body acts.

|Who lived there|What happens|
|---|---|
|another adult with a right to be there|They stay. An owned share passes to the partner, or else to the heirs. The dead person's own things leave 14 days after the funeral.|
|one tenant alone|Things are removed 7 days after the funeral at 10:00, or 1 day before the tenancy ends if that is sooner. The tenancy ends at T0 + 43,200 minutes, which is 30 days. The home is then vacant and lettable.|
|one owner alone|Things are removed 21 days after the funeral at 10:00. Title passes at T0 + 129,600 minutes, which is 90 days.|
|one student in a residence room|Things are removed 7 days after the funeral and the room goes back to the residence then.|
|only children besides|The children move first, as below. The home then follows the row for one tenant or one owner.|

Only the 30 days is law. The other delays are chosen.

At title transfer an adult heir who rents moves in with their whole household if the home has enough bedrooms under the housing rules. Of several, use the first in executor order. If nobody qualifies, the home goes to property-sales as a vacant estate sale. Other people's leases survive.

Until the home is emptied, only people with their own right, the executor and officers with a file open may enter. Its lights and heating follow no routine. Nobody new moves in before both the emptying and the end of the tenancy.

Things and money pass as follows. No resident holds an economy account today: `wallet` answers `missing`, and the Lester balances sit in the household save. With no account, record the money step as not needed. Otherwise pay due bills from the dead person's accounts, oldest first, until they are gone or the money is. Write off the rest. Let E be the cents left. With a partner and no child, the partner takes E. With both, let P be min(E, 35,000,000) and R be E − P. Beside one child the partner takes P plus floor(R / 2). Beside two or more they take P plus floor(R / 3). Children share the remainder of R equally, and any odd cents go to the partner. Without a partner, split E equally among children, or parents, or siblings, with odd cents to the lowest ID. With nobody, it goes to the province's account.

The town data does not say who is married, so every recorded partner counts as a spouse, which is chosen. Objects go to the first heir in executor order. Other people's things go back to them. Evidence stays with the police until the file closes. A car stays if a surviving member may drive it. Otherwise it passes, undriven, with the objects.

At E = 50,000,000 with two children, R is 15,000,000, so the partner takes 40,000,000 and each child 5,000,000. Check 13 has the odd-cent cases.

### Children and dogs

A person under 18 is never left as the only occupant overnight. If no adult remains in the household, settle where they go at F0 + 240 minutes: an adult close relative in another home, then an adult who was the dead person's close friend with at least 4 trust points and has a spare bedroom, then foster carers outside the map. A child in foster care has moved away, but still attends the funeral. Until then a neighbour or officer stays with them. In the town data 46 households have exactly one adult with children, holding 65 children, and no child has a recorded parent elsewhere.

A dog belongs to a keeper, whoever is walking it. If its owner dies on a walk, it waits beside the body, unhurt, until F0. The game draws a dog only beside a drawn walker, so Milestone 5 adds this waiting dog. At F0 + 240 minutes it goes to the first person who will take it:

1. an adult in the same household,
2. an adult close relative,
3. an adult who was a close friend or friend, highest trust first,
4. the humane society.

A new home may have at most 3 dogs after the move. Break ties by the lower resident ID. Skip a person with a recorded fear or dislike of dogs. Someone in rows 1 to 3 keeps the dog for good. At the society the animal-services item runs adoption. Until that exists, on day 14 at 10:00 the dog goes to the adult homeowner with fewer than 3 dogs who has the lowest fixed draw from dog and person IDs. Fourteen days is chosen. The dog keeps its name, age, health, injuries and own identity throughout.

### Police

Every manner except natural opens one file at F0 and one call to emergency-dispatch. The file holds only the place, the finding time, the injuries by type, objects left there and accounts from people who perceived something. Never copy the actor from the damage model into it. The manner in the file begins as `unexplained` and changes to the true class at the release of the body, when the autopsy is done.

|Time|Step|
|---|---|
|F0|officers called, close people treated as witnesses|
|F0 + 240 minutes|first release: age, city, area and that the death is being investigated, with no name|
|10:00 on the day after F0|canvass of homes within 150 m of the scene|
|release of the body|manner known, and an accident closes unless an account contradicts it|
|obituary|the name becomes public|
|day 30 at 17:00|a suspicious death or collision with no named suspect goes cold|

The 150 m radius and 30 days are chosen. In the canvass each person tells only what their own memory holds.

A suspect is named only when suspect-identification links an account, plate, recording or object to a person. That item and criminal-investigations own the search, warrant and arrest. When a name is made public, submit one betrayal outcome from each mourner towards the suspect, which subtracts 6 liking, takes trust to at most −3 and so makes a rival. A mourner who saw the act gets it then instead, once. It is one `apply` row with kind `betrayal`, the suspect as `actor`, the mourner as `subject`, the current minute, a receipt, a fact, unique `evidence` and `identified: true`. If the name is withdrawn, send a `retract` row with the same evidence and actor, observed by that mourner.

`CityState.incident` already records a `Fatal collision` with a 160 dollar fine when the player drives, and lowers each witness's trust. It uses numeric city IDs, so the Lester four cannot be its witnesses. Never add a second fine.

New evidence reopens a cold file at once. No file ever blocks the funeral, home, job or dog.

## States and edge cases

### The life of a case

The steps are opened, found, told, released, published, visitation, funeral, emptied, passed on and closed. Each has a planned minute and at most one receipt. Police and dog steps run beside them. A case closes when every step has a receipt or is not needed. A late step runs at once and keeps its planned minute. Steps due in the same minute run in the order listed, then by case ID.

- **Several deaths.** Two people from one household have two cases. Someone who dies leaves every open list at that minute. If an executor, new keeper or heir dies, choose the next. What they already received belongs to their own case. A couple who die within one minute leave nothing to each other.
- **A mourner far away.** The same clock applies without them being loaded. If the player is watching when the news arrives, they stop, then walk home.
- **Mourner cannot reach the funeral.** They arrive late. After the end time they are recorded as missed, without blame.
- **Critical, then saved.** Nothing opens before the state is dead, so a rescue leaves no trace here.
- **Skipping time.** Join the game clock's transaction. Inside it change only this item's own draft, handling due steps in time order, including those created in the same skip. Resident-model follows the clock after the transaction, so commits to other owners go out in time order from the clock listener or the next `update`. They carry the planned minute in their value, because resident-model stamps the minute the skip ended. A 30-day skip and 30 separate days give the same record here.
- **Stop and restart.** Save after each step. On start compare each owner's receipt and repeat only a request without one, with the same serial.
- **Partial failure.** Every owner is a separate commit. If housing refuses, jobs and the funeral go on. Retry that request at the next step and at each new day, at most once per 1,440 minutes. After 7 refusals (chosen) mark it `stuck` for the development report and keep the home locked.
- **Late answers.** A venue, route or home quote that arrives after its case has moved on is dropped by revision. A cancelled setup registers no listener.
- **Old saves.** On first start read every resident row that has a death and no case. If the death is at most 30 days old, open a case with the real T0 and run overdue steps silently, without texts. Record older ones as closed.
- **Storage failure.** With the save pending the case runs from memory and is written later. A protected or newer save gives an empty `ctx.saved` and later writes are dropped without an error. Read the status from `ctx.get('save-state').snapshot(id)`. On `newer`, `corrupt`, `unsupported` or `migration-failed` open no cases and report it.
- **An error at startup or in a frame.** A setup that throws stops every feature and the map, and an `update` that throws releases this feature and its dependants until reload. Catch every refusal from another owner and keep it as a retry.
- **Missing body or place.** A death with no pose uses the home as its place, then the city hall area of the home city.
- **A dead person's phone and plans.** The phone network, messages and calendar already close these.
- **The Lester errands.** If Nora or Ivo dies, close the open pickup as abandoned, put the books in Nora's estate or back with her, and remove its prompts. The player is not blamed. Do this before the clock moves. Today `householdLink` commits to Nora's and Ivo's rows whenever the books change phase, resident-model refuses the dead, and the error is thrown out of the neighbours' `update` and `save`. An open offer changes phase by itself at 17:07.
- **Player still talking to someone.** News waits until the panel closes.

### What a dead person must never do

They must not answer, text, call, work, walk, drive, sleep at home, attend an event, be chosen by a crowd slot, vouch, vote on a plan or be hired. Existing code guards the person row, encounters, phones, plans and events. This item filters the lists that still contain the dead: household members, `at()` lookups, work assignments, vehicle permits and crowd slots. A new walker in the same path slot is a new person.

Other people keep their memories of the dead person, and use the past tense. A provider that asks for a living person gets `deceased`, never a default stranger.

## Interfaces

Put the game code in `src/things/resident-death-and-aftermath/`: `index.ts` for cases and the timetable, `mourners.ts` for ties and grief, `estate.ts` for homes, objects and money, `dogs.ts` for keepers, `inquiry.ts` for the police file and `thing.ts` for setup. Put the driver in `tools/things/resident-death-and-aftermath/check.mjs`, run as `check.mjs N ../proof`, and unit tests in `tests/resident-death-and-aftermath.test.mjs`. There are no assets.

Put `resident-model`, `relationships`, `damage-model`, `game-clock`, `save-state`, `perception`, `inventory-and-ownership`, `economy`, `messaging-backend` and `reputation-and-gossip` in `requires`. All exist, and none requires this item. There are no optional services: `ctx.get` throws for an ID that is not in `requires`, and a required ID that is not in the catalogue stops startup. So never name an unbuilt item there. Once built, it requires this item and calls `attach(kind, adapter)`. The kinds are `moods`, `planner`, `employers`, `housing`, `venues`, `cemeteries`, `dispatch`, `inquiry`, `news` and `animals`. An unknown kind or a second adapter of one kind throws. Detaching restores the fallback below.

### Public service

Every write carries a producer, the next positive serial and the expected revision, and returns committed, duplicate, stale, invalid, unavailable or disposed.

- `case(person)` returns a frozen public view: the steps, dates, venue, grave, obituary ID and publicly known manner, never `truth`.
- `mourners(person)` returns the IDs, groups, told minutes and attendance.
- `line(person)` returns the quiet or wary greeting, or nothing.
- `grieving(person)` returns the dead people this resident mourns, with the group and days since.
- `reportNatural({person, instant, cause, place, source})` records an illness or old age and sends the dose.
- `obituary(id)` and `obituaries(from, until, city)` return published records only.
- `book(case, venue, start)` lets a funeral venue confirm or replace a slot before the obituary is published.
- `dog(key)` returns the keeper. `rehome(key, keeper, serial)` lets animal-services finish an adoption.
- `file(case)` returns the police file to registered police owners. They alone call `addEvidence`, `nameSuspect`, `withdraw` and `closeFile`.
- `attach(kind, adapter)` returns its release.
- `subscribe(filter, listener)` reports opened, found, told, published, funeral started, funeral ended, home emptied, home passed on, dog moved, file changed and closed. A listener that throws is isolated. Listeners run in turn from `update`, never inside another owner's commit, so a slow one delays only that frame.

### What is saved

Use one version 1 record: the cursor, open cases with their frozen ties and the told and attended marks, venue bookings, dog keepers, receipts and a compact list of closed cases. An open case may take at most 1,000 characters and a closed one 160. One year after the death keep only the ID, cemetery and plot, at most 40 characters. The resident row keeps the death for good. A closed case still produces grave visits. While a body lies in the world, also save its place, floor, heading and pose. The character limits are chosen. Each checkpoint rewrites the whole record in browser storage, at the key `waterloo.thing.1.resident-death-and-aftermath`, so first measure how long that takes and whether it fits beside the other saves.

Write nothing to the dead person's own row. Resident-model refuses any change once `death` is set. For each living mourner commit `{kind: 'fact', id, provider, key, version: 1, value}`, with this item as provider and producer, the key `bereavement/` plus the dead person's ID and the value `{told, group, leave, attended}`. The version is the format's, so it stays 1. Being told is one `{kind: 'observation', id, subject, actor, source, channel, event: 'death', place, outcome, objects: []}`, where `subject` is the dead person, `source` the teller, `actor` null and `channel` `retelling`.

### Services used, and what happens without them

"Without it" means before its adapter is attached. Rows marked built are in `requires` and always present.

|Service|Use|Without it|
|---|---|---|
|resident-model|death event, `get`, `household`, `commit`, facts|built|
|damage-model|`readBody('resident:' + id).last` for cause and actor, `bindOwner`, `registerBody` and `applyBatch` for natural deaths|built|
|relationships|`contacts` and `read` of the frozen snapshot, `apply`|built|
|game-clock|`participate`, `subscribe`, `boundary`, holidays|built|
|perception|one emitted sample per death and per body probe|built|
|moods-and-emotions|`feel(id, 'bereaved', {instant, scale})`|the facts and routines still change, speech uses the quiet line|
|daily-routine-planner|`register` as a provider of absences, visits, visitation and funeral|commit `activity` changes for the current minute through resident-model|
|employers-and-workplaces|`assignments`, absence, `commit` of kind `end`|a list of ended jobs and pending commands here; a job is the person's `shift` and `work` fields, and `neighbours.ts` places Bea at the shop from them|
|housing-registry|`home`, `owned`, `occupants`, `commit` of vacate, sell and change terms|the decision is saved here as pending, and sent once when it attaches|
|inventory-and-ownership|a new `inherit` operation|built; until Milestone 4 adds `inherit`, objects stay with the dead owner, locked|
|economy|a transfer from the dead person's accounts, authorised by the case|built; with no account the step is not needed|
|funeral-homes|the venue and its rooms|an off-map venue key from Coverage. This item keeps the bookings, because the events calendar can only amend sessions it already has|
|messaging-backend|`attach` as a topic source, with a new topic kind `bereavement`|built; no text until Milestone 2 adds the kind|
|news-outlets|obituary and police releases|the record can be read by its ID. Reputation-and-gossip cannot carry it: its spoken story is only the station shove, and its group news takes a fixed list of acts an author saw|
|emergency-dispatch, criminal-investigations|the call and the search|`CityState.incident` keeps its present fine and witnesses, and the file runs its own steps|
|dog-ownership-life, animal-services|walks and adoption|the swap described below|

Every row not marked built has no code today. When housing or employers attaches, send the pending commands in time order with their original effective minutes. Read that owner's revision again before each one. If it refuses a past minute, send the current minute and keep both.

### Changes to existing code

- `resident-model/index.ts` keeps its rules. Commits are refused while it is notifying, so the listener only queues a case and `update` acts on it. `household(id).members` still includes the dead. Add a `living(id)` reader and move callers that choose a person to it.
- `damage-model/population.ts` stays the only writer of the death change. Its `dead` set must also learn of deaths committed by another producer in the same session. Today it reads these only at startup.
- `inventory-and-ownership/rights.ts` and `index.ts` get `inherit`, accepted from this producer alone with the case ID as receipt. Today `give` works only when the actor is the owner. Move a container and its contents in the same request. Existing receipts replay unchanged.
- `economy/thing.ts` accepts a transfer today only when the payer is the actor. Add a case checker, registered by this item at setup, that allows debits only from a dead owner's accounts.
- `messaging-backend/topics.ts` gets the `bereavement` kind with details `died` and `service` in `Detail`, `validFact`, `due`, `priority`, `opening` and `answer`. `state.ts` gets its intent and purposes, and `voice.ts` its lines: 3 styles × 4 variants for each purpose. It ranks after cancellations, now 0, and before shifts, now 1, so shifts and everything after them move up by one. Message bodies are stored in English and not localized.
- `resident-model/sources.ts` leaves an uncollected body to this item, hides a collected one and refuses the dead person's crowd slot. `resident-model/live.ts` skips a dead Nora or Ivo in `householdLink`, and a dead person in `responseLink`. `neighbours.ts` and `household.ts` close the pickup, hide the Lester actor, keep it out of `walkers`, and read this item's absences for the other three.
- `connections.ts` `talk` shows `line(person)` in place of its usual greeting, except where it already gives the wary one.
- `care.ts` keeps the owner and handler of each pet as saved fields. `cover`, `take`, `vet`, `finishing` and `assign` all name `Mina` directly today, and so does the stock owner in `inventory-and-ownership/providers.ts`. All must read the fields. Fern and Moss belong to Mina, who shares a home with Jules. If Mina dies both dogs go to Jules and the open walking request closes. If both die, use the next choice.
- `dog-walk.ts` already swaps the `tag` of two walkers so an established pair keeps its people. Use the same swap for an unowned walking dog: the new keeper's tag moves onto the dog's path and the dead person's tag onto the keeper's old path, where it is unavailable. Choose the nearest living walker without a dog, measured between path starts, then the lower tag. That swap happens only in the `DogWalks` constructor. Reapply saved swaps after it, and whenever paths are rebuilt, but never before `dogRoutes`, which chooses the dogs from `companionSeed` or else the tag. The dog's key uses `companionSeed`, or the path when there is none, so its health does not move.

Keep these passing: `tests/resident-model.test.mjs`, `damage-model.test.mjs`, `relationships.test.mjs`, `inventory-and-ownership.test.mjs`, `dog-walk.test.mjs`, `pet-care.test.mjs`, `park-dogs.test.mjs`, `household.test.mjs`, `home-life.test.mjs`, all in `tests/`, then under `src/things/` `damage-model/population.test.mjs`, `economy/ledger.test.mjs` and `messaging-backend/messaging.test.mjs`, and the browser drivers `tools/things/{messaging-backend,economy,relationships,resident-model}/check.mjs`. The save keys `waterloo.city.1` and `waterloo.households.v1` do not change shape.

### Hooks for later items

- erb-good-funeral-home and funeral-homes register a venue key, rooms and capacity, call `book` and read `mourners`.
- waterloo-cemeteries registers cemeteries and plots, and shows graves and visits.
- social-funerals draws the visitation and service, with eulogies, seating and talk. processions-and-convoys and the hearse item (limousines-party-buses-and-hearses) take the route from venue to grave.
- occasion-wear and wardrobe-generator read the attendance. news-outlets, local-news-outlet and in-game-web show obituaries and police releases.
- job-search-and-hiring reads the vacancy, and rental-market-and-leases and property-sales-and-mortgages the home, from their owners.
- grudges-and-revenge and victim-aftermath-and-retaliation read blame from relationships.
- insurance and vehicle-registry-and-plates subscribe to `home passed on` for policies and cars.

### Test controls

With `?qa` on a loopback address, `walk.aftermath` supplies `die(id, {manner, actor, cause, place, witnesses, identified})`, which sends one real 200-point dose, `natural(id, {place, witnesses, found})`, `advanceTo(minute)`, `case(id)`, `truth(id)`, `trace()`, `draw(name, value)` for the attendance and adoption draws, `shift(id, days, start, end, hired)`, `outings(id, count)`, `home(id, {city, x, z})`, `pet(id, count)`, `account(id, cents)`, `bond(a, b, {F, L, T, phone, label})`, `place(id, x, z, yaw)` to stand a resident there as a perceiver, `pane(x, z, yaw, layer)` for one test barrier labelled `wall` or `clear`, `fault(owner, count)` to refuse requests, `clone(count)` for the load test and `reset()`. All are new and QA only. Each milestone adds the ones its checks use.

A forced witness counts as having perceived the death, whatever stands between. `die` and `natural` step two frames of 1/60 s after the dose, because `walk.update(0, true)` never runs a feature's `update`: the first commits the death and the second lets the figure update. `advanceTo` needs `walk.clockQA.live()` first, since the harness pins the visible time. It then calls the clock's `skip` with a unique ID and steps two frames. `fault`, `bond`, `shift`, `home`, `pet`, `account` and `outings` act on isolated copies of the other owner, saved under a QA key so a reload in a check keeps them. `reset()` clears that key.
## Coverage

The rules apply to every registered resident of both cities, on or off the map. The current town has 2,493 people in 1,000 households, 613 owning and 387 renting, and 1,200 people have shifts. Of the 260 who live alone, 159 own, 193 have a car and none has a recorded tie. Only two ties, Ivo and Maya with Nora, join different households.

Only two homes are placed on the map, 318 and 308 Lester Street, with four residents. The other 998 households follow the same timetable off the map.

Register six venue keys from the wishlist's count of funeral homes: four in Waterloo, one of them the landmark at 171 King Street South, and two in Kitchener. Until each is built its key has a city, a name slot and no door, and mourners there count as away. Cemeteries work the same way.

At full size take 440,500 people, the figure resident-model uses. At 7.9 deaths per 1,000 a year that is 440,500 × 0.0079 = 3,480 deaths, or 9.5 a day. Six venues with two slots give 12 services a day. With Sundays closed the average is 12 × 6 / 7 = 10.3, so the slots hold the load.

People off the map, in residence rooms, without a home or from other cities all open cases. A person without a home skips the home steps. A visitor's case ends at the release of the body.

## Art direction

This item adds no new art: 0 new textures and 0 downloaded bytes. It draws an uncollected body and a waiting dog with models the game already loads. With neither it adds 0 triangles and 0 draw calls. The cost of one body has not been measured. Record it at Milestone 1.

Text is plain and short. Say "Nora died yesterday." Avoid euphemism, jokes, religious claims and advice. The quiet greeting is "Hi. Sorry, it's been a hard week." `line(person)` returns it, or a wary line for someone who blames the player. Today the player can greet only Nora on Lester Street and people in `crowd.selected`, so Milestone 2 uses it in the crowd greeting, and Ivo, Maya and Bea wait for a later item. Never show a real funeral home's logo, obituary or person's name.

## Milestones

```json
[
  {
    "title": "Open one case and keep the dead gone",
    "goal": "Guard the Lester errand, classify every death, emit it to perception, keep and draw the body until it is removed out of view, filter the dead from living lists, accept natural reports, and restore the case after a reload or an old save."
  },
  {
    "title": "Tell people and change their days",
    "goal": "Work out mourners from the frozen ties, tell each group in order, send the grief, text the player when eligible, and apply leave, visits, dropped outings and replacement care."
  },
  {
    "title": "Publish the obituary and hold the funeral",
    "goal": "Set the release, book a venue, publish one true obituary, bring the right mourners to the visitation and service, and record the burial and grave visits."
  },
  {
    "title": "Open the job and pass on the home",
    "goal": "End each job once, choose the executor, settle tenancies, titles, belongings, cars and money, and send pending commands when housing or employers is missing or refuses."
  },
  {
    "title": "Find care for children and dogs",
    "goal": "Never leave a child alone, draw a dog waiting beside its owner's body, move each dog to a keeper within the limit of three, and keep its path, identity and health."
  },
  {
    "title": "Investigate and cover both cities",
    "goal": "Run police files from admissible evidence alone, turn mourners against a named killer, connect the remaining consumers, and prove the rules and speed at two-city size."
  }
]
```

## Acceptance checks

These checks were traced in code and data. None has been run, and none can be today, because the item and `walk.aftermath` do not exist. Each is ready when its own milestone is delivered. Where one names housing, employers, planner, moods, dispatch or animal services, it uses a recording test adapter given to `attach`, which stores each command and returns a receipt. A builder runs them on Ralph, the Apple silicon Mac mini.

**Common setup L.** Start desktop Chrome on Metal at 960 × 540 pixels, device scale 1, with empty storage and `?qa`. Use the capture harness with a case whose `when` is `2026-09-17T17:03:00-04:00`, `seed` 12345, `sky` `Clear` and `pose` `[461.62, -688.55, -0.32, 0.17]`. Do not replace `Date.now` alone. That is Thursday, absolute minute U = 29,827,983. Wait for `body.ready`, `walk.things.ready`, the Lester actors and zero loading opacity. Call `walk.freeze()` and `walk.clockQA.live()`, set the chase distance to 2.7 m and await `walk.streaming.drain()`. Then call `walk.update(0, true)` and `walk.render()`. In every check await `walk.go` and then the same `drain`. "Return to L" means `walk.go` with that pose. Nora stands at (462.8, 11.44325, −689.15), 1.324 m away. Ivo works until 17:10 and is not drawn at 17:03, so where he is a witness he is a forced one. No key is held unless named. The wide camera is at (459, 15.22875, −685), looking at (462.8, 12.42875, −689.15), with a 72 degree vertical field.

Inputs through `walk.aftermath` run at second 0 in the written order, and the frames they step are the ones under Test controls. `advanceTo` runs the real clock transaction. Exact numbers mean exact integers.

1. **Milestone 1, player camera.** At L capture Nora, then call `die('p0003', {manner: 'accident', witnesses: ['p0001']})`. Expect the state dead at U with one event, one case `death/p0003` and F0 = U. Her body lies at her place and is still drawn after both frames. Go to `walk.go(388.976, 421.801, 1.5708, 0.2)`, more than 60 m away, and advance to U + 89. The body record remains. At U + 90 it is collected. Return to L. The normal view shows no Nora. Press and release E for 0.1 s. Expect no greeting, no panel and no new meeting. Repeat with the books offered and unanswered, and step past 17:07. Expect no thrown error, the errand abandoned and the other features still updating. Repeat that with Ivo dead instead.
2. **Milestone 1, wide view.** Repeat check 1 but stay at L and look from the wide camera at U + 90, U + 360 and U + 1,440. The body is still there each time because the player is within 60 m. Move 61 m away with it out of view and step one frame of 1/60 s. Expect it gone, never vanishing on screen. Reload, return to L and expect the wide view empty, the same case and no second death event.
3. **Milestone 1, edge case: manner and finding.** In fresh resets kill p0039 with each of: player and `fist`, player and `landing`, environment and `landing`, `cars:1` and `impact`, player and `impact`, `natural`, and an unreadable last blow. Expect suspicious, suspicious, accident, collision, suspicious, natural and undetermined. For an unseen outdoor accident at 22:59 expect F0 at 23:29, and at 23:00 expect 07:00 the next day. For the sight rule kill Nora at L in daylight with no forced witness. Place Bea 6 m away, facing her, as the only registered perceiver. Expect T0. Put `pane` with the layer `wall` between them and expect the unseen rule. Use the layer `clear` and expect T0. With real glass between them expect the unseen rule until perception labels glass. Alone at home with no shift expect T0 + 2,880. Submit each death twice and expect one case.
4. **Milestone 1, edge case: old saves.** Restore a save with two dead residents and no cases, one dead for 43,200 minutes and one for 43,201. Expect one open case and one closed case, and no text to the player. With the store denied, expect the case to run in memory and be written once storage returns.
5. **Milestone 2, player camera.** At L call `bond` so that the player and Ivo, p0001, are friends with F 2, L 3 and T 1 each way and share phone numbers. Give the player a charged phone and open its client only when told. Call `natural('p0003', {witnesses: ['p0001']})`. Nora's ties are Bea as housemate and Ivo and Maya as friends. Expect Ivo to know at U. Bea is told at U + 120, 19:03. Three hours later is 22:03, after 21:00, so Maya and the player are told on Friday at 09:00, U + 957. Expect scales of 0.6 for all three and a starting sadness of 0.54 each. Expect the topic published then and nothing sent, because Ivo is at work from 09:00 to 17:00. Advance to 17:01, U + 1,438, and expect exactly one unread message from Ivo. It is one of this item's `died` lines for his style and says "yesterday". Open the phone and capture the normal view. Repeat with Ivo kept busy until Saturday and expect a line without "yesterday".
6. **Milestone 2, wide view.** In a fresh L call `natural('p0001', {found: U})`. Maya is his partner by label. Her recorded shift is 12:00 to 20:00 every day, so use `shift` to limit it to Monday to Friday. At U + 120, 19:03, expect her scale to be 1.0, her sadness 0.90 and her library shift ended early. Expect leave on Friday 18 and Monday 21 September, 2 of 2 days, and none after that. At 20:00 go to `walk.go(430, -737, -1.444, 0.17)`, a point on the errand path 10.8 m from where Ivo stands after work, and pull the camera 5 m further back. Expect Ivo absent and no replacement. The wide camera at L is 56 m from him.
7. **Milestone 2, edge case: limits.** Give a partner L −4 and expect scale 0.5 and sadness 0.45. Give a friend L −4 and expect no place on the list. With `shift` give a daughter a job she has held for 13 days and expect no leave, then for 14 days and expect 2 days. Kill on 30 December a parent of someone who has used both days this year. Expect 0 days in December and leave for the first shift in January that still qualifies. Make the player the seen attacker and expect no text. After the funeral use `outings` to offer 6 optional outings within 30 days and expect 3 kept, the second, fourth and sixth.
8. **Milestone 3, player camera.** From check 5 advance to the obituary. The found date is Thursday 17, so release is Friday 18, the obituary Saturday 19 at 09:00 (U + 2,397), visitation Sunday 20 from 14:00 (U + 4,137) and the funeral Monday 21 at 11:00 (U + 5,397). Expect one obituary with those times and no cause. Ivo's second text is published with it and sent when his Saturday shift ends at 17:00, U + 2,877. At L at 11:30 on Monday the normal view shows none of the four Lester residents. Ivo and Maya have granted absences, Bea's shift starts at 14:00, and all three are recorded at the venue. Bea would otherwise be standing at (462.06, −690.17) then.
9. **Milestone 3, wide view.** Repeat with an accident and then a suspicious death. Expect funerals on Wednesday 23 at 11:00 (U + 8,277) and Friday 25 at 11:00 (U + 11,157). From the wide camera capture Lester Street 1 minute before and 121 minutes after the 11:00 start. The first shows Bea gone, because she has left for the venue. In the second she may still be on the way back, but she never appears in view without a journey.
10. **Milestone 3, edge case: bookings.** Use `natural` with `found` on a Wednesday. Day 4 is Sunday, so expect Monday and a visitation on Sunday. Put 13 funerals on one Tuesday. Expect 6 venues × 2 slots = 12 held then and the thirteenth on Wednesday. Block every slot for 14 days and expect a graveside service at 11:00 on the 15th. Force the draw to 0.249 and 0.25 for two acquaintances and expect one to come and one not. Offer 121 eligible mourners and expect 120. For p0039, who lives alone, remove all ties and expect a notice and a service with 0 mourners.
11. **Milestone 4, player camera.** At L kill Bea, p0004, as an accident while her shift from 14:00 to 21:00 at Now Tea is running, with p0039 as a forced witness, since the town data gives her no colleague. Expect the employer to know at U, and one `end` with the reason `death` and 183 minutes worked, from 14:00 to 17:03. Go to `walk.go(505.5, -601.5, -1.074, -0.08)`, the shop pose of the exterior door checks. After her body is collected, capture the shop. Bea is not at (508.17, −601.53). A relief worker, if any, has a different ID and name. Nora still has her tenancy.
12. **Milestone 4, wide view.** At the shop pose use the camera at (498, 19, −594) looking at (510, 15.65, −601), with a 72 degree field. Capture before, after and following a reload. Run once with the employers adapter and expect one end receipt in both later reads. Run once without it and expect Bea gone from the shop and one pending command, sent once when the adapter attaches.
13. **Milestone 4, edge case: homes and money.** Kill Tariq, p0039, a tenant alone in h0015, with `natural` and `found: U`. Left unseen he would be found only at U + 2,880. Expect his things out on Monday 28 September at 10:00, and the vacate command due at U + 43,200 = 29,871,183, not 1 minute earlier. Kill p0027, the only owner of h0009, the same way and expect things out on Monday 12 October at 10:00, title to pass at U + 129,600 = 29,957,583 and an estate sale, since no heir is recorded. With no `account` expect the money step recorded as not needed. Then use `account` to settle 50,000,000 cents for a partner and two children and expect 40,000,000, 5,000,000 and 5,000,000. For 35,000,001 expect 35,000,001, 0 and 0. For one child and 35,000,003 expect 35,000,001 and 2. Every total equals the starting balance.
14. **Milestone 4, edge case: refusals.** Use `fault('housing', 3)` on Tariq's vacate. Expect three refusals at least 1,440 minutes apart, then one success, with the funeral and job unaffected. With 7 refusals expect `stuck` and a locked home. Reload between an owner's commit and this item's receipt and expect no second command.
15. **Milestone 5, player camera.** At the setup time go to `walk.go(388.976, 421.801, 1.5708, 0.2)` in Waterloo Park and step until a golden dog and its walker pass. From 16:00 to 21:00 every dog on a walking path is out, while at 13:00 only those with a draw below 0.39 are. Note the dog's key and set its health to 41 of 60. Resolve the walker's number to a resident ID, kill them as an accident with a witness and move 61 m away. Return at 17:03 the next day, after F0 + 240 minutes. Expect the same dog, key and appearance on the same path with a different living walker, health continuing from 41 under the healing rules, and no copy of the new keeper on their old path.
16. **Milestone 5, wide view.** At the same place use a camera at (372, 10 m above the ground, 436) looking at (392, 1 m above the ground, 420). Capture before the death, while the dog waits beside the body and after the move. Expect one dog in each. Reload in the third state and expect the same pair. Then kill Mina and expect Fern and Moss owned and handled by Jules, with the walking request closed.
17. **Milestone 5, edge case: no one at home.** Kill Lin, p0058, aged 48, in h0022, with `natural` and `found: U`. Ana, p0059, is 16 and has no other recorded relative. At U + 240 expect her placed with foster carers and never alone after 21:03, and expect her on the funeral list. With `pet` and `bond` give Lin a dog and one friend who has 3 dogs. Expect the friend to be refused and the society chosen. On day 14 at 10:00, with the draw forced to one homeowner with 2 dogs, expect that home to have 3.
18. **Milestone 6, player camera.** At L kill Nora with `actor: 'player'`, `cause: 'fist'` and witness Ivo with `identified: false`. Expect the file to say `unexplained` with no name, while `truth` says the player. At U + 240, 21:03, expect one release with age 28, Waterloo and no name. Go to `walk.go(430, -737, -1.444, 0.17)`, where Ivo is drawn after 17:10, and expect `line('p0001')` to be the quiet line with no accusation. Name the player with an identified account. Expect Ivo at trust −3 or lower and a rival, one outcome only, no invitation to the funeral on Friday 25, and the wary line. Ivo cannot be greeted with a key today, so read the line from the service. Repeat with a `crowd.selected` friend of the dead and read the wary greeting in the normal view.
19. **Milestone 6, wide view.** From the wide camera at L repeat with no evidence. Expect a canvass at 10:00 on Friday 18 of homes within 150 m, including both Lester homes. Use `home` to put one test home at 150 m, which is asked, and one at 150.1 m, which is not. At 17:00 on day 30, Saturday 17 October, the file goes cold. Add a plate record at day 31 and expect it to reopen. For an accident expect it to close on release, Sunday 20 September. For a natural death expect no file and no call.
20. **Milestone 6, edge case: both cities and skips.** With `home` create the same case in a Waterloo home and a Kitchener home, on and off the map. Expect the same offsets and venues in the matching city. Run 30 days as one skip and as 30 daily skips, with a second death on day 3 inside the same household. This item's saved record agrees after sorting keys. Other owners' records need not, because they stamp the skip's end. Cross 1 November 2026, when the clocks go back, and expect the funeral still at 11:00 Toronto time.
21. **Milestone 6, performance.** Use `clone` to add 3,480 closed cases and 90 × 9.53 = 858 open ones. Run 100,000 updates with nothing due and expect a median over 5 runs of at most 50 ms, 0.0005 ms each. Opening one case takes at most 2 ms in the median of 100. A 30-day skip that adds 286 deaths takes at most 250 ms. The encoded save is at most 858 × 1,000 + 3,480 × 160 = 1,414,800 characters. At L with no deaths compare the item on and off. Draw calls, triangles and textures are identical, and the median frame time of 300 frames differs by at most 0.1 ms. Record the time to write the full save and the cost of drawing one body. Every limit here is chosen and unmeasured. Measure on the Mac first and report any out of reach.

## Out of scope

- Deciding who dies of illness or age, and how often, belongs to life-events-and-ageing and hospital-emergency-care.
- Injuries and rescue belong to damage-model, paramedic-response and healing-and-treatment.
- Rooms, coffins, hearses, processions, graves and eulogies belong to the funeral, hearse, convoy and cemetery items.
- Officers, tape, searches, arrests and trials belong to police-response, incident-scenes, suspect-identification, criminal-investigations and arrest-and-custody.
- New workers, tenants and buyers belong to the hiring, rental and property items.
- Wills, estate taxes, funeral bills, life insurance and lawsuits are left out.
- The deaths of dogs and other animals, ghosts and any way to bring a resident back are left out.
