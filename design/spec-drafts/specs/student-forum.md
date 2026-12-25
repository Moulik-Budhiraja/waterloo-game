# Student forum

## Summary

This item adds Back Row, a busy student discussion board that the player opens in the in-game web at `backrow.loo`. It has six boards: courses, housing, lost and found, geese, events, and last night. Residents of the city who are students write the threads and replies under nicknames, and each nickname belongs to one real resident. A thread states a fact only when the world holds that fact, so a cancelled game, a dropped umbrella or a fight seen from a window can each become a thread. General questions and opinions fill the quiet hours without claiming that anything happened. The player can read, mark a thread as useful, reply, and post a question that residents who know the answer will answer within minutes or hours. The player can also ask for practical help, and a resident who agrees makes a real promise to come.

## References

Pages marked "opened" were read on 24 December 2026. Pages marked "search summary" were seen only as search engine text. A builder should open those before relying on their figures.

- [Policy 20, Lost and Found, University of Waterloo](https://uwaterloo.ca/secretariat/policies-procedures-guidelines/policy-20), last revised 23 February 2015, opened. Low-value things such as clothing are kept for at least 30 days, and phones, computers, jewellery and identity cards for at least 60 days. Fourteen counters take low-value things, and valuable things go to Police Services. Take the advice that residents give in the lost and found board.
- [Turnkey desk, WUSA](https://wusa.ca/wusa-101-turnkey/), undated, search summary. The desk is in the Great Hall of the Student Life Centre, is open all day and night, and has a lost and found. Take the place that residents name first.
- [Waddleloo map, CTV News](https://www.ctvnews.ca/kitchener/article/waddleloo-map-helps-university-students-avoid-geese-during-nesting-season/), 6 April 2026, opened. A Waterloo student made a map that helps others avoid aggressive geese in nesting season. Take the habit of warning strangers about one exact place.
- [Goose Watch, CBC News](https://www.cbc.ca/news/canada/kitchener-waterloo/goose-watch-university-of-waterloo-canadian-geese-1.4063509), 2017, search summary. The university's map ran for an eight-week nesting season and showed nests that people reported. Take a goose board that is busiest in spring.
- [r/uwaterloo figures](https://reddapi.dev/subreddits/uwaterloo/insights), 2026, search summary. The real student board has 111,241 members and was created on 28 October 2009. Take the mix of courses, housing, complaints and jokes. Do not copy its name, posts, people or design.
- [Participation inequality, Nielsen Norman Group](https://www.nngroup.com/articles/participation-inequality/), 8 October 2006, opened. In most online communities 90% of people only read, 9% write a little and 1% write most of the content. Take the uneven split between writers. The share itself is raised below, with the reason.
- [Behaviour on Reddit, Thukral and others](https://arxiv.org/abs/1809.07087), 19 September 2018, opened. It covers about 2 million posts from 2008 and over 63 million from 2014 and 2015, with averages of 7.3 and 15.3 comments a post. Most posts get few comments, a small number get many, and activity changes sharply at an age of about one day. Take the skewed number of replies and the fading after a day.
- [Piazza statistics, LupLab](https://luplab.gitlab.io/2021/03/16/piazza-statistics.html), 16 March 2021, opened. In one teacher's course forums a question usually got an answer in 8 minutes, with a range of 3 to 15 minutes by course. Take the speed of the first answer.
- [Always-on stress, Bardolph and others](https://cseweb.ucsd.edu//~gmporter/papers/TD.12.2_Bardolph_Porter_Hadjipieris_Hargis_Always_on_Stress.pdf), July 2019, search summary. The forum company gives an average of 14 minutes to an answer. Take 14 minutes as the mean of the first gap.
- [How time and votes rank posts, ScienceBlogs](https://scienceblogs.com/builtonfacts/2013/01/16/the-mathematics-of-reddit-rankings-or-how-upvotes-are-time-travel), 16 January 2013, search summary. The score is the base 10 logarithm of the votes plus the time in seconds divided by 45,000, so 12.5 hours of age cancels ten times the votes. Take this formula for Hot.
- [Hypnospace Outlaw](https://en.wikipedia.org/wiki/Hypnospace_Outlaw), 12 March 2019, opened. The whole game is an invented web of user pages, set on several dates, and the consequences of the player's actions appear later. Take pages that belong to somebody and that differ when the player comes back.
- [Bleeter, GTA Wiki](https://gta.fandom.com/wiki/Bleeter), Grand Theft Auto V, 2013, search summary. The story's characters post on an invented social site. Take the pleasure of finding someone you know online. The player only reads there, so posting is where this item goes further.

This item is judged by feel, and the guide asks for counts from footage. The computer used to write this spec cannot play video, so no footage was counted. The builder must record the core action, from opening the site to the first answer, and report its timing.

## Player experience

At 17:03 on a Thursday in September the player opens Back Row on the phone. The first page says how many threads are new since last time. Hot now shows tomorrow's hockey game first, then a course question from the afternoon. The housing board has a thread with one reply from Lukewarm Teacup. The player may one day learn that Lukewarm Teacup is Nora, because she mentions the thread when they talk.

The player asks where the Pearl Sullivan Engineering Building is. They choose a board, a purpose and a building, read the finished post, and press Post. Nothing pops up at once. Two game minutes later a stranger answers with a direction and a distance that are correct. More people answer through the evening, one of them unhelpfully.

A day later the player shoves somebody at the station after dark while a stranger is watching. Nobody on the street shouts the player's name. At 08:03 the next morning a thread on Last night asks whether anyone else saw a shove near the station. The player can read it on the bus, among people who have read it too.

**Good.** Threads differ from day to day and refer to things the player can go and find. A question is answered by somebody who could know. An unanswered thread stays unanswered. Answers come while the player is doing something else.

**Bad.** Every thread reads like a quest offer. Replies appear the moment the player posts. Residents know what nobody saw. The same joke returns twice in a week. A goose thread reports a goose that is not there. The board names the player for something seen only from behind. None of these may happen.

There is no score, level or reward for posting. The number of Useful marks is the number of residents who pressed it.

## Behaviour and numbers

All times are game time in Toronto. Every number marked "chosen" has its reason beside it. World seed is 1 by default.

### Repeatable draws

`u(text)` is the draw already defined in [social-media-feed](social-media-feed.md). It returns a number from 0 up to but not including 1. The test value is `u('p0001/account')` = 0.581429. If that item is not built, this item contains the same function and that item later imports it or keeps an equal copy. No draw uses `Math.random`, so reloading never changes a thread.

### Who writes

A resident has an account when their duty is `student`. The current population file has 168 such people, aged 18 or over, in one town.

The running game does not hold all of them. `resident-model` starts with a small local cast, and `residents.get('p2389')` is undefined until `loadIdentity('p2389')` finishes. So the build writes a static table of the 168 IDs and nicknames from `population.json`, and every draw uses it. Load a person with `loadIdentity` only before a relay, a relationship outcome, a message or a planner request. Loading is asynchronous and can fail. A failed load leaves that action waiting for the next game hour and does not affect the thread.

**Street accounts.** Almost everybody the player can see is not one of the 168. Walkers, seated people, riders and patrons have role identities whose duty is not `student`. The population people with bodies are `p0001` to `p0004`, `p0054`, `p0026`, `p0018` and `p0021`. So a role identity gets a street account the first time it must write on Last night, the same rule as in [social-media-feed](social-media-feed.md). Its nickname uses the same two lists and always ends with a number from a saved counter that starts at 101, so no nickname repeats. It writes only about what it perceived. It is never drawn for talk, replies or marks, and the counts below do not include it.

| Kind | Rule | People today | Weight when a writer is drawn |
|---|---|---:|---:|
| Regular | `u(id+'/backrow/role')` below 0.15 | 26 | 4 |
| Occasional | from 0.15 to below 0.50 | 56 | 1 |
| Reader | 0.50 and above | 86 | Never drawn |

These shares are chosen. The 1% and 9% in the source would leave about two regular writers out of 168, and the board would be two people talking. A regular still writes four times as often as an occasional writer. Nora, `p0003`, draws 0.3587 and is occasional. Lee, `p0026`, draws 0.6328 and only reads.

A nickname has two words. The first list is Quiet, Late, Sleepy, Second, Paper, Borrowed, Lukewarm, Extra, Lost, Double, Wooden, Salty, Early, Folded, Blue, Loud, Spare, Tired, Lucky, Damp. The second list is Stapler, Bagel, Umbrella, Toaster, Locker, Mitten, Lantern, Kettle, Backpack, Squirrel, Notebook, Teacup, Bicycle, Muffin, Calculator, Raincoat, Pigeon, Chair, Spoon, Lamp. The indexes are `floor(20 × u(id+'/backrow/a'))` and `floor(20 × u(id+'/backrow/b'))`. When two people in ID order get the same pair, the second adds 2, the third adds 3, and so on. Twenty-seven of the 168 need a number today. Nora is Lukewarm Teacup. A new resident takes the next free number and nobody is renamed.

To choose a writer for a key, give each regular and occasional person the value `−ln(1 − u(key+'/'+id)) / weight` and take the lowest. The next lowest is the next choice. Ties go to the lower ID. A draw of 0 gives 0, and the largest possible draw gives 22.18, so every value is finite.

### Threads that make no claim

A talk thread is a general question or an opinion, such as "Do you read before the lecture or after it?" It never says that something happened, that a place is open, or that a named person did something. These threads keep the board busy while other items are missing.

| Board | Talk threads each day | Topics to write | First topic on 17 September 2026 |
|---|---:|---:|---:|
| Courses | 5 | 100 | 65 |
| Housing | 3 | 60 | 39 |
| Lost and found | 0 | 0 | None |
| Geese | 1 | 20 | 13 |
| Events | 1 | 20 | 13 |
| Last night | 2 | 40 | 26 |
| Total | 12 | 240 | |

The daily numbers are chosen so that a player who reads the board once a day finds new threads on the first two pages. Lost and found has none, because a lost thing must exist. The topic is `(N × slots + i) mod topics`, where N is the number of days from 1 January 1970 to the local date and i is the slot from 0. On 17 September 2026 N is 20,713, so the first course topic is 103,565 mod 100 = 65. Each list repeats after exactly 20 days, and a thread is listed for 14, so no topic is ever listed twice.

Each topic has a title of at most 48 characters, one opening text of at most 160 characters, and six replies of at most 90. Each board except lost and found also has 30 general replies. A thread uses its own six replies first, then general ones, starting at `floor(30 × u(key+'/line'))` and moving forward without repeating. The most replies is 11, so at most five general ones are used. That is 240 openings and 1,440 + 150 = 1,590 replies, in English and French.

The key of a talk thread is `1/<date>/<board>/<slot>`, where board is `courses`, `housing`, `geese`, `events` or `night`. It is posted at minute `480 + floor(435 × (u(key+'/t1') + u(key+'/t2')))` of its day. The smallest is 480, which is 08:00. The largest is 480 + 869 = 1,349, which is 22:29. Two draws put most posts in the afternoon. The window is chosen from the planner's defaults, where sleep ends between 06:30 and 07:30 and lasts 480 minutes, so everybody is awake from 07:30 to 22:30.

### Threads from the world

| Board | Source | What makes a thread | Most in a day | Source today |
|---|---|---|---:|---|
| Courses | `uw-course-timetable` | An exam within 7 days, a room change or a cancelled class. The writer takes that course. | 6 | Installed, not ready |
| Housing | `housing-registry`, `rental-market-and-leases` | A lease that ends, a broken heater, a noisy neighbour. The writer lives there. | 4 | Missing |
| Lost and found | This item, from inventory facts | A thing that its owner lost or somebody found | 4 | Custody is built. Owner position, colour and mark are missing |
| Geese | `canada-geese` | A nest, a hissing goose, or goslings that the writer saw | 3 | Missing |
| Events | `events-calendar` | A public event in Waterloo tomorrow | 4 | Built |
| Last night | `perception` memories | Something that the writer saw or heard between 20:00 and 04:00 | 4 | Built, but only the station shove has a place |

The daily limits are chosen so that facts can outnumber talk without hiding it: 25 facts against 12 talk threads. When more facts arrive, the ones with the lowest `u(key+'/keep')` are used. A source that is missing or not ready gives no threads. It never causes an invented one.

**Events.** For each local date, take the public sessions in Waterloo from the calendar. Drop a session that opens at the instant another session of its series closes, because it is the same event past midnight. Keep the first of each series that day. Sort by `peak`, highest first, then by ID, and take four. Each is posted the day before by the slot rule, with key `1/<session id>/event`. The 2026 calendar has 421 such sessions, nine of them continue past midnight, and the rule gives 347 threads. The title is the calendar's name with series codes written as words, so `laurier wsoc vs Brock` becomes "Laurier women's soccer vs Brock". The text gives the day, opening time, address and admission. A session with status `estimated` says "Time not confirmed".

**Changes.** A `revised` notice from the calendar edits the thread at the notice's instant. A cancelled event gets "Cancelled: " before its title. A moved event shows its new time, and its author adds one reply after the first reply gap. Both move the thread to the top of New. The calendar and `resident-model` refuse new changes while they notify listeners, so the listener only puts the notice in a queue, and the forum applies it in its next `update`. An event that ends is marked "Over". One session never gets a second thread.

**Courses.** When `status().ready` is false, as it is today, only talk threads appear. No talk thread names a course, teacher or date.

### Replies

The number of replies is `n = floor(12 × u(key+'/replies')²)`. It runs from 0 to 11, and half of all threads get at most two. Over 365 days from 4 September 2026 this gives 4,380 talk threads, 3.53 replies each on average, and 1,226 threads, or 28.0%, with none. The average is chosen below the 7.3 of the 2008 study because this town has 82 writers.

The writers are the first n people drawn for `key+'/repliers'`, without the author. Gap j is `min(180, max(2, ceil(−14 × j × ln(1 − u(key+'/gap/'+j)))))` minutes after reply j − 1. The mean of 14 for the first gap comes from the source above. Later gaps grow because a thread cools. The shortest is 2 minutes, chosen as the time to read and type. The longest is 180 minutes, chosen so that a thread finishes within about two days. In the same year of talk threads the median first reply comes after 10 minutes.

A reply that would fall before 07:30 or from 22:30 on moves to 07:30 of the next waking morning plus `floor(60 × u(key+'/'+j+'/wake'))` minutes. If it is then not later than the one before, it is placed one minute after it. When the planner is installed, `availability` replaces the fixed window, and a writer who is asleep, in class or working is passed over for the next in the order. The chosen writer is saved.

### Useful marks

Any account may mark a thread once, readers included. Person p marks it when `u(key+'/mark/'+p)` is below 0.04 for talk, 0.10 for an event, course, home or goose fact, and 0.20 for a lost thing or something seen last night. The mark comes `5 + floor(715 × u(key+'/when/'+p)²)` minutes after the post, which is from 5 to 719 minutes. These values are chosen. They give averages of 6.7, 16.7 and 33.4 marks from the 167 people who are not the author, so an urgent thread stands out. The player's mark adds one. Pressing it again removes it.

### Order

- **Hot:** `log10(max(1, marks + replies)) − age in seconds / 45,000`, highest first. A thread with 10 marks and one with 1 mark are equal when the first is 45,000 s older.
- **New:** the latest post or edit first. A reply does not move a thread.
- **Unanswered:** no replies yet, oldest of the last 24 hours first.

Ties go to the later post, then to the lower key. Threads leave the lists at an age of 14 days, 20,160 minutes, chosen as two weekly cycles.

### Pages

The pages follow the limits of [in-game-web](in-game-web.md): at most nine choices with Back last, six threads to a list page, a body of at most twelve lines after the address, and titles of at most 48 characters.

| Page | Body | Choices |
|---|---|---|
| First page | Threads new since the last visit, and answers to the player's threads | Hot now, the six boards, You, Back: nine |
| Board | Board name, order, page number | Six threads, More, Order, Back: nine |
| Thread | Writer and time, up to three lines of text, marks and replies, up to six replies of one line | Reply, Useful, Show on map, Message writer, More replies, Refresh, Back: at most seven |
| You | Nickname and count of posts | New post, Your threads, Agreed help, Back |

Order moves through Hot, New and Unanswered. A thread row shows its title, age and reply count. Two equal titles add the writer's nickname. Show on map appears only when the thread has a real place. A page is a picture of one instant: new replies appear on Refresh or on the next open, and never move a button under the player's finger.

On the phone the first page uses 2,560,000 bytes, every other page 1,770,000, and a post, reply, mark or withdrawal 1,024, with the signal rules of in-game-web. Laptops and workstations use none.

### Posting

The player picks one of three offered nicknames before the first post. The offers are the first three unused pairs from `u('1/player/a/'+i)` and `u('1/player/b/'+i)` for i from 0. The nickname stays. A post is made from a purpose and a subject that exist in the world:

| Board | Purpose | Subjects offered | Who can answer |
|---|---|---|---|
| Courses | Where is this building? | Six nearest campus buildings, then More | 80% of writers, drawn by `u(key+'/know/'+id)` below 0.80 |
| Courses | When is this class? | The player's own courses, when the timetable is ready | People enrolled in it |
| Housing | What is it like to live here? | The building the player is in or nearest to | Its residents, and those within 150 m |
| Lost and found | I lost something, or I found something | Real things only, see below | The owner, a finder, or someone who saw it |
| Geese | There are geese here | The place where the player stands | People the goose source lists as having seen them |
| Events | Is anyone going? | Calendar events in the next 48 hours | People with an interest or a plan |
| Last night | Did anyone see this? | Places the player visited since 20:00 | People with a matching memory within 200 m |
| Any | I need a hand | Jobs that another item offers at this place | People who are free |

The 80% is chosen because a few students in any group will not know a building. The 150 m and 200 m are chosen as about two minutes on foot. If a purpose has no subject, it does not appear. An answer about a building gives its public name and code, and its distance to the nearest 10 m and compass direction from the building nearest to the player when they posted. Both are measured between the registry anchors.

The registry's `inArea` and `local` answer only for loaded map pages. So the subject list comes from a static table of campus building IDs and anchors, made by the build from the registry's survey. `lookup(id)` is asynchronous. The forum waits for it before the preview, and offers only a building whose status is `found`. Use the registry's current name: Engineering 7 is now the Pearl Sullivan Engineering Building, code PSE.

When `web-browser-and-sites` supplies typed forms, the player may add up to 160 characters. The parser in [writing-and-notes](writing-and-notes.md) finds the purpose. The chosen subject always wins over the typed words. A text that names a private person, gives a phone number or address, or uses a word on that spec's slur list is refused in the preview with the reason. Until both exist there is no text box.

**One timeline.**

1. **Press.** Pressing Post on the preview highlights the button. Nothing is sent.
2. **Hold.** Holding does nothing more. There is no repeat.
3. **Release or activation.** The normal button click sends. Moving off the button before release cancels it.
4. **Decision.** In the same call the service checks the game state, the wait limit, that the subject still exists, and the network. The network is asked last, so a refused post uses no data.
5. **Contact.** An accepted post is saved, receives its instant and appears as the first row of Your threads. Its details are now final. Events are `posted`, then `acted` from the web.
6. **Miss.** A refused post keeps the draft and shows one reason. The event is `refused`.
7. **Recovery.** Buttons work again when the new page appears. A second click made before that is ignored by the request number and creates nothing.
8. **Answers.** Each answer is fixed when it arrives and sends `replied`.

The player may post one thread every 10 minutes and reply once a minute. Both are chosen to stop a flood without slowing a real question. The keys are `1/player/1`, `1/player/2` and so on. The number of replies uses the normal formula, but is at least 1 when somebody can answer. Knowing people give the answer. A person who does not know writes a line such as "Following, I need this too" only before the first answer, and a joke or a thank-you after it. No one gives a wrong answer by accident. If nobody can answer, up to two people say so and the thread stays unanswered. After 12 hours the player may use Ask again once, which draws again with `/again` added to the key.

The first answer to each of the player's threads gives one short notice, "New answer on Back Row", at the next moment when notices are allowed. `connections.notify` shows a line for 4 seconds, hides it while a panel is open, and replaces it when another arrives. So the forum holds the notice until `city.open` is false, and then sends it once. Later answers only change the count on the first page.

The player replies by choosing Same here, I can help, I saw it too, Thanks, or That is not right. Only choices that fit the thread appear. "I can help" is offered when the player holds or has seen the subject. "Thanks" sends `relationships` one `warm` outcome, once for each thread and person. That item adds 1 liking each way for at most one warm exchange per pair per game day, so a second thank-you on one day changes nothing.

A player can take down their own thread. Its title becomes "Removed by the writer", and replies stay. People who have read it still remember it.

### Being trusted

A report of geese or of something seen last night is contradicted when the source was in range and says that it did not happen. Residents who were there then reply "I was there. Nothing happened." After two contradicted posts in 14 days, the chosen limit, the number of replies to the player's posts is halved and rounded down for 14 days, and the first replier mentions the earlier post. A report that no source can judge is never contradicted.

### Lost and found

A thing is lost when three things hold: its owner did not sell, give, stow or throw it away, nobody holds it, and its owner has been more than 100 m from it for 60 game minutes. Both limits are chosen so that a bag put down beside a bench is not lost. The owner posts 60 to 239 minutes later, at `60 + floor(180 × u(key+'/late'))`, chosen because people search first. The thread's key is `1/lost/<unit id>/<minute it became lost>`. The post gives the kind, colour and last place the owner remembers. It does not give a mark that proves ownership.

Inventory today holds the kind, size, owner, custody and place of a unit. It has no colour, no distinguishing mark and no lost state. Some places are marked `offsite` and have no position, and most owners have no body in the world. Milestone 4 therefore adds `describe(unit,{colour,mark})`, called by the item that owns the thing, and takes the owner's position from a body in the scene or from the planner. An unknown position is never counted as far away, so that thing is not lost. Without a description, Ask for proof is not offered.

A finder is a resident who has picked it up or has seen it, by the evidence of its own item. A resident who only saw it says where and when. A resident who holds it offers to meet or to leave it at a desk. The desk's stock belongs to `campus-service-desks`. With no finder, people say to try the desk in the Student Life Centre. For phones, computers, jewellery and identity cards they add Police Services.

A person who claims the player's find is the true owner with certainty when that owner has an account. A false claim comes with probability 0.10, chosen to be rare, from one drawn writer. The thread's Ask for proof choice gets the real distinguishing mark from the owner and a vague answer from anyone else. The thing changes hands only through `inventory-and-ownership`. Then the thread is marked "Returned" and the owner's thanks goes to `relationships` as one `warm` outcome.

Lost pets, things for sale, rooms and roommates belong to `classifieds-and-marketplace`. If the player chooses one here, the page offers that site instead.

### Last night

The writer must be 18 or over, must have an account or be able to get a street account, must not be a reader, must be alive, and must hold a memory from `perception` made from 20:00 up to but not including 04:00. Use the memory's own `minute`, which is a game minute. The `time` inside its outcome is `player.elapsed` in seconds, which restarts on every load and does not move during a clock jump. Ignore every memory whose channel is `retelling`, or the board would report its own threads. `resident-model` keeps only the newest 32 ordinary memories of a person, so the forum copies what it needs when the commit is announced, not in the morning.

Perception has no event ID, and each observer gets a random `handle`. Witnesses of one instant share the memory's `sequence`, which is also how `reputation-and-gossip` groups them. So `event` in the keys below is the sequence as text, or the key that a fixture supplies. The thread's key is `1/night/<event>`.

The writer posts when `u('1/'+event+'/'+id+'/tell')` is below 0.50, chosen so that some acts stay unmentioned. The post comes at 08:00 plus `floor(120 × u('1/'+event+'/'+id+'/when'))` minutes that morning, from 08:00 to 09:59. Two writers with the same event share one thread, and the second becomes a reply.

The perceived actions `strike`, `projectile`, `driver`, `crash` and `shove`, and heard impacts, count. `transfer`, `entry` and `swing` do not, because they are ordinary or unclear. The text uses only what that writer perceived. A memory with only sound says "I heard". A person is "someone", even if the writer knows them, because the board does not allow names. Perception supplies no clothing today, so none is described.

**Place.** Perception names a place only for the station shove, "University of Waterloo Station". For every other act the memory says `unknown`. Until milestone 5 adds an optional position to the perceived event, which perception copies into the memory, such a thread gives no place, has no Show on map, and cannot answer "Did anyone see this?".

**People who were hurt.** They never write about it here, and no joke is drawn for a thread about somebody who was hurt. A perception memory does not say who was hurt. The person is known from other records: an `incident` memory of the same minute with channel `direct`, or the owner of the station case. If neither exists, nobody is treated as hurt.

**Readers.** Everyone who marks or replies to the thread has read it. In the next `update`, load the reader and call `perception.relay(writer, reader, handle, fields, delivery)`, one reader in a frame. The delivery is `{kind:'post',id:'student-forum/'+key+'/'+reader,confirmed:true,time}`, where `time` is the account's own time plus the game seconds since the event. An earlier time is refused, and so is a repeated ID. If the writer's memory has already been dropped, there is no relay. The reader now knows it as something they were told, not as something they saw. `reputation-and-gossip` already spreads the station shove, the only story it carries, and the forum does not write to it.

### A hand

Another item offers a job with a place, a length and a time. The player picks one of the next four half hours that is at least 60 minutes away. Each replier who is free agrees when `u(key+'/yes/'+id)` is below 0.25, chosen so that among four free people the chance of at least one is 1 − 0.75⁴ = 68.4%. An agreement must come 30 minutes or more before the start. The first one closes the request. The planner then reserves the person's time. Nobody is moved or created by this item. Withdrawing before the start tells the person at once. If the player does not come within 20 minutes, the person leaves and remembers it.

`relationships` reads outcomes from the fact `relationships/outcomes`. Use its existing kinds with one promise ID, `student-forum/<key>`: `promise` when the person agrees, `withdraw` when the player withdraws (1 liking lost), `miss` when the player does not come (3 liking and 2 trust lost), and `warm` when the job is done. The player is the actor of `withdraw` and `miss`. If a `messaging-backend` plan owns the meeting, that plan already sends its own outcomes and the forum sends none.

## States and edge cases

- **Web not built.** Without `in-game-web` or its successor the service runs and records, but there is no page. Nothing is added to another menu as a substitute.
- **New game.** The first setup fills the last 14 days by the same rules. At 17:03 on 17 September 2026 the lists hold 198 threads: 168 talk and 30 event threads by kind. By board they are 70 courses, 42 housing, 15 geese, 45 events, 26 last night and 0 lost and found. Fifty-four have no reply.
- **Skipped time.** After sleep or a clock jump, posts, replies and edits are applied in order of instant. A skip longer than 14 days creates only the last 14. One notice covers all answers.
- **Clock change.** Convert a local date and minute with `game-clock.boundary`. A time that does not exist in March moves as that function decides. A time that occurs twice in November uses its first instant.
- **Source changes late.** A row with an older or equal revision is ignored. A source that is removed closes its open threads as "No longer updated" and keeps their text.
- **Subject vanishes between preview and post.** The post is refused with "That is no longer there" and the draft returns to the subject list.
- **Signal lost.** A page already open stays readable. Post, reply and mark are refused without a charge. Answers still arrive in the service and appear when the signal returns.
- **Save fails.** After `ctx.checkpoint()` read `store.snapshot('student-forum').status`. Only `durable` accepts the post. For `pending`, `unavailable` or `conflict`, remove the post from the forum's own state and checkpoint again, because the store keeps a refused record in memory and would write it later. The draft stays, and the page shows the forum's own text, "Your post could not be saved." Nobody answers a post that was not saved.
- **Reload.** Talk threads are calculated again and are identical. Drafts are not saved.
- **Death.** A resident who dies writes nothing after that instant. Old posts stay. No thread announces a death unless an owner of that news supplies it.
- **A resident moves away or stops being a student.** Their account stops writing. The nickname is never used again.
- **The writer is standing beside the player.** The post still appears at its time. This item does not animate them. `phone-in-hand` may show a phone when the event `posted` names that person.
- **Player arrested, unconscious or in a restricted activity.** The web's own rule refuses the menu. Nothing here overrides it.
- **Bad save.** `accepts` rejects unknown versions, repeated keys, a reply before its post, and a mark by an unknown person. The item then starts new and leaves every other save alone. The store marks the bad record as protected: its bytes stay as they were and later writes are refused. So the board can be read in that session, but posts, replies and marks are refused with the save message.

**Errors.** An error in `setup` stops every feature and the map, and an error in `update` removes the forum and everything that requires it. So the forum catches its own errors. A source that throws is reported once to the console and gives no rows until its next change. A page that fails shows the web's normal error page. A listener that throws is reported and skipped. Listeners run from `update`, not inside a commit, and at most 1 ms of them in a frame, a chosen limit. The rest wait for the next frame.

## Interfaces

Item code goes in `src/things/student-forum/`: `thing.ts` for setup, `index.ts` for the service, `draws.ts`, `talk.ts` for topics, `sources.ts` for the world, `pages.ts`, and `qa.ts`. Checks go in `tools/things/student-forum/`. `thing.ts` exports `{id:'student-forum',version:1,requires,accepts,setup}`. It requires `game-clock`, `resident-model`, `events-calendar`, `perception`, `campus-building-registry`, `inventory-and-ownership`, `relationships`, `localized-text-system` and `save-state`. All nine are built. `in-game-web`, `daily-routine-planner`, `uw-course-timetable`, `messaging-backend` and the missing sources are optional, because a required item that is missing would stop the game. Make `requires` a getter that adds each optional ID only when `catalogue()` lists it, as `seasonal-phenology` does. `ctx.get` throws for any other ID. Read each one as `installed(id) ? ctx.get(id) : undefined`.

### Public service

`ctx.get<Forum>('student-forum')` gives:

- `threads({board,order,at,after})` and `thread(key,at)` return frozen data and never create anything.
- `post(request)`, `reply(request)`, `mark(key,on)`, `withdraw(key)` and `askAgain(key)` act for the player. Each has a request ID. The same ID returns the first result.
- `register(source,provider)` adds a world source and returns a function that removes it. A provider has `rows(from,until)`, `subscribe(listener)`, and may have `judge(report)`, which returns `confirmed`, `contradicted` or `unknown`. It throws for a source name that is not in the forum's list, for a second provider with the same name, and for an unknown board. An unknown row status is refused with a console error, never ignored in silence.
- `describe(unit,{colour,mark})` gives the public colour and the private mark of a thing, from milestone 4. It is saved with the thread, so a reload does not lose it.
- `offer(source,job)` adds a job that needs a hand and returns a function that removes it.
- `nickname(person)` returns the public name. `identify(observer,nickname)` returns the person only when that observer has been told.
- `subscribe(listener)` reports `posted`, `replied`, `marked`, `revised`, `closed`, `agreed`, `withdrawn` and `refused`, with key, instant, place and person ID.

A source row has `{key,revision,board,title,text,place,observed,until,authors,knowers,status}`. `authors` lists people who may post it, and `knowers` lists people who may answer. A row with no author who has an account is not posted. A field that names a private person, or a `stolen` value from inventory, must not be sent. The service refuses a row whose `until` is not after `observed`.

### What it reads and writes

- `in-game-web`: `register({address:'backrow.loo',owner:'student-forum',title:'Back Row',section:'City and campus',page})`. It has a spec and is not built, and milestone 1 cannot be shown without it. `web-browser-and-sites` has no spec, so its forms are optional. When it exists the same site is registered there and the address does not change.
- `daily-routine-planner`: `availability` for writers, and `quote`, `reserve` and `cancel` for a hand. It has a spec and is not built. Without it the fixed waking window is used and "I need a hand" is not offered.
- `events-calendar`: `list`, `get`, and `subscribe` for changes. Because `list` omits cancelled sessions, a posted event is saved with its ID and revision and read with `get`.
- `perception`: `account` and `relay`, with the delivery described under Last night. `resident-model` supplies `subscribe`, `get`, `loadIdentity`, `recall(id,{kind:'perception'})`, `serial` and `commit(producer,serial,expected,changes,initiator)`. The serial is the last one plus 1, and `expected` holds each person's current revision, read just before the commit. A `stale` answer is read again and tried once more. A commit made while listeners are being told is refused as `invalid`, so the forum commits only from `update`.
- `campus-building-registry`: `lookup` for the current name and place, and `display` for the text.
- `inventory-and-ownership`: `owned`, `held`, `view` and `subscribe`. The lost rule is worked out here.
- `relationships`: send outcomes only as the resident fact `relationships/outcomes`. There is no separate call. Load the person first.
- `messaging-backend`: Message writer appears only when the player already has that person's number or the writer has agreed to meet. A contact needs a phone number, so an agreement first gives the number through the city's number offer. The `producers` list in its `live.ts`, which names the accepted chat sources, does not include `student-forum`. Milestone 6 adds it there, and the builder must run that item's existing checks.
- `connections.notify` for the one notice, with text from the localized text system.

Two built items change. Milestone 5 adds the optional event position to `perception`, and milestone 6 adds the chat source to `messaging-backend`. Both are additions, so existing callers stay as they are. The feature catalogue gains this item, and the localized messages and their pending French list gain entries.

### Consumers

`resident-dialogue` may use `nickname` and `posted` so that a writer mentions their thread. `quest-goose-standoff` and `navigation` may listen for a confirmed goose place. `quest-system` items may register rows, but must use a real subject. `job-teaching-assistant` can register a course board source and owns its paid answers. Until those items are built, nothing depends on them.

### Saved data and speed

Save the player's nickname, last visit, threads, replies and marks, posted world rows, changed writers, contradicted posts and promises. The largest normal content is 21 world rows a day for 14 days at 400 bytes, or 117,600 bytes, plus 56 event rows at 120, 168 changed writers at 60, the newest 50 player threads at 600, and at most 56 street accounts (4 a day for 14 days) at 60. That is 117,600 + 6,720 + 10,080 + 30,000 + 3,360 = 167,760 bytes. The limit is 180 KiB, or 184,320 bytes, chosen with about 10% spare. Byte sizes for rows are estimates that the builder must measure.
Talk threads are calculated one thread in a frame and then kept. A page that needs a thread not yet ready calculates only its own board and returns a promise. A trial of the draws alone in Node 22 took 159 ms for 168 threads, about 0.95 ms each. That is a planning figure, not a measurement of the game.

The chosen limits on Ralph match in-game-web, because the player should feel no difference between sites: with threads ready, a page opens in a median of 4 ms and a maximum of 8 ms over 50 opens. Frame work with no page open is at most 0.05 ms at the 95th percentile, and at most 1.5 ms while filling. Nothing here has been measured in the game, so the builder first records the same frames without the item. The item adds no draw calls, textures or geometry.

`qa.ts` delivers `walk.forumQA` on loopback with `?qa`, in milestone 1. It has `state()`, `threads(board,order)`, `thread(key)`, `trace()`, `fixture(name)`, `clear()` and `cost()`. Milestone 2 adds `send(request)`, which takes the same path as the Post button, and `denySave(count)`, which makes the next `count` writes of `waterloo.thing.1.student-forum` throw. No general helper for a failed save exists today. Copy the pattern of `phoneQA.fault`. Each later milestone adds the fixtures that its checks name. Fixture rows are labelled, use their own source name and never enter an ordinary save. After a reload, load the fixture again before comparing.

## Coverage

The site works everywhere that the web works, in Waterloo and Kitchener. Writers are all 168 students in the current population, and any added later. Street witnesses may also write on Last night.

| Part of the wish | Where it is met |
|---|---|
| Courses, housing, geese | Talk from milestone 1, facts from milestone 3 |
| Lost items | Milestone 4 |
| Events | Milestone 1, and changes in milestone 3 |
| What someone saw last night | Talk in milestone 1, real sightings in milestone 5 |
| Written by residents | Every thread and reply has a resident ID |
| Updated by world events | Calendar, timetable, goose, home, inventory and perception sources |
| The player can post | Milestone 2 |
| The player can ask for help | Answers in milestone 2, a person who comes in milestone 6 |

Courses, Housing and Geese show talk only until their owners are ready. Lost and found shows only the player's own posts until residents lose things. Each empty source is reported by `state()` with its reason, so a builder can see what is missing. No page says that a feature is missing.

## Art direction

Back Row looks like a plain page made by students and left alone. It uses the web's own panel, text size, contrast and buttons. There is no logo, photo, colour banner, emoji or copied layout. Its character is in the writing.

Titles are short and lower in drama than a news headline: "Is the third floor always this cold?" Regular writers are dry, brief or too helpful. Occasional writers explain themselves. Each regular keeps one of four voices, chosen by `floor(4 × u(id+'/backrow/voice'))`: brief, careful, cheerful or grumbling. The voice changes only a short start or end of a line, never its facts.

Humour comes from small student troubles and from geese treated as difficult neighbours. Nobody mocks an accent, a body, an illness or a person who was hurt. No thread jokes about self-harm. No real course, teacher, club, student or landlord is criticised. Real place and event names appear only as the map and calendar give them.

A thread row must be readable at 960 by 540: title first, then age and replies in the quieter text style. "Cancelled", "Returned" and "Over" are words, not colours alone. French titles must fit the same row on two lines at most.

## Milestones

```json
[
  {"title":"A board that is already busy","goal":"Register Back Row with resident accounts, nicknames, six boards, talk threads, Waterloo event threads, replies, useful marks, three orders, 14 days of history and the check probe."},
  {"title":"Ask and be answered","goal":"Let the player choose a nickname, preview and post questions about buildings and events, reply, mark, ask again and remove a thread, with correct answers from residents over time and safe saving."},
  {"title":"The world changes the board","goal":"Add the source hook, calendar changes, course, housing and goose facts, player goose reports, contradicted reports and planner availability, with no invented facts when a source is missing."},
  {"title":"Lost and found","goal":"Add descriptions and owner positions, and turn really lost and found things into threads with sightings, claims, proof, return through inventory and advice about the campus desk, and send pets and sales to the classifieds site."},
  {"title":"What someone saw last night","goal":"Turn night memories of students and street witnesses into morning threads that use only what each writer perceived, add an optional event position to perception, and pass the account to residents who read them."},
  {"title":"A stranger who turns up","goal":"Let other items offer jobs that need a hand, find a free resident, reserve their time, open a message with them, and handle withdrawal, lateness and a missed meeting."}
]
```

## Acceptance checks

Nothing below has been run. Expected threads and times were calculated from the current population and calendar files with the rules above.

**Common setup.** Run on Ralph from the loopback server with `?qa`, in Chrome with Metal, at 960 by 540 pixels, scale 1, touch enabled. Follow the in-game-web setup. Before the page loads, replace `Math.random` with its generator seeded with 12345, make `Date.now` return 2026-09-17T21:03:00Z, which is Thursday 17:03 in Toronto, answer `**/conditions` with that instant as `clock` and `report:null`, and store the sky as Clear. `Date.now` alone does not set the game's date. In the capture harness the same start is the case fields `when:'2026-09-17T17:03:00-04:00'`, `seed:12345` and `sky:'Clear'`. Start with a new save and $45.00, wait for `walk.things.ready`, and call `walk.residents.pin()`. World seed is 1.

Move time only with `walk.phoneQA.advanceTo(milliseconds)`, require `complete` in its receipt, then call `walk.step(1/60)` so that queued work runs. It only moves forward, so a check that needs an earlier time starts from a new save, and a fixture adds a memory only after the clock has reached that memory's minute. Wait until `walk.forumQA.state().ready` is true. "Open Back Row" means address `backrow.loo` in the web, on the phone. `walk.go` closes any open panel. All these `walk` calls exist today except `walk.forumQA`, which grows with each milestone. Without `in-game-web` these checks cannot start.

**Places.** Positions are metres east and south. **L** is outdoors: `walk.go(461.62,-688.55,-.32,.17)`, with a wide camera at (459, 15.22875, -685) looking at (462.8, 12.42875, -689.15) and a 72 degree field. **D** is outdoors: `walk.go(376.5,-244.87,-1.1088,.16)`, with a wide camera at (369, 12, -242) looking at (379, 10, -244) and a 76 degree field. **T** has no signal: Engineering 2 level 0, player at (91.528847, -52.766168), height 1.157268, yaw 0.463022251, pitch 0.14. The two numbers after a position in `walk.go` are yaw and pitch in radians.

1. **Milestone 1, normal camera.** At L open Back Row at 0 s, Housing at 1 s, and the thread `1/2026-09-17/housing/2` at 2 s. `state()` reports 198 listed threads: 70 courses, 42 housing, 15 geese, 45 events, 26 last night, 0 lost and found. The first three housing rows are slots 2, 0 and 1 of 17 September. The thread was posted at 15:28 by Lucky Mitten and shows 6 marks and one reply at 16:25 from Lukewarm Teacup. The screenshot shows no cut text and no overlapping button.
2. **Milestone 1, wide view.** At D, with the wide camera, open Hot now. The first row is the women's hockey game against Brock, with 11 marks and 7 replies. Its age is 17:03 − 11:51 = 312 minutes, or 18,720 s, so its value is log10(18) − 18,720 / 45,000 = 1.2553 − 0.4160 = 0.8393. The second row is `1/2026-09-17/courses/4`, posted at 14:21, with 7 marks and 3 replies: log10(10) − 9,720 / 45,000 = 0.7840. The panel covers no more of the world than another web page does.
3. **Milestone 1, edge case.** Open Courses in New order. At 17:12 `1/2026-09-17/courses/1` is absent. At 17:13 and after Refresh it is first, written by Blue Umbrella, with no reply. At 17:35 it has one. Before Refresh the page has not changed. Save, reload at 17:35 and compare all 14 days: every key, writer, instant, reply and mark is equal. Then change the text stored under `waterloo.thing.1.student-forum` so that one key is repeated, and reload. Only this item starts new, the calculated threads are the same, the other saves are unchanged, and the bad text is still stored exactly as it was.
4. **Milestone 1, draws.** Run the draw module over the 168 students. It gives 26 regular, 56 occasional and 86 reader accounts, 168 different nicknames and 27 with numbers. `p0003` is Lukewarm Teacup. A draw of 0 gives a gap of 2 minutes, and a draw of 4294967295 / 4294967296 gives 180. The post minutes for the smallest and largest draws are 480 and 1,349.
5. **Milestone 1, performance.** At D, open the first page, Hot now and a thread in turn for 50 opens. Measure as in-game-web check 26 does, in an ordinary page and not in the capture harness, which replaces `performance.now`. The median is at most 4 ms and the maximum at most 8 ms. Then record 600 frames with no page open. Forum work is at most 0.05 ms at the 95th percentile. On a new save, filling costs at most 1.5 ms in any frame. The largest fixture save is at most 184,320 bytes.
6. **Milestone 2, normal camera.** At L choose the first offered nickname. At 17:05 choose "Where is this building?", then More, because the Pearl Sullivan Engineering Building is eighth by distance from L. Post it. It has key `1/player/1`. Close the phone. At 17:06 there is no reply. At 17:07 Salty Mitten 2, `p2389`, answers "Pearl Sullivan Engineering Building (PSE)", 390 m south of East Campus 1. The anchors are (215.78, -297.23) and (158.4, -680.71), which are 387.75 m apart at a bearing of 171.5 degrees. One notice appears. In a second run keep the phone open until 17:08: the notice appears only after the phone is closed. Second and third replies arrive at 17:09 and 17:48, with no new notice. There are eight in all, and the last comes at 21:53.
7. **Milestone 2, wide view.** At D, with the wide camera, open the preview, press Post, move off the button and release. No thread exists and no data is used. Press and release on it. One thread exists and 1,024 bytes are used, besides the pages opened. The player's body and the street stay as they were.
8. **Milestone 2, edge case.** At L click Post twice within 50 ms. One thread exists. Try a second thread 9 minutes 59 seconds later, which is refused, and at 10 minutes, which is accepted. Ten minutes after that, call `forumQA.denySave(1)` and post again: the page says the post could not be saved, the draft stays, no third thread exists, and after 24 hours and a reload there is still no third thread and no reply to one. Go to T, wait until the carrier reads 0 bars, and call `forumQA.send()` with a valid draft, because no new page can open there: it is refused with "No service" and uses 0 bytes. Return to L. Remove the first thread: its title changes and its replies remain.
9. **Milestone 3, normal camera.** Start from a new save, because the calendar saves its changes. At L advance to 14:00 on 18 September. The Lumen thread was posted at 13:05 and the UW Homecoming thread at 11:15. Cancel Lumen with `events-calendar.register(provider,1,[row])`, where the row has Lumen's `id`, `expected:1`, `action:'cancel'`, a `reason` and an https `source`. After the next `walk.step(1/60)` and Refresh, the Lumen title starts with "Cancelled: " and is first in New. Homecoming is unchanged. Reinstate Lumen with provider revision 2 and `expected:2`, and the word goes away. There is still one Lumen thread.
10. **Milestone 3, wide view.** At D, with the wide camera, load fixture `goose-here`, which places one source goose 12 m from the player with one witness account, and post "There are geese here". The post is `confirmed`, and Show on map marks the player's place at the time of posting to 1 m. No goose is drawn by this item.
11. **Milestone 3, edge case.** Load `goose-none`, where the source was in range and saw nothing. Two reports 10 minutes apart are `contradicted`. The third post, `1/player/3`, asks about a building 10 minutes later. Its draw gives 8 replies, and it gets 4. With no goose source, the same report is `unknown` and reduces nothing. With the timetable not ready, the 70 course threads contain no course code. With fixture `planner-asleep` making the first drawn writer unavailable, the second in order writes, and a reload keeps that writer.
12. **Milestone 4, normal camera.** At L load fixture `lost-umbrella` at 17:03. Inventory has no umbrella today, so the fixture registers one with its own definition, a place beside the player, a student account as owner, a green colour and a private mark. It also reports the owner's position as 150 m away. At 18:02 it is not lost, and at 18:03 it is. The thread appears between 19:03 and 22:02, at 18:03 plus the drawn 60 to 239 minutes, and gives the colour but not the mark. The umbrella has no model and no pick-up control, so the fixture moves it to the player's custody with an inventory `commit`. Reply "I can help" and choose Ask for proof. The owner answers with the real mark. After the fixture commits the handover, inventory shows the owner holding it, the thread says "Returned", and there is one `warm` outcome.
13. **Milestone 4, wide view.** At D, with the wide camera, load fixture `own-umbrella`, which registers an umbrella owned by the player on the ground at D, and `walk.go` to L, 451 m away. "I lost something" does not list it at 59 minutes and lists it at 60. Post it and return to D. With no finder, the replies name the Student Life Centre desk and claim no sighting. Inventory still gives the same place on the ground. The umbrella has no model, so the wide view shows only that the street has not changed.
14. **Milestone 4, edge case.** With the found umbrella posted, force the false claim in the fixture and choose Ask for proof. The false claimant's answer lacks the mark, and inventory does not change. Destroy the umbrella with an inventory `retire` change while the thread is open. The thread closes once as "No longer updated". A lost cat is never posted here, and the page offers the classifieds site if it is installed.
15. **Milestone 5, normal camera.** At L advance to 21:30 on 17 September, then load `saw-shove`, which commits one perception memory of a shove at University of Waterloo Station to `p0003`, with event key `fixture-saw`. A memory always takes the current game minute, so it cannot be dated earlier. Its tell draw is 0.1234, below 0.50. At 08:02 on 18 September no thread exists. At 08:03 Lukewarm Teacup's thread appears. It says that someone was shoved, gives the station, and does not name or identify the player.
16. **Milestone 5, wide view.** Continue from check 15. At D, with the wide camera, advance to 08:03 on 19 September, step until `state()` reports no waiting relays, and open the same thread. `trace()` lists each person who has marked or replied, and each has exactly one perception memory with channel `retelling` from this thread. No other loaded resident has one from it, and no retelling creates another thread. The player's view shows no person who was not there before the page opened.
17. **Milestone 5, edge case.** Use a new save for each case, all with event key `fixture-saw`. Give the same memory to `p0026`, who only reads: no thread appears. Give a sound-only memory to `p0003`: the text says "I heard" and names no act. Advance to 19:59 and give the memory: no thread. At 20:00 it counts, at 03:59 it counts, and at 04:00 it does not. Also give `p0003` an `incident` memory with channel `direct` in the same minute, as a hurt person has: no thread. Send the same memory twice: one thread. Give a street walker with a role identity a memory whose tell draw is below 0.50: the thread has a nickname ending in 101. Give a memory whose place is `unknown`: the thread names no place and has no Show on map.
18. **Milestone 6, normal camera.** At L load `heavy-table` and a planner fixture in which every writer is free. Make this the third player thread and post it at 17:05 for 18:30 today, after two fixture threads outside the wait limit. Late Lantern and Late Calculator reply at 17:16 and 17:26 without agreeing. Late Bicycle, `p0222`, agrees at 17:50, which is 40 minutes before the start. The forum has loaded `p0222`, the planner fixture has one reservation, there is one `promise` outcome, the thread is closed and gets no later reply, and the player has the helper's number. Message writer opens one conversation.
19. **Milestone 6, wide view.** At D, with the wide camera, use a planner fixture that brings the helper by a normal route. The helper is visible before reaching the player, and never appears within the view from nowhere. This item sends no position. The real planner and a route for a helper do not exist today, so this fixture must supply the body and the route. When the job's owner reports success, one `warm` outcome is recorded.
20. **Milestone 6, edge case.** Withdraw at 18:00: the reservation is cancelled once, one message is sent, and one `withdraw` outcome is recorded. In a second run stay away: at 18:49 the helper still waits, at 18:50 they leave, and one `miss` outcome with the player as actor is recorded. In a third run reload after the agreement: there is still one reservation. With no planner installed, "I need a hand" is absent.

## Out of scope

- The browser, address bar, history and typed form controls belong to `web-browser-and-sites` and `in-game-web`.
- Public clips, follows, likes and accounts under a person's own name belong to `social-media-feed` and `phone-social-feed`.
- Sales, rooms, roommates, lost pets and paid odd jobs belong to `classifieds-and-marketplace`.
- Private messages belong to `messaging-backend` and the phone messages item. Email belongs to `email-and-notices`.
- Goose behaviour, nests and attacks belong to `canada-geese` and `animal-behaviour-framework`.
- The lost and found desk and its shelves belong to `campus-service-desks`. Whether and how residents drop their belongings belongs to their activity and inventory items.
- Moving a helper, lifting the load and paying anyone belong to the planner and the item that offers the job.
- Police reading the board, and any legal effect of a post, belong to police and evidence items.
- Moderator work, private groups, pictures, votes against a thread and multiplayer posting are not part of this item.
