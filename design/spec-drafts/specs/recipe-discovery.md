# Learning how to make things

## Summary

The player starts with a small set of simple recipes and learns the rest from the city. A recipe is one route to one result. There are six ways to learn: trying a combination of materials at a bench, taking a finished object apart, being shown by a resident who makes things, taking a class, reading a manual and finding plans online. Residents teach a player they like, one recipe a day. Twelve results are known only to members of six student design teams. The bench offers only what the player knows, and a script proves that every recipe has a source.

## References

No footage was timed for this spec. The one stroke timing below was counted by the crafting spec. Every other new duration is chosen.

Pages opened and read on 24 December 2026:

- [Kwartzlab provides members access to invaluable tools](https://www.communityedition.ca/kwartzlab-provides-members-access-to-invaluable-tools/), 9 April 2026. A community workshop in Kitchener has open nights and member-led workshops. Take the evening class and makers teaching people they know.
- [Button Factory Arts workshops](https://buttonfactoryarts.wildapricot.org/Workshops/), listing January to April 2027. Take the 13:00 weekend start of single workshops, and the two-hour sessions of multi-week samplers.
- [Engineering Student Shops, getting started](https://uwaterloo.ca/engineering-student-shops/getting-started), undated. The shops are in Engineering 5 and Pearl Sullivan Engineering. Take the location.
- [Recipes from villagers crafting indoors](https://animalcrossingworld.com/2020/03/trick-get-diy-recipes-from-villagers-crafting-indoors-in-animal-crossing-new-horizons-even-online/), March 2020. A resident at a workbench may teach what they are making, once a day. Take the question, offer and daily limit.

Pages known only from search-result summaries on 24 December 2026:

- [Sedra Student Design Centre directory of teams](https://uwaterloo.ca/sedra-student-design-centre/directory-teams). Take the kinds of team. Do not copy team names.
- [Kwartzlab Open House and Skill-Share](https://culturedays.ca/en/events/e2e52173-9504-49fa-9b90-4cee07e6ea57), 19 September 2026, 10:00 to 16:00, free. Take the public skill-share.
- [Waterloo Public Library Eastside makerspace](https://www.wpl.ca/news/updates-coming-to-the-eastside-branch-may-2026/), May 2026. Take it as a later venue for printing classes.
- [Stardew Valley recipe sources](https://stardewvalley.wiki/crafting-and-cooking/how-to-get-cooking-recipes-stardew-valley), undated. Take several sources and a supply that grows over the days.
- [Dubious Food](https://www.zeldadungeon.net/wiki/Dubious_Food), undated. Take the cost of a wrong guess.

Timing taken from another spec:

- [Animal Crossing workbench clip](https://tenor.com/view/acnh-animal-crossing-nintendo-switch-nintendo-crafting-gif-17651664), 28 June 2020, as counted in [crafting-system](crafting-system.md). Its 0.60 s stroke, with the peak at 0.35 s and contact at 0.50 s, is used for every bench action here.

## Player experience

I am at a bench with a rail from a broken chair in my hand. I can carve a spoon from a blank, but nobody has shown me what to do with a rail. The prompt says "Try the reclaimed hardwood rail". I press E, my character works four strokes and a spoon is on the bench. A few seconds later a line says "Learned: wooden spoon, saw and carve a chair rail". From now on the bench names that job, its time and its risk.

Two pieces that do not suit each other leave me with one spoiled and a line saying so. When I am close, the line is a clue instead. The bench does not let me spoil the same combination twice.

I can hold E at the bench to take apart the finished object in my hand. It is destroyed, and I learn how it was made if I am skilled enough.

I can ask a maker what they are making. If they like me they show me, and they stop if I wander off. A design team member shares a team secret only with a close friend.

Classes teach three recipes at set hours. A manual teaches the recipe on a page I have had open for five seconds. On my phone a hobby site gains plans every other day.

A good version tells me plainly what I learned. A bad version puts a "Learn recipe" button on a person, spoils a rare part, names an unknown recipe in the prompt or teaches a page I flicked past.

## Behaviour and numbers

### What is known

Knowledge is stored per actor and per route. A route key is the crafting service's `key(productId, routeId)`, for example `["wooden-spoon","rail"]`. Each route is hidden, seen or known.

- **Hidden.** The bench and every list omit it.
- **Seen.** The player knows the result exists. Seen applies to the whole result, so all of its unknown routes become seen together. Crafting-interface may show a silhouette and nothing else.
- **Known.** The bench offers it and every list shows its needs.

A state only rises, from hidden to seen to known. Nothing makes the player forget (chosen). A repeat of the same state writes nothing and shows nothing.

A route becomes known with one source code: `start`, `made`, `apart`, `shown`, `team`, `class`, `manual` or `plan`. The first source is kept.

**Seeing a result in the world.** The player also sees a result by looking at a finished catalogue product within 2.0 m of the camera target, within 10 degrees of the centre of the view and with a clear line from the camera target. The check samples every 0.25 s and needs three passes in a row, 0.50 s from first to third (chosen). Glass does not block it. Walls, closed doors and floors do. Interaction-arbitration's `clear` stops at glass, so this item tests the same bounds but skips segments whose `camera` flag is false, which marks glass and low furniture. A product in a station's output tray has no position, so use the station's work point. Nothing draws crafted goods in the hand or on the floor today, so this rule reads their inventory positions.

### Where each recipe comes from

The crafting spec fixes a catalogue of 300 results in ten groups of 30, with at least two routes each. Number the results in each group from 1 to 30 by ascending difficulty and then by ID. Within a group, positions 1 to 12 are difficulty 1, positions 13 to 19 are difficulty 2, positions 20 to 24 are difficulty 3, positions 25 to 28 are difficulty 4 and positions 29 and 30 are difficulty 5. Call the first route by ID route a, the second route b, and any later one an extra route. `wooden-spoon`, the only product today, is pinned at position 1 of group 1. Its route a is `blank` and its route b is `rail`.

The groups, in order, are 1 kitchen utensils, 2 furniture and decor, 3 workshop and vehicle parts, 4 cut panels and signs, 5 printed parts, 6 electrical devices, 7 sewn goods, 8 prepared foods, 9 toys and protective gear, and 10 vehicles and prototypes.

This allocation is chosen so that no single source teaches more than about a third of the catalogue.

|Source|Routes in groups 1 to 9|Routes in group 10|Total|
|---|---|---|---|
|Known from the start|1a to 3a|1a to 3a|10 × 3 = 30|
|Class|4a to 9a|4a to 9a|10 × 6 = 60|
|Manual|1b to 6b and 10a to 21a|1b to 6b and 10a to 18a|9 × 18 + 15 = 177|
|Online plan|7b to 18b and 22a to 30a|7b to 18b|9 × 21 + 12 = 201|
|Hands and residents only|19b to 30b|none|9 × 12 = 108|
|Design team only|none|19a to 30a and 19b to 30b|24|

The total is 30 + 60 + 177 + 201 + 108 + 24 = 600. Every route except the 24 team routes can also be learned by trying it, by taking apart an object made that way and from a resident whose repertoire holds it. An extra route is always "hands and residents only".

`tools/things/recipe-discovery/allocate.mjs` writes this table as `sources.json`. It reads each result's group from the crafting catalogue. If a row has no group, it reads the group from `groups.json` beside the tool and lists that row in its output. A route whose product carries a gun use is rejected by crafting's registration, so it never reaches the allocation. The tool also fails if it finds a gun kind.

### Trying a combination

Only the crafting probe registers a station today. Trying, taking apart and bench lessons therefore work in ordinary play only after home-workshops, campus-maker-spaces or another item calls `registerStations`.

The combination is every material unit in the player's hands plus every material unit in the station's input tray. The backpack and loose pieces on the floor are not part of it.

The bench offers "Try the NAME" for one unit and "Try these N pieces together" for two or more. The offer appears when the combination has 1 to 32 units, which is crafting's slot limit, when the player may convert every unit, and when crafting has no ready known route. Crafting already refuses a known route while the player holds a unit it does not use, so holding an extra piece brings the offer. The label never names a result, a chance or a time.

Matching uses crafting's own slot rules. The unknown route must belong to the station's family, must not be a team route, must have exactly as many slots as there are units and must be ready in every other respect. If several match, take the lowest difficulty and then the lowest key.

- **Match.** Crafting runs its normal job with an experiment token. Strokes, risk, practice, waste and output are crafting's. If the result is made, the route becomes known with source `made`. If it fails, crafting takes only the named expendable piece and the result becomes seen.
- **Match, but the bench is not good enough.** If the only obstacle is a missing tool, a missing power supply or a full output, nothing starts. The line is "This bench cannot do it" and no state changes.
- **Near miss.** Let n be the number of units, s the number of slots in a route and m the largest number of slots those units can fill. The combination is a near miss when m is at least 1 and max(n, s) − m is exactly 1. The player works four strokes and nothing is used. The result becomes seen. If s is greater than n the line is "One piece short of something". Otherwise the line is "One of these belongs here".
- **No match.** The player works the same four strokes and one unit is spoiled. It is the unit with the most common rarity, then the lowest mass, then the lowest ID (chosen). The line is "These do not belong together".

One unit against a one-slot route is never a near miss. One unit that fills one slot of two gives 2 − 1 = 1, a near miss. Thirty units filling 30 of 32 slots give 2, no match.

Near misses and no matches are remembered as the station family plus the sorted list of material IDs with their sizes. The bench does not offer a remembered combination again until a newly registered route could change the answer. It keeps the latest 512 and drops the oldest.

|Time from press|Match at difficulty 1|Near miss or no match|
|---|---|---|
|0.00 s|E goes down and the job starts|E goes down and the job starts|
|0.35, 0.95, 1.55, 2.15 s|Peaks|Peaks|
|0.50, 1.10, 1.70 s|Strokes|Strokes|
|2.30 s|Last stroke and crafting's result|Last stroke, any spoiled piece is retired and the state is saved|
|2.40 s|Finish|Finish|

A match at a higher difficulty lasts 4, 8, 16, 32 or 64 strokes of 0.60 s, as crafting says. Releasing E changes nothing. Moving, being hit or losing the station cancels before the last stroke and uses nothing. A second press during the job is ignored and is not buffered.

### Taking something apart

With a catalogue product in the right hand at a station whose family suits its route, the bench offers "Take apart the NAME". If the player cannot follow the work the offer adds "(too fine for you to follow)". The player holds E for 0.80 s and sees the normal hold ring. When the hold crosses 0.80 s the offer must begin its activity and call `handle.report('commit')` in that same tick. Otherwise the arbiter samples the offer again while E is down and cancels it as soon as it changes. The strokes then run on the activity token. The hold is chosen because the object is destroyed.

Work then lasts half as many strokes as making it (chosen). Difficulties 1 to 5 take 2, 4, 8, 16 and 32 strokes, or 1.2, 2.4, 4.8, 9.6 and 19.2 s. The last contact comes 0.10 s before the end. At that contact the object is retired and then the state is saved, in the order given under Saving.

The route is the one in `product(id).history`. If there is no history, it is route a. The route becomes known when the player's level S in its discipline is at least 2(D − 1), so difficulties 1 to 5 need levels 0, 2, 4, 6 and 8 out of 10 (chosen, so level 10 is never required). Below that level it becomes seen. A team route only ever becomes seen.

Releasing E before 0.80 s or moving before the last contact cancels and leaves the object whole. The player must own the object or hold a `convert` grant, as crafting requires for stock. This item returns no materials. When salvaging-materials exists, its offer replaces this one.

### Being shown by a resident

**Who builds things.** Personality-traits and possessions will decide this when they are in the game. Until then, use a fixed cohort of adults from `population.json`. Rank adults in a discipline by the 32-bit FNV-1a hash of `maker/DISCIPLINE/ID`, then by ID, and take the first N. A script run against the present data on 24 December 2026 gave these counts from 1,959 adults.

|Discipline|Makers|First two|Reason for the count|
|---|---|---|---|
|wood|103|p0714, p0786|the `handy` trait's 103 holders|
|metal|20, the first 20 wood makers|p0714, p0786|chosen, about 1 in 100|
|textiles|103|p1849, p1143|the 103 residents with half-finished knitting|
|cooking|139|p2001, p1794|the `foodie` trait's 139 holders|
|electronics|39|p2203, p1860|chosen, 2 in 100|
|digital|20|p0043, p2253|chosen, 1 in 100|
|printing|39|p0043, p1598|chosen, 2 in 100|

These are 463 places held by 421 people, or 21.5% of adults. When traits exist, holders of `handy`, `foodie` and half-finished knitting replace the wood, cooking and textiles lists. Lessons already given stay.

**What they know.** Within a list of N makers, the first floor(0.10 N) can do difficulty 5, the next floor(0.20 N) difficulty 4, the next floor(0.30 N) difficulty 3 and the rest difficulty 2. For wood that is 10, 20, 30 and 43 people. A maker's repertoire is 2 × cap routes, so 4 to 10. They are the routes in that discipline at or below the cap, without starting or team routes, with the lowest hash of `ID/ROUTE KEY`. If fewer exist, the repertoire holds them all. All shares and sizes are chosen.

**Meeting one.** Conversation reaches only a resident in `crowd.selected`, which needs a numeric city ID. The people walking, sitting and riding are separate roles, so none of the 421 makers or 24 team members has a body today. Milestone 4 delivers one through `crowd.guests`, a function returning extra residents in the form of room patrons, which `Crowd.find` adds before it ranks and cuts its list. The personal-records spec defines the same hook. It does not exist yet, so whichever item is built first adds it.

- A guest's number is 9,200,000,000 plus the digits of the resident's ID, so p0714 is 9,200,000,714. Bind it once with `residents.alias(number, id)`. `firstName` would invent a name for it, so add a lookup there that returns the name in `population.json`. For p0714 that is Sam.
- One maker stands in E7 1401 on level 1 at (217.266, −320.277), behind the second assembly bench, from 17:30 to 21:00. Monday to Sunday they are the wood, metal, textiles, cooking, electronics, digital and printing makers p0714, p0786, p1849, p2001, p2203, p0043 and p1598. Each is the first in their list not used by an earlier day.
- One team member stands between the two benches at (219.578, −317.960) at the same hours, Monday to Saturday for teams 1 to 6. This is the first living, present member in roster order.
- A guest who teaches that evening's class leaves at 18:45. Nobody is a guest while dead, absent or bound to another body. Places, days and hours are chosen.
- The other makers can be met only when another item gives them bodies.

**Asking.** The conversation with a maker or team member gains one question, "What are you making?". It sits after the existing "What are you up to?" and before "Ask directions". While the person is wary the present Apologize menu stays as it is and the question is absent. Read the resident's own edge with `relationships.read(resident, 'player')`. The first true row decides.

|Condition|Reply|Effect|
|---|---|---|
|liking below 0 or trust below 0|"I'd rather not say."|none|
|nothing left to teach|"You know everything I do."|none|
|liking below 3 or trust below 1, not a team route|"A NAME, when I get the time."|that result becomes seen|
|liking below 6 or trust below 4, team route|"That one stays with the team."|that result becomes seen|
|already taught by them this Toronto date|"That's enough for one day."|none|
|busy, working a shift, hurt or in an encounter|"Not now."|none|
|otherwise|"Come on, I'll show you."|the lesson starts|

"Working a shift" means the resident's `shift` from the resident model, Monday to Friday only (chosen, because the data gives no days). A shift that passes midnight belongs to the day it starts. "Busy" means `current(id).activity` is set.

Liking 3 and trust 1 are the friend values in relationships, and 6 and 4 its close friend values. Familiarity is not tested (chosen). Exactly 3 and 1 passes, and 2 and 1 or 3 and 0 fails. The recipe offered is the resident's unknown route with the lowest difficulty, then the lowest key. A team member with a team route left always offers that first.

**The lesson.** There are two forms.

- **At the bench.** This form is used when a free station with a fitting family is on the same floor within 10 m along a clear straight line and the resident owns the stock. No present code walks a crowd resident to a chosen point or gives them stock, so this item does both. It moves the guest along the line at 1.4 m/s (chosen) by updating the pose it returns and the matching `crowd.selected` entry each frame. The probe or a station item supplies the stock. The resident waits up to 60 s for the player. This item then calls crafting's `registerActor` for them, because only `player` is registered today, and they do a real crafting job with their own stock and practice. The player learns at the job's `result` event if it was made. If it failed, the resident says "Not like that", the player gets the seen state and the daily limit is not used.
- **Talked through.** The resident describes the job in four lines of 3.0 s each, 12.0 s in all (chosen, long enough to read each line). The player learns at 12.0 s. This form is used when the bench form is not possible and the route is difficulty 1 or 2, is a team route, or has no fitting station anywhere in the city. Otherwise the resident says "Come and find me when I'm at the bench" and nothing starts.

The player must stay within 3.0 m of the resident with a clear line between their heads. A glass wall counts as blocked. If either fails for more than 2.0 s in a row, the resident stops and says "Another time, then". Nothing is learned and the daily limit is not used. Pressing E during a lesson does nothing. Attacking the resident, anyone fleeing or the resident leaving `crowd.selected` ends it at once. Closing a conversation releases `crowd.hold`, so the lesson keeps the guest in place itself. Each line is shown through `connections.notify` as a localized reference, which holds it for 4.0 s unless the next line replaces it, and is spoken with `voice.turn` where a voice exists.

|Time|Talked-through lesson|
|---|---|
|0.0 s|"Come on, I'll show you." is chosen, the conversation closes and `lesson-started` fires|
|0.0, 3.0, 6.0, 9.0 s|Lines 1 to 4 start|
|12.0 s|Knowledge is saved, `learned` fires, then the visit is recorded and `lesson-finished` fires|

**Afterwards.** The completed lesson is recorded as one `visit` outcome in relationships. It uses the receipt `recipe-discovery/lesson/RESIDENT/DATE`, and the same text as its fact. That gives liking +2, trust +1 and familiarity +1 each way. Opening the conversation has already given familiarity +1 each way, as it does today. A cancelled lesson records nothing.

### Design team recipes

Positions 19 to 30 of group 10 are the 12 team results. Team i, from 1 to 6, holds positions 18 + i and 24 + i. Each team therefore has one result from positions 19 to 24 and one from 25 to 30. The teams are solar car, tube pod, formula racing car, robotics, rocketry and concrete canoe, from the comp-design-teams wishlist entry.

Until comp-design-teams supplies a roster, rank the 168 residents with the duty `student` by the FNV-1a hash of `design-team/ID`. Rank r, counted from 0, joins team (r mod 6) + 1, and the first 24 ranks are members. The script gave these rosters.

|Team|Members|
|---|---|
|1 solar car|p1375, p0269, p0881, p1329|
|2 tube pod|p1306, p1479, p0951, p1534|
|3 formula racing car|p1374, p0279, p2251, p2293|
|4 robotics|p1438, p1380, p1537, p0294|
|5 rocketry|p1317, p1524, p0947, p0854|
|6 concrete canoe|p1439, p1531, p1504, p2290|

All four members know both of their team's results by both routes. No other resident, class, manual, plan, experiment or dismantled object makes them known. If a member dies or leaves, the next student in rank order joins that team, starting with p0127, so no secret can be lost. The team guest gives every team a reachable member from milestone 5.

### Manuals

There are 30 volumes, three for each group. Volume 1 holds 1b to 6b, volume 2 holds 10a to 15a and volume 3 holds 16a to 21a. In group 10, volume 3 holds only 16a to 18a. That is 29 × 6 + 3 = 177 pages with one recipe each. Titles are our own, for example "Kitchen Woodwork, Volume 1".

A manual uses the existing pocket guide actions to take, open, turn, close and return, and keeps the existing page turn of 0.765 s. A page names the result and lists the material limits, tools and strokes from the route data. Opening a page makes the result seen. After the page has been open for 5.0 s it becomes known (chosen, so flicking through teaches nothing). Pages turn forward only and a reopened book starts at its first page, as pocket guides do today. Turning, closing, walking (which closes the book), being hit or opening the menu resets that page's timer. A page already known shows a pencil tick at its corner.

Loans and due dates belong to library-services. While the elective's book is on loan to the player and no other book is out, every bookcase offers only its return, so a manual cannot be taken until it is back.

### Plans online

One hobby site, "Loose Screws", lists plans under the ten groups. In each group the plans are ordered by position and then route. The number listed d whole game days after the save's first day is min(N, 3 + floor(d / 2)), where N is 21, or 12 in group 10. Group 10 is complete on day 18 and the rest on day 36. If the clock moves back, the largest number already listed stays. The delay is chosen, since all 201 plans at 5.0 s each would otherwise take only 1,005 s.

Opening a group shows result names only. Opening a plan makes its result seen, and it becomes known after 5.0 s in the foreground. Each plan page calls `connections.remote()` once when it opens, because every call is charged as phone data. After that it reads the phone service's `status()` to see whether the connection still holds. Closing the page, losing the connection or putting the phone away resets the timer. All plans are free (chosen).

### Classes

Each group has one course with two sessions. Session A teaches 4a, 5a and 6a. Session B teaches 7a, 8a and 9a. One course meets in each of ten weekly slots, in Toronto time, for two hours. The timetable is chosen.

|Group|Slot|Group|Slot|
|---|---|---|---|
|1|Monday 19:00|6|Saturday 10:00|
|2|Tuesday 19:00|7|Saturday 13:00|
|3|Wednesday 19:00|8|Saturday 16:00|
|4|Thursday 19:00|9|Sunday 13:00|
|5|Friday 19:00|10|Sunday 16:00|

Let the local day number be days since 1 January 1970. The week number is floor((day + 3) / 7). Even weeks hold session A and odd weeks session B. There are no classes from 24 December to 1 January. Saturday 19 December 2026 is day 20,806, so the week is floor(20,809 / 7) = 2,972 and group 7 holds session A.

The instructor is the first maker in the group's discipline who does not already teach an earlier group. The disciplines for groups 1 to 10 are wood, wood, metal, digital, printing, electronics, textiles, cooking, textiles and metal. The instructors are p0714, p0786, p1571, p0043, p1598, p2203, p1849, p2001, p1143 and p0994. If one is dead or absent, the next in rank takes over. None of their shifts overlaps their class under the Monday to Friday rule above. The instructor stands across the bench through `crowd.guests`, from 10 minutes before the start until the end.

Joining is one press of E at the class bench, labelled "Join the class". It is offered from 10 minutes before the start to 15 minutes after it. If the player is early, the clock moves forward to the start through `connections.waitUntil(stamp, 'course')`, which game-clock supplies and the elective already uses. It returns false in custody, on a vehicle, on duty or when the wait is refused or interrupted. Then the class does not start and the notice is "You cannot wait here now". The class has three demonstrations of 20.0 s each (chosen, 60 s in all). Each one teaches its recipe as it ends, so a player who leaves after the second keeps two. The player must stay within 5.0 m of the instructor on the same floor with a clear line, with the same 2.0 s grace as a lesson. After the third demonstration the clock moves to the session's end by the same call. If that returns false, the recipes stay learned and the clock stays where it is. Classes are free here. A venue that charges takes payment before it calls `join`. A class changes no relationship.

### Telling the player

One line names the recipe and nothing else interrupts play: "Learned: RESULT, METHOD". For a new sighting the line is "You could make something like this: RESULT". When crafting shows its own result at the same moment, this line waits 4.0 s, because `notify` shows a line for 4.0 s and a new one replaces it at once. This item keeps its own queue and releases one line every 4.0 s. The queue also waits while the phone or a conversation panel is open, which would hide the line. All text goes in this item's own `messages.ts` in both languages, imported by `src/things/localized-text-system/messages.ts` as crafting's is. This item adds no new sound.

## States and edge cases

**New and old saves.** A new save starts with the 30 starting routes. With today's one-product catalogue that is only `["wooden-spoon","blank"]`. An older save also gains the routes the player has already made, with source `made`. Read them from crafting's saved results and from `product(id).history` for every crafted object that still exists. Crafting keeps only the newest 256 results across all actors, so an older route whose objects are all gone is not recovered. Practice points alone teach nothing.

**Before other items exist.** With no knowledge provider registered, crafting offers its base catalogue exactly as it does today. One feature that throws during `setup` stops every feature in the game, so this item cannot fail alone at startup. Its `setup` must catch its own bad rows and unreadable save, log them and carry on with the starting routes. An error thrown later in `update` releases only this item and those that depend on it. Its cleanup removes the knowledge provider, after which crafting offers its base catalogue again.

**Residents.** Knowledge never blocks a resident's own work.

**Interrupted actions.** A cancelled or refused action leaves knowledge, stock, daily limits and relationships unchanged. At setup this item calls `activity.register('recipe-discovery', {work: 2, use: 0})`, since an unregistered owner is refused. A token from player-activity-state is held from start to finish and always released. A held satchel, food, open book or pet lead, a bus or work shift, an injury or an open phone refuses `work`, so the bench offers are absent then.

**Two outcomes at once.** If a finished piece is waiting on the bench, picking it up is offered first. A ready known route comes next, then taking apart, then trying. Taking apart and a known route cannot both be ready, because crafting refuses to start while the player holds an unused object.

**Saving.** The knowledge change is saved before its event fires. For an experiment, crafting's own commit comes first. If the game closes between the two, the next load reads crafting's results and adds the missing route, so the lesson is not lost. For taking apart and for spoiled pieces, the intended change is saved first, then the inventory change is committed, then knowledge is applied. On load, look for the intent's cause in the retire changes of `inventory.history(id)`. If it is there, the intent is applied once. Any other intent is dropped with the object still whole. The inventory commit always previews first and uses the revisions that preview returns, so an old row is never committed.

**A visit that could not be recorded.** `apply` returns `stale`, `invalid`, `duplicate`, `disposed` or `committed`. There is no "full" result, and a failed disk write still returns `committed`. On `stale` the recipe stays learned, the visit stays pending and it is retried each game minute with the resident's new revision, the current minute and the same fact. `duplicate`, or `invalid` because that fact was already accepted, ends it. It is dropped if the resident dies.

**Save failure.** While saving fails, actions are refused with crafting's existing "unsaved" notice. If the failure happens at the final contact, nothing is retired and nothing is learned.

**Late results.** Every lesson, class, page and take-apart job has a serial number. A result carrying an old serial is ignored. Unloading the item cancels its jobs and removes its timers, offers, guests and listeners. Starting it again restores only saved knowledge.

**Sleeping or fast travel.** A lesson or class ends when the player travels. Passing time does not teach, but the plan count and the daily limits follow the game date.

**Resident death during a lesson.** The lesson is cancelled. Saved knowledge stays.

**Changed catalogue.** Knowledge of a route that no longer exists is kept but not shown. A new route takes its state from the allocation. Positions are recalculated only by the allocation tool, and known routes stay known.

**Stolen and borrowed things.** Reading a stolen manual teaches normally. Taking apart someone else's object is refused with "That is not yours to take apart".

**Weather, season and hour.** Weather has no effect. Residents with no body in the scene cannot be asked, and no sleeping state exists today. The site works at any hour with a connection.

**Movement.** Nothing here slows, holds or turns the player, who can walk out at any moment.

**Contact between bodies.** No action here applies force. A resident walking to the bench stops while the player is within 0.6 m ahead of them (chosen).

## Interfaces

### What this item provides

Put the code in `src/things/recipe-discovery/`, with the default Thing in `thing.ts`. The service is `ctx.get('recipe-discovery')`.

- `state(actor, route)` returns `hidden`, `seen` or `known`. For a resident it returns `known` for starting routes and their repertoire.
- `known(actor)` and `seen(actor)` return sorted lists, with source and minute for each known route.
- `learn(actor, route, source, receipt)` and `see(actor, product, receipt)` are for other items. They return `changed`, `same` or `refused`. A team route is refused unless the source is `team`.
- `registerSource(provider, revision, rows)` lets collect-recipes add cookbooks and family calls, home furnishing add manuals and websites add plans. Rows name a kind, an ID and routes. A row with a team route is rejected.
- `registerObject(provider, revision, rows)` maps an ordinary object kind to the route it teaches when dismantled.
- `registerMakers(provider, revision, rows)` and `registerTeams(provider, revision, rows)` replace the fallback cohorts.
- `registerVenue(provider, revision, rows)` gives a course a place and a station. The latest valid venue replaces the fallback room.
- Every register call, `learn` and `see` returns `refused` with a reason for an unknown kind, source, route, product or resident. None may ignore a row silently.
- `ask(resident)` returns the reply row without starting anything. `lesson(resident)`, `join(session)` and `cancel(serial)` run the actions. `sessions(from, until)` lists classes.
- `subscribe(filter, listener)` delivers `seen`, `learned`, `lesson-started`, `lesson-finished`, `lesson-cancelled`, `tried` and `apart`. Events are queued and delivered from `update` after the save, each listener in its own `try`, so a listener cannot break or delay the commit.

None of the 2,178 wishlist entries lists this one as a dependency. These neighbours still need hooks.

- crafting-interface reads `state` and `known`, and shows a silhouette for seen.
- salvaging-materials reports a finished dismantling with the object's route or kind. This item then teaches by the rules above and withdraws its own take-apart offer.
- prototype-gadgets registers its gadgets with crafting. A gadget belongs to a team only if the allocation gives it a team position.
- comp-design-teams supplies `registerTeams`. home-workshops and campus-maker-spaces supply stations, stock and venues.

### What this item needs from others

**crafting-system.** Its spec promises `registerKnowledge`, `candidates(properties)`, `observe` and an experiment token. The present code in `src/things/crafting-system/` has milestone 1 only and none of these. If they are still missing, the builder of this item adds them there with this meaning.

- `registerKnowledge(provider)` accepts one provider with `state(actor, route)`. `list` and `offer` then leave out player routes that are not known. `preview` and `start` refuse them with the reason `unknown`.
- `candidates(actor, station, units)` returns the family's routes with s, m and the ready plan, if any, for exactly those units.
- `start(plan, serial, token)` accepts an unknown route only with a one-use token issued for that plan.
- `results(actor)` returns the saved evidence rows, at most 256 for all actors together. `observe` is the existing `subscribe`.
- `spend(actor, unit, revision, cause)` retires one material or product that crafting issued and saves the reason. Milestone 2 adds it. The inventory lets only the item that issued a thing retire it, so a request from `recipe-discovery` would always be `invalid`. It checks ownership or a `convert` grant, and returns `busy` while crafting is delivering an event. Call it from `update`, never from a crafting listener.

Crafting keeps `select`, practice, risk and all inventory changes for its jobs. With no provider nothing changes. `tools/things/crafting-system/check.mjs` expects the `rail` route without discovery, so the builder leaves `recipe-discovery` out of that driver's catalogue overlay. The crafting spec's check 7 uses a fixture provider with hidden, seen and known states, which works unchanged.

**relationships.** Use `read(resident, 'player')` and `apply(producer, serial, expected, outcomes)` with one `visit` outcome of `kind`, `actor`, `subject`, `minute`, `receipt` and `fact`. The minute must equal `residents.minute()`, the serial is `residents.serial('recipe-discovery') + 1`, and `expected` holds the resident's revision from `residents.get(id)`, not the relationship's. Its `decide` has no teaching decision, so the table above decides.

**resident-model.** Use `get`, `current`, `participant`, `alias`, `serial`, `minute` and `subscribe` for age, shift, absence, death and guest numbers. Its exported `seed` is already the FNV-1a hash used above.

**inventory-and-ownership.** Use `get`, `held`, `contents` and `history` to read. All retiring goes through crafting's `spend`.

**interaction-arbitration.** Register one provider. Trying has priority 150 and taking apart has 155. Crafting keeps 160. Taking apart uses a policy with duration 0.8 and `on: 'crossing'`. Reach, height allowance and aim radius are crafting's 1.2 m, 0.45 m and 0.12 m.

**player-activity-state, save-state, localized-text-system and game-clock.** Use them as crafting and the elective do.

### Existing code to change

- `src/connections.ts`: add one hook in `talk` that lets a provider append choices for a resident. Keep every present choice, their order and the closing choices. Digit keys reach only the first nine. When conversation-interface replaces this page, it takes the question through `ask`.
- `src/connections.ts` phone pages: add a "Loose Screws" page through `show`, reached from the phone's home choices, with a list of the week's classes at its foot. When web-browser-and-sites exists, register the site there and remove this page. Use phone-network-and-numbers for the connection state.
- `src/crowd.ts` and `src/city-state.ts`: add the `guests` hook in `find` and the guest names in `firstName`.
- `src/field-guides.ts`, `src/life.ts` and `src/reading.ts`: `Reading.id` indexes the `guides` array in all three. Add a lookup that returns a manual for IDs from 100 to 129 and a guide for the rest. `paintPage` always draws a map on the right page, so manuals need their own page painter. Keep all nine guides and their IDs. `refreshGuides` must not touch manuals.
- `src/learning.ts`: keep the elective, its book with ID 5, its loan rules and its 10:00 sitting unchanged. No edit is needed there, because `waitUntil` is on `Connections`.
- Run `crafting-system`, `interaction-arbitration`, `inventory-and-ownership`, `learning`, `localized-text-system`, `porter`, `relationships` and `resident-model` tests, all in `tests/NAME.test.mjs`, at every milestone that touches them.
- events-calendar's `register` can only revise sessions already in its yearly catalogue. Keep the class timetable in this item. If that item later accepts new sessions, publish the same rows there.

Nothing is deleted.

### Saved data

The record holds the known routes with source and minute, seen results, the 512 remembered combinations, the last lesson date per resident, team replacements, the first day and largest plan count, and pending intents and visits. At the largest size this is 600 × 64 + 300 × 40 + 512 × 64 = 83,168 bytes. The limit is 96 KB (chosen), which leaves about 15,000 bytes for the smaller fields. The save store has no size limit of its own, so this item must check it before writing.

## Coverage

The item is one city-wide service. It covers all 300 results and at least 600 routes in the crafting catalogue, 421 fallback makers, 24 team members, 30 manuals, 201 plans and 20 class sessions in each two-week cycle.

The game's map, dated 13 December 2026, reaches about 1.5 km from campus and does not contain Button Factory Arts, Kwartzlab or the Eastside library. These are the present places.

- **Trying and taking apart** work at every station registered with crafting.
- **Makers and team members** appear one of each at a time in E7 1401. The rest wait for bodies.
- **Classes** all meet at the assembly benches in room E7 1401 beside the project shop. The class bench is the one that `src/project-shop.ts` puts at room coordinates (19.713, −3.13), which is (221.013, −315.311) m east and south. It is furniture and not a crafting station. The floor is at 6.045 m. As venues open, groups 7 and 9 move to button-factory-arts, groups 1, 2, 3 and 6 to a Kitchener community workshop, groups 4 and 5 to a public library makerspace and group 8 to the first teaching kitchen. Group 10 stays on campus.
- **Manuals** are on Dana Porter Library level 10, whose bookcases now repeat the guide found on level 9. Sort that level's bookcase points by x and then z and call their number n. The present shelf data gives 36 shelves and n = 304, so the first 30 points hold one volume each and the other 274 keep the guide. Point i, counted from 0, holds the volumes v from 0 to 29 with v mod n = i. Taking from a point gives its lowest-numbered volume with an unknown recipe, or its lowest volume if all are known. This works for any n of at least 1. Davis Centre shelves are left alone because the elective depends on their book. Homes, shops and public libraries add copies through `registerSource`.
- **Plans** are available wherever the phone has a connection.

Kitchener uses the same rules as the map grows.

## Art direction

This item exports no asset. With no guest present and no book open it adds zero triangles, draw calls and texture memory. A guest uses one of the crowd's 43 places (26 on mobile) and its models. An open manual uses the pocket guide's page canvases. Lessons use existing character animation, benches and voices. The manual's page is text with a plain ruled border, and the tick is a drawn pencil mark on it. Compare a manual beside the existing pocket guide.

## Milestones

```json
[
  {"title": "Knowledge of recipes gates the bench and is saved", "goal": "Each route is hidden, seen or known for the player, the bench offers only known routes, old saves keep what they made and seeing a finished product registers it."},
  {"title": "Trying combinations at a bench", "goal": "Unknown materials can be tried with E, a match makes the object and teaches the route, a near miss gives a clue and a wrong combination spoils one common piece."},
  {"title": "Taking a finished object apart", "goal": "Holding E at a suitable bench destroys the held product and teaches its route when the player is skilled enough to follow it."},
  {"title": "Being shown by a resident who makes things", "goal": "A maker stands in the Engineering 7 assembly room each evening, answers a question about their work, teaches one recipe a day to a player they like and the lesson is recorded in the relationship."},
  {"title": "Design team secrets", "goal": "Twelve results are known only to members of six student teams, one of whom can be met on six evenings a week and shows them to a close friend, and every other way of learning refuses them."},
  {"title": "Manuals and online plans", "goal": "Thirty manuals and one plan site teach a recipe after five seconds on its page, and the site grows over the days."},
  {"title": "Classes", "goal": "Ten courses meet weekly at set hours, and each demonstration the player stays for teaches one recipe."},
  {"title": "Every recipe can be learned across the whole map", "goal": "The full catalogue is allocated to its sources, every route is proved learnable, all shelves, makers, teams and venues are in place and the item stays within budget."}
]
```

## Acceptance checks

Nothing in this item is built, so no check has been run. Poses and coordinates were traced in code and map data only. The milestone named in each check delivers what it needs.

**Driver.** Milestone 1 delivers `tools/things/recipe-discovery/check.mjs` and `probe.mjs`, modelled on the crafting driver and reusing its bench. Run `node tools/things/recipe-discovery/check.mjs MILESTONE OUTPUT_FOLDER`. The probe adds these controls, and none of them ships in the game.

- `seed({known, seen, tried, day})` sets the player's knowledge and the days since the first day.
- `regard(resident, liking, trust)` replaces the values read by the reply table. `place(resident, feet, yaw)`, from milestone 4, returns that resident through `crowd.guests` with their number bound, waits for `Crowd.find` to select them, and stops fleeing and fighting. The guest table above is off during checks.
- The crafting probe already has `barrier(kind)`, `fault(name)`, `release(name)` and `stage(name)`. Its stock, practice points and forced draw are the options `stock`, `points` and `draw` of its `seed`, which places stock only in the tray or loose. The new probe adds a stock option that moves a unit to the player's right hand with an inventory commit.
- `to(ms)` advances the crafting and discovery clocks and `p.elapsed` in 10 ms steps. The crafting probe's own `to` moves only crafting's job clock, which would leave notices and lessons standing still.
- Fixture registrations live in memory. The probe registers its station, products and F again after every reload, before discovery reads its save. `trace()` returns events, notices, states, stock, saves and counters.

**Setup P** is used unless a check says otherwise. Use desktop Chrome on Ralph at 960 × 540 and pixel ratio 1, with `?qa`. Fix the time at 1797699600000 ms, which is 12:00 in Toronto on Saturday 19 December 2026, with clear weather and seed 12345. As the crafting driver does, set the browser clock before loading and then call `walk.clockQA.pin(time, 'Clear')`. The browser clock alone does not change the game's date. Every later time or date in these checks is set with `pin`. Call `walk.go(-22.71, 39.35, 1.54, 0.14)`, which is Dana Porter Library level 2 at a floor height of 6.788 m. Wait for `walk.things.ready`, `body.ready`, zero loading opacity and the room's `ready` promise, then freeze the walk. The crafting fixture's bench is at (−23.51, 39.35) m with its work point 1.10 m above the floor. The normal view is the game's own camera. The wide view is a separate camera at (−19.7, 9.2, 37.9) looking at (−24.45, 8.15, 38.69) with a 76 degree vertical field. It is restored after each picture and never changes the player's aim.

**Fixture catalogue F** is registered by the probe with crafting's `registerRecipes` for milestones 5 to 8. Every product has use `stir` and a mass of 10 g, and every route uses family `wood-bench`, one carving need of level 1 and its group's discipline. It has 300 products named `fixture/gGG/pPP` with routes `a` and `b`, using the groups, positions and difficulties above. Result r, from 1 to 300, needs one hardwood blank exactly 300 × 50 × T mm, where T is 2r for route a and 2r + 1 for route b. T therefore runs from 2 to 601 mm and no two routes share stock. The 300 mm length is below the spoon's 310 mm minimum, so fixture stock never matches the spoon. With F registered, the spoon is left out of the allocation.
1. **Milestone 1, normal view.** Seed a new save and stock one blank and one rail in the tray. The bench prompt names the spoon by the `blank` route, with "2.4 s, rough, 10% risk". `blank` is known, `rail` is hidden and `list` returns one route. Remove the blank. The crafting provider offers nothing.
2. **Milestone 1, wide view.** From the wide camera, take one picture with the item and one with it left out of the catalogue overlay, using the same blank and the walk frozen. The two pictures are identical in every pixel, because this item draws nothing.
3. **Milestone 1, old save.** Make one spoon by the `rail` route with this item left out, flush, then load that save with this item present and no discovery record. After loading, both routes are known and `rail` has source `made`. Reload. The record is byte-identical and no `learned` event fires.
4. **Milestone 1, seeing.** Seed `rail` hidden and place a finished spoon at the work point, with the camera target 1.36 m away or nearer and the spoon forced to 5 degrees from the view centre. After samples at 0, 250 and 500 ms the state of `rail` is seen. Repeat with the spoon at 11 degrees, then with the fixture `wall` between them. It stays hidden for 2,000 ms both times. With the fixture `glass` it becomes seen at 500 ms.
5. **Milestone 1, no provider.** Leave this item out and run `node tools/things/crafting-system/check.mjs 1 OUTPUT_FOLDER`. Every visit passes as it did before.
6. **Milestone 2, normal view, a match.** Seed a new save, put one rail of 400 × 50 × 20 mm and 260 g in the player's right hand, and force draw 10. The prompt is "Try the reclaimed hardwood rail" and does not contain "spoon". Press E at 0 ms and release at 100 ms. Peaks are at 350, 950, 1,550 and 2,150 ms and strokes at 500, 1,100, 1,700 and 2,300 ms. At 2,290 ms the rail still exists. At 2,300 ms it is gone, one spoon exists and `rail` is known with source `made`. The job finishes at 2,400 ms. The failure chance is 10 × 1 − 0 − 0 = 10%, so a draw of 10 succeeds. The "Learned" line appears at 6,300 ms, which is 2,300 + 4,000.
7. **Milestone 2, a failed match.** Repeat check 6 with draw 0. At 2,300 ms the rail is gone, there is no spoon, `rail` is seen and wood practice is 1 point.
8. **Milestone 2, near miss.** Seed a new save with a rail in the hand and a blank in the tray. Here n = 2, s = 1 and m = 1, so max(2, 1) − 1 = 1. The prompt is "Try these 2 pieces together". At 2,300 ms both pieces remain, the line is "One of these belongs here" and `rail` is seen. The same offer does not return after the job.
9. **Milestone 2, wide view, no match.** Put one 200 × 50 × 20 mm, 130 g blank in the hand. It is shorter than 310 mm and is not a rail, so m = 0. Take wide pictures at 0 and 2,300 ms. The blank is gone at 2,300 ms, the line is "These do not belong together", no state changes and practice stays 0. An identical second blank brings no offer.
10. **Milestone 2, interruption and recovery.** Repeat check 9 and move the player's body state to walking at 2,290 ms. The blank remains and nothing is remembered. Repeat again and make the inventory save fail at 2,300 ms. After releasing the fault and reloading, either the blank is gone and the combination is remembered, or neither is true.
11. **Milestone 3, normal view.** Put a spoon made by `rail` in the right hand, with `rail` hidden and wood level 0. The prompt is "Take apart the wooden spoon". Hold E. At 790 ms nothing has started. The hold completes at 800 ms. Two strokes follow with contacts at 800 + 500 = 1,300 ms and 800 + 1,100 = 1,900 ms. At 1,900 ms the spoon is gone and `rail` is known with source `apart`, since 2(1 − 1) = 0. The job finishes at 2,000 ms.
12. **Milestone 3, wide view and release.** Repeat check 11 with a wide picture at 700 ms and release E at 700 ms. The spoon remains in the hand and nothing changes.
13. **Milestone 3, too fine to follow.** Register one test product of difficulty 3 and hold it with wood at 39 points, which is level 3. The needed level is 2(3 − 1) = 4. The prompt ends with "(too fine for you to follow)". Eight strokes put the last contact at 800 + 7 × 600 + 500 = 5,500 ms, when the object is gone and the route is seen. Repeat at 40 points, level 4. The route becomes known.
14. **Milestone 3, not mine.** Give the same spoon the owner p0001 with no grant. The action is refused with "That is not yours to take apart" and the spoon remains.
15. **Milestone 4, normal view.** Place p0714 at (−22.71, 40.55) m on the same floor, 1.20 m from the player, facing the player. Set regard 3 and 1, with `rail` hidden and no resident stock. Open the conversation and choose "What are you making?". The reply is "Come on, I'll show you." Set lesson time to 0 at that choice. Lines start at 0, 3,000, 6,000 and 9,000 ms. At 11,990 ms `rail` is not known. At 12,000 ms it is known with source `shown`. `relationships.read('p0714', 'player')` has moved from familiarity 0, liking 0 and trust 0 to 2, 2 and 1. Opening the conversation gives 1 familiarity and the visit gives the other. Ask again. The reply is "You know everything I do.", because the spoon has the only two routes in the catalogue.
16. **Milestone 4, who is liked.** With the same placement, ask with these regards on a fresh save each time. 2 and 1 gives "A wooden spoon, when I get the time." and `rail` seen. 3 and 0 gives the same. 3 and 1 starts the lesson. −1 and 5 gives "I'd rather not say." and `rail` hidden. p0005, who is in no maker list or team and has no other body, never shows the question. With the guest table on and the player in E7 1401 on Monday 21 December, p0714 is absent at 17:29, present at 17:30 and gone at 18:45, because they teach at 19:00.
17. **Milestone 4, at the bench, wide view.** Give p0714 one rail of their own in the tray and force draw 10. The resident starts 1.44 m from the work point, walks about 0.25 m to come within crafting's 1.2 m reach and does a real job. Take wide pictures at its first peak and its result. The player learns `rail` at the `result` event, the spoon belongs to p0714 and the player's practice is unchanged. Repeat with draw 0. `rail` is seen, the line is "Not like that" and a second lesson may start the same day.
18. **Milestone 4, walking away.** Start check 15 and place the player 3.5 m from the resident at 6,000 ms. The lesson is still running at 8,000 ms and is cancelled at the next step after it. Nothing is learned, no visit is recorded and asking again starts a new lesson. The fixture `wall` between them gives the same result.
19. **Milestone 5, normal view.** Register F. Place p1375, team 1, as in check 15. With regard 5 and 4 the reply is "That one stays with the team." and `fixture/g10/p19` is seen. With 6 and 4 the lesson runs for 12,000 ms and teaches `fixture/g10/p19` route a with source `team`. Positions 18 + 1 = 19 and 24 + 1 = 25 are the only results this resident ever offers from group 10.
20. **Milestone 5, no other way, wide view.** Put stock for `fixture/g10/p19` route a in the tray. It is result 289, so T is 578 mm. Trying it spoils the piece at 2,300 ms with "These do not belong together" and leaves the result hidden. Take a wide picture then. Hold the finished product and take it apart at level 10. It becomes seen and not known. `learn` with source `manual` returns `refused`.
21. **Milestone 5, a lost member.** Mark p1375 dead by committing one `death` change to the resident model with their current revision. The team 1 roster becomes p0269, p0881, p1329 and p0127. Reload. It is unchanged. p0127 offers `fixture/g10/p19` at regard 6 and 4.
22. **Milestone 6, normal view, a manual.** Register F and put group 1, volume 1 in the player's hand, open at its first page, `fixture/g01/p01` route b. At 4,990 ms it is seen. At 5,000 ms it is known with source `manual`, and the page shows a tick. Turn the page, wait 4,900 ms, close the book, open it again and turn to the second page. That page is still only seen, and its timer starts again from 0.
23. **Milestone 6, plans.** Set the day to 0, 1, 2, 35 and 36. Groups 1 to 9 list 3, 3, 4, 20 and 21 plans. Set the day to 17 and 18. Group 10 lists 11 and 12. Open the first plan of group 1, `fixture/g01/p07` route b, with a connection. It is known at 5,000 ms. Drop the connection at 4,000 ms in a second run. Nothing is learned and the page says there is no connection.
24. **Milestone 6, wide view and existing guides.** Take a pocket guide from a Dana Porter level 2 or level 3 bookcase and then the elective's book from the Davis Centre stacks, using the existing lending fixtures. Both open, turn in 0.765 s and return as before. Take one wide picture of the player holding a manual at setup P. The manual uses the pocket guide's model.
25. **Milestone 7, normal view.** Register F. Set the time to 1797703200000 ms, which is Saturday 19 December 2026 at 13:00 in Toronto. Call `walk.go(221.822, -315.749, 2.067, 0.14)`, in the aisle 0.92 m from the class bench in E7 1401. Confirm the room reference is `PSE` and the level is 1 before going on. Place p1849 at (220.195, −314.868) m, 0.93 m beyond the bench. The prompt is "Join the class". Press E. Group 7 results 4, 5 and 6 become known by route a at 20,000, 40,000 and 60,000 ms with source `class`. The clock then reads 15:00.
26. **Milestone 7, wide view and leaving early.** Repeat check 25 and place the player 6.0 m from p1849, at (219.103, −320.768) m in the same aisle, at 41,000 ms. The class is cancelled just after 43,000 ms, and results 4 and 5 are known while 6 is not. Take a wide picture at 10,000 ms from (220.159, 8.95, −312.687) looking at (221.013, 6.97, −315.311) with a 76 degree field. The instructor, the bench and the player are all visible.
27. **Milestone 7, times.** With the same place, set 12:49, 12:50, 13:15 and 13:16. The offer is absent, present, present and absent. On Saturday 26 December at 13:00 there is no offer. On Saturday 9 January 2027 the day is 20,827, so the week is floor(20,830 / 7) = 2,975, which is odd, and the session teaches results 7, 8 and 9.
28. **Milestone 8, every recipe.** Run `node tools/things/recipe-discovery/allocate.mjs --audit` on F. It prints start 30, class 60, manual 177, plan 201, hands 108, team 24 and total 600, with 0 routes unassigned and 0 assigned twice. It also prints 463 maker places, 421 makers and 24 team members. Run it on the shipped catalogue. Every route has a source and the output lists any group row it had to fill in. If it has fewer than 300 results, the tool prints its size.
29. **Milestone 8, shelves, normal and wide views.** `walk.go` reaches only the entrance level, so after setup P load level 10 with `walk.rooms.load(layout, 10)`, await `room.ready`, call `walk.rooms.enter(room)` and teleport to `room.y`. List the 304 bookcase points and their volumes. The union is all 30 volumes, each on exactly one point. Go to the first point, take its manual in the normal view and take a second picture from 3.0 m behind and 1.5 m above the player, looking at the shelf. Every guide ID from 0 to 8 is still available somewhere it was before.
30. **Milestone 8, a full save.** Seed all 600 routes known, 300 results seen and 512 remembered combinations, then save and reload. The record is at most 98,304 bytes and is unchanged after the reload. A 513th combination removes only the oldest.
31. **Milestone 8, performance.** At setup P with F and the full save, compare this item loaded with this item left out, over the same frozen frame. Draw calls, triangles and textures are equal in the normal and wide views. In 20 runs, the median of 100,000 `state` calls is at most 20 ms and the median of one `candidates` call over 600 routes with 32 units is at most 2.0 ms. Both limits are chosen to stay far below a 16.7 ms frame. Neither has been measured, so the milestone 1 builder first records `state` and the milestone 2 builder `candidates`. Unload the item. Its offers, listeners and timers all count 0.

## Out of scope

- crafting-system and station items: production, risk, quality, practice and stations.
- crafting-interface: the workbench screen, silhouettes and any recipe book display.
- salvaging-materials: recovered materials and the crime of dismantling another person's property.
- collect-recipes: cookbooks and family calls.
- comp-design-teams: team membership. campus-maker-spaces: shop access.
- Venue items: class buildings. library-services: loans.
- web-browser-and-sites: other websites. resident-dialogue: other conversation.
- Guns cannot be made, so no source teaches one.
