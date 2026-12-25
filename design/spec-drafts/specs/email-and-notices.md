# Email inbox and official notices

## Summary

The player has one email account that fills only with mail the world causes. A phone bill, a car-share receipt, a hiring letter, a restitution notice, a landlord's entry notice, a cancelled class and a city newsletter each arrive from the system that made them, at the minute it happened. Mail reaches the account even when the phone is dead, underground or stolen, and the phone catches up when it has data again. Letters that need an answer carry a reply-by time, and the answer goes back to the system that asked, which decides the result. Official paper stays official: an email copy of a ticket or court notice says so and never starts a legal clock by itself. This item supplies the mailbox, the notice contract, the adapters and a plain working Email page, and `phone-email` later replaces that page.

## References

Pages marked "opened" were read on 24 December 2026. Pages marked "summary" were read only as a search result. This is a feel item, but no footage was played or timed on the computer that wrote this, so no value below comes from a frame count.

**Feel**

- [GTA Wiki, mail.eyefind.info](https://gta.fandom.com/wiki/Mail.eyefind.info) and [iFruit](https://gta.fandom.com/wiki/IFruit), undated (summary; the pages refused to open). Characters and companies both send email. Some messages start missions and others are plain spam. Take the mix, and mail that is tied to what the player did.
- [How do you reply to emails?](https://gamefaqs.gamespot.com/boards/634490-grand-theft-auto-v/67346112), GameFAQs board, undated (summary). Only some emails can be answered, a sign on the phone shows which, and each has one fixed reply. Take the clear sign. Improve on it by offering every answer the asking system accepts.
- [GTA 5 phone calls and emails after the final missions](https://www.youtube.com/watch?v=iS8Ge5tZNxA), undated (summary, not played). Take emails that react to a finished event. The delay between event and email still has to be timed.

**University and work**

- [University of Waterloo, statement on official student email address](https://uwaterloo.ca/information-systems-technology/about/policies-standards-and-guidelines/email/statement-official-student-email-address), 27 April 2020, opened. Every student gets an account for official communication, and subject lines should name the course. Take one account and course codes in subjects.
- [Emailing in LEARN](https://uwaterloo.atlassian.net/wiki/spaces/ISTKB/pages/861929646/Emailing+in+LEARN), updated 16 November, year not shown, opened. The course site has no inbox of its own, so its messages land in the ordinary account. Take the same.
- [Co-op interviews](https://uwaterloo.ca/co-operative-education/find-your-co-op-job/find-job-waterlooworks/interview), undated, opened. Interviews can be booked up to one business day ahead, some employers offer a choice of times, and a student who picks none may be given one. Take the choice of times.
- [Rank and match](https://uwaterloo.ca/co-operative-education/find-your-co-op-job/find-job-waterlooworks/rankmatch), undated, opened. A message confirms the match and gives next steps. The page gives no hours for a reply, so reply-by times belong to the hiring item.

**Bills, tickets and courts**

- [Kitchener Utilities customer service practices](https://www.kitchenerutilities.ca/en/customer-service-practices.aspx), undated, opened. Bills come monthly and are due when issued, with 17 days before a 2% late charge. An overdue message appears after 40 days and a disconnection letter at 60. Take the fields that a utility notice must carry. The utilities item owns the numbers.
- [City of Waterloo parking penalty bylaw](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/parking-administrative-monetary-penalty-system-bylaw/), opened. A penalty notice is served on the vehicle, by hand or by regular mail. Mail counts as served on the fifth calendar day. Payment is due 15 calendar days after service, and a screening can be asked for within 30. Email is not a listed method, so email here is a copy.
- [Region of Waterloo Provincial Offences Court](https://www.regionofwaterloo.ca/government-and-council/by-laws-tickets-and-court/provincial-offences-court/), undated, opened. Trial and meeting notices are sent by mail to the address on file, and a person has 15 days to respond to a ticket. Take the same rule that email is a copy.
- [Consent to service by email at the Landlord and Tenant Board](https://jamesbakerlaw.ca/resources/ltb-forms/consent-to-service-by-email), reviewed 31 October 2026, opened. Email counts only with written consent, is served on the day it is sent, and consent can be withdrawn at once in writing. Entry and rent increase notices are on the form. Hearing notices and applications are not, and termination notices have no box. Take exactly this split.

**Newsletters and spam**

- [Canadian anti-spam law overview](https://www.canadianadvertisinglaw.com/anti-spam-law/), copyright 2009 to 2025, opened. A request to unsubscribe must be honoured without delay and within 10 business days. Take an unsubscribe that works on every lawful newsletter.
- [CASL and transactional email](https://duva.ca/en/articles/lcap-courriel-transactionnel), undated (summary). Receipts and invoices do not need marketing consent. Take receipts that cannot be unsubscribed.
- [Kaspersky spam and phishing report for 2025](https://securelist.com/spam-and-phishing-report-2025/118785/), 11 February 2026, opened. Spam was about 45% of email traffic. Themes were fake government and streaming pages, prizes and investments. Take the themes, rewritten as our own.
- [Email statistics on marketing mail](https://sqmagazine.co.uk/email-statistics/) and similar results (summary). About 6.7% of lawful commercial email is filed as spam. The search result did not show which page gave the figure, so it is weak evidence. Take 6.7% for newsletters only.

**Our own code and specs**

- [Phone network and numbers](phone-network-and-numbers.md) supplies data, bills and the reference scene. [Messaging backend](messaging-backend.md) supplies the pattern of an extra page inside Messages. [Landlord and tenant disputes](landlord-tenant-disputes.md) supplies the notice record. [Phone calls](phone-calls.md) supplies the draw function.
- [device-services.ts](../../src/device-services.ts), [device-market.ts](../../src/device-market.ts), [city-state.ts](../../src/city-state.ts) and [shifts.ts](../../src/shifts.ts), read in this repository.

## Player experience

I rent a car-share car for $12. A moment later a line at the edge of the screen says "New email · Car share". I keep walking. When I stop and open Messages there is an Email choice with a count, and inside is a receipt with the amount, the time and what I bought.

A month after I got the phone plan a bill for $35.00 arrives at the minute it is issued. If I ignore it, one reminder comes three days before the line is cut. If the line is cut, the phone can no longer fetch mail, but a laptop, if I own one, or the library computer shows the warning.

I walk through the tunnel under Engineering 2 while a professor cancels tomorrow's class. Nothing arrives there. When I come back outside, one line tells me I have two new emails, and both show when they were really sent.

A company writes to offer an interview and lists three times. I pick one and it is booked, or it has just been taken and the message says so. Later a job offer says "Reply by Monday 17:00". I can accept, decline or let it lapse. Like every phone page today, the letter holds me still while it is open, and closing it lets me walk on with the answer still to give. If they improve the offer, the old letter is marked as replaced and can no longer be accepted.

When my landlord wants to come in, the email counts as notice only because I agreed to email in my lease. A parking ticket copy says that the paper one is official and repeats its due date.

On Thursday mornings each city sends what is on in the coming week, and only things that really happen. If I tire of it, I unsubscribe and it stops. Spam piles up in its own folder. There is more of it after I hand my address to sellers. Now and then one slips into the inbox, and its sender address is almost right. Nothing in my inbox is filler.

## Behaviour and numbers

### The mailbox

One account belongs to the player, not to a phone. Residents have no stored inbox. The systems that know a resident's facts already act on them, and 1,000 unseen inboxes would add nothing a player could see (chosen).

A message has a serial, source, event key, revision, kind, arrival instant, sender, subject, body parts, optional due time, optional reply-by time, actions, a paper flag, read flag and folder. Subject and body are text keys with values, never finished sentences, so the language can change later.

There are four folders: Inbox, Spam, Archive and Trash. The unread count covers the Inbox only. Lists run from newest arrival to oldest, and equal instants run from the higher serial to the lower.

Opening a message marks it read. Archive, Delete, Restore, Mark as spam and Not spam move it at once. Delete moves it to Trash. Moving a message never answers it, pays it or withdraws it.

### Kinds

| Kind | Caused by | Source installed today | Filed in Spam by mistake | Can unsubscribe |
|---|---|---|---|---|
| course | A class moved, changed or cancelled; staff announcements | Timetable service, but no teaching release is ready | Never | No |
| interview | An employer offers times | No | Never | No |
| offer | A job is offered, confirmed or ended | Yes, the kitchen job in `shifts.ts` | Never | No |
| bill | An invoice, reminder or cut-off | Yes, phone plan and Economy invoices | Never | No |
| receipt | A payment through an account | Yes, car share, cycle rental, phone plan | Never | No |
| ticket | A bylaw or traffic penalty | No | Never | No |
| court | A court date, order or debt, and payments towards it | Yes, restitution only | Never | No |
| lease | A landlord, tenant or Board step | No | Never | No |
| newsletter | A city's published events | Yes, the events calendar | 6.7% | Yes |
| spam | A sender with the player's address | Yes, this item | 93% filed correctly | Yes, but it backfires |

Real mail other than newsletters is never misfiled. This is chosen, because losing a court date to a random draw would be unfair. Spam, promotions and newsletters never raise a line on screen.

### When mail arrives

A message arrives at the instant its source gives, with no added delay. A bill issued at 17:03 arrives at 17:03. The mailbox adds no office hours: a source that writes only in the daytime supplies a daytime instant. This keeps cause and mail together and leaves one owner for each time.

### Live adapters

**Phone plan.** On `billIssued` send a bill with the amount, issue time and the last moment before the line is cut. On `billChanged` send a receipt with the amount paid and what remains. Send one reminder 72 hours before the cut-off if money is still owed and the plan is not already cut off. The 72 hours is chosen, to give three evenings to pay. Send one cut-off message when service stops for debt. The plan costs 3,500 cents and is cut 7 days after issue. The first bill of the standard scene is issued on 17 October 2026 at 17:03, so the reminder comes on 21 October at 17:03 and the cut-off on 24 October at 17:03. Bills go on being issued every month while the line is cut. The carrier has no reminder event, so this adapter works out the reminder from the bill's `grace`.

**Economy invoices.** For each invoice whose debtor is the player and that has not been mailed, send one notice with the creditor, original amount, amount left and due time. `obligations('player')` also returns invoices that are owed to the player, so filter on `debtor`. For each payment, reduction or cancellation, send one message with the new amount left. An invoice first seen with nothing left sends nothing. Every message about restitution, whose creditor is the account `["city","till","restitution"]`, uses the `court` kind, including payments. Every other creditor uses `bill`.

An invoice does not store when it was issued. Take the instant from the `watch` event, where `receipt.request.input.instant` goes with `receipt.invoiceIds`. In a catch-up without that event, use the due time if it is not later than now, otherwise now. Phone bills are kept in `city.data.phoneAccount` today and are not Economy invoices. If the phone account is later attached to Economy, skip invoices whose creditor is the phone company, because the adapter above sends those.

**Receipts.** Only payments made through an account get an email, because the seller must have an address to write to. The closed list today is payments to the accounts `["car-share","clearing","external"]` and `["rental","till","cycles"]`. A cycle rental that the player cannot pay in full becomes an invoice and follows the rule above. Counter food, plaza meetings and used-phone sellers take cash in person and send no email. Their existing messages stay in Messages.

**Kitchen job.** `shifts.ts` sends no event, so compare `city.data.employment` with the saved mark in each update. Several presses can pass between two updates. When the saved mark was `ask`, `apply` or `interview` and the phase is now `training` or any later one, send an offer letter that confirms the job, the three paid lessons and the rate. The rate is 30 cents a minute, 30 × 60 = 1,800 cents or $18.00 an hour. It has no reply choice, because the player already said yes. When the phase becomes `dismissed`, send a letter that ends the job. The key holds the roster day and the new phase, so being hired again later sends a new letter.

**Newsletters.** Each city sends one issue on Thursday at 10:00 local time (chosen, so weekend plans can still be made). It lists that city's public calendar sessions that open from Friday 00:00 up to the end of the next Thursday, in the order `list` returns, which is opening time, then ID. `list` already leaves out cancelled sessions, but it also returns a session that opened earlier and is still running, so test `open` as well. Leave out the categories `sports` and `gathering`, which are the fixtures and the unsanctioned street gathering. Sports are left out because 630 of the 1,224 public rows for 2026 and 2027 are fixtures and would bury the rest. An issue written during a catch-up uses the calendar as it is then, so it leaves out a session that was cancelled in between. Show at most 6 rows and then "and N more". If nothing is listed, send nothing. The player starts subscribed to both.

### Replies

A message may carry up to four actions, such as three interview times and Decline. Four is chosen so that a message with actions still fits nine number keys. Each action calls the source with the event key, revision, action key and current instant. The source answers `accepted`, `refused`, `expired`, `stale` or `unavailable`, and the page shows its reason in one line. The mailbox never changes money, a job or a lease itself.

An action is open while the instant is at or after arrival and before the reply-by time. At exactly the reply-by time it is expired. A message without a reply-by time stays open until its source closes it. One accepted action closes all the others in that message.

A phone needs data to send a reply, 1,024 bytes under the key `reply:`, the serial, `:` and the action. A refusal leaves the message open and shows the phone network's reason. A laptop or computer sends without phone data.

### Replaced and withdrawn letters

A source may send a higher revision of the same event. The new message arrives as unread, and the older one stays readable, says "Replaced", and loses its actions. A withdrawn event works the same way with the word "Withdrawn". The old text is never edited, because the player may have acted on it.

### Paper and legal service

Each official notice says whether paper is also sent. The source supplies the served date and every deadline, and the mailbox repeats them without doing the sums.

| Notice | Does the email count as service? |
|---|---|
| Landlord's notice of entry, rent increase notice | Yes, on the day sent, if the tenant's written consent is in force |
| Termination notices, Board hearing notices and applications | No, it is a copy |
| Parking and bylaw penalties | No, it is a copy |
| Provincial offences and criminal court dates | No, it is a copy |

A copy ends with one line: "This is a copy. The paper notice is the official one." An email that does count is served when it reaches the account, even if the player's phone is off. Without consent, `deliver` still files the message but returns `served: false`, so the landlord must use paper. Consent is given in a lease and can be withdrawn from any lease email. Withdrawal acts at once and does not undo earlier service.

### Getting mail onto a phone

The account and the phone's copy are separate. The laptop and computers show the whole account. The phone shows the messages it has fetched.

While the phone lacks any message, each update calls the phone network's `can` with the exact request: channel `data`, the selected device, the event key and the size of the whole batch. When it answers `ok`, call `admit`, then `complete`, and mark the batch fetched. When every message is fetched, `can` is not called. Events alone are not enough to start a fetch, because a new data period sends only `usageChanged`, pairing sends only `statusChanged`, and picking the phone up or leaving custody sends nothing from the carrier. `restored` also comes at 1 bar when airplane mode is turned off, although data needs 2 bars.

One request covers the whole batch: 1,024 bytes plus 20,000 bytes for each message. The first number is the network's default request and the second is chosen as a small message with a logo. If `can` refuses, nothing is charged.

The event key is `mail:`, the saved fetch counter, `:` and the last serial in the batch. The counter goes up when a fetch is complete. If the game stops between the charge and the save, the same batch asks again with the same key, size and device, and the carrier accepts it after a reload without charging twice. A batch that has grown has a new key and is charged as a new request.

Forty messages in one month, each fetched alone, use 40 × 21,024 = 840,960 bytes, which is 0.028% of the 3,000,000,000-byte allowance. A new phone fetches everything once. At the limit of 500 messages that is 1,024 + 500 × 20,000 = 10,001,024 bytes.

Fetched mail can be read, moved and searched by folder with no signal. Read marks and moves are shared at once between devices. This is chosen because one player uses one device at a time.

After a fetch, show one line for the batch: "New email · sender" for one message or "N new emails" for more. It uses `city.notify`, which has one slot, lasts 4 seconds of play and is hidden while a page is open. So that it never replaces another notice, wait until no page is open and `city.until` has passed. Batches fetched during that wait join the same line. It never opens a page and never takes the hand or stops movement. Until milestone 2 adds the separate phone copy, the phone page shows the whole account, and the line appears only when `can` allows data.

Opening Messages is not free today: `inbox()` calls `city.remote()`, which asks for 1,024 bytes under a `menu:` key and shows a failure line when refused. That stays, and the page still opens. The Email page itself sends no such request.

### Spam

Every spam message has a cause. The base cause is that the address is on old lists. The others are exposures: each used-device deal arranged from 17 September 2026 on adds one, and other items can add more. An exposure counts for 90 days.

At local midnight, let E be the number of exposures in force. The daily rate is

r = min(4, 0.5 + 0.5 × E)

and the number of messages that day is floor(r + u), where u is a draw from 0 up to but not including 1.

| E | r | Messages in a day |
|---|---|---|
| 0 | 0.5 | 0 or 1 |
| 1 | 1.0 | 1 |
| 3 | 2.0 | 2 |
| 6 | 3.5 | 3 or 4 |
| 7 or more | 4.0 | 4 |

The rate, slope and limit are chosen: a careful player sees about 15 a month and a careless one at most 4 a day. In the real world far more is blocked before anyone sees it.

Every draw joins its parts with `/`, takes the 32-bit FNV-1a hash of the UTF-8 bytes, applies the 32-bit Murmur3 finaliser and divides by 2^32, as in `phone-calls`. For message i of date d, counted from 0:

- Count: `spam-count`, d.
- Minute of the day: floor(1440 × draw(`spam-time`, d, i)).
- Template: floor(12 × draw(`spam-kind`, d, i)).
- Folder: Inbox if draw(`spam-filter`, d, i) is below 0.07, otherwise Spam. The 7% is chosen so that about one a month gets through at the base rate.

A newsletter goes to Spam if draw(`news-filter`, city, d) is below 0.067. The city is `Waterloo` or `Kitchener`. "Not spam" moves it and stops that sender being misfiled again.

The 12 templates, in order from 0, are: a parcel held for a small fee, a locked bank account, a tax refund, a sublet that is too cheap, a prize draw, study pills, an investment tip, a job wrapping cars in adverts, search ranking for a business the player does not own, half-price tickets, an unknown relative's estate, and a failed streaming payment. Numbers 0, 1, 2 and 11 pretend to be a known kind of sender. All are our own writing with invented names.

Every pretend sender can be caught. Its address has one wrong letter, it greets nobody by name, and it never shows a real balance, bill or case number. Real mail always shows the right address and at least one true fact. In-world addresses have one plain word after the @, such as `billing@carrier`, so they can never be a real address.

Opening a spam link shows "This page is no longer available". It costs nothing until `card-fraud-and-identity-theft` attaches a result. Unsubscribing from spam tells the sender that somebody reads the address, so it adds one exposure, once for each message.

### Unsubscribing

Unsubscribing from a newsletter stops every later issue at once. The law allows 10 business days, but a delay would look like a fault. The Email page has a Subscriptions row where it can be turned on again.

### Keeping and removing

Messages in Spam or Trash go when they are 30 days old, counted from arrival for Spam and from deletion for Trash. A message of the `spam` kind goes 30 days after arrival in every folder, so that a long skip and daily play leave the same box. A newsletter outside Spam and Trash goes 90 days after arrival. A day here is 24 hours, and a message goes at the exact instant. Both periods are chosen as familiar mail habits.

Everything else stays, up to 500 messages in all. Above that, remove one message at a time in this order: oldest read newsletter, oldest spam, oldest read receipt, then oldest other read message. Never remove an unread official message, an unpaid bill or a message with an open action. If only those are left the box may go over 500, and from 600 on newsletters and spam are not stored.

## States and edge cases

**Message states.** A message is held, fetched, read, then archived or deleted. Its action state is `none`, `open`, `sending`, `answered`, `expired`, `replaced` or `withdrawn`. The last four are final.

**Two clicks, late answers.** While an action is `sending`, the choices are off. The command key is the message serial and action key, so a repeat returns the first answer. If the page is closed, the answer is still recorded. An answer for a replaced revision is `stale` and shows the newer letter.

**Reply at the last instant.** The source has the final word. If the source commits the reply before the limit and the answer comes back later, the reply stands.

**Same event twice.** Each source numbers its notices from 1 without gaps. A repeat of a serial with the same content returns `duplicate` and changes nothing. Different content returns `conflict`. A gap returns `gap`. An older revision returns `stale`.

**No phone access.** A phone that is left at Dana Porter, signed out or stolen shows the existing access page and never fetches, because the carrier answers `unavailable`. Mail keeps arriving. It can be read on the player's own EliteBook laptop, or on the one shared computer in the game, at a Dana Porter seat, once that computer is authorised. A player with neither reads it after getting a phone back. A signed-out phone must be picked up before it can be paired again, and it keeps the mail it had. A different phone comes only from a purchase, which the seller refuses while the old one is left or signed out. It fetches the account from the start.

**Flat, airplane mode, one bar or no signal, cut-off and data used up.** Mail waits. Fetched mail stays readable, except on a flat phone. A return of data, power or service fetches once. If less data is left than the batch needs, nothing is fetched until the next period. A full battery lasts 48 hours in standby, so after a longer skip an unplugged phone is flat and fetches nothing until it is charged.

**The cut-off message.** The line is already cut when this message is written, so the phone cannot fetch it until the debt is paid. A laptop or computer shows it at once.

**A shut-down between account and phone.** The account is saved before the fetch. After a reload the phone's mark is behind, so it asks again with the same key and is not charged twice.

**A save is refused.** `save-state` marks a refused write `pending` and does not try again by itself. While the status is `pending` or `unavailable`, this module calls `checkpoint()` again every 5 seconds of play (chosen). Events wait until the status is `durable`.

**Custody.** Mail still arrives. The Email page follows the current rule for Messages and is closed when that page is closed.

**Time skips.** After a skip, process everything due from the old instant to the new one in order of time, then source name, then serial. Every message keeps its true instant. Work out only newsletters from the last 90 days and spam from the last 30 days of a longer skip, since older ones would already be gone. Clock listeners run after the whole skip is committed and see only the final state, so take each instant from the event, the bill or the calendar and not from the current time. Show one line for the whole skip if the phone can fetch at its end. The mailbox never interrupts a skip. A source whose deadline must stop one uses its own clock rule.

**The clock is set back for display.** Processed instants never run again.

**A missing source.** Its kind sends nothing, and there is no filler. If a source stops, its messages stay and its actions answer `unavailable`.

**A source fails.** An error in one adapter is caught, written to the console once and retried at the next change of that source. The others continue.

**Setup and restart.** Setup reads the save, registers and returns. It catches up in the first update, by comparing the phone plan's periods, Economy's invoices and receipts, the roster phase and the newsletter instant with the saved marks. An error thrown in setup would stop every feature and the map, so adapter work never runs there. An error that escapes from `update` closes this feature and every feature that requires it, which is why each adapter catches its own. `checkpoint()` does nothing until the host is ready, so the first save also belongs to the first update. Stopping removes the page, listeners and handlers. A late callback after a stop does nothing.

**Unreadable or newer save.** `save-state` keeps the bytes. The page opens empty for that session with the words "Email could not be loaded", and nothing is written.

**First install on an old save.** Existing unpaid invoices each send one notice at the current instant. Old receipts are not sent. Spam and newsletters begin at the next midnight and the next Thursday.

**Time of day, weather and season.** None of them changes mail. A storm that cancels an event leaves it out of an issue that has not gone out yet.

## Interfaces

### What exists today

`city.data.devices.inbox` holds rows of `{text, read, field?}` with no ID, sender or time. They are short messages from sellers, courier jobs and device security. They stay where they are, in the same order and save, and `device-market.ts`, `device-rival` and the courier code keep their behaviour. A failed device payment still removes its row. Nothing is copied into email, so nothing appears twice.

The one shared change is in `src/device-services.ts`. `Devices` gets `mail?: {unread: () => number, open: () => void}`, and `inbox()` adds an Email choice after Conversations when `mail` is present. The page's order is then Older, Newer, Back, Conversations, Email. Existing number keys keep their places, and without the module the page is unchanged. `tests/device-market.test.mjs`, `tests/device-rival.test.mjs`, `tests/shifts.test.mjs` and the messaging and phone network checks must still pass.

### The service

Code goes in `src/things/email-and-notices/` and the driver in `tools/things/email-and-notices/`. The module is world scope, version 1, and requires `save-state`, `game-clock`, `phone-network-and-numbers`, `economy` and `events-calendar`. It must not name an unbuilt feature, because an unknown ID stops the game at startup.

- `deliver(notice)` returns `delivered`, `duplicate`, `conflict`, `gap`, `stale`, `invalid` or `unavailable`, with the message serial and `served`.
- `withdraw(source, serial, event)` closes a letter.
- `attach(source, handler)` registers the only sender of that name and its answer handler, and returns a remover. A second one throws.
- `list(folder, before, limit)`, `get(serial)`, `unread()` and `status()` are immutable reads. `limit` is 1 to 50.
- `act(serial, action)`, `move(serial, folder)`, `read(serial)`, `subscribeTo(newsletter, on)` and `consent(party, on)` are the player's commands.
- `expose(source, key)` adds one spam exposure for an event key.
- `subscribe(listener)` gives `arrived`, `fetched`, `changed`, `answered` and `removed`, after the change is saved.

A notice holds `source`, `serial`, `event`, `revision`, `kind`, `at`, `sender`, `subject`, `body`, and optionally `due`, `by`, `actions`, `paper`, `served` and `link`. Times are whole milliseconds. An unknown kind, more than four actions, a reply-by time at or before arrival, or an `at` later than now is `invalid`. A notice may be at most 1,000 bytes as JSON.

Calls made from inside another service's listener are put in a queue and run in the next update, because Economy and the phone network refuse calls at that moment. The queue is saved.

### Used from built items

- `phone-network-and-numbers`: `subscribe('player', …)`, `invoice(period)`, `plan()`, `status()`, `can`, `admit`, `complete`. The subscription also carries contact changes, so test `type`. On `billIssued` the `reason` is the period as text, and on `billChanged` it is the payment's event key, so compare the invoices with the saved amounts to see which bill changed. A call made inside the listener returns `busy`. Phone payments have no stored instant, so use the event's `instant`, or now in a catch-up.
- `economy`: `watch('player', …)` for the instant and as a signal to look again, then `obligations('player')` and `statement(id, before, limit)`, which reads one account and returns at most 100 rows, so a catch-up reads page by page back to its mark. An invoice has no line in the cash statement, so notices come from `obligations`.
- `events-calendar`: `list(from, until)` with the rules above. It reads the full calendar, which is `programmes(year)` plus the Kitchener Market, Cruising on King and both Canada Day events.
- `game-clock`: `subscribe('email-and-notices', …)`, `boundary`, `now` and `at`. Listeners run while the clock is busy, when `skip`, `step` and new registrations throw, so a listener only marks work for the next update. It is not a clock participant, because nothing else depends on its order.
- `localized-text-system`: all words are message keys. New rows go in this feature's own `messages.ts`, which the shared `messages.ts` imports as it does for `hud-core-readouts`. Write the French text with the English, because a row without French has to be listed in `tools/things/localized-text-system/fr-CA-pending.json`.
- `save-state`: `snapshot` and `watch`. Only `durable` confirms a save.

### Hooks for unbuilt items

No wishlist item lists this one as a dependency. These related items get a hook, and each has a fixture that calls `deliver` until it exists.

| Item | Hook | Until it exists |
|---|---|---|
| `phone-email`, `laptop-desktop-shell` | The reads, commands and `subscribe`; it replaces `mail.open` | The plain page below |
| `notification-system` | `fetched`, with sender, subject and kind | The 4-second line |
| `personal-agenda` | `due` and `by` of open letters | Dates in the message only |
| `university-enrolment-and-grades` | Says which courses the player takes; sends staff announcements | No course mail in ordinary play |
| `job-search-and-hiring` | Interview times, offers, answers | The kitchen job only |
| `utilities-accounts-and-bills`, `utility-accounts-site` | Bill, reminder and disconnection notices | None |
| `bylaw-enforcement`, `traffic-enforcement`, `fines-and-collections` | Copies of tickets, late fees and collection letters | None |
| `provincial-offences-court`, `criminal-court-process` | Copies of court dates and orders | Restitution only |
| `landlord-tenant-disputes`, `rental-market-and-leases` | The notice record, rent and lease letters, `consent` | None |
| `mail-and-parcel-delivery` | `paper` with the same event key, for the letter itself | The email says paper was sent only when the source says so |
| `phone-banking-app`, `shop-purchase-interface` | Receipts of account purchases | The closed list |
| `card-fraud-and-identity-theft` | A handler for spam links, and `expose` | A dead page and no loss |
| `classifieds-and-marketplace` | `expose` for each posted contact | Device deals only |

The course adapter listens to `uw-course-timetable` only when its status is ready and an enrolment provider lists the course. The release file says `ready: false` today, so ordinary play sends no course mail.

### The plain page

The list shows six messages for each page, as "sender · subject", with a dot and the word "New" on unread ones. Below them are Older, Folders and Back, which makes nine choices. Folders leads to Spam, Archive, Trash and Subscriptions. A message shows sender, address, time, subject and body, then its actions, Archive, Delete, Spam or Not spam, Unsubscribe when lawful or offered, and Back: at most 4 + 5 = 9. The panel is the existing one. While it is open the player cannot walk, because `player-activity-state` refuses `move` while a page has the focus and `ui-framework` takes the keys. Time and traffic go on. This item does not change that.

### Saved state

One record holds messages, the last serial, one mark for each source, invoice amounts last mailed, the roster phase, both newsletter switches, senders marked safe, consents, exposures in force, the last processed instant, the phone's fetched serial, the fetch counter and the queue. A typical lease notice is 452 bytes as JSON, so 500 messages take about 226,000 bytes, and at the 1,000-byte limit 500,000. Every save checks, copies and writes the whole record, and the time for a record of this size has not been measured. Milestone 1 must time it on the Mac mini before the 500-message limit is accepted. Call `checkpoint()` once after each batch of changes, never once for each message.

## Coverage

There is one mailbox and it covers every source in Waterloo and Kitchener. The ten kinds in the want line are all in the kinds table: course, interview, offer, bill, receipt, ticket, court, lease, newsletter and spam. Notices never depend on where the player stands. Only the phone's signal does.

Both cities have newsletters. A script run over `edition(2026)` and `edition(2027)`, the rows that `list` reads, with the rules above gives these counts for the 53 Thursdays from 24 September 2026 to 23 September 2027:

| City | Issues with something to list | Thursdays without an issue |
|---|---|---|
| Waterloo | 46 | 7 |
| Kitchener | 53 | 0 |
| Both | 99 | 7 |

46 + 53 = 99 and 7 + 0 = 7, and 99 + 7 = 106 = 2 × 53. Kitchener always has an issue because of its weekly market. The longest issue has 11 rows and shows 6. Nine of the 99 are filed in Spam by their draws, against 99 × 0.067 = 6.6 expected. The counts come from the published rows and change if the calendar is revised. The driver prints the current ones.

At the base rate the same function gives 23 spam messages in the 30 days from 18 September 2026, one of which reaches the Inbox. With three exposures it gives 60, and four reach it.

Milestone 4 adds a table of every kind, its source, the number of notices sent in a one-year run, and the reason for each kind that sent none.

## Art direction

This item draws nothing in the world: 0 triangles, 0 draw calls, 0 textures and 0 MB. The plain page uses the existing phone panel, type, spacing and colours. Unread mail has a word as well as a dot, so colour is never the only sign. Sender names and marks are our own, with no real logo. `phone-email` owns the finished look.

## Milestones

```json
[
  {
    "title": "An inbox fed by real bills, receipts and letters",
    "goal": "Phone bills, car-share receipts, restitution notices and the kitchen job's letters arrive once each at the minute they happen, and can be read, moved and deleted on a plain Email page."
  },
  {
    "title": "Mail that waits for signal and follows the account",
    "goal": "Mail reaches the account at any time, the phone fetches it in one batch when it has data, and a laptop or computer the player can use shows everything when the phone is lost, cut off or underground."
  },
  {
    "title": "Interviews, offers, classes, tickets, courts and leases",
    "goal": "Any system can send an official notice with choices and a reply-by time, replace or withdraw it, and get the player's answer, with paper and email service told apart."
  },
  {
    "title": "City newsletters, spam and a year of mail in both cities",
    "goal": "Both cities send weekly issues of real events, spam grows with exposure and is mostly filtered, unsubscribing works, and old mail is cleared through long skips."
  }
]
```

## Acceptance checks

No acceptance check has been run, because nothing in this item is built. The checks were traced through the code and data, and no place or view was seen for this spec.

**Driver.** Milestone 1 supplies `node tools/things/email-and-notices/check.mjs 1 ../proof`. The arguments 2, 3 and 4 include the earlier checks. Also run `npm run check` and the tests named under Interfaces. The driver opens its own Playwright page, as `tools/things/phone-network-and-numbers/check.mjs` does. Capture harness cases do not fit: the harness stops a case at a second navigation, so it cannot reload, and it sets fixed cameras to 56°.

These controls exist today on `walk.city.numbers` with `?qa` on loopback: `advanceTo(ms)`, `powerSource(on)`, `usage(event, bytes)`, `place(location)`, `trace()`, `ledger()` and `phone`. Milestone 1 adds `walk.mailQA` with:

- `account()` and `phone()`, the whole account and the phone's copy. Until milestone 2 they are equal.
- `deliver` and `act`, the real service calls, and `trace`, this module's events.
- `source(name, handler)`, which attaches a fixture source.
- `hold(on)`, which stops the module just before a fetch.
- `fault()`, which refuses the next write of this module's save.
- `buy(model)`, which calls `arrange` and `settle` of `device-market.ts` with the seller at that model's stop, so the driver needs no resident to stand there.

Milestone 2 adds a prepared save whose `devices.offers.fold.buyer` is `player`, so that the laptop is owned. Milestone 4 adds switches for spam and newsletters. The driver never writes a message or a result directly. Data totals count only `usage` events whose key starts with `mail:`, because opening Messages also costs 1,024 bytes. "No line" means no email line, since other systems use the same notice.

**Time.** Fixing `Date` before the page loads sets the start. After that only `advanceTo` moves the game clock. It skips the game clock and does not move the player. A phone lasts 48 hours, so call `powerSource(true)` first in every check that passes 19 September at 17:03, unless the check is about a flat phone.

**Scene L.** Use the reference scene of the phone network spec: Chrome on Metal at 960 × 540 CSS pixels, pixel ratio 1, `Math.random` seed 12345, clear sky, and the date fixed at 2026-09-17T21:03:00Z. That is Thursday 17:03 in Toronto, minute 21 × 60 + 3 − 240 = 1023, and is called U. Await `walk.go(461.62, -688.55, -0.32, 0.17)`, which is metres east, metres south, yaw and pitch, then set the chase distance to 2.7 m. The player stands at elevation 11.42875 m with $45, no job, a full phone and 4 bars. The wide camera is at (459, 15.22875, −685), looks at (462.8, 12.42875, −689.15) and has a 72° vertical field of view. The driver sets this camera after `walk.update` and before `walk.render`, then puts the old one back. Coordinates are east, elevation, south.

**Scene T.** The tunnel level of Engineering 2, at (91.528847, −52.766168), yaw 0.463022251, pitch 0.14, elevation 1.157268 m, with 0 bars. Enter it as `tools/things/phone-network-and-numbers/signal.mjs` does: `walk.go`, `walk.rooms.load` for `E2` at level 0, `walk.rooms.enter`, then `walk.p.teleport`. Its wide camera is at (93.026327, 3.307268, −51.669558), looks at a point 1 m above the player's ground and has a 78° field of view.

Choices are pressed by name, 16 ms apart, unless a check says otherwise. Wait for the named mail event before each image. Freeze and seed all other actors and stop incidental events. Spam and newsletters are not installed before milestone 4.

1. **Milestone 1, player and wide views at L.** Open the phone, Messages, then Email. Expect "No email yet". Existing choices on the Messages page must keep their numbers and order, with Email last. Close it. Listings shows the nearest parked car within 250 m. If there is none at L, the driver takes the nearest parked car anywhere. Call `walk.city.state.access(key, true, [])` with that car's `parking.key`. It needs at least $12, no reports and no custody, all true at L. The page is closed, so the line can show. Expect cash 4,500 − 1,200 = 3,300 cents, one `arrived`, one receipt for $12.00 at 17:03 and one line "New email · Car share". Capture the line, then the open receipt, in the player view. The wide view must match the wide view before the purchase apart from the car's own access state. Reload and expect the same single message, still read.

2. **Milestone 1, a debt and a job.** Continue. Call `walk.city.state.incident('Car theft', 48, [498])`. Expect one court notice for $48.00. Then call `walk.city.state.repay()`. Expect 3,300 cents paid, cash 0, and one more court message with 4,800 − 3,300 = 1,500 cents left. From a fresh L open the phone, Jobs, then Shifts, and press: Call shift lead, Available until 22:00, Send résumé, Ask the cook. Expect one offer letter with 30 × 60 = 1,800 cents an hour and no reply choice. Reload, open the job page again and expect no second letter.

3. **Milestone 1, a phone bill to cut-off.** From a fresh L with the phone on power, advance to each instant, run one update, and expect these messages in `account()`, each only once.

   | Local time | Message | Total |
   |---|---|---|
   | 17 Oct 2026 17:02:59.999 | None | 0 |
   | 17 Oct 17:03 | Bill, $35.00 | 1 |
   | 21 Oct 17:03 | Reminder | 2 |
   | 24 Oct 17:03 | Service stopped | 3 |

   The dates are 17 + 4 = 21 and 17 + 7 = 24. The bill and the reminder each give a line. "Service stopped" gives none, because the line is already cut. In a second run pay 3,500 cents on 18 October with `phone.pay(event, period, 3500, 'carrier')`. Expect cash 4,500 − 3,500 = 1,000 cents, one receipt with $0.00 left, and no reminder or cut-off by 24 October 17:03. In a third run skip straight from U to 24 October 17:03. Expect the same three messages with their own times, and no line, because data is refused when the skip ends.

4. **Milestone 1, edge cases.** Repeat a serial with equal content, changed content, a gap and an older revision. Expect `duplicate`, `conflict`, `gap` and `stale`, with no new message. Call `fault()` and then make the purchase of check 1. Expect the save status `pending` and no `arrived`. Run 5 seconds of play with `walk.step`. Expect `durable`, one `arrived` and one message, and the same after a reload. Load a prepared save with one unpaid $48.00 invoice and one that is fully paid. Expect one notice. Call `buy('basic')` and expect its two old rows in Messages, cash down $18 and no email. Load a newer save version and expect its bytes unchanged.

5. **Milestone 2, underground, player and wide views at T.** With the phone fetched up to date, go to T. Advance to U + 60,000 ms and deliver a fixture notice, then to U + 120,000 ms and deliver another, because an `at` later than now is `invalid`. Expect neither in `phone()`, a data change of 0 bytes and no line. Expect both in `account()` with times 17:04 and 17:05. Capture both views. Advance to U + 180,000 ms and go back to L. Expect one request of 1,024 + 2 × 20,000 = 41,024 bytes, one line "2 new emails", and the original times. Capture both views at L.

6. **Milestone 2, weak signal and refusals.** Use a fresh run at L for each row, with Messages never opened. Deliver one notice after the cause is set. Expect the notice in `account()`, no fetch and no charge. Then restore and expect exactly one fetch of the size shown.

   | Cause | How it is set | How it is restored | Batch | Bytes |
   |---|---|---|---|---|
   | 1 bar | `place` with `place: 'E2'`, `grade` 2, `level` 1 and numbers for `x`, `y` and `z`, one floor below grade | `place()` | 1 | 21,024 |
   | Airplane mode | `phone.airplane(true)` | `phone.airplane(false)` | 1 | 21,024 |
   | Flat phone | Advance 48 hours with no power | `powerSource(true)`, then 1 ms | 1 | 21,024 |
   | Stopped plan | On power, advance to 24 October 17:03 in the steps of check 3 | Pay 3,500 cents by the `terminal` route | 3 | 61,024 |
   | 21,023 bytes left | `usage('drain', 2999978977)` | On power, advance to 17 October 17:03 | 2 | 41,024 |

   The stopped plan's batch is "Service stopped", the notice and the payment receipt: 1,024 + 3 × 20,000 = 61,024. The bill and the reminder were fetched before the cut, and each update runs the adapters before the fetch. In the last row 3,000,000,000 − 2,999,978,977 = 21,023, and the new period also brings its bill: 1,024 + 2 × 20,000 = 41,024. In one more run drain 2,999,978,976 bytes, which leaves exactly 21,024. Expect a fetch and 0 left. Read old mail in airplane mode and expect it to open.

7. **Milestone 2, a lost phone and a restart, edge case.** A new game has $45 and the laptop costs $50, so load the prepared save that owns the laptop and holds 2 messages. At the Dana Porter seat, (−19.936, 47.16), press the phone page's leave choice. Deliver one notice. Open the laptop, read the notice there, and sign the phone out. Expect it in `account()` and not in `phone()`. Pick the phone up and pair it from the laptop. It kept the first 2 messages, so expect one fetch of 21,024 bytes. Then call `buy('basic')`, which costs $18. That phone holds none of the 3 messages, so expect one more fetch of 1,024 + 3 × 20,000 = 61,024 bytes. From a fresh L call `hold(true)`, deliver one notice, wait for `durable` and reload. Expect one message, one completed fetch and 21,024 bytes in all. Repeat with the page closed after `admit` and before this module's save, and expect the same total, because the key is the same. Call `walk.things.stop()` twice, then release a held callback. Expect no change and no Email choice. `walk.things.restart()` brings both back with the same messages.

8. **Milestone 3, an interview and an offer, player and wide views at L.** The hiring fixture sends an interview letter at U with 13:00, 14:00 and 15:00 on Monday 21 September, and a reply-by time of Friday 18 September at 17:00. Capture the letter in the player view, and the wide view while it is open. Choose 14:00 and expect one call to the fixture and `accepted`, with the other choices closed. In fresh runs advance to 16:59:59.999 and to 17:00 on Friday, then answer. Expect `accepted` and `expired`. Then send an offer at $21.00, open it, and send revision 2 at $22.50. The first letter now has no choices, so call `act` on it directly. Expect `stale` and no job in the fixture. Accept the second and expect one job at 2,250 cents. Click Accept twice 16 ms apart and expect one call.

9. **Milestone 3, tickets and courts.** The bylaw fixture reports a $42 Waterloo overnight penalty put on the car on 17 September at 02:30. Expect a copy with served date 17 September, due date 17 + 15 = 32, so 2 October, and the "official one" line. Repeat with a mailed penalty. Expect service on 17 + 5 = 22 September and a due date of 22 + 15 = 37, so 7 October. The fixture supplies the dates and the mailbox must show them unchanged. Send a court meeting notice and expect `served: false`. Withdraw it and expect "Withdrawn", no actions and the text still readable.

10. **Milestone 3, leases and classes, edge case.** With consent on, deliver an entry notice while the player is at T with 0 bars. Expect `served: true` for 17 September although the phone has not fetched it. Withdraw consent and send another. Expect a filed message and `served: false`. Send a termination notice with consent on and expect `served: false`. Give the course adapter an enrolment fixture for one course, then one room change and one cancellation. Expect two messages with the old and new room, the course code in both subjects, and none for a second course that is not enrolled. With the real release, which is not ready, expect 0 course messages.

11. **Milestone 4, newsletters, player and wide views at L.** Turn spam off for this check and put the phone on power. Advance to Thursday 24 September at 09:59:59.999 and expect no issue. At 10:00 expect one Waterloo issue with one row, the Clubs Fair on 25 September at 11:00, and one Kitchener issue with one row, the Kitchener Market on 26 September at 07:00. Their draws are 0.1746 and 0.7672, so both are in the Inbox. Neither gives a line on screen. On 1 October expect the Waterloo issue in Spam, since its draw is 0.0305, below 0.067. On 8 October expect Waterloo with 2 rows and Kitchener with 6 rows and "and 5 more", because it has 11. Capture the Kitchener issue in the player view and the unchanged scene in the wide view. Unsubscribe from Kitchener and expect no issue on 15 October, when it has 5 rows to list. Waterloo has none that day and also sends nothing.

12. **Milestone 4, spam draws.** With no exposure, expect one message on 18 September at minute 303, which is 05:03, from template 7 and in Spam. Its count draw is 0.807829, and 0.5 + 0.807829 = 1.307829 gives 1. Expect none on 22 September, where 0.5 + 0.051091 = 0.551091 gives 0. Over the 30 days from 18 September expect 23 messages, 1 in the Inbox. With 3 exposures expect r = 2.0, 60 messages and 4 in the Inbox. With 7 and with 20 expect r = 4.0, 120 messages, 9 in the Inbox and never more than 4 in a day. Set exposures with `expose`, using a different key each time. Unsubscribe from one spam message twice and expect one new exposure. Open its link and expect the dead page and no change to cash.

13. **Milestone 4, one year in one skip, edge case.** From a fresh L with no exposure, put the phone on power, leave the bill unpaid and skip 365 days to 17 September 2027 at 17:03. Expect these 50 messages in `account()`.

    | Group | Sum | Count |
    |---|---|---|
    | Phone bills | 12 months, October to September | 12 |
    | Reminder and cut-off | Only before the first cut-off | 2 |
    | Newsletters outside Spam, 90 days | 97 issues in the year, older ones gone | 22 |
    | Newsletters in Spam, 30 days | Kitchener 26 August and 2 September, Waterloo 16 September | 3 |
    | Spam, 30 days | None of these in the Inbox | 11 |

    12 + 2 + 22 + 3 + 11 = 50. The line is cut when the skip ends, so `phone()` holds none of them and no line shows. In a second run advance one day at a time. Expect the same `account()` messages, instants and folders, although that phone fetched some mail before 24 October. Reload and expect no change. Print the time of the single skip, which has not been measured.

14. **Milestone 4, a full box and speed.** Fill the box with 499 read receipts and one read newsletter, then deliver one bill. Expect 500 messages, with the newsletter gone. Repeat with 500 unread official messages and expect 501. The saved record must be at most 500 × 1,000 = 500,000 bytes for the messages alone in the first case. On the Ralph Mac mini make 1,000,000 `unread()` reads of the full box, once to warm up and then five times, and expect a median of at most 100 ms, which is 100 ns a read. That limit is chosen, not measured. Also time one `checkpoint()` of the full record and print it. With a pinned frame at L, compare 60 paired renders with the module on and off, panel closed. Expect 0 extra triangles, draw calls and texture memory, and at most 1 level of difference in any 8-bit colour channel. Repeat at the wide camera. The phone spec gives 225 calls and 706,492 triangles in the player view, and 243 and 709,900 in the wide view. Those are older numbers, so measure the module-off frame again and compare with that.

15. **Milestone 4, both cities and every kind.** Run the calendar count for the 53 Thursdays and expect 46 Waterloo issues, 53 Kitchener issues and at most 11 rows. If the calendar has a newer revision, print both revisions and compare with a separate count from its rows. Send one fixture notice of each of the ten kinds and expect ten messages, correct folders and French and English text for each. No subject, sender or address may contain a real company's name or a real web domain.

## Out of scope

- The finished email screens on phone and laptop, writing free text and attachments belong to `phone-email`.
- Paper letters, mailboxes and parcels belong to `mail-and-parcel-delivery`.
- Banners, sounds and do-not-disturb belong to `notification-system`, and reminders to `personal-agenda`.
- Deciding who is hired, taught, fined, sued, billed or evicted belongs to the system that sends the notice.
- Texts between people, group chats and existing Messages rows stay with `messaging-backend` and `device-market.ts`.
- Losing money or an identity to a scam belongs to `card-fraud-and-identity-theft`.
- Inboxes for residents, several player accounts, and hacking another person's email are not built.
