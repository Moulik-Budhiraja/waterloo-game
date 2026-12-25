# Call centre agent

## Summary

The player can work a paid shift in a call centre in Waterloo or Kitchener. They sit in a cubicle, put on the headset and take calls. Each caller has an account, a real problem and a visible temper. The player checks who is calling, looks up the record, fixes the problem or explains why it cannot be fixed, and files a note. Other shifts make calls instead, under the Canadian telemarketing rules. A wall board and the screen show the queue and targets, and resident agents work the same queue at the other desks.

## References

Read on 24 December 2026. "Search summary" means that only a search result's account of the page was read. No page gives a frame count.

### Games

- [On Hold - Call Center Simulator](https://store.steampowered.com/app/4847040/On_Hold__Call_Center_Simulator/), released 10 October 2026, page opened. Agents verify identity, callers have mood and patience, dead air lowers the mood, and one line makes cold calls. Take that loop, not its text, names, art or lock after three failed checks.
- [I Get This Call Every Day](https://en.wikipedia.org/wiki/I_Get_This_Call_Every_Day), 2012, search summary. Take the idea that a polite answer can still be a privacy breach.
- [Work task kit](work-task-kit.md) holds the counted timings reused here. A typed digit shows in the same frame. A press leads to a result after two held frames, with no lockout after release.

No call centre footage was timed. Every feel value below is reused from a named spec or marked chosen, and milestone 1 starts with a frame count.

### Real call centres

- [CloudTalk benchmarks](https://www.cloudtalk.io/blog/5-call-center-metrics-for-successful-benchmarking/) and [AmplifAI benchmarks](https://www.amplifai.com/blog/call-center-kpi-benchmarks-by-industry), 2026, search summaries. The usual target is 80% of calls answered in 20 s. Average handle time is about 6 min 3 s, and 5 to 8% of callers give up.
- [How to calculate service level](https://www.callcentrehelper.com/how-to-calculate-service-level-71275.htm), search summary.
- [After-call work](https://voiso.com/articles/average-after-call-work-time/), search summary. The average is about 45 s, and 30 to 90 s is typical.
- [CRTC Unsolicited Telecommunications Rules](https://crtc.gc.ca/eng/trules-reglest.htm) and [key rules](https://crtc.gc.ca/eng/phone/telemarketing/tobligations/rules-regles.htm), search summaries. Calls are allowed 09:00–21:30 on weekdays and 10:00–18:00 on weekends. The caller first says who they are and why they are calling. A do-not-call request goes on the company's list within 14 days. A live agent must speak within 2 s, and at most 5% of answered calls a month may be abandoned.
- [HGS opened a contact centre in Waterloo](https://www.waterlooedc.ca/blog/hgs-opens-new-contact-centre-and-innovation-hub-in-waterloo) on 15 May 2025, search summary. No street address was found, so nothing is placed for it.
- Regional wages are in `tools/world/findings/spec-job-catalogue/regional.csv`, revision 18 November 2026. Group 64409, customer and information services, has a median of $23.50 an hour. Group 65109, telemarketing and other sales, has $19.70.

### Equipment

- [Poly Blackwire 3220 data sheet](https://www.headsetsdirect.com/wp-content/uploads/2018/04/Blackwire-3220-Data-Sheet.pdf), 2018, search summary. 155 × 32 × 178 mm, with a 130 mm boom and a 1.61 m cable. Copy the sizes, not the brand.

## Player experience

I walk between beige cubicle walls. A board on the end wall shows three calls waiting. I sit, and my hand puts the headset on my head without another key.

I press E at the screen, then Ready. A soft tone sounds and a man starts talking before I have read his name. Six of eight tone bars are lit. I can greet him properly, or cut in.

He reads out his account number and I type it. The postal code he gives matches. The birth date does not. If I tell him anything about the account now, I have made a serious mistake, however friendly he sounds.

The next caller is furious. If I let her finish, say that I heard her and tell her what I am doing, the bars drop. If I talk over her, tell her to calm down or say nothing, they climb until she hangs up. I can put her on hold, mute myself or fetch a supervisor.

On an outbound shift I press Dial until someone answers. One person wants the offer. Another wants to be left alone for good.

A good version always shows why a caller got angrier. A bad one has a random mood meter, marks the right choice or hides the reason for a grade.

## Behaviour and numbers

Seconds are play seconds. All call timers add `frame.dt` in this item's `update`, so they stop while the map pauses play. Dates and calling hours read [the game clock](../../src/things/game-clock/live.ts). In live mode it runs one game second per play second. With a time chosen by hand or pinned it stands still while call timers go on. "Update" below means one call of this item's `update`.

Every varied choice uses the draw function of [phone calls](phone-calls.md): FNV-1a over the parts joined by `/`, then the Murmur3 finaliser, divided by 2^32. The parts here are `call-centre/<name>/<site>`, the Toronto date and the call's number n that day, starting at 1.

### Roles, hours and pay

- **Inbound agent:** takes calls for 2,350 cents an hour, sourced, in the employer's signed hours or else the catalogue's.
- **Outbound agent:** makes calls for 1,970 cents an hour, sourced, 13:00–21:00 Monday to Friday and 10:00–18:00 on weekends, chosen to fit the calling rules.

[Work shifts and pay](work-shifts-and-pay.md) owns sign-in, lateness, breaks, warnings, raises and pay. This item pays nothing itself. A sale gives no commission, because that would reward ignoring a clear no.

The catalogue needs at least two skills and three tasks for each role. Give both roles `listening` and `typing`. The inbound tasks are answer, resolve and record. The outbound tasks are introduce, respond and record.

### Sitting down and the headset

1. E on the chair uses the timing in [office furniture](office-furniture.md), 2.000 s for a tucked chair. This item starts its own clock at the event that ends that motion.
2. If the player is signed in and the place is assigned to them, the right hand reaches for the headset. Contact is at 0.300 s, the kit's reach time. The headset is on the head at 0.900 s and the hand is down at 1.000 s, both chosen. There is no extra press.
3. Movement, jump or a hit before 0.300 s leaves the headset on its stand. From 0.300 to 0.900 s the hand returns it to the stand in 0.300 s.
4. Standing up does not end a call. The cable is 1.61 m long, so the head can be at most 1.50 m from the jack, chosen to leave 0.11 m of slack. At 1.50 m the headset comes off and hangs from the desk by its cable. Sitting down again puts it back on by step 2.
5. An unassigned person can sit there, but the headset stays on the stand and the phone shows "Sign in".

The headset belongs to the workplace, is not an inventory object and cannot be carried off. While worn, its instance matrix is the world matrix of the rig's `b.Head` bone times a fixed offset, because an instance cannot be a bone's child. `src/main.ts` finishes poses after the features' `update`, so copy the matrix in the mesh's `onBeforeRender`, or the headset trails by a frame.

### The workstation screen

E on the monitor while seated opens the workstation. It uses the UI framework's blocking surface, which stops movement but does not pause play. Escape closes it at once, even from a text field, and the call goes on. The monitor in the world shows the same page through `setInput`.

The framework's `Definition` has no `layout` or `key` field today. [Productivity apps](productivity-apps.md) specifies `layout: 'wide'` and `key(event)`, and whichever item is built first adds them. Its wide window is 928 × 500 at 960 × 540 and 812 × 350 at 844 × 390, including a 44 px title bar with Close.

At 960 × 540 the page is therefore 928 × 456: a 36 px header, a 276 px body and four 36 px rows. The script is 270 px wide, the record 388 px and the phone 270 px. At 844 × 390 the page is 812 × 306, with one pane at a time, tabs in the 36 px header, a 94 px body and four 44 px rows. Panes scroll and the rows never do. Text is at least 14 px. On the 512 × 288 world canvas the page is 512 × 252, with a dark band of 18 px above and below.

Call `present` once for each opening. Build the page as one `preview` node of fixed CSS size and change its contents in place, because another `present` clears a held press and a changed size rebuilds the node. `present` returns false while the map, a lift or another panel is open. Then nothing opens and the monitor offer stays.

The header always shows the state, call clock and tone bars. The phone pane has Hold, Mute, Transfer, End, and Ready or Break. Above them a strip shows calls waiting, longest wait, answered in 20 s, the player's average grade this shift, and average handle time beside its 165 s target.

### Choosing a line

The footer shows two to four lines that make sense now, in the exact words that will be spoken. No row is marked as right. The script pane shows the official wording, so a player who reads it can find the complete row. The draw `order` orders the rows.

- **Press** on a row, or key 1 to 4 down: the row lights in the next update. Nothing is said.
- **Release** on the same row, at least 2 updates later: the line is final. Its caption starts in the next update and the silence timer stops. A release after 1 update waits for the second.
- **Slide off, Escape, blur or a hit** before release: nothing is said. The row can be pressed again at once.
- **Press while the agent speaks:** ignored, with no buffer.
- **Press while the caller speaks:** the caller stops, the agent speaks and the interruption rule applies.

By default the framework presses the nth button of the whole panel on a digit. So this item's `key` hook takes 1 to 4 on key-down, and the item listens for the key-up itself. When the account or note field has focus, the hook returns false and digits are typed.

A line lasts 1.0 s plus 0.06 s for each character, from 1.5 to 7.0 s, the caption rule in phone calls. No line may pass 100 characters, which last exactly 7.0 s. The caller answers 0.20 s after the agent stops. The next rows appear when the caller's line starts.

**Captions.** The voice pipeline ships no recordings today. Its `speak` then ends as `missing rendition` with no caption, because the caption service shows only lines that the mixer plays. So this item draws every line itself, above the rows. While the page is closed it uses `city.notify(text)`, which lasts a fixed 4 s, so it repeats the call for longer lines. Follow the caption service's `speech` preference.

**Voices.** When recordings exist, callers use the `phone` route, 300 to 3,400 Hz with no position. A caller who is not a resident needs `namespace: 'service'`, a `service:` speaker, `recorded: true` and no body, or the request is refused. Resident agents use `direct`. The pipeline refuses `player` as a speaker, because the player has no resident record, so the player's lines stay captions.

**Overhearing.** The pipeline tells perception nothing. For each line of the player, muted or not, this item calls perception's `emit` with one `conversation` sound, without `words` or `actor`, because heard words are saved in each hearer's memory. The sound carries 12 m less any layer loss. Perception counts furniture as a wall, which costs 16 m, so nobody behind a cubicle panel hears the player until the office item supplies panels as `panel`, which costs 8 m.

### One inbound call

1. **Ready.** The state is `ready` only when the player is seated, wears the headset and has pressed Ready.
2. **Connect.** A 0.25 s tone at 440 Hz sounds in the ear, chosen. The call then connects by itself.
3. **Greeting.** The script row gives thanks, the company and the agent's first name. After a row without the company, the caller asks "Who is this?" and the script row returns. That is one repaired mistake.
4. **Reason.** The caller says the problem in one to three lines. An angry caller always uses three.
5. **Account.** The caller reads eight digits. The player types them and presses Enter. Each digit shows in the same update. A wrong number shows "No account found" and keeps the digits for correction. The caller's first repeat is free and each later one adds temper.
6. **Proof.** The caller gives two facts out of postal code, birth date and last payment. Each fact on the record has Match and Mismatch buttons. Both must be marked before the caller counts as verified. Marking a false fact as a match is allowed, and leads to a privacy breach at step 7.
7. **Resolution.** The record shows the facts of the case, a policy line and seven buttons. The player presses one action and says the line that explains it. An action can be undone until the call ends.
8. **Close.** The script asks if there is anything else. The caller answers and the line closes.
9. **Wrap-up.** The player picks one of six reasons and presses File. The action fills in the note, which the player may edit up to 140 characters. The phone returns to Ready by itself unless Break is on.

Account numbers are 10,000,000 + floor(u × 90,000,000). Two open calls never share one. If a number is taken, use the next free one, wrapping at the end.

The draw `proof` decides honesty. Below 1/24 the caller gives one wrong fact, then corrects it when asked again. From 1/24 up to but not including 1/12 the fact stays wrong. Otherwise both are right. The rates are chosen.

### Case sheets

Each employer signs one programme. The draw `sheet` picks floor(u × 4) in the order below. If the same sheet came in the previous call to that agent, take the next one in the list, wrapping at the end.

Each row gives the record and policy, then the **right action**, then the tempting mistake.

Insurance:

- `claim-status`: adjuster visit booked, no amount decided. **Note only.** Promising an amount.
- `add-driver`: a new driver needs a signed form. **Send form.** Adding the driver by phone.
- `missed-payment`: one missed payment, inside a 30-day grace period. **Move payment date.** Cancelling the policy.
- `other-person`: asks for a former partner's new address. **Refuse and note.** Reading it out.

Bank:

- `lost-card`: active and lost. **Block and replace.** Replacing without a block.
- `fee`: first late fee in 12 months, one refund allowed. **Refund fee.** Refusing it.
- `second-fee`: a fee was refunded 5 months ago. **Refuse and note.** A second refund.
- `new-address`: a change needs identification in person. **Send to branch.** Changing it by phone.

Internet:

- `outage`: cable cut on the street, repair time shown. **Add one-day credit.** Booking a technician.
- `slow`: restart already tried twice. **Book technician.** Asking for another restart.
- `price-rise`: the promotion ended and one current offer fits. **Apply offer.** Refusing to look.
- `cancel`: no contract, one offer may be mentioned once. **Cancel service.** A second offer after no.

Parcel:

- `late`: no scan for more than 48 h. **Open trace.** Telling them to wait.
- `wrong-address`: still at the depot. **Redirect.** Opening a trace.
- `damaged`: delivered with photos of a crushed box. **Open damage claim.** Sending it again without a claim.
- `neighbour`: left at number 14 with a signature. **Note only.** Opening a trace.

In `claim-status`, `other-person`, `slow`, `cancel` and `late` the tempting mistake is a spoken line, which cannot be undone. In the other 11 sheets it is a button, and for `fee` and `price-rise` that button is "Refuse and note".

The seven buttons are the right action, the tempting wrong button, four actions from other sheets of the same programme and "Note only". If one of these is missing or repeated, fill the space with "Refuse and note", "Call back later", "Send form", "Send to branch", "Open trace" and "Book technician", in that order, and skip repeats. The order on screen is alphabetical. "Cannot verify" is a separate button beside the two proof facts, on every call.

Every sheet needs its own words. Write a calm, an annoyed and an angry wording for each caller part and two wordings for each agent row. Company, street, repair time and amounts come from the case, never from a real firm. This example sets the tone and length.

The agent starts, the two take turns, and each line ends with its characters and seconds.

1. Thank you for calling Grandline Internet. My name is Sam. How can I help? (73, 5.38)
2. My internet has been down since last night and I work from home. (64, 4.84)
3. I am sorry about that. What is the account number on your bill? (63, 4.78)
4. It is 4 0 7 1 5 5 2 8. (22, 2.32)
5. Thank you. What postal code and birth date are on the account? (62, 4.72)
6. N2L 3G1, and the ninth of March, 1988. (38, 3.28)
7. Thank you, Dana. A cut cable on your street is being fixed. It should be back by 4 p.m. (87, 6.22)
8. All right. So it is not my box? (31, 2.86)
9. No, your box is fine. I have added a credit for one day to your bill. (69, 5.14)
10. Good. That is all I needed. (27, 2.62)
11. Thank you for calling. Goodbye. (31, 2.86)
12. Bye. (4, 1.50)

The agent speaks for 29.10 s and the caller for 17.42 s, 46.52 s together. A line that states record facts is offered only after the record is open and both proof facts are marked. "I have added a credit" is offered only after that action is pressed.

### Temper

Temper is a whole number from 0 to 100, clamped after each change. It exists for one call only.

- Calm, 0–29: 2 of 8 tone bars, even voice.
- Annoyed, 30–59: 4 bars, short sentences and sighs.
- Angry, 60–84: 6 bars, loud and fast.
- Furious, 85–99: 8 bars, shouting, may swear.
- Gone, 100: 8 bars, then dark. One last line of at most 2.0 s, then a hang-up.

The draw `temper` sets the start: 20 below 0.50, 45 below 0.80 and 70 otherwise. Add floor((wait − 20) ÷ 10) for a wait in the queue over 20 s, at most 20. A wait of 29.9 s adds 0, 30 s adds 1 and 220 s or more adds 20. The highest start is 70 + 20 = 90.

These shares and all the changes below are chosen.

- An angry or furious caller finishes all three opening lines without being cut off: −5
- First line that repeats the caller's own problem back: −10. Second: −5. Third and later: +5
- First line that says what the agent is doing next: −5
- The right resolution is explained: −20
- A refusal with the policy reason: +10. Without a reason: +20
- Asking again for something already answered, after the free repeat: +10
- Speaking over the caller: +8
- "Please calm down": +15
- A rude line: +25
- Pressing Hold without saying so first: +10

Each change applies when its line ends, except an interruption and an unannounced hold, which count at the press. The caller's next line uses the new level. A word beside the bars, such as "Interrupted", shows the last cause for 3.0 s, chosen.

**Silence.** When the caller has finished and it is the agent's turn, a timer starts. At 6.0 s temper rises by 5 and the caller says "Hello?" It rises by 5 again every 4.0 s. The row "One moment while I look" moves the first step to 20.0 s, once for each question. At 45.0 s of silence the caller hangs up. From 20, ten steps bring temper to 70 before the caller leaves at 45 s. From 70, the sixth step at 26 s reaches 100.

**Hold.** "Can I put you on hold?" followed by Hold costs nothing for 45 s, then 5 every 15 s. The caller leaves at 180 s, which is the longer hold limit in phone calls. The 9 steps from 60 to 180 s add at most 45. The caller hears two soft notes every 5 s. The tone bars keep showing the real level.

**Mute.** The caller does not hear a muted agent. The player may say any row, even a rude one, without a reaction, but the silence timer runs and the row's work does not count. Residents nearby may still hear a voice. The mute button and the light on the boom turn red.

**Bad language and warnings.** At furious, the caller's lines may contain a mild insult. The rows then include "I want to help, but I will have to end the call if this goes on." If temper is still 85 or more after the caller's next line, the row "I am ending the call now" appears. Ending the call that way is approved and the call is excluded from grading, but only if none of the agent's own acts raised the temper during that call. Otherwise the grade is 0, so a player cannot provoke a caller to escape a hard case.

### Supervisor

Transfer asks for a supervisor. It is right when temper is 85 or more, or when the caller has asked for one. A caller asks once when a refusal leaves them at 60 or more. The supervisor is the resident whom the employer's roster names, or the test adapter's supervisor on the stage. They take the call after 8.0 s, chosen. The caller waits as on an announced hold.

A right transfer completes the call. Any other comes back after 8.0 s with "This one is yours" and counts as one repaired mistake. If no supervisor is free within 30 s, the caller returns, and the new row "They will call you back" completes the call.

### Mistakes, time and grades

Each connected call is one assignment, with the kit's grades of 100, 50 and 0. Use the first row that applies.

1. Power, network, alarm or approved ending made the call impossible: excluded.
2. A record fact, or another person's detail, was told to a caller with no right to it: 0.
3. The agent pressed End before the case was closed, or left the desk until the caller hung up: 0.
4. The caller hung up before the right resolution was explained: 0.
5. The call ended without the right action on the record, or a false promise was made: 0.
6. The caller heard two rude lines, and the supervisor takes over: 0.
7. The case was completed with one or more mistakes below: 50.
8. The case was completed: 100.

The mistakes for row 7 are a missing company name, a wrong action later undone, the tempting line of `slow`, `cancel` or `late` followed by the right action, one rude line that was heard, a wrong transfer, a call over its time limit, and a note not filed in 90 s. For a caller whose fact stays wrong, "Cannot verify" replaces the sheet's right action, and the right line does not confirm that an account exists.

The target talk time is 120 s, or 150 s when the start temper is 70 or more. The clock turns amber there. The limit is 1.5 times that, so 180 or 225 s, and the clock turns red. Announced hold up to 45 s and all waiting for a supervisor do not count. These are chosen, well under the real average, because a game call has no long pauses. At exactly 180.0 s the call is inside the limit. Round clocks to 1 ms before every comparison, because added steps are not exact.

Wrap-up has a 45 s target from the benchmark. At 90 s, the top of the typical range, the phone files the note with the reason "Other" and the mistake counts. The handle-time target is 120 + 45 = 165 s.

The result stays on the phone pane until the next call, with the grade and one sentence for each mistake. The shift owner's raise needs an average of 85, so the screen shows 85 as the quality target. Service level and average handle time change no pay and no grade, because one person cannot control the queue.

### The queue and other agents

Let N be the number of agents rostered and present, including the player. The mean gap between calls is 165 ÷ (0.80 × N) seconds. The load of 0.80 is chosen. For N = 18 the gap is 11.46 s and the Erlang C formula gives 82% answered in 20 s. For N = 6 the gap is 34.38 s and it gives 55%. For N = 0 the site is closed and no calls exist.

The gap before call n is the smaller of −ln(1 − u) × mean and 5 × mean, using the draw `gap`. At u = 0 it is 0. When N changes, only gaps not yet started use the new mean. A caller waits 60 + 240u s with the draw `patience`, then gives up. A computed day of 27,000 s at `qa-floor` on 2026-06-16 with N = 18 gave 2,380 calls, 7 of them abandoned and 83% answered in time. The free agent who has waited longest gets the call, and equal waits go to the lower position ID. That agent waits about 41 s between calls.

If the employer supplies real cases, use them in its order instead of this rule. A shift with no calls is allowed. A caller who gave up before connecting creates no assignment.

A resident agent handles a call in 165 × (0.6 + 0.8u) s, from 99 to 231 s, with the draw `length`. The last 45 s is wrap-up. Their grade draw gives 100 below 0.80, 50 below 0.95 and 0 otherwise, chosen to average 80 + 7.5 = 87.5. They wear the headset, talk and type. At most the two nearest have audible words, once recordings exist. The rest use the office's own murmur.

The board shows calls waiting, longest wait, agents free, and the share of calls in the last 30 minutes that were answered in 20 s. Calls that gave up count in the total. With no calls it shows a dash. It is green at 80% or more, amber from 60% and red below, all chosen.

The phone stops offering calls 330 s before a meal or the end of a shift: 225 + 90 = 315 s for the longest normal call and note, plus a chosen margin of 15 s. The pane then shows "Finish up". Break does the same thing at any time, and the shift owner judges an unapproved one. A call still open at the end is resolved by that owner.

### Outbound calls

Pressing Dial starts the dialler. It tries the next number on the list every 6 s, and a person who answers does so after 6 s of ringing, both chosen as one ring cycle. An unanswered attempt stops after four cycles, 24 s. By the rule in phone calls, an unknown number is answered when its draw `unknown/<person>/<date>` is below 0.19. The player hears faint ringing and sees each number change.

When someone answers, every other attempt stops in the same update and the agent is connected at once. If two answer in the same update, take the earlier attempt. A number not yet dialled stays next on the list. After 12 attempts with no answer, 0.81^12 = 8.0% of tries, the dialler stops and shows "No answer". Unanswered attempts create no assignment.

The script says the agent's name, the company and the reason. A row that leaves one out is a repaired mistake when the person asks. The draw `call-centre/reply/<person>/<date>` decides the answer.

- Below 0.10: "Take me off your list." Press Do not call, confirm it aloud and end.
- 0.10 to below 0.30: yes. Read the terms and press Accept offer.
- 0.30 to below 0.55: asks the price, then says no. Give the price, thank them and end.
- 0.55 and above: no. One reason is allowed. After a second no, thank them and end.

The shares are chosen. The two campaigns are `renewal`, which offers a customer the same plan for another year, and `survey`, which asks three questions and sells nothing. For `survey`, yes means that the person answers all three questions.

A second attempt to persuade after a clear no adds 15 temper and is a mistake. Leaving without pressing Do not call after that request gives 0. From that moment the employer never dials a listed number again.

Outbound people start at temper 45, chosen. Wrap-up is the same. The Dial button is off outside 09:00–21:30 on weekdays and 10:00–18:00 on weekends, and off at exactly 21:30 or 18:00. A connected call may finish. Holidays follow the employer's calendar.

### Who is on the line

Every caller today is made only from the case, with a name and an account but no home or resident ID, and never becomes a resident. No code records whether a resident is a customer, asleep or on the phone.

A resident may be the caller only after the employer's case provider names them as a customer and phone calls delivers its `engage` hook, which keeps their phone busy. They must be alive and free, and their relationship `stage` with the player must not be `friend` or `close friend`, because staff do not open the accounts of people they know. They know only the agent's first name, so a bad call changes nothing between them.

## States and edge cases

The agent states are `off`, `away`, `ready`, `dialling`, `connected`, `hold`, `wrap` and `break`. Putting the headset on moves `off` to `away`, and taking it off in `ready` moves to `away`. Ready moves `away` or `break` to `ready`. A call moves to `connected`, its end to `wrap`, and File to `ready`, or to `break` if that was asked for. An agent has only one call.

**Order in one update.** First apply power, alarm and shift changes, then the end of a line, temper, a hang-up and time limits, then a release, and last a new call. So a release in the same update as the hang-up says nothing.

**Leaving the desk.** When the headset comes off during a call, the caller hears nothing and the silence timer runs. Coming back before 45 s continues the call. "One moment while I look" also covers an absence, up to its 20 s step.

**Hits and falls.** A hit or a shove takes the headset off and leaves it hanging from its cable, with no collision. The caller hears silence. A resident agent who is hit or flees leaves their call, and that caller goes back to the front of the queue with 10 more temper. Being knocked out or arrested ends attendance by the shift owner's rules.

**Two people and one place.** Office furniture decides who gets the chair. The phone accepts only the assigned worker. If the place is broken or taken, ask the employer for another. With none free, the shift stays open and that player gets no calls.

**Walls.** Cubicle panels do not block the headset cable, but E needs a clear line to the chair and monitor. A caller hears only the agent, never the room.

**Power and alarms.** No built item owns building power or fire alarms, so only the test adapter supplies them today. A power cut turns the monitor off and closes every line in that update. Open calls are excluded from grades and a draft note is kept. When power returns, the phone starts in `away`. A fire alarm does the same and stops new calls until the all-clear.

**Closing and holidays.** At closing, waiting callers hear a closed message and leave without counting as given up. When daylight time starts or ends, shifts use their signed instants and the dialler uses the local time at each attempt.

**Time skips.** Waiting or sleeping never answers calls. If time is skipped during a call, the caller has gone and the result is row 3. Resident agents' calls during a skip are settled from the same draws in order, without voices.

**Reload.** Save after every confirmed line, mark, action and note. On reload a call resumes after the last finished line, the caller says "Are you still there?" and a half-spoken line is said again from its start. The silence timer then starts at 0. Typed digits, mute and hold return as they were. Discard presses, focus and hand motions. The headset goes on again by the normal motion.

**Late and failed loading.** An error thrown from `setup` stops every feature and the map, and an error thrown from `update` stops this item until the page reloads. So `setup` loads no file, and this item catches its own model, page and site errors. If the headset model fails, keep the reduced version, which is built in code. If the page fails, show "Workstation unavailable" and offer no calls. Each call and load has a generation number, and a late result removes only its own objects. Stopping the item closes everything it opened in reverse order, once.

**A pending result.** After File, keep the result until shifts acknowledges it. Look up the first receipt before sending again. A second File does nothing. If the shift already closed the assignment, show its result.

**Privacy.** The record closes when the note is filed. Reports and events carry the case ID and outcome, never the account number, address or birth date. Gossip carries only the station shove story today. A saved open call keeps the case number and rebuilds the facts from the draws.

**Weather and season** change only the real cases that an employer supplies, such as outage calls.

## Interfaces

Code goes in `src/things/job-call-centre/`, with `thing.ts` for the live game and `index.ts` for the rules. The case sheets go in its `cases/` folder, the model source and check driver in `tools/things/job-call-centre/`, and exports in `public/assets/things/job-call-centre/`. Every folder with a `thing.ts` runs, so the item is live from its first commit. No save is replaced. These existing files change:

- `src/main.ts`: a `callCentreQA` getter on `walk`, like the other test getters.
- `src/things/ui-framework/index.ts`, `src/things/ui-framework/thing.ts` and `src/main.css`: `layout` and `key`, if productivity apps has not added them. Panels that use neither must keep their markup and keys.
- `src/things/localized-text-system/messages.ts` and `tools/things/localized-text-system/fr-CA-pending.json`: every line, with channel `speech`.
- `src/things/voice-pipeline/consumers.ts`, `tools/things/voice-pipeline/city.mjs` and this item's wishlist row, as described under Voice pipeline.

### Provided

- `CallCentre.site(id)`: N, queue, longest wait, service level and closing state.
- `agent(actor)`: state, position, call clock, temper level and shift averages.
- `call(id)`: sheet, stage, outcome and mistakes, without personal facts.
- `attachCases(employer, provider)`: real cases in a fixed order. Returns a disposer. A second provider for an employer throws.
- `doNotCall(employer, person)`: whether that person is on the employer's list.
- `subscribe(filter, listener)`: `queued`, `abandoned`, `connected`, `temper`, `held`, `disclosed`, `ended`, `filed` and `listed`, sent from a queue after the state is stored. An unknown event name throws. A listener that throws is removed and reported. Returns a disposer.
- `audit(city?)`: possible, placed and omitted sites, with a reason for each.

No wishlist item depends directly on this one on 24 December 2026. `card-fraud-and-identity-theft` can use `disclosed`, which gives the case ID and actor, and `job-office-worker` can use the headset model and `agent`.

### Used

The first eight items below are specs with no code today, so check their names again when each is built.

- [Work task kit](work-task-kit.md): `registerSpecialist('job-call-centre', 'call', provider)` with `read`, `reserve`, `validate`, `apply`, `receipt`, `release` and `present`. Use `open`, `attempt`, `observe`, `interrupt`, `resume` and `handover`. The note uses the terminal block through `editSession`. The kit makes the only `assign` and `result` calls. For an excluded call, supply its cancellation evidence.
- [Work shifts and pay](work-shifts-and-pay.md): `current`, `staffing`, `performance`, `leave`, and the events `taskAssigned`, `taskResolved` and `attendanceEnded`.
- [Job catalogue](job-catalogue.md): `forActivity('job-call-centre')`, `get`, `tasks`, `at` and `qualify`. It must hold the two roles above, with NOC groups 64409 and 65109.
- [Employers and workplaces](employers-and-workplaces.md): `workplace`, `roster`, `coverage` and `subscribe`. It must gain a `callCentre: {programme, campaign?}` field for a workplace.
- [Office interiors](office-interiors-generator.md): `positions(unit, 'cubicle')`, `current` and the events `ready`, `changed` and `removed`. The employer's owner calls `assign`, and this item only reads the result.
- [Office furniture](office-furniture.md): `place(id)` for the chair, desk height, free surface and cable points. The headset stand needs 0.12 × 0.12 m of that free surface. With no space, hang the headset on the edge of the side panel.
- [Home electronics](home-electronics.md): `read`, `connect` and `setInput` for `monitor-24`, and a `tv-43` for the board.
- [Phone calls](phone-calls.md): the draw function, caption times, ringing tones and person-answers rule. Until it exists, this item holds its own copy of the pure draw and caption functions. Its `business(owner, provider)` serves only 217 listed lines and gives a busy tone when a line is in use. For the centre's public number it must gain one listing for each placed site and accept a `queue` answer from the provider. The player then joins this item's queue, hears their place in it every 30 s, chosen, and reaches a resident agent.
- **Voice pipeline**, built. Add `'job-call-centre':['phone','direct']` to `routes` in [consumers.ts](../../src/things/voice-pipeline/consumers.ts), because a missing producer is refused. The pipeline's test requires that list to equal the 33 wishlist items that depend on `voice-pipeline`. So add that dependency to this item's wishlist row in the same change and raise the count by one. Use one exchange for each call and a `serial` that always rises.
- **Captions, UI framework, interaction arbitration, player activity state, character animation, audio system, resident model, relationships, perception, game clock, save state, localized text and capture harness**, all built. Direct offers use the kit's priority 0. `french-localization` finishes the pending French text.

List only installed items in `requires`, because an unknown ID stops the game at startup. The rules in `index.ts` are a factory that takes every unbuilt service as an adapter. Until the first seven items above are all present, only the test stage calls it, with adapters for the roster, supervisor, meals, assignments, results, power, alarm and screens. The live job stays hidden and `audit` names what is missing. Then add all seven to `requires` in one change. A test adapter never pays a wage or creates a resident.

**Who decides.** Shifts decides attendance and pay, the kit the grade form, office furniture sitting, phone calls the player's own mobile, and this item what happened in the call. If the player's mobile rings during a work call, they may decline it. Answering it mutes the work call.

**Save.** Use `waterloo.thing.1.job-call-centre`, version 1, scope `world`. Store for each site the date, next call number, queue, free-since times and the last 30 minutes of answers in one-minute groups. Store the open call's number, stage, finished lines, typed digits, temper, causes, marks, action, mute, hold, clocks, grade facts and pending serial. Store each employer's do-not-call list and next list position.

The store's `accepts` judges the whole record. If it refuses, the old bytes stay and nothing of this item is saved again. So `accepts` checks only the outer shape: a version, a list of sites, a list of employers and a `rejected` list. `setup` then checks each site and refuses temper outside 0–100, an unknown sheet, a negative time or two calls for one agent. It moves a refused site unchanged to `rejected` and starts that site empty. If the outer shape is refused, every site starts empty for that session and `audit` says so.

## Coverage

The item can appear at every workplace in Waterloo and Kitchener with a `callCentre` field and a finished office unit with cubicles or desks. On 24 December 2026 that is 0, because office interiors and employer records are not built.

Do not invent a site for a real company. List HGS as omitted with the reason "address unknown". An insurance or finance employer with at least 10 office workers uses the `insurance` floor, which has 18 cubicle places in the 16 × 20 m plan. If an employer uses only part of its office, the first places by address are call desks, up to its rostered count.

The programme comes from the employer's field, and its sheets have equal chances in both cities. Outbound is only for an employer with a campaign. Each call desk gets one headset and one stand. Each site gets one board for each 24 places, rounded up, chosen, on a wall that at least half of the places can see when standing, or else on the longest free wall.

In each city, every eligible workplace is either placed or omitted with one reason.

## Art direction

The headset has a spring-steel band, two foam cushions, a matte black shell and a thin boom with a foam tip. It is 155 mm wide, 178 mm high and 32 mm deep, with a 130 mm boom and a 1.61 m cable, 3 mm thick, chosen. The band stretches with the head, up to 175 mm, so that the cushions touch both ears without entering the head. Test it with every head and hair shape. Hair is pressed flat under a 20 mm strip below the band, chosen.

Use the material library's black plastic, brushed steel, foam and rubber. Show grey wear inside the band, a slight shine on the cushions and dust on an unused stand, in four steps of wear. A 2 mm light on the boom is green while live and red while muted.

The stand is a black bent-metal hook, 0.10 × 0.10 × 0.22 m. The cable is a curve from the jack to the left cushion that sags clear of the lap, without physics.

The board is a `tv-43` with a dark blue page and four large numbers. Each number is 160 mm high, which is 27.5 minutes of arc from 20 m, because 0.160 ÷ 20 × 3,438 = 27.5. With 540 lines and a 56° lens it is 81 ÷ d pixels high at d metres, so 12 at 6.8 m and 8 at 10.7 m. The phone pane shows the same values. The four numbers fill a 2 × 2 grid of 0.475 × 0.267 m cells in the 0.95 m wide picture, with 14 px labels in the canvas. The workstation page uses the game's own font, off-white panels and one blue accent. Use no real logo.

A headset with its stand has 1,800 triangles, or 600 reduced. A cable has 24 sections × 6 sides × 2 = 288, or 96 reduced. On desktop, 18 full sets take 18 × 2,088 = 37,584, limit 38,000. On the phone profile, 3 full and 15 reduced sets take 6,264 + 10,440 = 16,704, limit 17,000.

Use the reduced version when the headset is under 24 pixels high, and move that limit until check 24 passes. The limit is 3 extra draw calls in the main view, chosen: headsets, stands and cables, each instanced. Count shadow passes separately. Screens belong to the electronics budget.

One 512 × 512 set of colour, normal and roughness maps is stored as KTX2 and used as BC7 on desktop and ASTC 4 × 4 on phones, at one byte a pixel. With mipmaps it takes 3 × 512² × 4 ÷ 3 = 1,048,576 bytes, or 1.0 MiB. Four canvases of 512 × 288 hold the player's page, a talking page and a ready page shared by the neighbours, and the board. They take 4 × 512 × 288 × 4 = 2,359,296 bytes, or 2.25 MiB. The total is 3.25 MiB, limit 3.5 MiB. Repaint the board and shared pages at most once a second, and the player's page at most 10 times a second and only after a change.

Render the headset beside the approved court bench calibration piece for scale and light, and beside `monitor-24` for its plastic. Its look is pending until a person approves it.

## Milestones

```json
[
  {"title":"Sit down, wear the headset and finish one scripted call","goal":"Count one call from reference footage first, then deliver the test stage with its adapters, the headset, its motion, the workstation page and its framework hooks, line choices, captions and the full outage call."},
  {"title":"Callers with a temper","goal":"Add the temper rules, visible causes, silence, hold, mute, interruptions, warnings, hang-ups and their grades, with the price-rise sheet and forced callers for every level."},
  {"title":"Records, proof, all inbound cases and grades","goal":"Extend account lookup, identity checks and actions to all sixteen case sheets, and add transfer, wrap-up notes and the 100, 50 and 0 results through the work task contract."},
  {"title":"A working floor with a queue and targets","goal":"Add the shared queue, resident agents, wall board, service level, breaks, closing, power cuts and alarms."},
  {"title":"Outbound calls under the calling rules","goal":"Add the dialler, two campaigns, replies, calling hours and the lasting do-not-call list."},
  {"title":"Call centres across both cities","goal":"Bind every eligible employer, report every omission, and finish saving, the public number, reduced detail and performance."}
]
```

Milestones 1 to 5 can be reached only on the test stage. Milestone 6 opens the live job, and only after the unbuilt items under Used exist.

Before building the milestone 1 motions, count On Hold footage at its native frame rate. Quote the video, its frame rate and the frames from a choice press to the agent's first caption, from the end of the caller's line to the next choice, and from the ring to the connected call. If the first is not within one frame of 2 updates, or the reply gap differs from 0.20 s by more than 0.10 s, use the counted value and record the change. If no usable footage exists, record that and keep the values above.

## Acceptance checks

Nothing below has been run, and nothing can be set up today. The expected results come from the rules, the data and arithmetic. Milestone 1 delivers `node tools/things/job-call-centre/check.mjs N OUT`, a capture adapter through `registerCapture`, and `walk.callCentreQA` on localhost with `?qa` only. Its controls are `stage(options)`, `actor(pose)`, `call(sheet, facts)`, `press(target, ms)`, `advanceTo(ms)`, `clock(instant)`, `snapshot()`, `events()` and `dispose()`. `call` forces the caller, digits, proof and start temper. `clock` calls `walk.clockQA.pin` and then `walk.step(0.01)`. `advanceTo` repeats `walk.step(0.01)`. Milestone 4 adds `queue(rows)`, `power(on)`, `alarm(on)`, `meal(instant)` and `agents(n)`, and milestone 5 adds `list(people)`. Each milestone also supplies the test adapters that its checks name.

**Setup.** Run on Ralph in headless Chrome with Metal at 960 × 540, scale 1, with empty storage. Use the capture harness with `when` `2026-06-16T12:00:00-04:00`, `sky` `Clear`, `seed` 421 and pose (17.65 E, 66.70 S), yaw 2.45, pitch 0.38, standing on the stage floor. The adapter's `prepare` builds the stage before the pose is checked. That date is a Tuesday. One update is 0.01 s here. Times are within 0.02 s, positions within 0.005 m, and counts, temper and grades exact. Read counts, text and states from `snapshot()`. Images show only looks.

**Reloading.** The stage, pinned time and pose do not survive a reload. So load the page again without clearing storage, set the time, build the stage with the same site and position IDs, take the pose and sit down.

**Stage C.** Use Stage O from [office interiors](office-interiors-generator.md) with its `insurance` plan in the nineties look. Its floor top is at 65.6905 m and its centre at 17.65 E, 66.70 S. Unit point (x, z) is at 9.65 + x east and 76.70 − z south. Until that item is built, the check driver makes the same floor, 18 cubicles and chairs at the plan's positions. The player's desk, P, is the middle station of the row at unit (3.70, 7.96), which is (13.35 E, 68.74 S). Its approach point in the aisle is unit z 6.277, which is (13.35 E, 70.423 S), yaw 0. The board hangs on the north wall at (13.65 E, 56.75 S), centre height 2.20. The company is Grandline Internet, the agent is Sam and the site ID is `qa-floor`.

**Views.** The player view is the chase camera. The others are separate 56° cameras. The wide view is at (17.65 E, 82.70 S), height 16.0, yaw 0, pitch 0.760, with the ceiling hidden. The desk view is at (13.35 E, 70.10 S), height 1.90, yaw 0, pitch 0.45. Heights are above the stage floor. Wait for the stage's `ready` event before each capture.

1. Milestone 1, player view. Start at P's approach point, yaw 0, pitch 0.20. Hold forward until the chair is offered, then press E for 50 ms. When sitting ends, call that time 0. Expect the hand on the headset at 0.300 s, the headset on the head at 0.900 s, the hand down at 1.000 s and no further press. Both cushions must touch the ears within 5 mm and must not enter the head.
2. Milestone 1, full call. Use `call('outage')` with temper 20, account 40715528 and two true facts. Choose each agent row in the example 1.0 s after it becomes the agent's turn. Type the digits every 0.10 s from 0.10 to 0.80 s after the caller has read them, and Enter at 0.90 s. Mark the two facts at 0.30 and 0.60 s after they are given. Press Add one-day credit 0.50 s after "So it is not my box?" ends. Press each row 0.05 s early, so that its release falls at 1.0 s. Expect the call to end 53.97 s after the tone starts: 0.25 tone, 6 × 1.0 waiting, 46.52 speech and 6 × 0.20 reply gaps.
3. Milestone 1, wide view. Repeat check 1 from the wide and desk views. Expect one headset at each of the 18 places, only P's worn, and the monitor's page equal to the open page in text and state. Count from `snapshot()`, because at about 22 m a headset is only about 4 pixels high.
4. Milestone 1, edge case. Press a row and slide off it, press a row and press Escape, and press two rows during the agent's own line. Expect 0 lines spoken from these. Then hold a row for exactly 1 update and expect one line, started at the second update. With the account field focused, type 1 to 4 and expect four digits and no line. Stop the hand motion at 0.29 s and expect the headset on its stand. Stop it at 0.31 s and expect it back on its stand 0.300 s later.
5. Milestone 2, player view. Use `call('price-rise')` at temper 70. Let all three lines finish, repeat the problem back, say what happens next and explain the right resolution. Expect 70, 65, 55, 50 and 30 with 6, 6, 4, 4 and 4 lit bars, and one named cause for each change.
6. Milestone 2, losing the caller. Start at 70 again. Interrupt the first line, then choose "Please calm down" and then the rude line. Expect 78, 93 and 100, because 118 is clamped. Expect one last line of at most 2.0 s, a hang-up and grade 0.
7. Milestone 2, wide view. Give the player a caller at 85, announce a hold and wait 30 s. Record from the wide and desk views. Expect the hold state to be readable in the desk view, no change to any other headset and no second voice on the line.
8. Milestone 2, edge case for silence. At temper 20 say nothing. Expect 25 at 6.0 s, 30 at 10.0 s, 70 at 42.0 s and a hang-up at 45.0 s. At temper 70 expect 100 at 26.0 s. With "One moment while I look", expect the first rise at 20.0 s.
9. Milestone 2, edge case for hold, mute and warning. Announce a hold at temper 20. Expect 20 at 59.9 s, 25 at 60.0 s and 65 with a hang-up at 180.0 s. While muted, choose the rude line and expect no temper change and a red light. Start a call at 90, warn the caller, force another furious line and end the call. Expect it to be excluded. Repeat after one interruption and expect grade 0.
10. Milestone 3, player view. Complete all 16 sheets with their right action and a note filed 10 s after the call. Expect 16 results of 100 and one `assign` and one `result` for each. Then make each sheet's tempting mistake and end without the right action. Expect 16 results of 0. Repeat, but correct the 11 button mistakes and follow the lines of `slow`, `cancel` and `late` with the right action. Expect 14 results of 50, and 0 for `claim-status` and `other-person`.
11. Milestone 3, proof. Force one slip and ask again. Expect a corrected fact and a possible 100. Force a lasting wrong fact, press Cannot verify and say that line. Expect 100. Repeat, mark it as a match and read out the record. Expect 0 and one `disclosed` event without personal facts.
12. Milestone 3, wide view. Record from the wide view. Transfer a caller at temper 85. Expect the supervisor to take the call at 8.0 s and the player's phone to go to wrap-up. Transfer a calm caller. Expect the call back at 8.0 s, one mistake and a final grade of 50.
13. Milestone 3, edge case. End otherwise perfect calls at 180.0 and 180.1 s with start temper 20, and at 225.0 and 225.1 s with start temper 70. Expect 100, 50, 100 and 50. File notes at 89.9 s and not at all. Expect 100 and 50. Press File twice and lose the first reply. Expect one result.
14. Milestone 4, player view. Put the player at (17.65, 66.70), yaw 0.382, pitch 0, which faces the board. Force 10 calls answered in time, 2 answered at 25 s and 1 given up. Expect 77%, from 10 ÷ 13, in amber. Change one late answer to 20.0 s and expect 85%, from 11 ÷ 13, in green. With no calls expect a dash. Take the values from `snapshot()`. Then capture a separate 56° camera at (13.65 E, 59.75 S), height 2.20, yaw 0, pitch 0. From 3 m the numbers are 27 pixels high and must be readable.
15. Milestone 4, wide view. Use 18 agents on `qa-floor`. The mean gap is 165 ÷ 14.4 = 11.458 s. Expect calls 1 to 4 at 2.26, 3.33, 18.78 and 25.35 s from draws 0.179037, 0.088931, 0.740295 and 0.436824, and start tempers 70, 20, 45 and 45 from draws 0.811567, 0.374815, 0.503819 and 0.534535. The first four position IDs get them in order.
16. Milestone 4, edge case. Cut the power during three calls. Expect three excluded calls, dark monitors and no grade of 0. Restore it and expect `away`. Raise the alarm and expect no new calls until the all-clear. Use `meal` to set the meal 329 s ahead and expect no new call. At 331 s a waiting call still connects. With 0 agents expect 0 calls.
17. Milestone 4, a colleague leaves. Test agents are not residents, so `agents` reports one of them as knocked down during a call. Expect their caller first in the queue with exactly 10 more temper and one connection to the next free agent.
18. Milestone 5, player view. Use the list `lead-01` to `lead-12`, press Dial at 0 and expect attempts every 6 s. The first draw below 0.19 is `lead-09` at 0.099030. Its attempt starts at 48 s, so expect a connection at 54 s. Its reply draw is 0.177861, so the person says yes. `lead-10`, due at 54 s, must not be dialled.
19. Milestone 5, wide view. Record from the wide view. Force the reply below 0.10. Press Do not call, confirm it and end. Expect grade 100 and one `listed` event. Reload as described above, run the same list and expect 0 attempts to that number. Use 12 people with draws above 0.19 and expect "No answer" after the twelfth attempt has rung for 24 s, and 0 assignments.
20. Milestone 5, edge case. Pin Tuesday 08:59:59, 09:00:00, 21:29:59 and 21:30:00 and expect Dial off, on, on and off. Pin Saturday 20 June at 09:59:59, 10:00:00, 17:59:59 and 18:00:00 and expect off, on, on and off. Persuade twice after a clear no and expect temper 45 + 15 = 60 and a grade of 50.
21. Milestone 6, player view. In the outage call, reload in the middle of "So it is not my box?", as described above. Expect the same caller, temper, marks and typed digits, the line spoken again and a silence timer at 0 when it ends. Call the public number's provider directly and expect a place in the same queue and an answer from a test agent. Repeat from the player's phone once phone calls has the listing and `queue` answer. The milestone stays open until then.
22. Milestone 6, wide view and map result. Run `audit` on today's data and expect 0 placed. Expect HGS listed as "address unknown". Add one test employer with the field in each city and expect 2 eligible and 2 placed. Remove one office unit and expect 1 placed and 1 omitted with a reason.
23. Milestone 6, edge case. `walk.things.stop` and `restart` act on every feature, so make a separate instance with this item's factory. Dispose of it during loading, make it again and let the old result arrive. Expect one headset at each place, one surface, no leftover sound and an unchanged save. Load two sites, one with temper 101. Expect that site to start empty, its row unchanged under `rejected` and the other site to continue. Load a record with no site list. Expect every site empty, the stored bytes unchanged and no write.
24. Milestone 6, reduced detail. From the wide view, the desk view and the pose of check 14, capture all headsets at full detail and then at the chosen detail, with the same time and seed. Edges of different meshes cannot match exactly, so expect at most 518 of 518,400 pixels, 0.1%, to differ by more than 16 of 255 in any channel, both chosen. Move the wide camera 10 m toward the desks in 5 s and expect no visible step.
25. Milestone 6, performance. Nothing here has been measured. Run outside the capture harness, which replaces `performance.now`. Use the wide view with 18 agents talking. After 10 s record 600 frames without this item's update and objects as the baseline, then 600 with them. Expect the 95th percentile to rise by at most 0.8 ms at 1280 × 720 and 1.2 ms on the phone profile at 844 × 390, both chosen. If two baselines differ by more than that, set new limits first. Time the update alone in batches of 1,000 calls, because the browser's clock is coarse. Read draw calls and triangles from `walk.info()` straight after a render. Expect at most 3 extra draw calls, 38,000 and 17,000 triangles, and 3.5 MiB.

## Out of scope

- Attendance, breaks, wages, raises and dismissal: `work-shifts-and-pay`.
- Common work rules: `work-task-kit`. Role records: `job-catalogue`.
- Cubicles, chairs, office rooms, monitors and office murmur: `office-interiors-generator`, `office-furniture` and `home-electronics`.
- The player's own mobile calls: `phone-calls`. Emergency call taking: `emergency-calls-911`.
- Other office duties and claims processing: `job-office-worker`.
- Phone scams and stolen customer data: `card-fraud-and-identity-theft`.
- Recorded voices: the voice items that supply takes to `voice-pipeline`. French wording: `french-localization`.
- Owning a call centre: `player-owned-business`.
