# Career ladders and promotion

## Summary

Every employed person in Waterloo and Kitchener, including the player, stands on a named rung of a career ladder that fits their work. A crew member can become a shift lead, an assistant manager and then a manager, and a junior developer can become a staff engineer. The boss decides each step from graded shifts, time in the job and how that boss feels about the worker, and says in plain words what is missing. Higher rungs bring a real door key, a rota of real coworkers and charge of the whole shift. When a shift goes wrong, the boss blames whoever was in charge, and repeated failures cost them the rung and its keys.

## References

I read these sources on 23 December 2026.

- [Game Rant, How to Get Promoted in The Sims 4](https://gamerant.com/sims-4-how-to-get-promoted/), 8 April 2023, promotes by the end of the working day and lets a workplace rival block it. Take both, not the mood requirement.
- [Carl's Sims 3 career tips](https://www.carls-sims-3-guide.com/careers/helpful-tips.php), undated, values good work above courting the boss. Take that balance.
- [The Sims Wiki, Career](https://www.thesimswiki.com/wiki/Career), 27 June 2021, separates demotion for low performance from firing. Take that.
- [NOC 62020, food service supervisors](https://noc.esdc.gc.ca/Structure/NOCProfile?GocTemplateCulture=en-CA&code=62020&version=2021.0), 2021 edition, lists supervising and scheduling staff, ordering supplies, training and quality control.
- [NOC 62010, retail sales supervisors](https://noc.esdc.gc.ca/Structure/NOCProfile?GocTemplateCulture=en-CA&code=62010&version=2021.0), 2021 edition, has supervisors prepare schedules and hold keys to open and close the store.
- [NOC 60030, restaurant and food service managers](https://noc.esdc.gc.ca/Structure/NOCProfile?GocTemplateCulture=en-CA&code=60030&version=2021.0), 2021 edition, asks for years in food service including supervisory experience. So nobody skips a rung inside a workplace.
- [Dropbox engineering career framework](https://dropbox.github.io/dbx-career-framework/), undated, runs software engineers from IC1 to IC7, with staff level work from IC5. Take a ladder without people management.
- [Waterloo CS support for TAs and instructional apprentices](https://uwaterloo.ca/computer-science-instructional-support-group/teaching-assistant-instructional-apprentice-support), undated, has instructional apprentices coordinate the TAs' marking. [Waterloo English](https://uwaterloo.ca/english-teaching-portal/introduction/kinds-graduate-teaching-positions), undated, places the independent graduate instructor after the TA. They supply the first three teaching rungs.
- [Waterloo Policy 76](https://uwaterloo.ca/secretariat/policies-procedures-guidelines/policy-76) says no new appointments are made to the rank of Lecturer from 1 September 2024, and names Assistant Professor, Teaching Stream as the first rank that replaces it.
- The [regional wage extract](../../tools/world/findings/spec-job-catalogue/regional.csv), revision 18 November 2026, covers the Kitchener, Waterloo and Barrie economic region with 295 occupation codes. It supplies every regional pay figure.
- [Shifts and pay](work-shifts-and-pay.md), [employers](employers-and-workplaces.md), [job catalogue](job-catalogue.md), [relationships](relationships.md), [property access](property-access-and-keys.md), [inventory](inventory-and-ownership.md), [business hours](business-hours-and-staffing.md) and [messaging](messaging-backend.md) define the contracts used here.
- No footage was timed for this spec. Press timing comes from the shifts spec's clips, with mouse down at frame 1 (0.033 s) and the result at frame 3 (0.100 s) at 30 frames per second.

## Player experience

I close my shift and look at the Shifts page. Under my grade is a new line: "Crew member. Next: shift lead." Below it are the facts the boss will look at, such as 2 of 3 shifts done and an average of 91 against the 85 needed, and the boss's view in words: "Your lead hardly knows you yet."

I can ask about moving up at any time, and the boss names the one thing in the way. If I never ask, a good boss still notices. I get an offer and can accept it, turn it down or let it lapse. If someone else gets the post, the boss tells me who.

On the first shift in the new job I am given a key that turns the ordinary lock. Until somebody with a key arrives, people wait outside. The page lists my crew and their stations. If the till is empty, I can move a person over, take it myself or call someone in. When I close, I lock the door.

As an assistant manager I also make next week's rota and publish it at work by Thursday at 17:00. Those people really arrive at those times, and a hole in the rota is a hole in the shop.

When it goes wrong, the boss names the shift and what happened. After the third time I am moved back down and asked for any key I no longer need. If I keep it, it works until the lock is changed, but using it is unauthorised.

A bad version promotes me for standing still, blames me for a fire or a coworker's shift, shows a boss's private score, or forces me to stay at work.

## Behaviour and numbers

### Ladders and rungs

Every ladder has four rungs. Four is chosen to match the store ladder in the wishlist. An employer's documented title replaces the displayed title without changing the rung.

|Ladder|Rung 1|Rung 2|Rung 3|Rung 4|Rung 4 pay reference|
|---|---|---|---|---|---|
|sales|crew member|shift lead|assistant manager|manager|60020 median, 4,374|
|hospitality|crew member|shift lead|assistant manager|manager|60030 median, 2,500|
|kitchen|cook|lead cook|sous-chef|chef de cuisine|62200 median, 2,391|
|software|junior developer|developer|senior developer|staff engineer|21232 high, 9,615|
|technology|technician|lead technician|team lead|technical manager|20012 median, 6,821|
|university teaching|teaching assistant|instructional apprentice|sessional instructor|lecturer|41200 median, 6,868|
|education|staff member|lead staff member|coordinator|principal or director|40021 median, 5,529|
|office|officer|senior officer|assistant manager|manager|10010 median, 6,410|
|care|staff member|charge lead|unit coordinator|care manager|30010 median, 5,601|
|civic|officer|senior officer|supervisor|service manager|40030 median, 4,848|
|culture|staff member|lead|coordinator|manager|50012 median, 4,663|
|transport|operator|lead operator|supervisor|operations manager|70020 median, 5,288|
|trades|crew member|lead hand|foreperson|superintendent|70010 median, 5,556|
|production|operator|lead hand|shift supervisor|plant manager|90010 median, 5,288|

Pay references give the NOC code and cents per hour from the regional extract. At the University of Waterloo show rung 4 of university teaching as "Assistant Professor, Teaching Stream" for a new appointment and "Lecturer" for an incumbent who holds that rank. Other universities show their documented title or "Lecturer".

Assign a catalogue occupation to exactly one ladder by these rules in order. NOC 41200 and 41201 use university teaching. NOC 62200 and 63200 use kitchen. Codes beginning 2123 use software. Every other code uses the ladder named by its `chosen_setting` in the extract. A supplemental catalogue variant uses its parent code.

Assign an incumbent's starting rung by the first match. A documented position level or title matching the table wins. Next, NOC 41200, 62200 and codes whose second digit is 0 are rung 4. Next, codes beginning 1201, 3201, 6201, 6202, 7201, 7202, 8201, 8202, 9201 or 9202 are supervisors and are rung 2. Next, codes beginning 2123 are rung 2, because the catalogue rate is a full developer's. All others are rung 1. A new hire takes the rung of their position.

A self-employed, gig, volunteer or one-off appointment has no ladder. Its page shows no career line. A business owner holds every power there and has no rung.

Each step is a grade step or a post step. A grade step changes the worker's level in the same position. A post step moves the worker into a different vacant position. The step to rung 2 is a grade step on every ladder except university teaching. Both higher software steps are grade steps. All other steps are post steps, because nobody can be promoted into an occupied job.

Limit rung 2 to ceil(n / 4) people per ladder at a workplace, where n is the active assignments there on rungs 1 and 2 and is at least 2. The ratio is chosen. For n of 1, 2, 4, 5 and 12 the limit is 0, 1, 1, 2 and 3. Limit staff engineers to ceil(d / 8), also chosen, where d is the software assignments at the workplace. For d of 1, 8 and 9 the limit is 1, 1 and 2. Software rungs 2 and 3 have no limit. Exceeding a limit after somebody leaves blocks only new steps and demotes nobody.

Never create a position to make room for a promotion. When a workplace has no post on the next rung, the page says so and names the employer's nearest workplace that has one, by straight line between site coordinates, since the employer registry offers no distance read. Ties use the workplace key. If there is none, the page says "The next step is with another employer."

### What the boss looks at

A worker is ready for the next rung when all of these gates pass at one instant. Sales, hospitality and kitchen are the fast ladders.

|Gate|To rung 2|To rung 3|To rung 4|
|---|---|---|---|
|Mean of the latest graded shifts on this rung|at least 85|at least 85|at least 90|
|Shifts, fast ladders|3|10|20|
|Shifts, university teaching|8|8|8|
|Shifts, other ladders|5|15|30|
|Local dates on this rung, fast ladders|0|28|56|
|Dates, university teaching|112|112|112|
|Dates, other ladders|14|56|112|
|Active discipline points|at most 1|0|0|
|Boss's feeling|not a rival|L at least 1 and T at least 1|a vouch is allowed|

The 85 comes from the shifts spec, where 85 earns a raise. The 3 shifts keep the existing three-shift target at the till. The 90 and the other counts are chosen so that a player can finish. The shortest climb takes 3 + 10 + 20 = 33 shifts and 0 + 28 + 56 = 84 dates on the fast ladders, 50 shifts and 14 + 56 + 112 = 182 dates on the ordinary ones, and 24 shifts and 3 × 112 = 336 dates in university teaching, where 16 weeks stand for one term.

Count only completed, attended shifts under the current appointment. Training, excused absences and missed shifts add no shift. The number of shifts required is also the size of the grade window: take the latest graded shifts up to that number. The grade gate judges the mean of the grades in the window, however few, and passes when there are none. The shifts gate requires both the full number of completed shifts and a full window, so an ungraded shift counts as completed but still leaves a grade to earn. Compare the exact fraction, never the rounded display. Nine grades of 85 and one of 84 give 849 / 10 = 84.9 and fail.

Count local dates as the current Toronto date minus the date the rung began. A rung begun on 19 November 2026 has 28 dates on 17 December and 27 on 16 December.

The boss is the person on the lowest rung above the worker at the same workplace and ladder family who shared the most scheduled seconds with the worker in the last 28 dates. The fast ladders are one family when they share a workplace. Ties go to the higher rung and then the smaller resident key. With nobody above, use the shift record's `supervisor` if that person is on a higher rung in another workplace of the employer. If there is still nobody, the employer makes a paper review.

Read the boss's feeling as `read(boss, worker)`, in that direction only. L and T are liking and trust, and F is familiarity. A rival has L at or below −4 or T at or below −3. For rung 4 require `decide('vouch', boss, worker, {firstHand: true}).allowed`. It needs the two to have met, F at least 2, L at least 3 and T at least 2. Pass `firstHand` as true only after a shift they both attended.

Two adjustments to the grade gate are chosen. When the relationship stage is friend or close friend, lower the required mean by 5. In a paper review, raise it by 5 and skip the feeling gate. The adjustments never combine.

A boss who is a rival blocks the step. The player can then choose Ask above on the Shifts page once every 28 dates. This requires every other gate to pass. The person above the boss, or else the employer, makes a paper review, so the mean needed becomes 90, 90 or 95. Commit one `insult` outcome from the worker toward the bypassed boss, which costs L 2 and T 1.

### How good work changes the boss

On a shift that boss and worker both attended, submit one `neutral` relationship outcome with the shift occurrence as its encounter, which builds familiarity. When that shift finishes at 85 or better, submit one `share` outcome from worker to boss, at most once per boss, worker and Sunday week. The installed service then raises the boss's L and T by 1. It takes 1 off each feeling only after a full 10,080 minutes without direct contact, so a shared shift every week prevents decay. Weekly is chosen so that shifts alone take three Sunday weeks to go from zero to L 3 and T 3, enough for a vouch. Submit nothing for a shift the boss did not attend.

### Asking, offers and decisions

Evaluate a worker only on a grade, a completed shift, a discipline change or expiry, a relationship revision, a rung date boundary, a credential change or a vacancy. Do not poll.

For a grade step, the boss makes an offer at the instant the shift is graded if every gate passes and the limit has room. If a gate passes later without a shift, make the offer at the end of the next attended shift. When two workers become ready for one place at the same instant, use the candidate order below.

For a post step, the workplace reviews candidates at 17:00 local time on the third date after the vacancy date, then daily at 17:00 while the post stays vacant. Three dates are chosen. Consider every worker one rung below in the same ladder at any workplace of that employer. Order ready candidates by highest exact window mean, then the boss's highest L, then most dates on the rung, then resident key. A paper-reviewed candidate uses L of 0. Offer the post to the first. The post is also open to outside applicants through the hiring owner, and the first committed reservation wins.

An offer names the employer, workplace, title, rate, first shift or start date, new duties and expiry. It lapses at exactly 72 hours, a chosen limit. Reserve the post with the employer while it is open. Declining or lapsing costs nothing, but the same step is not offered to that worker again for 28 dates unless they ask. Withdraw an offer at once if the worker leaves, is dismissed or loses a required credential, or if the post is retired.

A resident answers one elapsed hour after the offer, or at 07:00 if that hour falls between 23:00 and 07:00. They accept when the new roster fits their availability and no life-event owner objects. Otherwise the next 17:00 review considers the next candidate. Tell the other ready candidates who got the post only when somebody accepts it.

An accepted grade step starts at the worker's next booked shift that begins after acceptance. An accepted post step starts at the first Sunday 00:00 local time after both acceptance and the previous incumbent's end, because rosters and hour limits run by Sunday week. Recheck the credential, vacancy, roster and living worker then. A failure cancels the step, keeps the old job and tells the worker why. The old position opens when its holder moves.

The reply to Ask about moving up names the first failing gate in this order: discipline, credential, grades, shifts, dates, boss, opening. Use these lines, with the blanks filled from the record. For Shifts, COUNT is the larger of the missing completed shifts and the missing grades.

- Discipline: "Not with a warning on file. That clears on DATE."
- Credential: "You need CREDENTIAL before I can put you in that job."
- Grades: "Your last COUNT shifts average MEAN. I need NEEDED."
- Shifts: "Do COUNT more and we'll talk."
- Dates: "It's early. Ask me again on DATE."
- Boss, not yet close enough: "I don't know you well enough to hand you that yet."
- Boss, rival: "No. Not from me."
- Opening: "You're ready. There's nothing open right now."
- Everything passes: the offer itself.

Asking is free and repeatable.

### Pay on each rung

Each rung has a reference rate in cents per hour. Use the employer's dated rate when there is one. Otherwise:

- R1 is the employer's current entry rate for the position.
- R2 is round(R1 × 7 / 6). This is the ratio of the existing $21 lead rate to the $18 crew rate. For software use the catalogue developer rate of 5,216 instead.
- R3 is the larger of ceil(R2 × 1.05) and round((R2 + M) / 2), where M is the rung 4 pay reference in the table.
- R4 is the larger of ceil(R3 × 1.05) and M.

Round halves up. The promoted rate is the larger of the rung reference and ceil(current contracted rate × 1.05), so every step pays at least 5 percent more. The 5 percent matches the raise in the shifts spec. The new raise ceiling supplied to the shifts service is the larger of the employer's upper rate for the rung, the regional high for its code and the promoted rate. Reject a result above the economy limit of 1,000,000,000,000 cents.

|Example|R1|R2|R3|R4|
|---|---|---|---|---|
|Aunty's Kitchen till|1,800|2,100|2,300|2,500|
|Aunty's Kitchen cook|1,800|2,100|2,246|2,391|
|Software, junior at the regional low|3,365|5,216|7,416|9,615|
|Waterloo CS teaching assistant|5,474|6,386|6,706|7,042|

At the real Aunty's Kitchen till, the shifts service owns the first lead offer and its $21 rate, and decides that one step. This service observes the accepted lead, records rung 2 from the same instant, submits no rate and applies no gate or limit. In `src/shifts.ts` today `rate` is in cents per minute, 30 or 35. Accept lead position only sets `lead`, and the 35 applies when the next shift is accepted. Being hired again after a dismissal clears `lead`, so end rung 2 with that appointment. Everywhere, a shift's grade settles first, then any raise, then the promotion check at the raised rate.

### Responsibilities by rung

|Power|Rung 1|Rung 2|Rung 3|Rung 4|
|---|---|---|---|---|
|Be in charge of a shift|no|yes|yes|yes|
|Door key|no|on own shifts|at any time|at any time|
|Office and safe|no|no|on own shifts|at any time|
|Move crew and call in cover during the shift|no|when in charge|when in charge|when in charge|
|Make the weekly rota|no|no|yes|yes|
|Approve a call-out before a shift|no|no|yes|yes|
|Recommend promotion, step someone down|no|no|no|yes|
|Hire for open posts|no|no|no|yes, through the hiring owner|

"On own shifts" is the half-open interval from 15 minutes before the shift to 15 minutes after it, matching preparation and cleanup in the business hours spec. Merge the intervals of adjoining shifts.

Some ladders have no shop door. In software, rung 2 releases their own work, rung 3 approves others' releases and assigns tickets and the on-call rota, and rung 4 assigns work across teams. In university teaching, rung 2 has the lab key and coordinates marking, rung 3 has the classroom and office key and assigns TA hours, and rung 4 sets the course staff plan. Elsewhere the key is whatever access the employer's site plan names. If it names none, issue no key and show no key line.

### The key

The employer always owns a staff key and lends it. Never use inventory's `give`, which would make the worker its owner. `issue`, `loan`, `give`, `revoke` and `rekey` work only when the producer is the key's original provider, so every step below is a request to that issuer.

At the start of the first shift on a rung with a new access right, ask the issuer for one working copy for each named lock, owned by the employer and lent to the worker. The boss hands it over when both are on site. Otherwise it waits at the workplace's reporting point. The access right begins with the rung, but a worker without the key still meets a locked door.

On a step down, resignation or dismissal the issuer revokes the worker's grant for each lock the new rung has no right to. From rung 3 to rung 2 that is the office and safe, while the door key stays and its right narrows to own shifts. A key without a right is due by the end of the third local date after that date. Return it to anyone on a higher rung there, or to the reporting point, and the issuer closes the loan. If it is still out when that third date ends, the issuer rekeys the lock at that midnight and issues new copies to the remaining right holders. Preview first, because the command needs the current revision of every affected key. Until the rekey `access` reports the old copy as physically working but `unauthorised`. After it the old copy fails with reason `credential`. Do not deduct a missing key from wages. A key reported lost by a current worker is rekeyed at the next midnight without blame, but a second within 28 dates counts as one strike.

### In charge of the shift

Exactly one person is in charge of a staffed workplace and ladder family at a time, or nobody. The rostered supervisor comes first if on duty and on rung 2 or higher. Otherwise use the highest rung on duty, then the longest time on it, then the resident key. When a worker reaches rung 2 or higher, ask the shifts service to name them as supervisor on their own future bookings where nobody higher is booked. Charge starts at confirmed attendance and ends at departure. During the holder's own approved meal the charge pauses without closing. The next eligible person answers for incidents that open during the meal, and open ones wait with their clocks running. If no one is eligible nobody is blamed for that time.

Before sign-in, the scheduled person in charge is accountable for an opening. If the cause is their own lateness or absence, the shifts service already gives them points, so cancel the charge task and add no strike.

Create one assignment called Run the shift for each charge longer than 60 minutes, including its pauses, so an eight-hour shift with a meal has one. Sixty minutes is chosen to exclude meal relief. Pass a relief's open incident to the returning holder with its age. Submit it to the shifts service with `assign`, and submit one `result` just before that person's attendance ends. Its quality joins the ordinary grade with equal weight. Task results of 100 and 100 with a failed charge give 200 / 3 = 66.67, and with a charge of 50 give 250 / 3 = 83.33.

|What went wrong|In time, 100|Late, 50|Failed, 0|
|---|---|---|---|
|Opening: the public door is unlocked|before opening + 60 s|from + 60 s to before + 15 min|+ 15 min or later, or never|
|Empty station: someone is assigned and arrives, or cover is requested when nobody can move|under 10 min|from 10 to under 30 min|30 min or more|
|Case raised by the job's owner: an outage, complaint or handover is taken on|under 15 min|from 15 to under 60 min|60 min or more|
|Closing: the last person in charge leaves with the public door locked|locked at or before departure|not used|unlocked at departure|

The opening limits repeat the shifts spec's punctuality and missed-shift limits. The others are chosen. If at least four assignments by other people under this charge have a mean below 50, the quality is at most 50, which alone never causes a strike.

The quality of the charge is the lowest result among its incidents, or 100 with none. An unresolved incident younger than its first limit passes to the next person in charge with a fresh limit. An older one is judged at departure by its age, once.

Excuse an incident entirely when its cause is a confirmed closure, evacuation, fire, power or access failure, an employer order, a key that was never issued, or an empty station with no available worker and the person in charge already on another required station. An arrest, a missed bus and a voluntary absence are not excuses. The person who caused a mistake keeps their own task grade.

### Blame, strikes and stepping down

A charge that ends at quality 0 adds one strike, at most one per charge. It also commits one `withdraw` relationship outcome from the worker to the boss against the promise key of that shift, which lowers the boss's L by 1. Strikes are not discipline points and never cause dismissal. Like points, each expires at the same local minute 28 dates later, before any new strike at that instant is counted.

The boss speaks at the end of that charge if both are on site and free, and the boss has a body in `crowd.selected` within reach. Otherwise the boss's message arrives at the next instant between 07:00 inclusive and 23:00 exclusive. A message needs a resident as speaker who has the player's number, so with no such boss show the line only on the Shifts page.

- First active strike: "DATE was your shift. INCIDENT. I expect better from the person with the key."
- Second: "INCIDENT, and it was your shift again. Once more and I'll take you off lead."
- Third: "That's three. You're back to TITLE from your next shift. I'll need the KEY back."

KEY names the key that is now due. Omit words about keys when none is held or due. INCIDENT is one plain sentence from the record, such as "We opened 22 minutes late".

The third active strike steps the person down one rung when that charge record closes. A person on rung 2 becomes rung 1. For a post step use a vacant position that allows the lower rung at the workplace, then at another workplace of the employer. If no such position is vacant, let the person keep theirs for up to 28 dates with rung 1 powers, and then end the appointment as an ordinary end without dismissal. A step down ignores the limit on rung 2. The new rate applies to future shifts and is the last rate the person held on the lower rung, or that rung's reference if they never held it. Clear the strikes. Tenure and the grade window restart for the next climb.

Choosing Step down on the Shifts page has the same effect from the next shift, with no strike or relationship change.

### Making the rota

People on rungs 3 and 4 share one draft per workplace and Sunday week. It covers slots from the employer's plan. The draft opens on the Sunday before that week at 00:00 and is due at the earlier of Thursday 17:00 and the end of the responsible person's last booked shift that begins before then. Thursday 17:00 is chosen and leaves 55 hours before Sunday 00:00. The earlier end lets the result join that shift's grade. The highest rung is responsible, then the smaller resident key. If that person has no such shift or misses it, the rota falls to the next eligible person, then to the automatic fill with no task.

Each slot lists the workers who can take it. A worker qualifies when the shifts service and the employer accept the credential, availability, travel, overlap and hour limits, and at least 11 hours, a chosen rest, separate the slot from their other shifts. A slot outside a resident's usual window also needs that resident to have T of at least 0 and L above −4 toward the person making the rota. Beside each name that cannot be chosen the page says "busy", "48 hours already", "needs rest", "not trained" or "said no".

Editing the draft is private and may happen anywhere. Publishing requires being signed in at that workplace. Read every revision again and recheck every slot at that instant. If one slot has become invalid, publish nothing, mark it and keep the draft. Otherwise commit all assignments in one batch and notify each worker. The shifts service may still amend a published slot.

The rota is one assignment on the shift that sets the deadline. Let f be the number of filled required slots and g the number the automatic fill can reach from the same starting facts. The quality is min(100, floor(100 × f / g)). With g of 14, filling 14 gives 100 and 13 gives 92. If g is 0 there is no assignment. An unpublished draft at the deadline gives 0, and the automatic fill is used.

The automatic fill visits slots by start and then slot ID. It gives each to the qualifying worker with the fewest assigned seconds that week, then the smaller key, and leaves it empty when nobody qualifies. Standing rosters are kept and only uncovered slots are filled. Resident managers use the same procedure.

### Input and timing

Everything here lives on the existing Shifts page (P, then 1, then Shifts), as ordinary buttons in `#phonePanel`. The world action button `#act` gets nothing new. When the player is hurt, Recovery takes key 1 and Shifts is reached by its label. New choices are Ask about moving up, Ask above, Accept, Decline, Step down, Make next week's rota and Publish. While in charge, each empty station offers Move, Take it and Call someone in.

Asking in person uses `Connections.talk`, which accepts only somebody in `crowd.selected` within 3 m, with no car or seat in use. Add an optional `careers?.topic(id, choices, valid)` call beside the existing `numbers?.topic`, resolve the numeric city ID to the resident key, and add Ask about moving up only for the player's boss. Today the shift lead has a body only while the till job is in its `meal` phase, because `crowd.cashier` otherwise returns Jas, Lee or nobody. So the page is the full route and talking is an extra.

With mouse, touch or Space, a press arms one choice, holding does nothing further, and release on the same enabled button submits once. The result is drawn in the same update, with the next choice live at once. Enter and digits submit on key down, as every phone page does now, and ignore repeats. Release outside, Escape and pointer cancellation already cancel. Losing window focus does not cancel a held mouse press today, so the career buttons must clear their armed press on `blur`. Discard presses during a pending commit. A stale choice gives its reason and changes nothing. The open phone captures the movement keys, and P or Escape closes it at every point.

The physical key uses the door owner's existing timeline unchanged.

## States and edge cases

A career record is none, active, offered, accepted, stepping down or ended. An offer is open, accepted, declined, lapsed, withdrawn or cancelled. A key is due, issued, held, return due, returned or lost. An incident is open, handled, late, failed, excused or passed on. A rota is draft, published or automatic. Reject any other transition and leave the state unchanged.

- A worker with two jobs has two records that never mix. A transfer to another workplace of the same employer keeps the rung, dates and grades, and picks a new boss.
- Leaving a job ends the record and keeps its history. A new employer reads the experience and may hire into any rung it offers. A rehire starts a new record at the hired rung.
- Dismissal during an offer withdraws the offer first. Dismissal during a charge judges open incidents by age, records the charge, and ends attendance.
- If the boss leaves, dies or changes jobs, find the new boss at once. Feelings do not transfer. An open offer survives, because the employer made it.
- If the boss is the worker's relative or partner, use the same gates.
- A leave of absence keeps the rung and adds dates but no shifts, charge or duty key right.
- When a lead is dismissed or steps down, their booked shifts lose that supervisor and the in-charge rule picks another person.
- On a workplace closure, cancel future charges and drafts without grading. A temporary closure keeps rungs and keys. A permanent one ends records and asks for the keys.
- When a promised post is retired before it starts, cancel the step, keep the old job and allow another offer immediately.
- Losing a required credential suspends that rung's powers at once and keeps the title for 28 dates. Restoration resumes them. After 28 dates it becomes a step down without a strike.
- Rate changes never affect a shift that has begun.

Time skips and unloaded streets process the same events in clock order: attendance, task results, incidents, grade, raise, promotion check, then the 17:00 reviews. A rota published at the deadline instant is too late. During the spring gap use the first valid instant, and in the autumn use the earlier 17:00, as the clock does. A paused or hidden game changes nothing. Weather, holidays and terms act only through closures, absences and rosters.

The clock runs participants at one instant by phase, then by owner name, so this item runs before `work-shifts-and-pay` in the same phase. Schedule each career decision as a `deadline` event at the shift's end, which runs after `end`, and read the graded draft with `view.read('work-shifts-and-pay')`. Implement `due(from, to)`, or the clock copies this item's whole snapshot twice at every step.

The resident model moves only when `clock.subscribe` listeners run after the commit, so feelings read inside a skip are old. In the draft, project each boss's row with `settle`, `add` and `stage` from `src/things/relationships/index.ts` and decide from that. After the commit, this item's own `clock.subscribe` listener calls `relationships.apply` once per crossed career event, in order, with the resident model's current minute. Clock commands throw inside that listener, so make none there.

If the player leaves while in charge, attendance ends under the shifts rules and the charge is judged then. Property access and crime rules handle locking the public in or unlocking after hours.

An error thrown by `setup` stops every feature and the map does not open. So for bad career data or an absent optional service `setup` must not throw. It starts with careers switched off, and the page shows only today's shift lines. An error in a later `update` stops this feature and those that require it. Release subscriptions in reverse order through `ctx.onCleanup`. A second start reads the last committed state and ignores completions from an earlier one.

If an external step fails partway, keep the career change pending with its command keys and retry. A key that cannot be issued never delays the title or rate, and the page shows "Key: waiting for issue".

If `accepts` refuses a save, the host gives the feature no data and drops its later writes. So `accepts` checks only the version and the outer lists. `setup` then checks each worker's record, keeps a corrupt one byte for byte in the next save, and shows that worker's rung from the employer position without powers. After reload, reconcile offers, reservations, keys and incidents before accepting input.

## Interfaces

### Module and records

Put the Thing in `src/things/careers-and-promotion/thing.ts` with exported types in `index.ts` and the table in `ladders.ts`. Put checks in `tools/things/careers-and-promotion/`. It needs no public assets. Follow the feature module contract, including `ctx.saved`, `ctx.signal`, `ctx.checkpoint()`, `save()` and `teardown()`.

Until milestone 4 `requires` lists only installed items: `game-clock`, `resident-model`, `relationships`, `inventory-and-ownership`, `localized-text-system`, `messaging-backend`, `phone-network-and-numbers` and `save-state`. `ctx.get` throws for an unlisted item, and listing an uninstalled one stops the whole game at startup. So other owners connect through the `attach` calls below until milestone 4 lists them.

Publish these through `ctx.get<Careers>('careers-and-promotion')`. All reads return immutable records with a revision.

- `ladder(id)` and `ladderFor(roleId)` return titles, step types, gates and powers.
- `career(worker, employer?)` returns ladder, rung, title, start date, step progress and strike dates for the authorised viewer.
- `progress(worker, employer)` returns each gate as passed or failed with the public reason. The feeling gate returns only its words.
- `candidates(position)` returns workers who are ready, in decision order, without private values.
- `experience(worker, ladder)` returns completed shifts and dates on each rung over all employers.
- `powers(worker, workplace, instant)` returns the active responsibilities.
- `inCharge(workplace, family, instant)` returns the person and the charge interval, or undefined.
- `keyholder(workplace, instant)` returns people present who have both the right and a working key.
- `rota(workplace, week)` returns the draft to those with the power and the published plan to its workers.
- `ask`, `askAbove`, `answer`, `stepDown`, `incident`, `cover`, `draft` and `publish` are commands. Each carries producer, consecutive serial, expected revision, actor, instant and evidence. An identical retry returns the first receipt, and a changed or stale one is refused.
- `attachCredentials(provider)`, `attachOwner(provider)` and `attachWork(kind, provider)` add credential rules, business owners and the shifts, employer, catalogue, access and hours services. An unknown kind or a second provider for one kind throws in the caller and changes nothing.
- `subscribe(filter, fn)` emits `offered`, `declined`, `promoted`, `passedOver`, `keyDue`, `keyReturned`, `chargeStarted`, `incidentOpened`, `chargeEnded`, `blamed`, `steppedDown`, `rotaPublished` and `ended`, after commit and in that order within one change. Queue them and deliver from `update`, so a slow listener never delays a commit.

Save version 1 as `waterloo.thing.1.careers-and-promotion`. Store records, grade references, offers, strikes, open incidents, drafts, command serials, pending keys and last weekly praise dates. Do not copy grades, pay, relationships or keys.

### Used services

- From shifts and pay use `performance`, `schedule`, `current`, `staffing`, `available` and `subscribe`, and the `assign`, `result`, `offer` and `accept` commands. Its `graded`, `warned`, `dismissed`, `rateChanged`, `coverageChanged` and `attendanceEnded` events drive this item. That spec says this item "supplies a revised appointment on promotion", with the new rate, ceiling, position and effective shift. But its command list has no such revision, and nothing there carries tenure or points through an end and a new `hire`. Milestones 1 to 3 use a fixture `revise` command, and milestone 4 waits until the shifts service accepts one.
- From employers use `position`, `assignments`, `roster`, `vacancies`, `coverage`, `history`, `preview`, `commit` and `subscribe`, with the `reserve`, `cancel`, `transfer`, `plan`, `relief` and `end` operations.
- From the job catalogue use `forPosition`, `requirements` and `qualify`. A missing catalogue record means no ladder.
- From relationships use `read`, `decide`, `apply` and `subscribe`. The kinds used are `neutral` with an `encounter`, `share`, `withdraw` with a `promise`, and `insult`, all present in `src/things/relationships/outcomes.ts`. Each outcome carries kind, actor, subject, minute, receipt and fact. `apply(producer, serial, expected, outcomes)` can return `stale` or `invalid`, so read the revisions again and retry with the same receipt.
- From property access use `rights` and `subscribe`. Its `commit` has no command for a staff right. That right comes from the owner's policy records in `bind` and its on-duty callback, answered by `powers`. From inventory use `keysFor`, `access`, `preview` and `commit`. No lock or key for Aunty's Kitchen is registered today, so milestones 1 to 3 register a test lock and key, call `access` directly and fake no door.
- From business hours use `status` and `windows`. Its `attach` has no place for `keyholder` or `inCharge`, so milestone 4 adds one there first. Until then the opening incident uses the first committed unlock of the public point after the previous close.
- From messaging send the offer, the passed-over notice and the blame line. Messaging reads a topic from a resident fact with key `chat/` plus the topic key, on the speaker and written by a listed producer. Add `careers-and-promotion` to `producers` in `src/things/messaging-backend/live.ts`. In `topics.ts` add a `career` kind to `Detail`, `validFact`, `priority`, `opening` and `answer`, and add its phrases in `voice.ts`. Raise the topic revision for each change. Until all exist, show the same text on the Shifts page only.
- Add every line and title to `src/things/localized-text-system/messages.ts`. Use a game clock participant for all dated work and save-state for storage.

Shifts and pay, employers, the job catalogue, property access and business hours have no installed code today. Milestones 1 to 3 use fixtures with the same reads, commands, revisions and receipts, so the ordinary player then sees only today's shift lines. Milestone 4 waits for every real service.

### Existing code

Keep `src/shifts.ts`, its `lead` and `reliable` fields and its Accept lead position button. The tests in `tests/shifts.test.mjs`, including "late shift pays worked time only, three punctual shifts unlock future lead rate", and the replay in `tests/shifts-play.mjs` must pass unchanged when this item is unbound. That code has no grades or points, so milestone 1 supplies them only in fixtures. Opening the Shifts page creates an `employment` record, so that record alone is not a job. Import one only when `modules` is 3 and `phase` is not `dismissed`, with `lead` true as rung 2 on the hospitality ladder and otherwise rung 1, starting on the import date with no earlier shifts. Keep `waterloo.city.1` as it is. The recorded supervisor there, on rung 2, is the resident returned by `resolve('city', 9000000001)`, named "Shift lead" in `src/city-state.ts`. Add career lines to the Shifts page in `src/connections.ts` below the existing ones without moving existing buttons. Delete no existing code.

### Consumers

- `medical-and-nursing-credentials` is the only wishlist item that depends directly on this one. Its `attachCredentials` provider receives ladder, rung, position and worker and returns allowed or the missing credential. It reads `experience`. A clinical rung stays blocked without its degree, exam and registration. Orderly, porter and clerk positions have no requirement and can climb to rung 2. Its revocation event suspends powers as above.
- `job-chef-de-cuisine` reads rung 4 of kitchen. `job-lecturer` and `job-teaching-assistant` read university teaching. `job-co-op-software-developer` sends its manager evaluation as graded work, and its return offer is a new hire at rung 1 or 2.
- `life-events-and-ageing` reads `candidates` and subscribes to `promoted` and `steppedDown`. `job-search-and-hiring` reads `experience` and receives open posts. `player-owned-business` uses `attachOwner`. The calendar and the journal read offers from here.
- `reputation-and-gossip` carries only the station shove story today, and its `news.record` refuses an act that the author's own perception account does not show. This item sends it nothing until it accepts accounts of a promotion or blame. `work-uniforms` may use the rung for a badge or colour.

## Coverage

Every active assignment in both cities, including homes, remote work, routes and outdoor sites, has either one career record or an explicit reason for having none.

Running the rules above over the 295 codes in the regional extract on 23 December 2026 gave these counts, as codes on rung 1 / rung 2 / rung 4 = total.

- office 35/2/6 = 43, technology 26/0/3 = 29, software 0/4/0 = 4, care 32/0/1 = 33, education 14/0/2 = 16
- university teaching 1/0/1 = 2, civic 22/0/4 = 26, culture 16/0/1 = 17, sales 14/1/3 = 18, hospitality 12/3/2 = 17
- kitchen 1/0/1 = 2, transport 16/3/2 = 21, trades 39/3/2 = 44, production 19/3/1 = 23
- all 247/19/29 = 295

No code starts on rung 3, which comes only from employers' positions and promotion.

The present population has 1,200 workers with a duty and no occupation code. Until employers binds them to positions, map office to office (338), remote support to technology (149), driver to transport (174), shop and retail clerk to sales (236 + 1 = 237), kitchen to kitchen (301) and library assistant to education (1). These add up to 1,200. All start on rung 1 on the import date with no earlier shifts. The other 1,293 of the 2,493 people have no job and get no record. Bound positions then replace this mapping. All 110 `job-` items that depend on the shifts service reach a ladder through their catalogue occupation.

## Art direction

This item adds zero meshes, triangles, draw calls, textures, MB of texture memory, sounds and animations. It reuses the Shifts page, the inventory's key object, and existing doors and staff bodies.

Put the career lines below the grade in the existing body text size, with no progress bar, star, badge or colour code. A rota row shows the day, start, end, station and one name or "empty". Long names wrap and never cover a button.

## Milestones

```json
[
  {
    "title": "Ladders, gates, offers and promotion",
    "goal": "Run all fourteen ladders, the gates, candidate order, offers, pay and the career lines in a detached service with fixture workplaces inside the game."
  },
  {
    "title": "Keys, charge of the shift and blame",
    "goal": "Add access rights and key issue and return, the person in charge, graded incidents, strikes, the boss's words and stepping down, using the first milestone's rungs."
  },
  {
    "title": "Scheduling the crew",
    "goal": "Add the weekly rota draft, eligibility reasons, atomic publishing, the automatic fill and its graded result for the player and resident managers."
  },
  {
    "title": "Every career in both cities",
    "goal": "Bind the real shifts, employers, catalogue, relationships, access and messaging services, import saves and all workers, and prove parity through skips, unloads and reloads."
  }
]
```

## Acceptance checks

### Shared setup

None of these checks has been run. Expected numbers come from the rules above.

Run `node tools/things/careers-and-promotion/check.mjs N ../proof-N` for milestone N on Ralph. Milestone 1 builds this driver and a loopback-only `walk.careerQA` with `reset`, `seed`, `command`, `advanceTo`, `trace`, `read`, `fault`, `restart` and `view`. Neither exists today. It runs the service on a detached clock with an in-memory store, from which `restart` rebuilds it. A page reload loses the fixtures, so run `reset` and `seed` again after one. Each check starts from a fresh setup T unless it says it continues. Never inject expected results.

Setup T uses the pose of the [shifts spec](work-shifts-and-pay.md) in a capture harness case with `when` of `2026-12-17T11:00:00-05:00`, `seed` 12345, `sky` Clear and a 1152 by 720 viewport at scale 1. That is Thursday 11:00 in Toronto and day 20804. Replacing `Date.now` alone does not set the game's clock. Put the rest of this setup in the `prepare` of an adapter registered with `registerCapture('careers-and-promotion', …)`. Wait for host readiness, freeze, and call `walk.go(376.5, -244.87, -1.1088, .16)`. Load building 39606010 level 1, await `room.ready`, enter and place the player at 382.68852 m east and −245.32957 m south, elevation 8.416 m, yaw −1.29234 and pitch 0.14. Settle for 0.5 s at 24 Hz and require `city.atTill()`.

The normal view is the following camera with arm 3.35 m and vertical field of view 69.90217 degrees. The wide view puts the recording camera at (379.55677, 10.66347, −244.21595) in east, elevation and south metres, looking at (382.68852, 9.416, −245.32957) with a field of view of 86 degrees, and then restores it. The harness's fixed cameras always use 56 degrees, so set this camera between `walk.update` and `walk.render`. In every check save both views before and after input, with the Shifts page open in the normal view. The scene stays frozen at T while detached time advances, so later events show only on the page and in the trace.

The fixture workplace K uses the hospitality ladder with an entry rate of 1,800 cents, opening at 11:00 and closing at 03:00. It borrows the Aunty's Kitchen pose but is a separate fixture employer, so the till's own first lead offer does not apply. Its door and office locks are test locks. B is a fixture copy of the resident from `resolve('city', 9000000001)`, on rung 4. The other workers are the player and fixture copies of Lee (p0026), Jas (p0054) and Noah (p0060), since the real Lee has no shift and Noah works in an office. Relationship values are B's feelings toward the worker, dated at T. All workers are free and qualified unless a check says otherwise. Freeze every uninvolved resident.

1. Milestone 1 at T loads the ladder table and the regional extract. Expect 14 ladders with 14 × 4 = 56 titles, 295 mapped codes, 247 + 19 + 29 = 295 by rung and the Coverage counts for every ladder. Change one copied code to an unknown setting and expect the load to fail naming that code. For limits read n of 1, 2, 4, 5 and 12 and expect 0, 1, 1, 2 and 3. Require every value in the pay example table. Require the two menu boards, the red divider and the worker in the wide view.
2. Milestone 1 at T puts the player on rung 2 from 19 November 2026 with ten completed shifts, a contracted rate of 2,205 cents, F 1, L 1, T 1, no points and a vacant rung 3 post. The date count is 28. With ten grades of 85 expect every gate to pass. Repeat separately with one grade of 84 (84.9), nine shifts, a rung start of 20 November (27 dates), one active point, L 0 and T 0. Expect one failing gate each time and its line. With nine shifts all at 85 the line is "Do 1 more and we'll talk." With F 2, L 3 and T 1 the stage is friend, so ten grades of 80 pass and 799 / 10 = 79.9 fails. With no boss, 90 passes and 89.9 fails. With T −3 the boss blocks, and Ask above succeeds at 90 and costs the boss's L 2 and T 1. A second Ask above on the same date is refused.
3. Milestone 1 at T opens a rung 3 post at K on Monday 14 December at 09:00. Seed the player and Lee as ready with equal means of 92, L 2 for the player and L 3 for Lee. Expect no decision at 17 December 16:59:59.999 and an offer to Lee at 17:00, since 14 + 3 = 17. In one run Lee accepts at 18:00. Expect one notice to the player then, naming Lee, and none before. In the main run make Lee's new roster infeasible and expect a refusal at 18:00 and no notice. At 18 December 17:00 expect an offer to the player at max(2,300, ceil(2,205 × 1.05)) = 2,316 cents. Accept at 17:01 and expect the start at Sunday 20 December 00:00, with one old end, one new start and one lower vacancy. In another run wait, and expect the offer valid at 21 December 16:59:59.999 and lapsed at 17:00 with no change of job, rate or feeling.
4. Milestone 1 at T opens the phone with P, then 1, then Shifts, for a player on rung 1 with 2 completed shifts graded 91 and L 0. Press the mouse on Ask about moving up at tick 2, hold through tick 4 and release at tick 6, at the harness's 60 ticks per second. Expect one command and the line "Do 1 more and we'll talk." in the tick 6 image, and no change before it. Repeat with release outside, Escape while held and a `blur` event dispatched on the window while held, and expect zero commands. Hold for 120 ticks and expect zero until release. Repeat with touch and Space for the same result, and with Enter and the button's digit for one command on key down and none from repeats. Expect no L, T or F value on the page or in the public reads. Press W for 0.5 s with the phone open and expect no movement, then with it closed and require the same displacement as with the service detached. For talking, make the fixture boss Jas, who stands at the till at T with city ID 9000000054. Call `Connections.talk` with that body from a clear place within 3 m, and expect Ask about moving up with the same line. With B as boss expect no such choice.
5. Milestone 1 at T repeats check 3 with a fault after the post is reserved and before the offer is saved, then after the acceptance is saved and before the transfer. Restart after each and retry. Expect one reservation, offer, transfer and rate change. Deliver a completion from the first start after the second and expect no event. Retire the post on 19 December and expect the step cancelled, the old job and rate kept and one explanation. Then load the game from a save with one corrupt worker record and no optional service. Expect the map to open, other workers read normally and the corrupt record unchanged in the next save. Call `attachWork` with an unknown kind and expect a throw and no change.

6. Milestone 2 at T puts the player on rung 2 and books 18 December from 10:45 to 18:45 as the scheduled person in charge, with an unpaid meal from 14:45 to 15:15, the door key lent and collected at 10:45, and B off duty. The right runs from 10:30 inclusive to 19:00 exclusive. Read it at 10:29:59.999, 10:30, 18:59:59.999 and 19:00 and expect no, yes, yes and no. In separate runs commit the unlock at 11:00:59.999, 11:01 and 11:15, with two other results of 100. Expect one charge result across the meal, charge qualities of 100, 50 and 0 and shift grades of 100, 250 / 3 = 83.33 and 200 / 3 = 66.67. Only the last adds a strike. Repeat the last with the player signing in at 11:16 as the only cause. The fixture shifts service records the missed shift at 11:00, so expect its 2 points, no charge result and no strike.
7. Milestone 2 at T continues with the player attending and in charge on 18 December. At 14:00 the till becomes empty while Lee is free. In separate runs move Lee there at 14:09:59.999, 14:10 and 14:30 and expect 100, 50 and 0. Two failed incidents in one shift give quality 0 and one strike. The 14:30 case caused by a confirmed power failure gives no incident. Four crew results of 40 and no other incident give quality 50 and no strike. For closing use a separate shift ending at 03:15. Lock at 03:15 before departure in the same clock step and expect 100. Leave the door unlocked and expect 0. Capture the crew list with Move, Take it and Call someone in. The scene stays at T, so check the empty till in the trace.
8. Milestone 2 at T seeds the player on rung 3 at 2,316 cents, with a last rung 2 rate of 2,205, no strikes, a door key, an office key and one vacant crew position that allows rung 2. Record failed charges closing at 14:30 on 17, 18 and 19 December. Expect the three lines in order, the third asking for the office key, a step down when that charge closes, a future rate of 2,205 and no discipline points. The door key stays and is authorised only on own shifts. The office key is due by the end of 19 + 3 = 22 December. On 22 December `access` for the office gives `physical` true and reason `unauthorised`. After the rekey at 23 December 00:00 it gives `physical` false and reason `credential`. Repeat with no vacant position and expect rung 1 powers and an ordinary end on the 28th date. In another run record the third strike on 14 January 2027 at 14:30. The first, 28 dates older, expires at that minute, so expect 2 active strikes and no step down. Return the office key on 20 December in a third run and expect no rekey.

9. Milestone 3 at T puts the player on rung 3, signed in and in charge from 11:00 to 19:00 with no incident, so the only other result is the charge's 100. B has no booked shift before Thursday 17:00, so the player is responsible for the rota. The week begins 20 December. Seed two slots a day, 11:00 to 19:00 and 19:00 to 03:00, each with 7.5 paid hours, so 2 × 7 = 14 slots. The crew are Lee, Jas and Noah. The automatic fill gives them 5, 5 and 4 slots, and no one exceeds 5 × 7.5 = 37.5 hours. Publish all 14 and expect quality 100. Publish 13 and expect floor(1,300 / 14) = 92 and a shift grade of (92 + 100) / 2 = 96. With only Lee available the 11-hour rule allows one slot a day and the 48-hour limit allows floor(48 / 7.5) = 6, so g is 6. Three filled then gives 50 and six gives 100.
10. Milestone 3 at T repeats the full draft of check 9. Publish at 16:59:59.999 and expect success. Publish at 17:00 and expect refusal, quality 0 and the automatic rota. Make Jas unavailable for one slot before publishing. Expect no assignment committed, that slot marked "busy" and the draft kept through `restart`. Give Jas T −1 toward the player and a slot outside his usual window. Expect "said no" with no number. Publish away from work and expect refusal. Use the check 4 mouse sequence, with release outside, for one name and for Publish. Capture the finished rota in the normal view. Advance to Sunday 11:00 and expect the chosen worker's booking to be the one that starts.

11. Milestone 4 at T binds the real services and seeds the till with three qualifying shifts. Accept the lead position with the existing button. Expect one rate change from 1,800 to 2,100 from the shifts service, rung 2 from the same instant, and no rate or offer from this service. Reload twice and expect the same. Import a legacy save with `modules` 3 and `lead` true and expect rung 2 with a start date of 17 December and zero shifts. Run `tests/shifts.test.mjs` and `tests/shifts-play.mjs` unbound with their original assertions.
12. Milestone 4 at T imports the current population without position records. Expect 1,200 records with 338, 149, 174, 237, 301 and 1 on office, technology, transport, sales, kitchen and education, all on rung 1, and no record for the other 2,493 − 1,200 = 1,293 people. Bind the full employer registry. Require every assignment to have one record or one stated reason, no duplicates and no vacancies created by this service. For both the player and a resident, run one promotion and one step down on each ladder with an isolated employer in each city, 14 × 2 × 2 = 56 transitions. Resolve all 110 `job-` items to a ladder or a stated reason.
13. Milestone 4 at T attaches a credential fixture that refuses rung 1 nursing without registration and allows a porter. Expect the credential line for the first and a normal climb for the second. Grant the credential and expect the gate to pass. Revoke it during a shift and expect the powers to end at that instant and the title to stay. Restore it on date 27 and expect the powers back. In another run leave it revoked and expect a step down without a strike on date 28.
14. Milestone 4 at T compares a 28-date skip with stepping through every due event from identical saves, with forced attendance and results for all workers. Require identical rungs, offers, strikes, keys, rates, boss's feelings and event order. Include a worker who becomes ready only through feelings gained inside the skip, which fails if the draft reads unprojected values. Unload the plaza and return in mid-charge, and require one charge record. Promote B to another workplace and expect the player to get a new boss with B's feelings unused.
15. Milestones 1, 2, 3 and 4 at T time eight batches of 10,000 calls to `career('player')` with `performance.now()` around each batch, drop the first and take the median of seven. Use an ordinary `?qa` page, because the capture harness replaces `performance.now`. Require at most 2.0 ms per batch, a limit chosen in the shifts spec. Only the older, simpler field was measured, at 0.30 ms, so measure this read before keeping the limit. In the frozen wide view with the phone closed, require zero added draw calls, triangles and textures and zero differing pixels between the attached and detached frames. In check 14 require at most one worker evaluation per relevant committed event and zero whole-population sweeps after import.

For each milestone add and run focused tests in the item's folder, then run `npm run check`. Keep captures outside the source folder.

## Out of scope

- `work-shifts-and-pay`: grades, attendance, points, raises within a rung, dismissal and pay.
- `employers-and-workplaces`: positions, vacancies and plans. `job-search-and-hiring`: applications and interviews.
- `job-catalogue`: occupations, wages and task lists. `work-task-kit` and `job-` items: hands-on work.
- `medical-and-nursing-credentials`: degrees, exams and registration.
- `property-access-and-keys`: doors, locks and unauthorised entry. `inventory-and-ownership`: key objects.
- `business-hours-and-staffing`: opening hours. `back-of-house-rooms`: offices and safes.
- `player-owned-business`: owning a business. `life-events-and-ageing`: retirement.
