# Dating apps and romantic relationships

## Summary

Adult residents of Waterloo and Kitchener meet through a dating app, classes, work, friends, parties and regular places. They ask each other out, go on dates at real places and times, become partners, move in together, sometimes cheat, and break up. The player can do all of this with any adult who is open to it, through conversation and texts. A partner expects regular contact, says so when it is missing, and leaves if nothing changes. News of a breakup travels only through people who really hear it, and shared friends change whom they invite and back. Other items draw the phone screens, gestures and venues.

## References

All pages were accessed on 24 December 2026. **No gameplay footage was timed**, because the writing computer cannot play video. The only frame-counted timings come from the messaging-backend spec, and every other feel value is chosen.

- [Relationships spec](relationships.md) and `src/things/relationships/outcomes.ts`: the directed tuple of familiarity F, liking L, trust T, interest R and favours O, the outcomes and the weekly cooling.
- [Messaging backend spec](messaging-backend.md) and `src/things/messaging-backend/plans.ts`: invitations, seats, the five-minute question, the 15-minute cutoff and the counted text timings.
- [Qian, "How couples meet and assortative mating in Canada"](https://onlinelibrary.wiley.com/doi/full/10.1111/jomf.12967), Journal of Marriage and Family, 2025, using a 2018 Canadian survey. Table 1: different-sex couples met 38.0% through school, work and religious venues, 29.8% through social ties, 14.7% offline in other ways and 17.5% online. Take the four shares.
- [Pew Research Center, "The who, where and why of online dating in the U.S."](https://www.pewresearch.org/internet/2023/02/02/the-who-where-and-why-of-online-dating-in-the-u-s/), 2 February 2023, a United States survey of July 2022. Take the shares of adults who ever used a dating app, by age band.
- [Pew Research Center, "Nearly half of U.S. adults say dating has gotten harder"](https://www.pewresearch.org/social-trends/2020/08/20/nearly-half-of-u-s-adults-say-dating-has-gotten-harder-for-most-people-in-the-last-10-years/), 20 August 2020. Read from a search summary. Take 50% of single adults looking.
- [Rosenfeld, "Couple longevity in the era of same-sex marriage in the U.S."](https://web.stanford.edu/~mrosenfe/Rosenfeld_Couple_Longevity_Forthcoming_JMF.pdf), 2014. Annual breakup rates: 1.2% married, 9.4% unmarried who ever lived together, 30.3% unmarried who never did, and over 60% for unmarried couples in their first year. Read from a search summary.
- [Statistics Canada, "State of the union"](https://www150.statcan.gc.ca/n1/daily-quotidien/220713/dq220713b-eng.htm), 13 July 2022. In 2021, 77% of Canadian couples were married and 23% lived common law. Take the mix for couples of unknown status.
- [Statistics Canada, "Living apart together"](https://www150.statcan.gc.ca/n1/pub/75-006-x/2013001/article/11771-eng.htm), 2013, using the 2011 General Social Survey. Read from a search summary. Take 7% of people aged 20 and over with a partner living elsewhere.
- [Knopp and others, "Once a cheater, always a cheater?"](https://pmc.ncbi.nlm.nih.gov/articles/PMC5709195/), 2017. A search summary gives 14% of 933 unmarried partners having sex outside the relationship over 20 months. Take the order of magnitude.
- [WikiGTA, Dates in GTA IV](https://en.wikigta.org/wiki/Dates_(GTA_IV)), and [Grand Theft Wiki, Girlfriends in GTA IV](https://www.grandtheftwiki.com/Girlfriends_in_GTA_IV). Take dates by phone, hours of availability and partners who leave when neglected, but no timing.
- `public/assets/population.json`. It has no gender, orientation or hobby field. Its counts are in Coverage.
- [Personality traits spec](personality-traits.md), not yet built. Its `hobbies(personId)` is the only source of hobbies.

## Player experience

I greet Nora with E outside 308 Lester Street and ask "Are you seeing anyone?" She answers truthfully. If she is single I can ask her to coffee. She may say yes, or a friendly and complete no.

If she says yes, we agree a place and a time, and the plan appears in our thread. If I am six minutes late she has already texted. If I never come she leaves after fifteen minutes and is cold the next time. If I do come, we talk until one of us heads out, and if it went well she texts me afterwards.

After a few dates one of us asks whether we are together. If I then vanish for days she asks if everything is okay, her replies become short, she asks to talk, and finally she ends it. Regular time together repairs it.

If I take someone else to a café and Nora or a friend of hers sees us there, she can ask me what that was. If nobody saw, nobody knows. I can bring up her date with someone else only if I saw it or was told.

When we break up, Bea hears about it from Nora. For a few weeks nobody invites us both to the same party. If I cheated, friends who hear it become cooler with me. The same things happen to couples without me.

A bad version shows hearts and meters, lets gifts wear anyone down, tells the whole city at once, or makes everyone attracted to the player.

## Behaviour and numbers

All chances are independent draws from this item's own saved seeded generator. All times are game-clock time in the America/Toronto zone. A rounded value rounds halves up.

### Who can take part

Only people aged 18 or over take part. Nobody under 18 is enrolled, asked, matched, listed or used as a candidate, and no romantic line is offered to or by them. Relatives never pair. They are anyone linked by `parentOf` in either direction, anyone sharing a parent, and any other pair a population owner marks as kin. Housemates with no recorded relation are eligible. City residents outside the population file use the age the resident model generates for them, and join only once the player has met them.

Between two residents, the younger person's age must be at least the larger of 18 and half the older person's age plus 7. This is a chosen folk rule. At 18 the oldest permitted partner is 22, and at 80 the youngest is 47. It does not apply to the player, whose age is a chosen 22 until a player profile owner supplies an adult age.

### Openness

The population file records no gender or orientation, and neither may be inferred. Instead give each ordered pair (person, other) one private draw the first time either considers the other. The person is attracted with chance 0.30, chosen to combine preference and taste. The two directions are independent, so 0.09 of random eligible pairs are mutual. The draw toward the player uses the same chance.

Gifts, flirting, repeated requests or a reload never change the saved draw. The one exception: a person who was not attracted draws once more, with a chosen chance of 0.15, when their stage toward the other first becomes close friend. The total is 0.30 + 0.70 × 0.15 = 0.405.

If a later owner supplies a person's own stated preference, it rules people out before this draw and changes nothing already saved.

Start with 50% of single adults looking, from Pew. Each week a single adult starts or stops looking with a chosen chance of 1/52. A person is open to another when they are attracted, looking, have no partner, and are dating fewer than two people, a chosen limit. A willing cheater, defined below, needs only to be attracted.

### How residents meet

Each looking resident has one weekly review at a minute of the week, 0 to 10,079, from a stable hash of their ID. There, with chance 0.20, chosen by the calibration under Coverage, they try to ask someone out.

The attempt picks one source. The Canadian offline shares, divided by their sum of 82.5%, give class, work and religious venues 46.1%, friends and parties 36.1%, and other regular places 17.8%. A candidate must have met the test in the last seven days:

- Class or work: attended the same dated course session or workplace shift.
- Friend or party: was at the same party or meetup, or was introduced by a person both have met.
- Another place: was within 5 m on the same connected level, with no wall or closed door between, for at least 10 minutes in total. These values are chosen.

Draw up to three different candidates from that source. Ask the first who is not known to have a partner, passes the age rule and attracts the person asking. If there is none, nothing happens that week. The other says yes when open to the person asking. The question is put at their next real encounter within seven days, or by message if they have each other's number, and otherwise lapses.

### Dating app use

At first start, rank the looking singles in each age band by a stable hash and enrol the first ones up to the Pew share: 53% for 18 to 29, 37% for 30 to 49, 20% for 50 to 64 and 13% for 65 and over, a chosen use of that source. Enrol later lookers with the same chance. Close the account when they stop looking or agree to a partnership.

An enrolled resident has one session a day of 10 minutes. It starts at minute 1,140 + floor(h × 180), where h is a daily hash from 0 up to 1, so between 19:00 and 21:59, which is chosen. If the person is busy or without a working phone, it moves to the next free 10 minutes that ends by 23:00, or is skipped that day.

A session first answers waiting likes, oldest first, then looks at up to 10 new profiles of enrolled people who pass the age rule. They are ordered by distance between homes, in bands of 0 to 5, 5 to 15, over 15 km and unknown, and by hash inside a band. The resident likes everyone they are attracted to. A pair is shown again only after 180 days. Two people who like each other are matched. At three open matches a person's sessions pause and waiting likes stay in order. These limits are chosen.

A match between residents leads to a first date with chance 0.03, drawn once at matching and chosen by the calibration. One then invites the other a uniform 24 to 72 hours later. Other matches close after 14 days without a message.

A profile contains only true things from the person's record: first name, age, occupation type, languages, the home distance band when both homes are known, and the first two results of personality-traits `hobbies(personId)`, left out until that service exists. It never contains an address, an employer, a private value or a partner's name. The one permitted lie is that a cheater is listed as single.

The player can open or close an account at any time and sees the same pool one profile at a time, with no daily limit. A like waits for the resident's next session, normally within 24 hours. A match appears as a notification, and the app never says who declined.

### Asking someone out

The player starts an ordinary conversation with E. "Are you seeing anyone?" is offered when the pair has met, the resident is an adult not serving a customer, working an emergency or in danger, T is at least 0 and no refusal is active. The answer opens a short list with "Would you like to get coffee with me?" and "Leave". A player who already asked that day sees the invitation directly.

The lines are the panel's ordinary buttons: press and release on one activates it once, and releasing elsewhere, Escape or walking out of range cancels it. Nothing is buffered. The decision is final and saved in the same update, and published on the next.

The resident uses the first rule that applies:

1. Partnered and not a willing cheater: "I'm with someone, but thank you."
2. T below 0 or the rival stage: "No."
3. Not attracted: "That's kind of you, but I don't see us that way."
4. Not looking: "I'm not really looking right now."
5. Already dating two people: "I've got a bit too much going on right now."
6. Otherwise: "I'd like that. When were you thinking?"

A yes opens the choice of time and place and shares phone numbers through the phone service's `exchange`, with this item as producer, because its ordinary offer refuses near strangers. Answers 1, 3, 4 and 5 cost no liking. Each refusal is active for a chosen 30 days. Meanwhile the invitation is not offered in conversation, but the player can still text it. The first repeat gets "I meant what I said." The second within those 30 days commits an `insult`, 2 less liking and 1 less trust, extends the refusal to 180 days and blocks romantic messages from the player. A resident who gets a no does not ask that person again for 180 days.

A resident considers asking the player only when open to them and when F is at least 2, L is at least 3 and T is at least 1. The weekly chance is then a chosen 0.10. The player can accept, decline, suggest another time or let it expire with no penalty.

### Flirting

A light compliment is available when the pair has met, both are adults and no refusal is active. An open person answers warmly, anyone else plainly. Commit `flirt` at most once per pair per civil day, which gives 1 interest to each attracted side.

### Planning a date

Every date is one messaging plan with one host and one guest. Offer a start from 3 hours to 10 days ahead, in quarter hours. First dates start between 17:00 and 20:30 on weekdays and 11:00 and 20:30 on weekends, which is chosen. The player may propose any other time, and the resident's schedule decides.

Each kind has a share of resident dates, a planned length and a condition:

- Coffee or dessert: 40%, 60 minutes, open for the whole time.
- Walk in a park or on a trail: 20%, 60 minutes, no precipitation, 5 °C or warmer, starting at least 90 minutes before sunset.
- Meal: 20%, 90 minutes, second date or later.
- Drinks: 12%, 90 minutes, both aged 19 or over.
- Film, skating, games or an event: 8%, 150 minutes, a real dated session.

The shares and lengths are chosen. When a condition fails, remove that kind and divide the remaining shares by their sum. Choose the open public place with the smallest total travel time, at most 30 minutes each, ties broken by place ID. If no place meets this, do not invite.

### Being on a date

Messaging owns arrival, which means within 3 m horizontally and 1 m vertically of the agreed point on the same connected level. The waiting person asks where the other is 5 minutes after the start, and messaging closes the plan as missed at 15 minutes.

A date has five parts, each worth 0 or 1, and the sum is D:

1. On time: both arrived no later than 5 minutes after the start.
2. Stayed: the two were together for at least 8 minutes before the first goodbye, chosen because the clock runs at real speed.
3. Talked: at least two different exchanges took place, each a question or remark and its reply.
4. Place: the resident chose the place, or its activity matches one of their `hobbies` when personality-traits is installed.
5. No trouble: neither person fought, stole, drew a weapon, insulted staff or behaved romantically with someone else in view of the other.

Together means within 10 m on the same connected level with no closed door between them. Leaving for less than a chosen 3 minutes is allowed. A longer absence ends the date at the moment of leaving.

D of 3 or more is a good date. Commit `date` with the interested flag true for each attracted side, and always for the player. It gives 2 liking, 1 trust and 2 interest toward the other. D of 2 or less commits `neutral`, and the resident agrees to no other date for 30 days.

For two residents who are not simulated in detail, draw the five parts with chosen chances 0.85, 0.95, 0.70, 0.60 and 0.97. All 32 combinations give P(D ≥ 3) = 0.968.

A date starts when both have arrived and ends at the first goodbye, a longer absence, or the planned end, when the resident says "I should get going. This was nice." Saying "Shall we head out?" ends it earlier. The outcome is then final. A uniform 30 to 90 minutes after a good date, within 07:00 to 23:00, the resident texts "I had a good time today." The next date is a uniform 3 to 10 days after the last, and either side may propose it.

If one person misses the plan, commit `miss` from the absentee to the one who waited: 3 less liking, 2 less trust, and no date for 30 days. If both miss it, commit nothing. A cancellation at least a chosen 60 minutes before the start commits `cancel` with no change. A later one commits `withdraw`, which is 1 less liking.

### Becoming partners

A couple can agree when both have R of at least 4, L of at least 3 and T of at least 1, the relationships gate, and neither has a partner, which this item enforces. From zero, two good dates give R 4, L 4 and T 2, the earliest agreement.

Two residents reach the question at the end of a third or later good date, with a chosen chance of 0.5 each time. A resident dating the player asks in the same way. The player can ask "Do you want to be together?" after any date. The resident says yes when the gate holds after at least two good dates, and otherwise "I like this. Can we take it slowly?" The player can then ask again after the next date.

On agreement commit `agree`. Both close their app accounts and any other dating ends by message within 24 hours. Partnerships are exclusive unless a later item records otherwise.

### What a partner expects

Each resident has a private need n from 0 up to 1, drawn once. Contact is expected every C = 3 − round(2n) days, and time together every W = 10 − round(6n) days. The ranges are chosen.

Contact is a completed message exchange, a call, a conversation or time together. Time together is 8 minutes together with one exchange, a completed date, or a night in the same home.

On agreement the resident says "I'd like to see you a couple of times a week" for W of 4 or 5, "I'd like to see you every week" for 6 to 8, and "I don't need to see you all the time, just don't disappear" for 9 or 10.

Contact is overdue C + 1 days after the last contact, and time together W + 1 days after the last time together. While either is overdue, strain goes up by one step, but never sooner than C + 1 days after the previous step. The player notices each step:

1. A text says "Haven't heard from you. Everything okay?" or, if only time together is overdue, "Feels like I never see you. Are you free this week?"
2. Replies are at most five words, and the partner does not start conversations or suggest plans.
3. The partner says or texts: "Can we talk? I'm not happy with how this is going." If they have not talked within 48 hours, the partner ends it.

With no contact after the agreement, n of 0 (C 3, W 10) gives steps on days 4, 8 and 12 and an end on day 14, and n of 0.999 (C 1, W 4) gives days 2, 4, 6 and 8. With daily contact but no time together, the days are 11, 15, 19 and 21, and 5, 7, 9 and 11.

When neither clock is overdue for C + 1 days in a row, strain goes down by one step. At step 3 the player can say "You're right. I'll make time for you," which returns strain to step 1, or can end the relationship. If the couple returns to step 3 within a chosen 28 days, the partner ends it at once.

A single wait or sleep by the player raises strain by at most one step and never contains the breakup. The rest is assessed after a chosen 60 minutes of play. Both clocks stop while the partner knows that the player is in custody, in hospital or out of the city. Otherwise they run, and the step 1 text is "Where are you? I'm worried."

Two residents in a couple use the same clocks. A couple living apart plans its next time together a uniform whole number of days after the last, from half of W, rounded up, to W, using the smaller W. For any couple, including one with the player, time together that was not a date commits one `visit`, at most once per civil day.

Valentine's Day adds one test at 22:00 on 14 February, for couples who agreed before 7 February. Strain goes up one step if the two had no time together that day and the partner received no offer, even a declined one, of a plan starting that day. This ignores the usual gap between steps, changes neither clock, and is skipped at step 3 and while the clocks are stopped. The seven days are chosen.

### Breaking up

A partner of the player leaves only for strain, a betrayal, an assault on them or their family by the player, or a permanent move away, and never on a random weekly draw.

Couples of two residents have a weekly review at the minute of the week when they agreed. Convert each annual rate p to a weekly chance 1 − (1 − p)^(1/52).

- Unmarried and apart, first 52 weeks: 60% a year, 1.747% a week.
- Unmarried and apart, later: 30.3%, 0.692%.
- Living together, unmarried: 9.4%, 0.190%.
- Married: 1.2%, 0.0232%.
- Imported with unknown status: 3.09%, 0.0603%, from 0.77 × 1.2% + 0.23 × 9.4% = 3.086%.

Multiply by a chosen 3 if either clock has been overdue for 14 days, and by 3 again during the 26 weeks after a forgiven betrayal. The largest result is 1.747% × 9 = 15.7%.

An even draw decides which resident ends it, in person if they can meet within 48 hours and otherwise by message. The player ends it with "I think we should end this" in conversation or by text, with no confirmation step.

At the final words commit `breakup`. Each side loses 2 liking and all interest and the partnership ends. Moods-and-emotions, once built, takes `brokeUp` as its `breakup` event for each living resident involved. The two suggest no plans to each other for 28 days. Each resident looks again after 28 days, or 365 after a partner's death. An ex answers one message, and blocks the player for 28 days after three more within 24 hours. These numbers are chosen.

### Cheating

Each partnered adult resident has a weekly chance of becoming a willing cheater for 28 days. Living apart it is 1 − 0.86^(1/86.96) = 0.173%, from 14% over 20 months, or 86.96 weeks. Living together it is a chosen 0.03%. The player's partner uses the same rates. At strain step 2 or 3 multiply by a chosen 3. A willing cheater still needs a real person from the meeting sources or the app.

An affair uses the ordinary rules for dates, with real times and places. It ends with the partnership, on discovery, or by a chosen weekly chance of 0.10. The third person is told the truth with a chosen chance of 0.5, and otherwise ends it on learning.

Cheating is a date or visible romantic gesture with someone else, or a match and exchange of messages in the app. Coffee between friends and attraction are not.

A partner can learn only in these ways:

- They see it. This item emits one perception event with a named face point for each person, because a notice names no actor. Both faces must be visible: within 10 m in good light, 55° of the viewer's facing and 60° of the face's front. Building walls, doors and today also windows block sight, and indoor light can be 0. The player has no perception record, so test their view with `probe` and save the result here.
- They are told by the cheater, or by a person who saw it, through perception's `relay`. Gossip cannot carry this today.

An affair date not simulated in detail has a chosen 0.10 chance that one person who knows both was present, drawn from contacts whose schedules allow it. If there is none, nobody saw.

A romantic gesture, or the cheater's own words, is proof. A date seen without a gesture and every retelling is a suspicion. A suspicion makes the partner ask: "Sam says he saw you with Priya at the café. What was that?" If the teller did not agree to be named, the line begins with "Someone". The player can admit it, which is proof, deny it or refuse to answer. A denial is believed if the partner's T is at least 3 and this is the first suspicion in 26 weeks. Otherwise strain rises one step at once, with no betrayal, until the suspicion is disproved.

On proof commit `betrayal` with the evidence handle, the cheater as actor and the partner as subject. This is 6 less liking, and trust becomes the smaller of −3 and three less than it was. The partner then stays with a chosen chance of 0.35 if the couple lives together or has been together for at least 52 weeks, and otherwise 0.15. If not, the breakup follows within 24 hours. If they stay, they accept no plan before an apology, and a second betrayal always ends it. A betrayed player decides with no time limit.

The player can say "I saw you with someone" only when a saved `probe` shows it, or "I heard something about you" after being told. A guilty resident admits it to a witness, and to a retelling with a chosen chance of 0.5.

### Moving in together

A couple can move in together when each has the close friend values toward the other, F of at least 5, L of at least 6 and T of at least 4, and they have been partners for at least 8 weeks. Residents raise it themselves from week 26 with a weekly chance of 0.01. These numbers are chosen, and in the calibration give 4 to 8 moves in the first year and 20 to 33 in each of the next two. The player can ask from week 8, and a resident who meets the conditions says yes unless no home fits.

Choose the home that has room under the housing owner's rules. If both do, prefer an owned one, then more bedrooms per person, then the lower home ID. A third adult living there must agree, and does so when their T toward the newcomer is at least 0 and their stage is not rival. Children under 18 move with their parent. If they do not fit, the couple asks again after 26 weeks.

The move is at 10:00 on the first Saturday at least 14 days later. Until then both homes and all keys stay as they were. The mover's belongings go with them, and the old home is given up unless the mover owns it.

### Moving out

When a couple who live together break up and only one has a right to the home, the other leaves. If both do, the person who cheated leaves, and otherwise the person who ended it. A parent never leaves behind children under 18 who are not the ex's: the other adult leaves, or the children go too if the home is the ex's.

By 22:00 the same day, or the next day when the breakup is later than 20:00, the leaver sleeps somewhere else. Try a parent's home, then friends in order of liking, then the nearest available short-stay room. A host needs the friend stage and must agree, and after 14 nights the leaver asks the next one. The leaver takes a vacant home they can afford on the first Saturday when one is available. Everyone always has a place to sleep, and nobody vanishes in view.

When the player has to leave, the ex says so, the key stops working at that deadline, and the player's things stay boxed in the home for 14 days. When the ex has to leave, they collect their things in one real visit within 14 days.

### How a breakup spreads

A shared friend is a living person whose stage toward both former partners is friend or close friend at the breakup. Each resident former partner tells their closest living contact within 24 hours, in conversation or by message, and others when they next talk. Nobody else learns unless they witness it.

On first learning, each shared friend decides once:

- With a credible account of cheating or violence, they side with the person wronged. Credible means they saw it, or their T toward the teller is at least 1.
- Otherwise, if they like one at least 2 more than the other, they side with that one.
- Otherwise they stay neutral.

A friend who sides against a cheater commits one `insult` from the cheater to that friend, with the betrayal receipt as evidence. No other breakup changes a friend's scores. If the account is later retracted, reverse the side and apply one `warm` at the next real conversation.

For 28 days after learning, no shared friend invites both to an event of fewer than 30 people. A neutral friend alternates, starting with the one seen longest ago. Others invite only the person they sided with, and accept plans from the other with chance 0.5. Existing plans with both are kept, and each resident former partner withdraws with chance 0.5. These numbers are chosen.

## States and edge cases

Pair states: none to asked; asked to dating or none; dating to partners or none; partners to talk pending and back; either of those to former; former to asked after 28 days. An imported `partners` edge starts as partners with unknown length and legal status.

- **Interruption on a date.** An attack, fire, arrest or medical emergency suspends the date. It continues if the two reunite within 15 minutes, and otherwise ends as `neutral` with no penalty.
- **Conversation closed early.** A resident's question stays open as a message until its deadline.
- **Venue closes or fills up.** The host offers one other place at the same time, or the plan is cancelled with no penalty.
- **Weather.** A walk whose conditions fail two hours before the start moves to the nearest open coffee place, and the guest can decline without penalty. In heavy snow an announced delay of up to 15 minutes does not cost part 1.
- **Two events at once.** When both ask each other, keep the lower ID's plan. Handle two agreements in clock order, then by pair ID; the second fails unscored.
- **Two partners in an old save.** Keep both, mark neither as cheating, and block new agreements until one ends.
- **Death.** Death ends dates, matches, plans and partnerships without a penalty or a message in the dead person's name.
- **Leaving the city.** A resident who leaves for good first breaks up if together for less than 26 weeks, or with the player. In a longer partnership the partner goes too.
- **Unmatch or block.** Either side can end a match at once. Close its thread, cancel its plans, and give notice, without a reason, only for a booked one.
- **Lost phone, dead battery or no signal.** A late message counts as contact from the time it was sent and removes any strain step raised since.
- **Custody and hospital.** A date missed for this reason costs nothing if the other person knows why. If a `miss` was already written, use one `apology` at the next conversation, because `retract` covers only wrongs with evidence.
- **Reload.** Save every value this item owns, with the generator state and the last serial. A reload changes no draw and repeats no outcome or message. Time while the page is closed is not counted.
- **Failed write.** Keep the state in memory, call `ctx.checkpoint()` again and wait for save-state's `watch` to report `durable`. Show no agreement or breakup before relationships returns `committed`. On `stale`, reread and decide again with the same draw. On `duplicate`, repeat no notice. On `invalid`, log the reason and leave the pair alone.
- **Late results.** Each venue, route, housing or message request has a generation number. Discard an earlier generation's result and release its reservation.
- **Stop and restart.** On teardown remove listeners, timers, unbooked seats and channel grants. On start, restore the record, reconcile open plans with messaging by key, then process missed reviews in clock order.
- **Long skips.** Decide every review and session at its own time in order, except for the player's one-step limit. Relationships accepts only the current minute, so scores are applied in order when the skip has ended.
- **Missing or damaged save.** Reject the whole record, keep the imported partnerships and the relationships record, and start new draws.

If the player attacks a partner, the partnership ends at the partner's next free moment, and that pair gets no romantic line for the rest of the save. No romantic action can involve a person who is unconscious, asleep, in custody, a captive or too drunk to consent: the intoxication owner's strongest level or, until it exists, more than a chosen four alcoholic drinks in three hours.

## Interfaces

### Service

Put the runtime in `src/things/dating-and-romance/`, with the Thing descriptor in `thing.ts` and the service in `index.ts`, and the check driver in `tools/things/dating-and-romance/`. The Thing requires `resident-model`, `relationships`, `messaging-backend`, `game-clock`, `save-state`, `perception`, `phone-network-and-numbers`, `localized-text-system`, `uw-course-timetable` and `navigation`, read with `ctx.get`. All exist. No requirement can be optional: `ctx.get` throws for an undeclared ID, and one failed setup stops every feature and the map. So setup must not throw on bad data, and unbuilt owners such as personality-traits later call `provide(kind, source)` here. Register reviews, sessions and clocks with the game clock's `participate`.

Each write takes a producer, a consecutive serial, expected revisions and an instant, and returns `committed`, `duplicate`, `stale`, `invalid` or `disposed`. An unknown kind or part is `invalid`.

- `status(viewer, person)` returns single, dating, partnered or unknown, as this viewer has reason to know it. It never returns attraction, need, strain or a score.
- `ask(from, to, kind)` handles seeing-anyone, invite, partnership, move-in and end. It returns the spoken answer and its receipt.
- `invite(host, guest, place, start, kind)` creates the plan, and `date(plan)` returns its state.
- `report(plan, part, value, receipt)` lets a part's registered owner supply it.
- `enrol`, `leave`, `profiles(viewer, cursor)`, `like`, `pass`, `matches(viewer)` and `unmatch` serve the app.
- `partnership(a, b)` returns start, home status, legal status and revision. `formalise(a, b, state, receipt)` accepts engaged or married from the life-events owner.
- `gesture(actor, other, kind, receipt)` records a completed romantic gesture and decides whether it was cheating.
- `companions(host, guests)` returns which people a host should not invite together.
- `subscribe(filter, listener)` publishes `asked`, `matched`, `dateBooked`, `dateEnded`, `partnered`, `strained`, `movedIn`, `brokeUp`, `movedOut` and `affairKnown` on the update after they are saved, so that no listener slows or breaks a commit. `strained` goes only to the couple, and `affairKnown` only to people who learned it.

Keep draws, needs, strain and accounts in this item's own `ctx.checkpoint()` record. Do not write them through `Residents.commit`: any feature can read a resident fact, and its journal keeps every commit forever. Private values can be read only under `?qa`.

### Relationships

Call `Relationships.apply` with producer `dating-and-romance` and the outcomes named above. For `flirt`, `date` and `agree` supply `eligible`, `related`, `ages`, `consent` and `interested`. Eligible follows the rules under Who can take part, and consent is true only for a person who said yes to this plan, line or question. `apply` and `Residents.commit` share one consecutive serial per producer. Each outcome needs a `receipt`, a new `fact` and the current minute, and `miss`, `withdraw` and `cancel` also need the plan as `promise`. Calls made while listeners are being notified return `invalid`, so queue them for the next update.

One date is one encounter key, with no added `visit` or `warm`. An in-person greeting still adds its usual 1 familiarity. Couples-and-dating sends no `date`, `agree` or `breakup` of its own.

### Messaging

Call `attach('dating-and-romance', source)`. The source must have `current(fact, t)` and `subscribe(publish)`. It also implements `permit`, which checks both people's current eligibility and the match or number grant, and `reserve`, `recover`, `changed`, `quote` and `position`. The last two replace messaging's defaults, which know only outdoor bodies in the crowd list, so they must cover the player too. After a reload, `recover` must return the same receipt or the plan stays pending. A place key is `outside` or `room/` and a building ID. Set `owner` to `dating-and-romance` and `reference` to the match or pair key in every offer. When a date ends, submit `attendance` with `complete` or `cancel` once. Messaging writes no score for the plan itself, because this item owns it.

A resident host cannot send an offer by command. Publish a `social` topic instead, which messaging sends at most once per thread per civil day.

Milestones 2 and 3 add four optional members to the installed messaging code, with no change for other sources.

1. In `plans.ts`, `decide` declines a social plan when the guest's liking for the host is below 2 and the offer was not made in a group thread, and a resident host's topic has a similar gate. Near strangers could never date. Add `decides(host, guest, terms)`, which returns accept, decline or nothing. A returned value replaces only those two tests.
2. Messaging scores an answered invitation as a `reply`, which adds familiarity and liking. Add `scored(plan)`. When it returns false, no `reply` is written, so a date is scored once.
3. Residents can send only fixed templates. Add `say(from, to, key)` for this item's catalogue lines, unscored and within the sending window. It also sends the five-minute question when the guest is the one waiting, because messaging asks only for a waiting host.
4. A direct thread needs a phone number. Add `channel(from, to)`, which returns a match grant while the match is open. Such a thread shows first names only and closes with the grant. Once numbers are exchanged it becomes their ordinary direct thread.

Text turns use messaging's timings: a match opener is sent 2,052 ms after the turn starts, an invitation after 3,604 ms, and a yes or no 1,518 ms after the invitation is sent. Residents send only from 07:00 to 23:00.

### Other providers

| Need | Owner | Until it exists |
|---|---|---|
| Free time and travel | daily-routine-planner `availability`, `quote`, `reserve` | The messaging plan's schedule and route checks and its appointment register |
| Class candidates | uw-course-timetable sections, enrolment from university-enrolment-and-grades | None today: the timetable release is not ready and nobody is enrolled |
| Time near each other | This item, sampling bodies once a game minute | No regular-place candidates for people without a body |
| Work candidates | employers-and-workplaces roster | Residents with the same recorded non-home workplace ID |
| Party candidates and guest lists | party-system, social-life-and-meetups | No candidates, and `companions` is still available |
| Open venues and sessions | Business and event owners | The accessible point at 308 Lester Street already used by messaging, for coffee dates only |
| Passing news on | reputation-and-gossip, which today carries only the station shove | Direct telling, recorded here. A sighting passes on through perception's `relay` |
| Homes, keys and leases | housing-registry `preview`, `commit`, `available` | With the player, the agreement stays pending. For two residents, the resident model's `move` change on the set date when no other adult lives in the receiving household, and `move` back after a breakup |
| Gestures, tears and voices | couples-and-dating, moods-and-emotions, resident-dialogue | Lines in the existing conversation panel |

Add this item's lines through one provider call in two places: `talk` in `src/connections.ts`, for city residents in `crowd.selected`, before "Leave", and `greet` in `src/neighbours.ts`, for Nora, before "Goodbye". Every line needs a key in the localized-text-system catalogue. Bea, Maya and Ivo have no conversation in play until resident-dialogue adds one. The invitation opens a time and place list in the same panel, because messaging offers only "Invite here in 30 min". Nothing in the game is deleted or moved. Old saves gain a new record.

### Items that depend on this one

- phone-dating-app uses the app operations above.
- social-dating-first-dates may supply parts 3, 4 and 5 through `report` and uses `dateEnded`. The pass mark of 3 stays here.
- quest-matchmaking uses `status`. An introduction counts as a meeting through friends.
- social-speed-dating calls `ask` after each round, without a refusal penalty, and creates a match when both say yes.
- event-valentines-day reads partnerships and pending dates.
- couples-and-dating, social-life-and-meetups, party-system, social-roommates and life-events-and-ageing use `partnership`, `gesture`, `companions`, `formalise` and the events.

## Coverage

The item covers every adult in both cities, on and off screen, and has no fixed positions. A script over `public/assets/population.json` counted 2,493 people, 1,959 adults, 552 partner edges, all within one household, joining 1,104 adults, and 855 adults without a partner.

In the age bands 18 to 29, 30 to 49, 50 to 64 and 65 and over, 403, 216, 92 and 144 adults have no partner. Half of each, rounded, is 202, 108, 46 and 72 looking, or 428. The Pew shares then give 107, 40, 9 and 9 app accounts, or 165.

The rates were calibrated with a scratch model over this file, run outside the game. It drew three random age-eligible adults for every attempt, and left out cheating, strain and the close-friend second draw. Seeds 1, 2 and 3 gave 622, 616 and 638 couples after 52 weeks, 610 to 738 dates and 141 to 164 new partnerships. After 156 weeks they gave 664 to 677 couples, with 19.0% to 20.3% of agreements begun in the app, slightly above Qian's 17.5%. The rise from 552 is expected: the file has no couples who live apart, and 7% of 1,959 adults is 137 people or about 68 couples, for a total near 620. Missing candidate providers raise the app share.

At the planned scale of 440,500 people, 165 / 2,493 is about 29,155 app accounts, or about 162 sessions per minute over 180 minutes.

## Art direction

This item draws nothing: 0 triangles, 0 draw calls and 0 MB of textures. It adds no heart, meter, icon or floating text.

## Milestones

```json
[
  {
    "title": "Openness, status and asking in person",
    "goal": "Install the service with private saved draws, adult and family limits, honest answers, lasting refusals, flirting and test controls, shown in a live conversation at 308 Lester Street. A yes is saved and answered, and milestone 2 turns it into a plan."
  },
  {
    "title": "Dates that are planned, attended and judged",
    "goal": "Book dates through messaging with an owner decision, handle arrival, lateness, absence and goodbye, score the five parts and commit one outcome for the player and for two residents."
  },
  {
    "title": "Dating app accounts, matches and private threads",
    "goal": "Enrol looking residents, run daily sessions with true profiles, match mutual likes, message through a grant that gives no phone number, and close the thread on unmatch."
  },
  {
    "title": "Partners who expect time, and breakups that spread",
    "goal": "Add agreements, contact and time clocks, spoken warnings, breakups by either side, and shared friends who learn by a real route."
  },
  {
    "title": "Cheating and discovery",
    "goal": "Add willing cheaters, real affair dates, sight and retelling as evidence, suspicion, denial, proof, and the decision to stay or leave."
  },
  {
    "title": "Moving in and moving out",
    "goal": "Add the shared-home agreement, the dated move with children and housemates, and an orderly departure after a breakup."
  },
  {
    "title": "Romance across both cities",
    "goal": "Run every rule for every adult in Waterloo and Kitchener on and off screen, with stable totals, saves and measured cost."
  }
]
```

## Acceptance checks

**Setup L.** Use the capture harness with `?qa` in Chrome on Ralph at 960 × 540, pixel ratio 1, touch off. The case has `when` `2026-09-17T17:03:00-04:00`, Thursday 17:03 in Toronto, called U below, `seed` 12345, `sky` Clear and `pose` [461.62, −688.55, −0.32, 0.17], which is metres east and south, yaw and pitch. The player stands at 11.42875 m with a following camera at 2.7 m, and Nora, `p0003`, at her usual (462.8, 11.44325, −689.15), 1.32 m away. The harness sets a manual minute, which stops the clock and removes Nora's E prompt, so `walk.datingQA.reset` must call `walk.clockQA.live()` and then the weather's `select()` with no minute. It also sets the book errand's phase to `thanked`, or the errand brings Ivo to this spot from 17:20.

**Setup L wide.** Use the same state with a camera that ignores the player's aim, at (459, 15.22875, −685) looking at (462.8, 12.42875, −689.15), with the harness's fixed vertical field of view of 56°.

**Controls.** Milestone 1 delivers `walk.datingQA` with `reset`, `stage(person, pose)`, `force(name, value)`, `command`, `advanceTo`, `trace`, `snapshot`, `fault`, `reload`, `pin` and `renderPair`. None of it exists today. `force` can set every draw, tuple, partnership, contact time and past observation, and rejects an unknown name. `stage` gives a named resident a body and pose, or an offscreen pose, and lets E open the ordinary panel with them. Today only Nora has a conversation, and Fran and most others have no body. `advanceTo` runs one `clock.skip` to each due instant of this item in turn, so every score lands at its own minute. Milestone 1 also delivers `node tools/things/dating-and-romance/check.mjs N ../proof`, which runs the checks up to milestone N. Tuples are written [F, L, T, R, O]. Opening a conversation already adds 1 F both ways, so where a check talks, force its tuple after the panel opens. Wait for named events, never frame counts.

1. Milestone 1, normal camera at L. Force Nora single, looking and attracted to the player, and the pair met. Press E, choose "Are you seeing anyone?" and then "Would you like to get coffee with me?" Expect a truthful single answer, then "I'd like that. When were you thinking?", one `asked` event, one saved receipt and no heart, number or bar.
2. Milestone 1, L wide. Stage Fran, `p0008`, aged 16, at Nora's pose with the pair met. Press E and expect no romantic line. Call `command` with an invitation to Fran and expect `invalid`, no plan and an unchanged snapshot. Repeat with Maya, `p0002`, who is Ivo's partner, and expect "I'm with someone, but thank you" with the tuple unchanged after the greeting.
3. Milestone 1, edge case at L. Force Nora not attracted and the tuple [2, 4, 2, 0, 0]. Ask once in person, then by command at U + 1 day and U + 2 days. Expect the refusal line, then "I meant what I said" with no change, then one `insult` giving [2, 2, 1, 0, 0] and a refusal that ends at U + 182 days. Reload, ask at U + 3 days and expect the same refusal and no new attraction draw. Press on a line, release outside it and expect no command.
4. Milestone 2, normal camera at L. Force tuple zero with the pair met, numbers exchanged and Nora open. Invite her by text to coffee at "308 Lester Street", key `outside`, level 0, at the player's position, at U + 30 minutes with the lead limit forced off. Expect a yes sent 1,518 ms after the invitation, although her liking is 0, and no score for the texts. Keep the player at L, stage Nora's arrival at 17:33, open one conversation, complete two exchanges and choose "Shall we head out?" at 17:42. Expect 9 minutes together, D = 5 with the place forced as her choice, one `date` and [2, 2, 1, 2, 0] in both directions. One F is from the greeting and one from the date. Reload, repeat the events and expect `duplicate` and the same tuples.
5. Milestone 2, L wide. Stage Nora and Bea, `p0004`, 0.8 m apart, both open to each other. Their ages are 28 and 26, and 26 is at least 28 / 2 + 7 = 21. Run three dates ending at U + 1 hour, U + 3 days and U + 6 days with D forced to 3. From zero, expect [2, 4, 2, 4, 0] after the second and [3, 6, 3, 6, 0] after the third, because nothing cools within seven days. Expect the partnership question to be drawn once, after the third.
6. Milestone 2, edge case at L. Start from [2, 4, 2, 4, 0] with a date at 17:33, the player as host. Move the player 200 m away. Expect Nora's question at 17:38, sent through `say` because messaging asks only for a waiting host, the plan missed at 17:48, Nora's tuple toward the player at [2, 1, 0, 4, 0], from 4 − 3 and 2 − 2, and no change in the other direction. Repeat with the player arriving at 17:38 exactly and expect part 1 to be 1, then at 17:39 and expect 0. Force D = 2 and expect `neutral`, which adds only the 1 F of having met.
7. Milestone 3, normal camera at L. Reset, make the player an account and force Nora enrolled with session hash 0 and mutual attraction. Like her at U. Expect one `matched` event at 19:00:00, which is 117 minutes later, and nothing before it. Then force hash 0.999 and expect the session at minute 1,140 + 179 = 1,319, which is 21:59. Send a message and expect her thread to show a first name and no number, with the phone contacts unchanged.
8. Milestone 3, L wide. Run the first enrolment over the current population. Expect 428 looking adults, 165 accounts split 107, 40, 9 and 9 by age band, and none for the 534 people under 18 or the 1,104 partnered adults. Compare name, age, languages and occupation type in all 165 profiles with the resident records and expect 0 differences and 0 addresses. Expect no hobby line without personality-traits, and otherwise the first two results of its `hobbies`.
9. Milestone 3, edge case at L. Match the player with Nora, book a date by text and unmatch from her side at U + 10 minutes. Expect the thread to refuse new messages and the plan to be cancelled with one notice, no score change and no reason. Deliver a late reservation reply from before the unmatch and expect its seat to be released. Force Nora not attracted, like her, pass two sessions and expect no message or sign that she declined.
10. Milestone 4, normal camera at L. Start from [3, 6, 3, 6, 0] with three good dates and need 0.5. Ask "Do you want to be together?" at U. Expect yes, one `agree`, both accounts closed and "I'd like to see you every week." Make no further contact and advance without player skips. Expect steps 1, 2 and 3 at U + 3, 6 and 9 days and the breakup at U + 11 days, each at 17:03 local time, with the exact step 1 and step 3 texts. Weekly cooling at U + 7 days gives [2, 5, 2, 5, 0], so expect [2, 3, 2, 0, 0] both ways after the breakup.
11. Milestone 4, L wide. Make Nora and Bea partners at [3, 6, 3, 6, 0]. Give them one shared friend, Ivo, with [2, 4, 2, 0, 0] toward each. End the partnership at U with no fault and no telling. Expect both tuples to be [3, 4, 3, 0, 0], from 6 − 2, and Ivo to be unaware. Have Nora tell Ivo at U + 60 minutes. The telling is a command, not a conversation. Expect one neutral decision, no change in Ivo's tuples, and `companions` to keep the pair apart for a dinner of 8 until U + 60 minutes + 28 days but allow both at a party of 30.
12. Milestone 4, edge case at L. Force need 0.999, so C = 1 and W = 4. Make two player waits of 24 hours and expect step 1 no earlier than U + 2 days. Then make one skip of 7 days and expect at most one further step and no breakup inside it. In another run agree at noon on 1 February 2027, spend time together daily through 13 February, and on 14 February only send a message, with no offer. Expect one step at 22:00 on 14 February, and none when a plan for that day was offered and declined. In the first run, at step 3, choose "You're right. I'll make time for you" and expect step 1. Reach step 3 again within 28 days and expect the partner to end it. In a separate run place the player in custody with the partner informed, use `advanceTo` for 14 days, because the player's own waits are refused in custody, and expect no step.
13. Milestone 5, normal camera at L. Make the player and Nora partners at [3, 6, 3, 6, 0]. Stage Bea beside the player and Nora 4 m away with a clear line of sight. Turn Nora to within 55° of both faces, and both faces to within 60° of her, or perception reports nothing. Send one completed `gesture` between the player and Bea. Expect one visible observation by Nora, one `betrayal` and Nora's tuple toward the player at [3, 0, −3, 4, 0], from 6 − 6, the smaller of −3 and 3 − 3, and 6 − 2. Force the stay draw to fail and expect a breakup within 24 hours, then [3, −2, −3, 0, 0].
14. Milestone 5, L wide. Repeat check 13 with an opaque blocker across the whole line of sight, and then with a clear glass one, both supplied by `force` through perception's `registerScene`. Expect no observation and no change in the first run, and the full result of check 13 in the second.
15. Milestone 5, edge case at L. Make the player and Nora partners. Let only Ivo, her friend, see the player's date with Bea, without a gesture, and tell Nora through `relay` with permission to use his name. Expect a question that names Ivo and no betrayal. Deny it with Nora's T at 3 and expect no step. Repeat with T at 2 and expect one step and no betrayal. Tell the same account twice and expect one question. Expect no line about an affair the player has neither seen nor heard of.
16. Milestone 6, normal camera at L. Make the player and Nora partners for 8 weeks at [5, 6, 4, 6, 0]. Ask about moving in at U. With housing absent, expect yes, a pending agreement and no change of key or household. Expect a refusal at 7 weeks and 6 days, and another with T at 3.
17. Milestone 6, L wide. Use Lee, `p0026`, aged 61, alone in the owned household `h0008`, and Tariq, `p0039`, aged 50, alone in the rented `h0015`. They pass the age rule, because 61 / 2 + 7 = 37.5, and no edge links them. Force them partners for 26 weeks at [5, 6, 4, 6, 0] and the move-in chance to succeed at U. The first Saturday at least 14 days later is 3 October 2026, because 1 October is a Thursday. Expect both households unchanged at 09:59, and after 10:00 both people in `h0008`, because an owned home is preferred. Expect all 2,493 population-file people still present once each. Count by ID, because the resident model's `size()` also counts role people.
18. Milestone 6, edge case at L. Break up that couple on Monday 5 October 2026 at 20:30. Expect Tariq, who has no right to `h0008`, to sleep elsewhere from 22:00 on Tuesday, because the breakup was later than 20:00, with a named host, a recorded short stay or, without housing-registry, household `h0015`. Fail the household write once and expect one successful retry with both people always housed. Repeat checks 17 and 18 with Lee and Jordan, `p0107`, aged 48, a tenant whose child `p0108` is 14. Expect the child to be in Jordan's home at every instant.
19. Milestone 7, normal camera at L. Run 7 days with the ordinary seeded schedules, pick one booked resident date from the trace and move the player to its place 5 minutes before its start. Most residents have no body today, so milestone 7 delivers two temporary ones for a date near the player. Expect both to enter and leave out of view, and `dateEnded` to match what was seen. With no venue provider the place is 308 Lester Street. List the missing providers.
20. Milestone 7, L wide. Run 52 weeks for seeds 1, 2 and 3 with detailed bodies off and, as in the calibration, three random eligible candidates forced for every attempt. Expect between 520 and 680 couples at the end. This chosen range is about 5% below the starting 552 and 7% above the calibration's highest 638. Expect 0 pairs under 18, related pairs, people with two agreed partners, dates whose two people were in different places, and breakups known without a recorded route. Report app share, dates and moves without a limit. Repeat with the real candidate providers and report the couples without a limit.
21. Milestone 7, edge case at L. With the same seed and no player partner, run 7 days in one `advanceTo` and in 168 hourly ones. Expect identical snapshots. Then run them in one plain `clock.skip` and expect every review and session handled once, in order, at its own due instant. Scores and later choices may differ there, because one skip applies its scores at its last minute. Reload in the middle of a date, a session, a talk and a pending move, and expect each to continue once with no second message or score. Make the save fail once and expect play to continue and the retry to succeed.
22. Milestone 7, performance at L wide. Load 440,500 synthetic people with 29,155 accounts and turn the trace off. Time only the item's own calls, outside the capture harness, which replaces `performance.now()`. Nothing is measured yet, so first record the frame time without the service. After one warm-up batch, expect five batches of 100,000 `status` calls to have a median of at most 50 ms. Process the busiest evening game minute, with every session in it, 30 times and expect a median of at most 2 ms and a maximum of at most 8 ms. Advance 8 hours and expect at most 1,000 ms in total and 8 ms in any frame. These limits are chosen to fit one 16.7 ms frame. Expect no difference in draw calls or triangles with the service on and off.

## Out of scope

- Phone screens, swiping and the app's name: phone-dating-app. Message display: phone-messages-app.
- Touch, crying and public arguments: couples-and-dating, social-gestures-and-greetings and paired-social-touch. Sex is not shown.
- Outfit, paying and staff behaviour on a first date: social-dating-first-dates.
- Engagements, weddings, babies and ageing: life-events-and-ageing and social-weddings.
- Scores and cooling: relationships. Message delivery: messaging-backend. Gossip: reputation-and-gossip.
- Leases, prices, keys and packing: housing-registry, rental-market-and-leases and the moving quest.
- Fights and crimes after jealousy: grudges-and-revenge, combat and police response.
- Fields for gender, pronouns or orientation: the population and player profile owners.
