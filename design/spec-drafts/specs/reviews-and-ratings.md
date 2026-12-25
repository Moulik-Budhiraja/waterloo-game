# Reviews and ratings of places

## Summary

Residents rate places from one to five stars after visits that really took place in the simulation, and some of them write a sentence or two about what happened there. Slow service, a great shawarma, a rude bouncer and a robbery each change the stars by a fixed amount and give the review its subject. Every reviewable place has one public rating, a review count and a page of reviews, shown by a row on the current phone until the maps app exists. The rating changes where residents go through one bounded multiplier that `customer-demand` reads. The player can rate and review a place they have used, change or delete that review, and is refused at a business they own or work for. A player who owns a business sees its rating, its reviews and its seven-day change, and can reply in public.

## References

Web sources were read on 24 December 2026. No gameplay footage was timed for this spec, because the writing computer cannot play video. The timings that matter to feel are reused from the specs named under GTA V.

- [BrightLocal Local Consumer Review Survey 2026](https://www.brightlocal.com/research/local-consumer-review-survey/), 21 October 2026, 1,002 US adults. 41% always read reviews, 74% look for reviews from the last three months, 80% are likely to use a business that answers all its reviews and 50% are put off by templated replies. Take the share who consult ratings, the 90-day window and the reply rule.
- [Google Business Profile help on review scores](https://support.google.com/business/answer/4801187?hl=en), undated. The score is the plain average of all published ratings. Take that. Do not copy the delay of up to two weeks, because the player would never connect cause and effect.
- [Google contribution policy](https://support.google.com/contributionpolicy/answer/7400114?hl=en), undated. Reviews must come from a genuine experience, must not come from an owner or employee, must not be paid for, and must not harass or expose private information. Take all four rules.
- [Luca, Reviews, Reputation, and Revenue](https://www.hbs.edu/ris/Publication%20Files/12-016_a7e4a5a2-03f9-490d-b093-8f951238dba2.pdf), 2011, read through a search summary only. One extra star raised revenue by 5 to 9% at independent restaurants, and chains showed no effect. Take the weaker effect on chains.
- [Anderson and Magruder, Learning from the Crowd](https://anderson.are.berkeley.edu/pdf/Anderson%20and%20Magruder%202012.pdf), 2012, read through a search summary only. An extra displayed half star made restaurants sell out 19 percentage points more often. Take that ratings matter most to newcomers.
- [Hu, Pavlou and Zhang on online review bias](https://papers.ssrn.com/sol3/papers.cfm?abstract_id=2380298), read through a search summary only. People with extreme experiences post more often, so ratings form a J shape. Take the higher posting chance at one and five stars.
- [SEO Bandwagon review statistics](https://seobandwagon.com/research/review-statistics), September 2026, read through a search summary only. The median restaurant has 4.5 stars. The opening ratings here average 4.36, so that places differ noticeably.
- [GameRant guide to The Sims 4: Dine Out](https://gamerant.com/the-sims-4-dine-out-complete-guide/), undated. Each customer rates 1 to 5 after the meal for wait, service, value and food, and a better rating brings more customers. Take the link from one experience to one rating.
- [GameRant guide to reviews in TCG Card Shop Simulator](https://gamerant.com/tcg-card-shop-simulator-how-reviews-work-do-they-matter/), undated. Leaving customers post stars and a comment with a stated cause to a phone app, without lasting effect. Take the stated cause.
- GTA V is the direction page's reference for the phone. Use the phone reach of 0.24 s from [phone-in-hand](phone-in-hand.md), and the 2.052 s message draft and 1.730 s glance from [reputation-and-gossip](reputation-and-gossip.md). Do not derive new values for these.
- Project data at commit `f70c840`: `public/assets/campus.json` and `public/assets/population.json`. All counts below were computed from these two files under this spec's rules.

## Player experience

I stand at the shawarma counter in Lazeez, open my phone and choose Reviews. The nearest eight places are listed with their stars and the number of ratings behind them. Lazeez says 3.9 out of 5 from 13 ratings. I open it and see how many people gave each number of stars, then the newest written reviews. One says "15 minutes past the time they told me. I had a lab to get to."

I watched that happen an hour and a half ago, when the kitchen was behind and a student left looking at the clock. This needs `food-service-orders` and `customer-demand`, which put a waiting customer in the room. Before they run, the visit is planned without a body.

I have eaten here, so the page offers "Rate this place". I choose five stars, choose a line about the food and post. The rating moves from 3.9 to 4.0 straight away and my review is at the top with "You" beside it. I can change it or delete it later. At a place I have never used, the page tells me that I need to visit before I can rate it. The phone never asks me to review anything.

When I rob a shop, the people who were inside write about it over the next few hours. They do not name me or describe me. The shop's stars drop, and strangers who check ratings are less likely to choose it. If I own a business, I read that the person at the till was rude, I deal with it, and the rating recovers as new ratings come in and old ones pass 90 days.

In a good version, each review has a cause, wording differs between people, and one bad evening moves a small place more than a busy one. In a bad version, reviews appear for places nobody visited, every place sits at 4.5, one sentence repeats down the page, one angry player review empties a shop, or a robbery is punished twice.

## Behaviour and numbers

### Places

A place is one branch of one business, identified by a stable key. Until `commercial-unit-tenancy` runs, use `shop/<id>` for the 126 rows of `shops` in `campus.json` and `food/<name>` for the 45 rows of `foods`. This gives 171 different keys. When tenancy runs, use its branch keys and store an alias from each old key.

Do not make a page for these 13 rows (chosen). The first seven are not public businesses. The other six are health clinics, where a review would reveal a named resident as a patient.

- LK Apartments, Linden Square, PPX Reasoning Cave, KW Switchboard, loop, UW Food Services Administration, Doug Letson Community Centre.
- Akkila Dental Clinic, Waterloo Walk-in Clinic, Waterloo Park Dental, SHORE Centre, Icon Dental Clinic, Truwell Medical Services.

That leaves 171 − 13 = 158 reviewable places. Of these, 131 serve food or drink. The 27 that do not are University Vision Centre, Popeye's Supplements, Home Garden, University Convenience, Pharmasave, Shell Select, Shell, CIBC, T&T Supermarket, Michaels, Campus Convenience, Waterloo Central Supermarket, Vivian Lee Boutique, Pedi N Nails, Pharmasave Westmount Place Pharmacy, Growers Retail, City Style Salon & Barber Shop, Premier Optical, In and Out Convenience, The Redbox, Temi's Afro Mart, WEVE Waterloo, Lester Convenience, University Wireless, Skin 101 Medical Spa, The UPS Store and Farah Foods.

Mark these 37 food places as chains. The list is judged from the names, and tenancy's chain field replaces it later:

- From `shops`: D Spot Dessert Cafe, both Subway rows, Chungchun, Fresh Burrito, Lazeez Shawarma, Williams Fresh Cafe, Harvey's, Tim Hortons, Machi Machi, Pizza Nova, Burger King, The Alley, bb.q Chicken Village, Dairy Queen Grill & Chill, Red Swan Pizza, Popeyes Louisiana Kitchen, Yi Fang Taiwan Fruit Tea, Popular Pizza, Tsujiri, Gong Cha, Pizza Depot, Shawarma Royale, Heytea and Tahini's.
- From `foods`: both Starbucks rows, all five Tim Hortons rows, Jugo Juice - SLC, Pizza Pizza, Quesada Burritos & Tacos, Subway and Teriyaki Experience.

### Who can review

A resident can review when they are 13 or older and have an account under the [social-media-feed](social-media-feed.md) rule, which gives 2,014 people. Use that spec's `u(text)` function for every draw. A draw succeeds when `u` is below the probability. The feed has no runtime yet. Until it does, apply its account rule directly and show the resident's first name, and afterwards the account's display name.

Most people the player can see are not among these 2,014. Walkers, seated people, drivers and shop patrons have role identities, not rows in `population.json`. Only `p0001` to `p0004` and the counter staff `p0054`, `p0026`, `p0018` and `p0021` have bodies today. When a visit names a role identity, give it a street account under the feed's rule: the same age and draw rules, and no effect on the 2,014 total. If the identity has no age or name in `Residents.get`, refuse the visit as `unknown`. The fallback planner uses only the 2,014 and moves no bodies.

### A visit

A **visit** is a committed fact with these fields: a unique key, the place, the person, start and end instants, a source receipt and a list of facts. It is created in one of these ways:

- an order was served, collected, abandoned or walked out on;
- a purchase was paid for;
- the person entered to buy something and it was sold out;
- the person was refused entry in a rude way;
- the person was inside as a customer during a robbery.

Walking past, looking through the window, delivering, working a shift, and stealing without buying anything do not create a visit. A polite refusal for a stated reason, such as a full room or missing identification, creates no visit either. The visit ends when the person leaves the place, or 30 minutes after the receipt if no owner reports the exit (chosen, because it covers an ordinary quick meal).

One key gives at most one visit. A visit reported more than 48 hours after its end is refused, so keys need to be kept for only 48 hours (chosen, because every producer commits on the same day).

### From facts to stars

Start at 4.4 points and add the changes below. All values are chosen: an ordinary visit gives four or five stars, one serious fault two or three.

| Fact | When it holds | Change |
|---|---|---:|
| `great` | The food was fresh, correct and above the cook's usual quality | +0.4 |
| `kind` | A staff member did something helpful or warm | +0.3 |
| `cheap` | Price paid is at most 0.80 of the median | +0.3 |
| `dear` | Price paid is at least 1.25 of the median | −0.6 |
| `late` | Service took longer than the limit L | −min(2.0, 0.5 + 0.15 × minutes) |
| `left` | The person gave up waiting | −2.5 |
| `fixed` | A wrong, cold or missing item was put right within 300 s | −0.3 |
| `wrong` | The same fault was not put right within 300 s | −1.5 |
| `out` | What they came for was sold out | −0.8 |
| `refused` | They were turned away rudely | −0.8, together with `rude` |
| `rude` | A staff member insulted, shoved or mocked them | −2.0 |
| `robbed` | They were inside during a robbery | −1.5, and at most 3 stars |
| `victim` | They were robbed or hurt themselves | −2.5, and at most 2 stars |

`left` replaces `late`, `wrong` replaces `fixed`, and `victim` replaces `robbed`. Each fact counts once per visit.

L and the 300 s limit come from [food-service-orders](food-service-orders.md), where L is the larger of the person's patience and the quoted time plus 180 s. Minutes late are rounded up. At exactly L the change is 0, one second later 0.65, and from 10 minutes 2.0. Multiply only the late change by 1.5 for a person with the trait `impatient` and by 0.5 for `patient`, so its largest possible size is 3.0.

The median price is for the same product at the reviewable places that sell it. With fewer than three such places there is no `dear` or `cheap`.

Then add two personal terms:

- **Taste** is `u(key+'/taste') − 0.5`, so it runs from −0.5 up to just under +0.5.
- **Temperament** is the sum of +0.3 for `kind`, +0.2 for `cheerful`, −0.4 for `grumpy`, −0.3 for `mean` and −0.3 for `perfectionist`, limited to the range −0.6 to +0.6. It is 0 until `personality-traits` runs.

Stars are `floor(points + 0.5)`, limited to 1 through 5 and then to the maximum in the table. These results are for average taste and no temperament:

| Visit | Points | Stars |
|---|---|---:|
| Ordinary | 4.4 | 4 |
| Great food | 4.8 | 5 |
| Kind staff | 4.7 | 5 |
| 1 minute late | 3.75 | 4 |
| 4 minutes late | 3.3 | 3 |
| 10 or more minutes late | 2.4 | 2 |
| Wrong item | 2.9 | 3 |
| Wrong item, put right | 4.1 | 4 |
| Sold out | 3.6 | 4 |
| Gave up waiting | 1.9 | 2 |
| Rude staff | 2.4 | 2 |
| Turned away rudely | 1.6 | 2 |
| 10 minutes late and rude | 0.4 | 1 |
| Present at a robbery | 2.9 | 3 |
| Victim of a robbery | 1.9 | 2 |

An ordinary visit has 3.9 points at the lowest taste, which is 4 stars, and 4.9 at the highest, which is 5. No good fact can lower the stars and no bad fact can raise them.

### Whether and when it is posted

The base chance of posting is 0.16, 0.08, 0.05, 0.05 and 0.10 for one to five stars. These are chosen to give the J shape. Multiply by 3 for a heavy account, 1.5 for an occasional one and 1 for a reader, using the feed's tiers. Multiply by 2 if the visit has `rude`, `robbed` or `victim`. Multiply by 1.5 for `gossipy` and 0.5 for `private`. The result is at most 0.5. Post when `u(key+'/post')` is below it. In the computed day under Coverage, 65 of 683 visits (9.5%) are reviewed. Real people review less often, but this population stands in for a larger city.

The delay after the visit ends is `5 + floor(355 × u(key+'/delay')²)` minutes. This gives 5 minutes at the lowest draw, 93 at the middle and 359 at the highest (chosen, so that some reviews appear while the player is nearby). If the time falls from 23:00 to 06:59, move it to the next morning at 07:00 plus `floor(60 × u(key+'/morning'))` minutes. A resident does not post if, at that time, `Residents.get(id).death` is set or an active condition has the key `unconscious`. Residents cannot be in custody today, so skip that case until a police item reports it.

If the resident's body is visible when the review is due, ask `phone-use-behaviours` for its typing pose for 2.052 s and publish when it ends. If the pose is interrupted, publish at the next free 2.052 s within 60 minutes, and otherwise at the end of those 60 minutes. Until that item runs, publish on time without a pose. A resident's review uses no phone data allowance.

### One rating per person

Each person has at most one live rating for a place. After a later visit that passes the posting draw, replace the old rating when the stars differ by at least one or the old one is at least 30 days old. Otherwise keep the old one. A replacement takes the new time and text, and the review count does not rise.

### The public rating

The rating is the plain average of all live ratings from the last 90 days. A rating stops counting exactly 90 × 24 hours after it was posted or last replaced. Show it with one decimal, rounded half up: `floor((20 × sum + count) / (2 × count)) / 10`. One rating of 5 shows 5.0. Ratings of 1 and 5 show 3.0. With no live ratings show "No recent reviews" and no number.

Always show the count next to the stars. List reviews with text by newest first, then by key. Every viewer sees the same rating.

### Review text

A resident's review has text when `u(key+'/text')` is below 0.60, and always when it has one or two stars. The other reviews show stars only.

Choose the subject in this order: `victim`, `robbed`, `rude`, `left`, `wrong`, `late`, `out`, `dear`, `great`, `kind`, `cheap`, `fixed`, then an ordinary visit. A `refused` visit uses its own lines in place of `rude`. For four or five stars, move `great`, `kind` and `cheap` to the front. If a second fact holds and `u(key+'/second')` is below 0.40, add one sentence about the next fact in the order. Every percentage here is chosen.

Write eight lines per subject in English and in French. With `refused` and the ordinary visit there are 14 subjects, so 112 lines in each language. Use the resident's first listed language when it is one of those two, and English otherwise. These lines set the tone:

| Subject | Example |
|---|---|
| `late` | "{minutes} minutes past the time they told me. I had a lab to get to." |
| `left` | "Gave up after {wait} minutes. Nobody said a word to the line." |
| `great` | "Best {item} I've had in ages. Still hot when I got home." |
| `kind` | "Forgot my card and they held the order while I ran back." |
| `rude` | "Asked one question and the person at the till rolled their eyes at me." |
| `refused` | "The guy at the door laughed at my shoes and told me to go home." |
| `wrong` | "Not what I ordered, and no interest in fixing it." |
| `fixed` | "Got my order wrong, then remade it in a couple of minutes. Fair enough." |
| `out` | "Came for the {item}. Sold out. Call ahead." |
| `dear` | "{price} for a {item}? It's cheaper down the street." |
| `cheap` | "{price} for a {item} is hard to argue with." |
| `robbed` | "Somebody robbed the place while I was in line. Staff handled it, but I'm shaken." |
| `victim` | "Got robbed in here. Be careful in the evening." |
| Ordinary | "Did what it says on the sign. I'd go again." |

A line may be used only if every statement in it is true for that visit. A line such as "Still hot when I got home" therefore needs a takeaway order that was hot at collection. Fill `{minutes}`, `{wait}`, `{item}` and `{price}` from the receipt. Pick the line with `floor(8 × u(key+'/line'))`. If it already appears in the last eight written reviews of that place, take the next unused line. Never include a person's name, a description that identifies anyone, a health matter, a home address or a school. Refer to staff by job, and to a robber as "someone" or "somebody".

Every page ends with the line "Reviews are written by the residents of this game." It makes clear that opinions about real business names are fictional.

### The temporary phone page

Until a maps app attaches, the phone's Reviews row lists reviewable places by horizontal distance from the player to the average of the outline's corners, or to the point for `foods`. Show eight at a time with "More" and "Back". The list is fixed when it opens. A place page updates its numbers when the rating changes. Reading uses no data allowance.

### The player's review

The player may rate a place when they have a visit there that ended in the last 90 days, or any time while inside after paying. There is no reminder and no notice.

1. The place page shows "Rate this place", or "Change your rating" if a live one exists.
2. The next page shows five choices, "1 star" to "5 stars". Choosing one selects it and opens the next page.
3. The next page shows the stars, "Post", "Add a line", "Change stars" and "Back". "Post" is available at once, so a rating without words takes three choices after the place page.
4. "Add a line" offers up to six lines: one for each fact of the player's latest visit, then ordinary ones. In `phone-maps-app` the player can also type. The limit is 280 characters and 900 bytes, to fit in 1,024 bytes with a header.

Use the phone's existing buttons. Pressing highlights a button, releasing on it commits, and moving off before release cancels. A digit key commits when pressed, as elsewhere on the phone. Holding does nothing more, and repeated key events are ignored.

After "Post" is committed, call `admit({actor:'player', device, channel:'data', event, bytes:1024})` on `phone-network-and-numbers`, with the review's key as `event`. The result is a handle or a reason string. The network has no transfer speed, so this item times the transfer itself with the feed's chosen speeds of 10 and 20 Mbit/s at 3 and 4 bars: `1,024 × 8 / speed` is 0.82 or 0.41 ms. That is shorter than a frame, so call `complete` in the next `update`. The review becomes public, and final, only when `complete` returns true. Until then "Post" is disabled. Stars and text are fixed when "Post" is committed. The rating updates in the same frame as `complete`, and the page shows "Posted". Do not use `ctx.city.notify` here, because its line is hidden while the phone is open.

`admit` charges the 1,024 bytes at the start and `release` does not refund them. Trying again with the same key, phone and size is not charged twice. The same key from a different phone returns `conflict`, so after a change of phone add an attempt number to the key.

If `admit` returns `weak signal`, `no service`, `airplane`, `flat`, `data exhausted`, `suspended`, `busy` or any other reason, keep the draft and show that reason with "Try again". Losing signal deletes the handle, so a false `complete` also returns to the draft. Closing the phone keeps the draft. Keep one draft per place and at most 10, dropping the oldest first.

The player's rating has the same weight as any other. Posting again replaces the player's old rating. "Delete" asks once for confirmation and removes the rating at once without using data.

A player who owns the business, or who works there now or worked there on the day of the visit, sees "You can't review a place you work for" instead of the choice. The same rule applies to residents. If the player buys the business later, their earlier review is removed when ownership is committed.

### Where people go

This item gives `customer-demand` one multiplier for each person and place. That item decides every visit.

1. If the person has their own live rating of the place, the multiplier is `2^(own stars − 4.4)`. For one to five stars this gives 0.095, 0.189, 0.379, 0.758 and 1.516. People trust their own experience most.
2. Otherwise, if `u(id+'/consults')` is below 0.41, they consult the rating. First compute `R = (sum + 4.4 × 10) / (count + 10)`. The multiplier is `1.5^(R − 4.4)`. For a chain, use a quarter of the exponent.
3. Otherwise the multiplier is 1.

The value 4.4 is the opening average of 4.36, rounded to one decimal. The ten neutral ratings are chosen so that one early review cannot decide a new shop's fate. The bases 2 and 1.5 are chosen. With 41% of people consulting, one star changes the total weight of an independent place by up to 0.41 × 50% = 20%. That is stronger than Luca's 5 to 9% on purpose, so that a player who owns a shop can notice it.

| Live ratings | R | Independent | Chain |
|---|---:|---:|---:|
| None | 4.400 | 1.000 | 1.000 |
| One of 1 star | 4.091 | 0.882 | 0.969 |
| One of 5 stars | 4.455 | 1.022 | 1.006 |
| 20 of 1 star | 2.133 | 0.399 | 0.795 |
| 20 of 5 stars | 4.800 | 1.176 | 1.041 |
| 6,000 of 1 star | 1.006 | 0.253 | 0.709 |
| 6,000 of 5 stars | 4.999 | 1.275 | 1.063 |

The multiplier is always between 0.09 and 1.52.

`customer-demand` also makes robbed shops lose customers directly. For a person who has both its robbery penalty and this multiplier, it uses the smaller and never the product.

### Owning a business

The owner sees a "Your business" row on the Reviews page. It shows the public rating, the number of ratings, five lines with the number for each star, and the change from the value stored at midnight seven days earlier, such as "4.1, up 0.2 this week". It lists reviews newest first and marks the ones without a reply. Only the weekly change is private.

When new reviews arrive for the player's business, send one notice through `ctx.city.notify`, for example "New review, 2 stars". The first new review starts a window of 10 game minutes, and the notice is sent when the window ends. Several reviews in one window share one notice, such as "3 new reviews" (chosen). `notify` shows one line for 4 s, hides it while the phone is open and lets the next notice overwrite it. So hold the notice until the phone is closed, and always show the unread count on the "Your business" row.

The owner can reply once to each written review with one of six lines, or with up to 280 typed characters once text entry exists. The current panel has only a heading, text lines and buttons. The `reply` call accepts typed text from milestone 5. A reply follows the same press, upload and failure rules as a review, and can be deleted. It appears under the review as "Reply from the owner".

If the owner has replied within 7 days to at least 80% of the written reviews with three stars or fewer in the last 90 days, and there are at least three such reviews, multiply the consulting multiplier by 1.05. A review less than 7 days old without a reply does not count yet. A reply counts only if its text, in lower case and without punctuation, differs from every other reply by that owner in the last 90 days. The 80% and the uniqueness rule follow BrightLocal's survey, and 1.05 is chosen as a small reward.

Resident owners do not reply until `player-owned-business` or `business-lifecycle` gives them that behaviour.

### Opening ratings and the fallback visits

Create opening ratings by simulating 28 earlier days with the fallback planner below, using keys `<person>/open<n>` for n from 28 down to 1. A rating from day n is stamped n days before the city's first local midnight, at the minute the visit ends. Opening ratings skip the posting delay and the night rule, so none can appear after the city starts. Opening ratings carry stars only, and they expire after 90 days like all others. All places use the same probabilities, so no real business is written as good or bad.

The fallback planner gives residents visits until `customer-demand` attaches. At each local midnight, and once at first start, it plans the day for every person with an account. With key `k = visit/<person>/<YYYY-MM-DD>`:

1. They go out if `u(k+'/visit')` is below 0.35.
2. The visit starts at 11:30 if `u(k+'/slot')` is below 0.60, otherwise at 17:30, plus `floor(120 × u(k+'/minute'))` minutes. It ends 30 minutes later. On the first day, skip visits that would start before the city begins.
3. The place is picked from the 131 food places in file order, `shops` first, with the multiplier above as its weight and `u(k+'/place')` as the draw. All weights are 1 for opening days. Distance is left out, because 998 of the 1,000 households have no mapped home.
4. `late` holds if `u(k+'/late')` is below 0.10, by `1 + floor(15 × u(k+'/minutes'))` minutes. A fault holds if `u(k+'/wrong')` is below 0.05, and is `fixed` if `u(k+'/fixed')` is below 0.50. `great` holds if `u(k+'/great')` is below 0.20. With `m = u(k+'/manner')`, `rude` holds below 0.03 and `kind` from 0.03 to below 0.13. All are chosen.

The planner never invents a robbery, a price or a refusal. When a real producer is attached for a place, the planner skips that place. When `customer-demand` attaches, the planner stops for good and the visits already planned for that day are dropped.

## States and edge cases

A resident review moves through these states: visit committed, stars computed, draw passed, waiting, public, replaced or expired. Stars and text are computed once, when the visit ends, and do not change while waiting. A visit whose draw fails is finished at once.

A player review is empty, draft, sending, public, replaced or deleted. It returns from sending to draft on any failure. If the phone is dropped, taken or runs flat during sending, release the network handle. A late `complete` for a released handle is ignored. A key that is already public returns the first result, so a retry cannot post twice.

- **Robbery during a visit.** The robbery's owner calls `perception.prepare(sample)` once and passes on its `facts`, a map from resident ID to what each one perceived. Add `robbed` to every open visit at that place whose person has `visible.action` there, or `heard` with `subtype` or `words`. Perception gives those two only within half of the sound's range. Its view reaches 55° to each side, 45° up and down and at most 40 m, less in the dark, and walls and closed doors block it. The review adds no test of its own. Someone who enters later has no such fact. Employees do not review.
- **Shoplifting.** A quiet theft is not a robbery and has no effect on anyone's stars.
- **The player as robber.** The player can still review the place if they also paid for something.
- **Several visits.** Each visit keeps its own facts, even while an earlier review is waiting. The later posting time applies last.
- **Skipped time and sleep.** Join `game-clock` as a participant whose draft is only `{at}`, because the clock copies each participant's snapshot twice for every due instant, and 6,000 ratings must not be copied. Do the work after the clock commits, in `clock.subscribe`, up to the event's `reached` instant, as `reputation-and-gossip` does. Process ends of visits, posts, planning and expiry in time order, and at the same instant in the order expiry, visit end, post, planning, then by key. A skip gives exactly the same reviews as live play. It sends at most one combined notice per 10 minutes and at most three notices in total, then one that gives the remaining count.
- **Interrupted skip.** Commit nothing after `reached`, the instant at which the clock stopped.
- **Long skips and the phone.** The battery lasts 48 h on standby, so after a longer skip the phone is flat and its pages cannot open until it is charged. An unpaid phone bill suspends data 7 days after it falls due. Ratings change all the same.
- **Closed places.** A temporarily closed place keeps its page and rating. If the tenant leaves for good, the page says "Closed for good" and disappears after 90 days. A new tenant has a new key and starts with no ratings. A new name or address for the same branch keeps its key and ratings.
- **Night, weather and season.** They act only through real facts, such as a late order in a storm.
- **Death.** A dead person's live rating stays until it expires. A waiting one is dropped.
- **Failure at startup.** An error thrown in this item's setup, or a missing ID in `requires`, stops every feature and the map, not only this item. So setup must not throw. If `opening.json` or `places.json` is missing or invalid, catch the error, log one line, add no phone row and return 1 from `pull`.
- **Lost dependency.** If a required module's `update` throws, the host releases that module and those that require it, this one included, as in the next bullet. Only a page reload or a restart of the whole host brings it back. Items without a runtime, such as the social feed, are optional and have fallbacks under Interfaces.
- **Failure in this item.** If a producer reports an unknown place or person, log one line and refuse the visit. An unknown role, fact name or event kind is an error with its name, never a silent success. If the module stops, `ctx.onCleanup` removes the phone row, the `bought?` hook and all listeners, and callers without this service use a multiplier of 1. After a restart of the host it reloads the save.
- **Slow listeners.** Queue events and deliver them in the next `update`, after the change is complete. Catch each listener's error, so it cannot undo a review or stop this item.

**Saved state** goes in `waterloo.thing.1.reviews-and-ratings`. It holds the city's first midnight, live ratings, waiting reviews, visit keys from the last 48 hours, the player's visits and drafts, player text, replies and the daily rating of owned places. Opening ratings are not saved. Save only a marker when one has been replaced or removed. Store at most 6,000 live ratings, as arrays of place index, person, stars, facts, minute and line numbers, at most 40 bytes each. Expect about 5,165 posts in 90 days. If the limit is reached, drop the oldest resident ratings first. Keep at most 100 player reviews and 200 replies. The section may not exceed 420,000 bytes: 6,000 × 40 = 240,000, plus 300 texts × 300 = 90,000 at the usual length, plus 90,000 for keys and the rest. If typed text would exceed the limit, drop the oldest replies first.

Call `ctx.checkpoint()` at once after a player action, and otherwise at most once per game minute with a change and once at the end of a skip (chosen). A checkpoint copies and writes the whole section, and its time at 420,000 bytes has not been measured. All items share the browser's storage limit. If the status is `pending` or `unavailable`, keep playing and try again at the next checkpoint.

A damaged or newer save rejects only this section. The game then starts with opening ratings, and money, position and other items are not touched. The save service never overwrites the rejected bytes, so new reviews last only until the next reload. Meanwhile the Reviews page shows "Reviews can't be saved on this device" as its first line.

## Interfaces

### What this item provides

The service is `reviews-and-ratings`, a module in `src/things/reviews-and-ratings/` with `requires` set to `resident-model`, `game-clock`, `save-state`, `perception` and `phone-network-and-numbers`. Every write takes a unique key and returns the first result if it is repeated. `ctx.get` works only for declared requirements, so items without a runtime connect to this one through `attach`. Add the social feed to `requires` once it runs.

| Call | Result |
|---|---|
| `visit(fact)` | Commits a visit, or returns `duplicate`, `stale`, `unknown` or `conflict of interest` |
| `rating(place)` | Tenths of a star, count, number for each star and a revision |
| `page(place, cursor)` | The next 12 written reviews and replies |
| `canReview(actor, place)` | Yes, or a reason |
| `draft`, `post`, `remove` | The player's review actions |
| `reply`, `removeReply` | Owner actions |
| `pull(person, place)` | The multiplier, and which of the three rules gave it |
| `subscribe(kind, fn)` | `posted`, `replaced`, `removed`, `expired`, `rating`, `reply` |
| `attach(role, provider)` | Adds a source for `places`, `visits`, `ownership`, `conduct` or `demand`, and returns a remover |

One provider per role is active for a place at a time. A second one is refused with an error that names the first.

### What it needs from others

- **`customer-demand`** has no spec yet, but its wishlist entry has residents choose partly by ratings. It must call `pull` once for each candidate place and attach as `demand` to stop the planner. Until then the planner and the test function `choose` below use `pull`.
- **`social-media-feed`**: accounts, tiers and names. Attach a provider with `source('visit')` that offers each public one-star or five-star review from a heavy or occasional account, with the visit's receipt as its key. The feed decides whether it becomes a post. Do not read `reach` back into the rating.
- **`food-service-orders`**: subscribe to `delayed`, `collected`, `served`, `complained`, `remade`, `refunded` and `walkedOut`. Map waiting beyond L to `late`, a walk-out to `left`, and faults to `wrong` or `fixed`. It has no runtime, so until then use the player's successful `Connections.buy` with `steal` false as a paid visit without waiting facts. No resident buys anything today, so residents' visits come only from the planner and the test controls.
- **`great`** should come from the cook's skill, if a staffing or order item supplies it. Until then use `u(key+'/great')` below 0.20 for a fresh, correct order.
- **`conduct`** supplies `rude`, `kind` and `refused` with a receipt, an actor and a place. No item in the wishlist owns bouncers. `business-hours-and-staffing` and `tickets-and-venue-entry` own staff behaviour and entry. Neither promises such an event yet, so each needs a hook that calls `attach('conduct', …)`. Until one does, `rude`, `kind` and `refused` come only from the planner's chances and the test control. The game has no shove by staff: the only perceived shove is the player's own at UW Station, and gossip carries only that story. Do not read either one.
- **`perception`**: which people saw or heard a robbery. `CityState.incident` records shoplifting, car theft, bag theft, assault and vehicle collisions, but no robbery of a place, and it emits no event. `crime-store-robbery` owns that act and has no runtime. It needs a hook that passes the place, the instant, the victims and the `prepare` facts. Until then robberies come from the test control.
- **`shop-stock-and-assortment`**: sale receipts, sold-out results and prices. Until then there is no `out`, `dear` or `cheap`.
- **`commercial-unit-tenancy`**: `branch`, `atAnchor`, `find` and `publicView`. Until then, use the building. A `shops` row has only `id`, `name` and outline, with no floor, and its `id` is the ID of its building, so the player's place is `shop/<phys.current.b.id>` when that row exists. For `foods`, which have points only and no building, `opening.mjs` builds a table in `places.json` from the service points in `src/things/food-and-drink-items/directory.ts`. A service point belongs to a `foods` row only when exactly one such row lies within 8 m. A counter without a match gives no visit and is listed by the coverage tool.
- **`phone-network-and-numbers`**: `admit`, `complete`, `release`, `status` and `subscribe` exist. It also has a business directory, `businesses()` and `registerBranches`, which already lists all 171 places. Its keys are JSON tuples such as `["shops","Waterloo",39606003,39606003]`, and `["foods","Waterloo",[x,z],[x,z]]` for `foods`. Store the matching key beside each place in `places.json`, so that the maps app can join number and rating. Read `open(key)` for a closed branch. Do not add places to it, because tenancy will register its branches there.
- **`personality-traits`**: `has(person, trait)`. All traits named here are in its catalogue. Until it runs no traits apply.
- **`notification-system`**: notices. Until then use `ctx.city.notify`.

### Hooks for other items

No wishlist item names this one as a dependency yet, but these will need it.

- `maps-app-backend` and `phone-maps-app` read `rating` and `page`, and show the rating beside hours and address. When they attach, remove the temporary phone row.
- `player-owned-business` attaches `ownership` with the owner and staff of each place, and uses `reply`. `business-lifecycle` reads `rating` when a business struggles.
- `hobby-content-creation` and `news-outlets` may subscribe to `posted`. `job-food-delivery-courier` and `phone-ride-hailing-app` keep their own driver ratings.

### Existing code

- `Connections.phone` in `src/connections.ts` gets one optional row, `placeReviews?`, built like `groupMessages?`. Leave `groupMessages` and its row unchanged. Add the row after it, so it is the seventh choice, or the eighth when Groups is shown, and one later when the recovery row is first. It always has a digit key. Later rows, such as Take, move down by one digit, so update any test that chooses them by number.
- `Connections.buy(type, steal, collect, point)` returns only true or false and makes no receipt. Add an optional `bought?` hook, called with the product and the point just before it returns true when `steal` is false. This item makes the key `player/<instant>/<saved counter>`. The hook's failure must not affect the purchase.
- `city.map` stays as it is. No file is deleted or moved, and no saved value of another item changes.
- Words go in the shared messages table with English and Canadian French entries.

### Test controls

With `?qa` on localhost, expose `walk.reviews`. None of it exists today. Milestone 1 delivers `reset(start)`, `place(name)`, `trace()`, `skip(instant)`, `corrupt()` and `power()`, and `planner(on)`, which starts off in tests. `place` returns the rating and the page without opening the phone. Milestone 2 adds `visit(person, place, facts, end, draws)` with forced taste, posting, delay and text draws, `robbery(place, present, victims)` and `size()`. Milestone 3 adds `playerVisit(place)` and `bars(n)`. Milestone 4 adds `choose(key, places, people)`, where each place is a literal `{sum, count, chain}` and nothing is saved. Milestone 5 adds `fixturePlace(name)` and `own(place)`. Milestone 6 adds `coverage()`, `fill(count)` and `enabled(on)`.

- `skip` calls `clock.skip` with its own owner name and a new ID each time, so the real participants run, and repeats until `reached` equals the target. It cannot go backwards.
- `power()` connects the phone to external power, so that it is not flat after a long skip.
- `bars(n)` accepts only 0, 1, 3 or 4, the values the network has. The network samples the route again in every update, so `bars` must stop that sampling until `reset`, as the network's own fixture does.
- `enabled(false)` removes this item's phone row, hooks, listeners and update work without stopping the host, and `enabled(true)` puts them back from the saved record. The host's own `walk.things.stop()` and `restart()` act on every feature.
- Fixture places, forced draws and `fill` ratings live in memory and vanish on reload. A check that reloads uses real places.

## Coverage

The item covers the whole map: 171 named places today, of which 158 are reviewable and 131 have opening ratings. Their centres lie between x −983 and 1,556 m and z −805 and 1,000 m. The current data has no Kitchener shops. Kitchener places join under the same rules when `commercial-unit-tenancy` supplies them. A new place starts without ratings.

Following these rules on the current data gives these opening results:

- 1,605 ratings: 19, 86, 91, 511 and 898 of one to five stars. The average is 6,998 / 1,605 = 4.36.
- Between 4 and 23 ratings for each food place, with a median of 12. Mizu Restaurant has the most and Yi Fang Taiwan Fruit Tea the fewest.
- 7 places below 4.0 and 49 at 4.5 or above.

The service point file has 346 rows. Of these, 204 are in a building that is a `shops` row, and they cover 99 of the 126 shops. Another 22 have exactly one `foods` point within 8 m and none has two. The other 120 match nothing, so buying there gives no visit until tenancy places them. Of the 204 shop points, 8 are in excluded places and also give no visit.

For a city that starts at 07:00 on Tuesday 13 October 2026, the planner's first day has 683 visits and 65 reviews. Nine are public by 14:00, 61 by midnight, and four wait until morning.

Building tool: `tools/things/reviews-and-ratings/opening.mjs` writes `opening.json` and `places.json` to `public/assets/things/reviews-and-ratings/`. It stops with an error if any count above changes while `population.json` and `campus.json` do not. When either file changes, it prints the new counts.

## Art direction

This item adds nothing to the 3D world: 0 triangles, 0 draw calls and 0 MB of textures. All of it is text in today's phone panel, with that panel's type, spacing, colours and contrast mode. Compare it with the current phone's Groups page.

Write ratings as "3.9 out of 5 (13)", with the count in brackets. One filled star character may decorate the number. Never show a rating by colour or star shapes alone. The five-line breakdown uses numbers, such as "5 stars: 4". Do not copy the layout, colours, logo or star drawing of any real review service. Text wraps inside the panel at normal size and at text size 2, and no line is cut off.

No visual has a reduced version, so no detail comparison is needed.

## Milestones

```json
[
  {"title": "Place pages with opening ratings", "goal": "The phone lists the nearest places with their public rating and count, and each of the 158 places opens a page with its star breakdown, using the generated opening ratings."},
  {"title": "Resident reviews from real visits", "goal": "A committed visit with facts such as slow service, great food, rude staff or a robbery gives a resident's stars, text and posting time, survives a reload and expires after 90 days."},
  {"title": "The player's own reviews", "goal": "The player can rate, describe, change and delete a review of a place they have used, with refusal at places they never visited and recovery from a failed upload."},
  {"title": "Ratings change where people go", "goal": "The multiplier for each person and place works from their own experience or the public rating, and the fallback planner uses it to send residents to food places each day."},
  {"title": "Rated business owners", "goal": "An owner sees the rating, weekly change and reviews of their business, gets combined notices, can reply once to each review and cannot review the business."},
  {"title": "Coverage and connections across the map", "goal": "Every reviewable place and service point is matched or reported, feed, maps and demand providers attach and detach cleanly, and time and save limits hold for a full city."}
]
```

## Acceptance checks

These checks have not been run. The expected numbers were computed from the two data files and the rules above, and poses L and N come from [food-service-orders](food-service-orders.md).

Unless a check says otherwise, use the capture harness with `?qa`, Chrome at 960 × 540 pixels and scale 1, language `en-CA`, sky Clear, seed 421, and 13 October 2026 at 13:00 in Toronto. In the harness case, `when` is `2026-10-13T13:00:00-04:00` and `seed` is 421. Replacing `Date.now` alone does not set the date. Wait for `body.ready`, `walk.things.ready` and `document.fonts.ready`, and for the loading screen to be gone. Then call `walk.reviews.reset('2026-10-13T00:00:00-04:00')` with the planner off, `walk.reviews.power()` and `walk.freeze()`. Open the phone with P at 0 s. Record with a separate camera that does not follow the player's aim.

While frozen, the game runs only through `walk.step(1/60)`, so a time in seconds below means that many steps of 1/60 s. `walk.update(0,true)` does not run any feature's update. The harness pins the clock at `when`, so game time moves only with `walk.reviews.skip`, and "at 14:33" means after a skip to that minute. Do not skip backwards within a check. In a reload check, call `walk.things.flush()`, reload the page with the same storage, and do not run the harness's setup or `reset` again, because either would move the clock or erase the reviews. Purchases and phone presses at L were traced in code, not tried.

- **Pose L, Lazeez counter:** `walk.go(265.0205, -260.7825, -0.8154, 0.14)`, feet at 7.755 m. This point is inside the Lazeez outline. The wide camera is at (267.663454, 10.25, −259.171350) with YXZ rotation (−0.22, 1.35, 0) in radians.
- **Pose N, Now Tea:** `walk.go(517.3897, -606.0232, -1.0362, 0.14)`, feet at 13.96 m. The wide camera is at (511.03, 16.30, −600.83) looking at (518.5, 14.9, −606.7).

1. **Milestone 1, normal view.** At L, choose Reviews at 1 s. Expect these eight in order: Lazeez Shawarma 3.9 (13), Williams Fresh Cafe 4.1 (8), iPotato 4.3 (19), Seoul Soul 4.6 (8), Rani Chettinad 4.2 (12), Banh Mi Saigon 4.4 (9), Chungchun 4.1 (10) and Mom's Pan-Fried Bun 4.4 (8). Open Lazeez at 3 s. Expect 4, 6, 2, 0 and 1 ratings from five stars to one. The sum is 20 + 24 + 6 + 1 = 51, and 51 / 13 = 3.92. The page has no written reviews and ends with the line about fictional residents.
2. **Milestone 1, wide view.** At N with its wide camera, choose Reviews at 1 s. The first five are Now Tea 4.4 (10), Top Chicken 4.4 (12), Kabob Place 4.2 (13), LooBapBap 4.2 (11) and University Wireless with "No recent reviews". Truwell Medical Services is nearer than Naija Jollof but is absent. Repeat at text size 2. No text overlaps or leaves the panel. Close the phone at 6 s and hold W from 6.5 s to 7.5 s. The player moves.
3. **Milestone 1, edge case.** At L, damage only this section with `corrupt()` and reload. The ratings are those of check 1, the first line says that reviews can't be saved, the damaged bytes in storage are unchanged, and position and money are unchanged. Then `reset`, `power()` and `skip` to 11 January 2027 at 00:00, which is 90 × 24 hours after 13 October at 00:00 plus the one hour gained when daylight saving ends, so it is past the limit. Every opening rating has expired, because the newest is stamped before that first midnight. `place` gives "No recent reviews" for all 158 places.
4. **Milestone 2, normal view.** At L, submit a visit by `p0003` that ended at 13:00, 10 minutes late, with taste, delay and text draws of 0.5 and a posting draw of 0. The points are 4.4 − 2.0 = 2.4, so 2 stars. The delay is 5 + floor(355 × 0.25) = 93 minutes. At 14:32 the page still shows 3.9 (13). At 14:33 it shows (51 + 2) / 14 = 3.79, so 3.8 (14), and the first review is about the wait and says 10 minutes. Repeat after a reset with `great`. The points are 4.8 for 5 stars, and the result is 56 / 14 = 4.0 with a line about the food.
5. **Milestone 2, wide view.** From L's wide camera, submit a robbery at Kabob Hut, which has a sum of 101 from 22 ratings and shows 4.6. `p0003`, `p0004`, `p0005` and `p0006` are present and `p0001` is the victim. Use the same draws. The four give 3 stars and the victim 2, which adds 14. At 14:33 expect 115 / 27 = 4.26, so 4.3 (27). No text names or describes the robber, and no two of the five texts use the same line. The control names the witnesses, because the game has no robbery and these five have no bodies there, so this check does not test perception. Then submit one visit by a different resident for each row of the table of results under "From facts to stars", using average taste, and read the listed stars from `trace()`.
6. **Milestone 2, edge case.** At L, submit check 4's visit twice. The second returns `duplicate`. Skip to 14:00, reload and skip to 15:00. There is one new review, posted at 14:33. Submit a visit that ended 48 hours and 1 minute ago and expect `stale`. Skip to 21:40 and submit the late visit by `p0004` with its end at 21:40. The posting time would be 23:13, so it appears the next day from 07:00 to 07:59. Submit a rude refusal with the same draws. The points are 4.4 − 0.8 − 2.0 = 1.6, so it gives 2 stars and a line about the door.
7. **Milestone 3, normal view.** At L with 3 bars and at least $11, buy the wrap with E. Open the phone, choose Reviews, Lazeez, Rate this place, 5 stars and Post, with one choice per second. The counter's `meal` point is at (266.202, −261.895), 1.62 m from L and straight ahead, and the starting cash is $45. After one more step expect "Posted" on the page and 56 / 14 = 4.0 (14), with "You" on the first review. The network's `plan().used` has risen by 1,024 bytes. No notice asked for a review before the phone was opened.
8. **Milestone 3, wide view.** From L's wide camera, continue from check 7. Change the rating to 1 star with a line. Expect 52 / 14 = 3.71, so 3.7 (14), since the count does not rise. Delete it and confirm. Expect 3.9 (13). Open Seoul Soul. It says that a visit is needed, and there is no way to choose stars.
9. **Milestone 3, edge case.** At L after the purchase, press Post, move off it and release. Nothing is posted. Call `bars(1)` and post. The draft stays with the reason `weak signal` and "Try again", and `plan().used` has not changed. Close and reopen the phone. The stars are unchanged. Call `bars(3)` and choose "Try again" twice within 0.1 s. There is exactly one review, and `plan().used` has risen by 1,024 bytes once. In a fresh page with cleared storage, take the wrap with the phone's Take row and open Lazeez. It does not offer a rating.
10. **Milestone 4, normal view.** Use a harness case whose `when` is `2026-10-13T07:00:00-04:00`, because the clock cannot go back from 13:00. At L, call `planner(true)`, then `reset` with 07:00 on 13 October as the start, skip to 14:00 and open Lazeez. The trace has nine reviews by 14:00, the first at 12:11 for Heytea with 1 star. Lazeez still shows 3.9 (13). At 14:32 `p1418` posts 4 stars there, and it shows 55 / 14 = 3.93, so 3.9 (14). At midnight the day's totals are 683 visits and 61 public reviews.
11. **Milestone 4, wide view.** From L's wide camera, run `choose('choice-test', [A, B], all accounts)` for two literal independent places with equal base weights, where "all accounts" is the 2,014 town accounts. The draw for each person is `u(id+'/choice-test')`. A has 100 ratings with a sum of 480 and B has 100 with a sum of 310. The multipliers are 1.159 and 0.619 for the 864 people who consult ratings and 1 for the rest. A gets 1,119 of 2,014 people. With no ratings for either place it gets 994.
12. **Milestone 4, edge case.** At L, read `pull` for `p0140`, who gave Lazeez 1 star. It is 2^(1 − 4.4) = 0.095 and comes from their own rating. For `p0001`, who consults ratings and has none there, it is 1.5^(0.25 × ((51 + 44) / 23 − 4.4)) = 0.973, because Lazeez is a chain. For `p0003`, who does not consult, it is 1. Submit five 2-star reviews at Kabob Hut by residents with no rating there. The multiplier for `p0001` falls from 1.055 to 1.5^(155 / 37 − 4.4) = 0.918.
13. **Milestone 5, normal view.** At L, make the player owner of a fixture place without ratings. Submit three visits that ended at 13:00, with taste 0.5, posting and text draws of 0: `p0003` 10 minutes late (2 stars), `p0004` ordinary (4) and `p0005` with `great` (5). Their delay draws are 0.3990, 0.4095 and 0.4230. The delays are 5 + 56 = 61, 5 + 59 = 64 and 5 + 63 = 68 minutes, so they become public at 14:01, 14:04 and 14:08. Keep the phone closed and skip to 14:10. There is no notice. Skip to 14:11 and step once. Expect one notice, "3 new reviews", for 4 s. Open the phone. The rating is 11 / 3 = 3.67, so 3.7 (3). "Your business" shows one rating for each of 5, 4 and 2 stars. Reply to the first review with the first line. It appears below that review as "Reply from the owner".
14. **Milestone 5, wide view.** From L's wide camera, own a fixture place and submit ten visits by `p0003` to `p0008`, `p0010`, `p0011`, `p0014` and `p0016`, who all have accounts, that ended at 13:00, each with the wrong item (2.9 points, 3 stars), and posting, delay and text draws of 0. They are public at 13:05. Skip to 13:05 on 14 October and reply to eight of them with different typed texts through `reply`. Skip to 13:05 on 21 October, when all ten reviews are 8 days old. The share is 80%, so the multiplier for `p0001` is 1.5^((30 + 44) / 20 − 4.4) × 1.05 = 0.753 × 1.05 = 0.791. Make two of the replies identical. Neither counts, the share is 60% and the multiplier is 0.753.
15. **Milestone 5, edge case.** At L, open the owned place. It says that the player cannot review it. Give the player a review at another fixture place and then make them its owner. The review is gone at once. `own(place)` also names `p0010` as an employee. Submit a visit by `p0010` and expect `conflict of interest`. Submit one known rating, skip seven days, submit another and skip past its posting time, and check that the weekly change is the difference between the two displayed values.
16. **Milestone 6, normal view.** At L, run `coverage()`. Expect 171 keys, 13 excluded, 158 pages, 131 with opening ratings and 37 chains. It opens every page once without an error. Of the 346 service points it matches 204 to shops and 22 to `foods` rows, and lists the other 346 − 226 = 120 as unmatched. An unmatched one gives no visit. It reports 0 Kitchener places until tenancy supplies them.
17. **Milestone 6, wide view with performance.** Run this outside the capture harness, which replaces `performance.now`, in a normal `?qa` page frozen at L with the same wide view. Load 6,000 ratings with `fill(6000)`. Take the median of 21 batches of 100 `walk.update(1/60)` calls with `enabled(true)` and again with `enabled(false)`. The item adds at most 0.05 ms per update when nothing is due. The update that publishes a review takes at most 1 ms more, not counting the checkpoint. Opening the longest page takes at most 16 ms. A skip of 24 hours with the planner on adds at most 100 ms. These limits are chosen against a 16.7 ms frame, and none has been measured. Before building milestone 6, time one checkpoint of the full 420,000 bytes alone. If it takes more than 8 ms (chosen, half a frame), write only at the end of a skip, on a player action or when the phone closes, and report the figure. The renderer's triangle and draw call counts are the same with the item on and off.
18. **Milestone 6, edge case.** At L, attach test providers for `demand`, `places`, `visits` and the feed. The planner stops at once and creates no more visits. A five-star review by the heavy account `p0007` is offered to the feed once, even if its visit is submitted twice. A second `demand` provider is refused, and so is an unknown role. A test listener that throws does not stop the others. Remove all four and call `enabled(false)`. The phone row is gone, `buy` still works, and the other phone rows are unchanged. Call `enabled(true)`. The ratings are the same as before. Then call `walk.things.stop()`, await `walk.things.restart()` and expect the same ratings and exactly one Reviews row. With 6,000 ratings, 100 player reviews and 200 replies at the usual length, `size()` is at most 420,000 bytes.

## Out of scope

- `customer-demand`: where a resident goes, queues, budgets, friends' advice and the direct fear of a robbed shop.
- `maps-app-backend` and `phone-maps-app`: the maps app, search, pins, hours and photos.
- `food-service-orders`: orders, waiting, complaints, refunds and tips.
- `business-hours-and-staffing` and `tickets-and-venue-entry`: the behaviour of staff and bouncers.
- `crime-store-robbery` and the police items: robberies and police.
- `player-owned-business` and `business-lifecycle`: running, buying or closing a business.
- `social-media-feed`: views and comments on a review that becomes a post.
- Not included anywhere: ratings of landlords and private people, paid or fake reviews, votes and photos.
