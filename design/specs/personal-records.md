# Personal bests, medals and public scoreboards

## Summary

Personal records gives every timed or scored activity one shared way to judge a finished result. It decides once whether the result is a personal best, where it ranks and which medal it earns, then saves it and shows it. Results appear on objects that belong to the place: the record boards at the PAC pool, a chalk board by the climbing wall, slates on the lawn-game boards, and the score table on an arcade cabinet. The phone lists every record. Named residents hold places in the same tables, remember being beaten, mention it, and sometimes take a place back. The first milestone uses bocce and shuffleboard, because they already have lanes, an opponent, a score and a board beside each lane. Table tennis already counts a rally and shows a best that is lost on reload, and the last milestone moves it into the same records.

## References

All pages were read on 23 December 2026. This spec was drafted on one computer and checked in the running game on another. Neither pass timed any footage. Every feel value below that does not name a page or `hud-core-readouts` as its source is chosen and is not timed from footage.

- GTA V stunt plane time trials, Samurai Gamers, 14 August 2017: https://samurai-gamers.com/grand-theft-auto-v-gta5/stunt-plane-time-trials/. Take the medal spacing. The gold, silver and bronze times are Airport Flyby 2:00, 2:25, 2:50; Altitude 1:55, 2:27, 3:00; Bridge Binge 1:10, 1:40, 2:10; Engineered Bridgework 1:12, 1:36, 2:00; Vinewood Flyby 1:15, 1:37, 2:00. In all five, silver is the midpoint of gold and bronze rounded down to a second. Bronze divided by gold runs from 1.42 to 1.86, with a mean of 1.62.
- GTA V achievements, GTA Wiki, undated: https://gta.wiki/w/Achievements_and_Trophies_in_GTA_V. Take the idea that medals add up across the city. "Multi-Disciplined" asks for gold in all applicable hobbies and pastimes, and "Solid Gold, Baby!" asks for 70 gold medals on missions and side stories.
- PAC pool, Club Warriors swim club facilities page, updated 2 November 2026: https://www.cwswimming.ca/page/about/facilities. Take the six-lane, 25-yard pool, built in 1968. Every swimming time here is for a 25-yard course.
- Climbing wall, Waterloo athletics, 8 December 2022: https://athletics.uwaterloo.ca/story.aspx?filename=warrior-recreation-winter-2023-program-info&file_date=12%2F8%2F2022. Take the 30 to 40 foot top-rope wall with five automatic and five manual belays, and the 20 foot bouldering wall. The wall built in the game is 12.518 m high, or 41 feet, and its bouldering wall is 4.729 m. Its times below use the built height.
- Dead heats, Wikipedia, undated: https://en.wikipedia.org/wiki/Dead_heat. Take the swimming rule. Times go no finer than a hundredth, tied swimmers share the better place, and the next place is skipped.
- Star Fire and Asteroids, Wikipedia, undated: https://en.wikipedia.org/wiki/Star_Fire and https://en.wikipedia.org/wiki/Asteroids_(video_game). Take the initials table: Star Fire (December 1978) let players enter initials, and Asteroids (November 1979) kept a top ten.
- Forza Horizon 6 rivals guide, Unplayed, updated 9 December 2026: https://unplayed.gg/blog/forza-horizon-6-rivals. Take the clean result, which excludes wall contact, rewinds, missed checkpoints and automatic driving.
- `design/specs/hud-core-readouts.md` supplies the only published footage counts used: a GTA V label stays readable for at least 3.2 s. Its 3,200 ms `change` row is used unchanged.
- `src/west-lawn-rules.ts`, `src/west-lawn-game.ts`, `src/west-lawn-courts.ts`, `src/aquatics.ts`, `src/pac-east.ts`, `src/rally.ts`, `src/eng-ping.ts` and `src/west-tv.ts` supply the present geometry, rules and runtime screen pattern.

## Player experience

You finish an end of bocce at Luther Village. The pieces settle and the score appears as it does today. In the same moment one line on the HUD says "Bocce · 2 points · Silver · Beat Ben T." and leaves after 3.2 s, and a chalk line writes itself onto the slate under the lane board: your place, "You", your points and the distance of your best ball from the pallino. The lawn camera is still above the pieces at that moment, so you normally read the HUD line first and find the finished slate when you walk or turn back to the board. You can already be walking away or replaying. Nothing waits for you to dismiss it.

The name you passed belongs to a resident. Some days you find them standing by the board, and when you next talk to them they mention it. They may have played the end, read the slate or heard from somebody else, and they say nothing if they have not found out. On another day you may see that your place has gone, with their name above yours.

At the PAC pool, the two large boards on the wall list the fastest swimmer in each of 14 events, with readable names and times. The bottom line shows your own latest swim and its place, so even a slow swim is on the wall. At the climbing wall, a chalk board by the entrance lists the quickest climbs. On an arcade cabinet, the high-score table is on the cabinet's own screen in three-letter initials.

On the phone, Records lists your medals, your bests and the person just ahead of you. Select an activity to see its ten best results. Looking is always free: records never start an activity, move you or lock the controls.

Before you try anything, the board gives you the target. No separate target prompt appears.

A good version feels like part of the place: a legible hand on a slate, a name you can meet, and a game that never pauses. A bad version is a result screen, a floating label, a board of grey bars, a jingle that holds the camera, or a resident who knows something they could not.

## Behaviour and numbers

### Ownership

An activity owns timing, judging, rules, its start, its cancel and its finish. Personal records owns comparison, medals, ranks, tables, their storage and their display. If the two disagree about whether an attempt was valid, the activity decides. If they disagree about rank or medal, personal records decides. `sports-rules` owns live match scores and league standings. `collections-log` owns discoveries. `activity-proficiency` owns learned skill.

### A result

A finished attempt sends one immutable result:

| Field | Rule |
| --- | --- |
| `event` | Unique string of at most 96 characters. Repeating it returns the first decision and changes nothing |
| `definition` | Registered activity, course and class, such as `pool.100-free` |
| `value` | Safe integer in ms, points, mm or g |
| `second` | Optional safe integer that separates equal values |
| `holder` | `player` or a resident ID |
| `at` | Game instant from the game clock |
| `place` | Metres east, height and south |
| `clean` | False when the activity's own rules exclude the attempt from public tables |
| `placement` | 1 or more, for judged, ranked and bracketed events |
| `witnesses` | IDs of residents that perception says saw the finish |

Cancelled, abandoned and failed attempts send nothing, unless failing still yields a score under the activity's rules, as in a target-shooting round.

An unclean result is saved as the player's latest result with the word "Unofficial". It earns no best, rank or medal. This follows the Forza rule above.

### A definition

A definition fixes the unit, `better:'lower'|'higher'`, precision, gold and bronze limits, `ties:'joint'|'first'`, `public`, board ID, seeds and an integer rules version.

- Before comparison, a time is rounded down to the definition's precision. Swimming, running and climbing use 10 ms, from the hundredths used in swimming. Vehicle courses use 1 ms, chosen because speeds are higher and ties would otherwise be common. The displayed number is always the compared number.
- Silver is `floor((gold + bronze) / 2)` in the definition's precision, derived from all five GTA V trials.
- Limits are inclusive. A result equal to gold earns gold.
- When an activity has no better source, bronze is gold × 1.6 for times. This is chosen, rounded from the measured mean of 1.62.
- A placement event uses first for gold, second for silver and third for bronze. Fourth or lower has no medal. An event with two entrants gives gold only to the winner and silver to the other. An event with one entrant gives no medal, chosen because nobody was beaten.
- A placement event keeps the best placement and the latest placement. A judge's mark may be passed as `value` for display, and never overrides placement.

### One decision

Processing one result is one synchronous transaction in this order:

1. Validate the definition, integer ranges and holder. Reject an invalid result with a reason and make no change.
2. Return the stored decision if `event` is known. The service remembers the last 256 event IDs, chosen as eight times the 32-item startup queue.
3. Compare with the holder's best. An equal value and equal `second` keeps the older entry.
4. Insert, sort and cut the table to ten entries, with one entry per holder. Ten matches the Asteroids table.
5. Decide rank, medal, best and the highest-ranked resident newly passed.
6. Replace the model, then call `ctx.checkpoint()`.
7. Publish the decision to the board, HUD, phone and resident model.

Sort by value, then `second`, then earlier `at`, then holder ID. With `ties:'joint'`, equal values without a `second` share the better rank and the next rank is skipped: 1, 2, 2, 4. With `ties:'first'`, the earlier result is above. Swimming and running use joint. Arcade, lawn and vehicle tables use first, chosen because the challenger should have to beat the holder.

If a joint group crosses tenth place, keep the earliest entries up to ten. This is chosen because a board has fixed space.

A resident's own result uses the same transaction. It never publishes a HUD row.

### Timeline

| Time from final result | What happens |
| --- | --- |
| 0 ms | Transaction completes. The activity's own result label appears unchanged |
| Next rendered frame | HUD row starts. Board begins its change |
| 0 to 400 ms | Old chalk line wipes away and the new one is written left to right. Chosen to be seen without delaying anyone |
| 3,200 ms | HUD row ends |
| Whenever the player next looks | Board and phone still show the result |

If the player replays at 100 ms, leaves, enters a vehicle or opens the phone, the result stays committed. The HUD can suppress its row and the board still completes. A second result within 400 ms finishes the first line at once and starts the second.

A printed or electronic board changes in one frame. Pool boards are electronic, so they change without a chalk reveal.

### HUD row

Attach `('personal-records','result','status')` once. Publish a `change` reading with ordinary urgency. The name is the activity. The value contains the result, then at most two of these, in priority order: new first place, medal improved, beat a named resident, personal best, first result. The result itself always comes first. A result that improves nothing shows only the number and the best, such as "1:04.10 · Best 1:02.35".

The first saved result says "First result", never "Personal best". A medal is announced only if it is higher than the medal already held.

An activity may show its running clock through its own reading. This feature adds no running clock.

### Number formats

Add a duration profile to localized text. Integer division supplies its parts, and nothing is rounded up.

| Milliseconds | English | French |
| ---: | --- | --- |
| 0 | 0.00 | 0,00 |
| 24,000 | 24.00 | 24,00 |
| 59,999 | 59.99 | 59,99 |
| 60,000 | 1:00.00 | 1:00,00 |
| 84,800 | 1:24.80 | 1:24,80 |
| 3,723,450 | 1:02:03.45 | 1:02:03,45 |

A 1 ms definition shows three decimals. Reject a time below zero or above 86,400,000 ms (24 hours, chosen as longer than any single event). Signed points use `fixed0`, because `count` rejects negative numbers. Points outside ±999,999,999 are rejected, chosen to fit nine digits on a cabinet. Distances below 1,000 mm use millimetres and larger distances use metres with two decimals, rounded down.

### Lawn games

There is one bocce table for both bocce lanes and one shuffleboard table for both shuffleboard lanes, because the paired lanes have the same rules. Each table appears on both lanes' slates.

For bocce, `value` is the holder's end points from 0 to 4. `second` is the gap in mm from the holder's best ball to the pallino, lower better:

`round(1000 × max(0, centre distance − 0.055 − 0.0325))`

At touching, the centre distance is 0.0875 m and the gap is 0. At 0.2975 m it is 210 mm. Gold is 3, bronze is 1, and silver is `floor((3 + 1) / 2) = 2`. If all of a holder's balls are out, or the pallino is out, use 99,999 mm, chosen as longer than the 20.642 m lane. This is only a guard: `LawnEnd` bounces bocce balls and the pallino off the boards and never marks one out today.

For shuffleboard, `value` is the total from −40 to 40, the bounds of four discs at −10 or 10. There is no `second`. Gold is 24, bronze is 7, and silver is `floor((24 + 7) / 2) = 15`. Gold needs one ten and two sevens. Bronze needs one seven with nothing lost. Limits are chosen from the real disc values of 7, 8, 10 and −10. Zero or a negative total is a valid first result without a medal.

| Table | Seeded results, best first (chosen) |
| --- | --- |
| Bocce, points and gap | 3 and 210 mm; 2 and 120 mm; 2 and 340 mm; 1 and 90 mm; 1 and 260 mm |
| Shuffleboard, points | 24; 22; 18; 15; 14; 8; 7 |

The resident at key `['lawn',2]` starts first and `['lawn',1]` second in both tables. The other places use new stable roles `['records-lawn',0]` to `['records-lawn',4]`: the first three complete bocce and all five complete shuffleboard. A medal judges your score, not whether you won. You can lose an end and keep a score of 7. The opponent's score from the same end is submitted as a separate result with its own event ID.

The opponent is one body with the identity `['lawn', lane number]`, so Ben T. (`['lawn',1]`) plays on Bocce 1 and Shuffleboard 1 and Jas Q. (`['lawn',2]`) on Bocce 2 and Shuffleboard 2. The resident model gives these names from the role keys. The new roles resolve the same way to Amir V., Jamie K., Sam S., Min O. and Nina A. for `['records-lawn',0]` to `['records-lawn',4]`.

### Pool

There are 14 definitions, one for each event printed on the present board. Gold times are chosen for a strong club swimmer in yards. Bronze is gold × 1.6, so silver is gold × 1.3. The boards use fictional residents and never real varsity names or records.

| Event | Gold | Silver | Bronze |
| --- | ---: | ---: | ---: |
| 50 free | 24.00 | 31.20 | 38.40 |
| 100 free | 53.00 | 1:08.90 | 1:24.80 |
| 200 free | 1:56.00 | 2:30.80 | 3:05.60 |
| 400 free | 4:06.00 | 5:19.80 | 6:33.60 |
| 800 free | 8:30.00 | 11:03.00 | 13:36.00 |
| 1500 free | 16:20.00 | 21:14.00 | 26:08.00 |
| 100 back | 1:00.00 | 1:18.00 | 1:36.00 |
| 200 back | 2:10.00 | 2:49.00 | 3:28.00 |
| 100 breast | 1:08.00 | 1:28.40 | 1:48.80 |
| 200 breast | 2:28.00 | 3:12.40 | 3:56.80 |
| 100 fly | 59.00 | 1:16.70 | 1:34.40 |
| 200 fly | 2:14.00 | 2:54.20 | 3:34.40 |
| 200 IM | 2:12.00 | 2:51.60 | 3:31.20 |
| 400 IM | 4:42.00 | 6:06.60 | 7:31.20 |

`sport-swimming-lanes` may retune gold in its own definition once a player's swimming pace is known. Bronze, silver and seeds then follow from the formulas.

Seeds for any timed ladder are `gold + (bronze − gold) × (k − 1) / 9` for k from 1 to 10, rounded to the nearest precision step. First place equals gold and tenth equals bronze. For 50 free the step is 14.40 / 9 = 1.60 s, giving 24.00, 25.60 and so on to 38.40. For 100 free the ladder is 53.00, 56.53, 1:00.07, 1:03.60, 1:07.13, 1:10.67, 1:14.20, 1:17.73, 1:21.27, 1:24.80.

Ten swimmers use stable roles `['records-pool',0]` to `['records-pool',9]`. Number events 0 to 13 in table order. The holder of place k in event e is role `(3e + k − 1) mod 10`. Roles 0 to 9 resolve to Avery Z., Riley I., Ren S., Ira U., Elliot O., Maya D., Amina N., Taylor P., Jordan J. and Mai E. Because 3 and 10 share no factor, all ten swimmers hold at least one first place and four hold two.

### Climbing and arcade

The climbing definition is `climb.auto-belay`, the time from leaving the mat to touching the top. Gold is 20.00 s and bronze is 32.00 s, both chosen for the built 12.518 m wall: `12.518 / 20 = 0.63 m/s` and `12.518 / 32 = 0.39 m/s`. Silver is 26.00 s. Ten roles `['records-climb',0]` to `['records-climb',9]` use the timed ladder. No playable climbing exists, so until an owner registers it, the table changes only through resident attempts.

An arcade definition uses points, higher better, ties first and ten rows. Each game supplies its own gold, bronze and seeds. Residents' initials are the first three letters of their displayed name after everything but letters is removed and accents are folded to A to Z, padded with a full stop. Ben T. gives BEN. The player enters three letters on the cabinet using that cabinet's controls. Leaving early stores "YOU". The table stores holder ID as well as initials, so two people with the same letters stay separate.

### Table tennis

The game already counts returned balls and shows "Serve · Best 12" at each table. That best belongs to one table and is lost when its room unloads. Register `table-tennis.rally`: points, higher better, `ties:'first'`, no board, and one table shared by all tables because the partner and rules are the same. The value is `Rally.last`, sent once when a rally ends in a miss. A rally of 0 sends nothing. Walking away ends the rally today without a miss, so it sends nothing. Gold is 20, bronze is 8 and silver is `floor((20 + 8) / 2) = 14`, chosen because the return window shrinks from 0.562 s to its 0.345 s floor at `(0.562 − 0.345) / 0.015 = 14.5`, so every return from the sixteenth on is at full difficulty. Seeds are 24, 18, 14, 10 and 8, chosen, for `['eng-ping','E7/partner']` and roles `['records-rally',0]` to `['records-rally',3]`. The serve label then reads the saved best from this table instead of `game.best`.

### Residents and rivalry

A passed resident must find out before reacting. The sources, in order of certainty, are:

1. They took part, or perception lists them as a witness.
2. They read the board. Once per second, for passed holders with a body only, call the existing `Perception.probe(residentId, sample)` with one point in front of the board and the face's outward normal. The point is 0.15 m out from a slate's centre, 0.35 m out from the climbing board at 4.900 m, and 0.30 m out from a pool face at 4.200 m. A point on the face itself never succeeds: at Bocce 1 the board's own post hides it. The pool faces' centres at 5.449 m fail too, because perception treats 4.751 m as the room's ceiling. Lawn slates and the climbing board use detail `print`. The present senses then require the eye to be within `5 × q` metres of the point in three dimensions, the view within 55° sideways and 45° vertically of it, the face turned to the eye within 60° and nothing opaque between. `q` is the light on the point from 0 to 1, times 0.75 in rain or snow and 0.5 in fog. Pool boards use detail `action`, whose range is `10 × q` metres, chosen because their letters are 0.200 m high. The point must stay visible for 1.0 s, chosen as the time to read three rows, so two probes in a row must succeed. On 19 December at Bocce 1, `q` is 1 at noon, 0.39 at 16:00, 0.23 at 17:00 and 0 at 19:00, so a slate cannot be read after dark. Indoors the light reader returns 0 at the pool and climbing points today, although the rooms' baked maps hold 0.69 and 0.49 there. Milestone 4 must make it return those values, or nobody can ever read an indoor board.
3. Somebody who knows tells them. The `reputation-and-gossip` code in the game today carries only the station shove story, so nobody can retell a record until that item accepts general accounts. Until then this source is silent.

Commit one change set to the resident model as producer `personal-records`: an `observation` with `id` and `subject` set to the learner, `actor` to the resident or `player` who set the result, `source` to the teller or the learner, `channel` to `direct`, `sight` or `retelling`, `event` to `record`, `place` to the board ID, `outcome` to the result event ID and an empty `objects`, together with a `fact` whose key is `knows/` plus the event ID. An observation has no ID of its own, so skip the commit when that fact already exists. Use `serial('personal-records') + 1` and the learner's current revision, and retry once if the result is `stale`.

### Meeting a holder

Today a player can talk only to a resident in `crowd.selected`, which needs a numeric city ID. The lawn opponent is a separate body outside that list and disappears when the end resets, and the new roles have no body at all. Milestone 4 therefore adds one optional hook, `crowd.guests`, a function that returns extra residents in the same form as room patrons. `Crowd.find` adds them before it ranks and cuts the list.

- The guest places are the lawn at (568.874, 767.149); the pool deck at (−320.917, −291.008) for board A and (−328.470, −293.272) for board B, with one guest at the board that holds the event; and the climbing room at (−288.814, −290.394), which arrives with its board in milestone 5. A person's collision fits at each, with 0.30 m to spare in every direction. Each guest faces the board, stands with action `talk`, and has their pose registered with `perception.track(id, reader)` so that they can be probed.
- An indoor guest is present from 10:00 to 20:00, chosen to overlap daylight and evening use. A lawn guest is present from 10:00 to 16:00, because the slate cannot be read later in December, and is absent in rain, snow or fog.
- The guest is the holder most recently passed there who has not yet said their line. If there is none, it is the holder at index `day number mod number of holders`, at board A for the pool. A holder who is playing as the lawn opponent, dead, absent or already bound to another body is skipped.
- The numeric ID for holder i, counted from 0 through lawn roles 1 and 2, then `records-lawn`, `records-pool` and `records-climb`, is `9,100,000,000 + 832 × i + ((seed(role ID) − 9,100,000,000) mod 832)`, with a non-negative remainder. `firstName` repeats every `32 × 26 = 832` numbers, so this ID gives the same displayed name as the role. Bind it once with `residents.alias(number, roleId)`. For i = 0 the ID is 9,100,000,638, Ben T.

The next ordinary conversation may open with one line about it. A line is available from the moment they know until it is said, or for 14 game days, chosen so it stays topical. If several exist, use the most recent. Danger, an active job, grief or another urgent opening wins. Personality and relationship choose between three tones: pleased for you, competitive and annoyed. Every tone has at least three lines in English and French, and none states a new intention unless a try is actually scheduled.

A resident who knows and is competitive tries again. When `personality-traits` is running, `has(id, 'competitive')` decides. Without it, a holder is competitive when the resident model's exported `seed(id)` is even, chosen so that some rivals answer and others do not. On the present roles this gives Ben T., three of the five other lawn holders, five of the ten swimmers and five of the ten climbers.

- They make at most one try per definition per game day and three tries per time they are passed. Both limits are chosen so a table does not churn.
- A try happens between 10:00 and 20:00 at the hour `10 + (seed(id) mod 10)`, chosen so that rivals do not all try at once. `daily-routine-planner` may move it into a routine slot when it is built. If the player can see the venue, the activity owner must perform it with a visible body or the try moves to the next day.
- An unseen timed try is `best × (1 + d)`. `d` is a triangular draw from −0.02 to 0.06 with its peak at 0.02, seeded by resident, definition and day. The chance of improving is `0.02² / (0.08 × 0.04) = 0.125`, or one in eight. All these limits are chosen.
- A resident's time cannot fall below 0.9 of their original seed. For a 24.00 s seed, one try can reach at best 23.52 s and all tries together 21.60 s. Three tries have a `1 − 0.875³ = 0.33` chance of improving.
- Lawn and table tennis residents improve only in games really played, never by a draw. Table tennis holders have no guest place. Points-based arcade residents use a result calculated by the cabinet's owner.
- When several days pass at once, process at most seven days in order. Later days have no effect, chosen to bound the work.

When a resident passes the player, change the board and offer one phone notice, such as "Avery Z. beat your 50 free · 23.90". At most one such notice arrives per game day; the others are combined into its count. There is no HUD row and no deadline.

### Phone

The Records root shows total gold, silver and bronze, then activities with a player result, newest first, then public tables without one. A row has the activity, best, medal and rank. Its detail page shows:

- your best, latest result, medal and number of attempts;
- the next medal's limit;
- the next resident ahead, with their result;
- the ten table rows, with "You" marked by both a bar and text;
- the place where it can be played, with the existing map action.

A best outside the top ten says "Outside the top ten". The list loads 20 activities at a time, chosen to fit about three screens. No row starts an activity.

### Saved data

The feature declares `version: 1`, `accepts` and `save`, and the `save-state` store writes this record under the feature's ID:

`{revision, results:{[definition]:{rules, best, latest, medal, count, table}}, events, pending, tries, notices}`

Save the table only after it differs from its seeds. An entry is about 90 bytes, so ten entries, best and latest are about 1,080 bytes. With 200 changed definitions this is about 216 KB, chosen as the design maximum. 256 event decisions of about 120 bytes add 31 KB. Keep pending lines and tries to 64 each and drop the oldest.

Store resident IDs, not names. Resolve names when drawing.

## States and edge cases

- **Startup:** A result can finish before the feature connects. `results.ts` holds up to 32 results in order and delivers them on connection. On overflow, reject the newest and report one diagnostic.
- **Definition not registered yet:** Return `unknown-definition` and keep nothing. An activity registers before it offers its start action.
- **Late result:** A result with an older `at` is processed normally. It becomes `latest` only if its instant is later than the stored one.
- **Reload during the chalk reveal:** The result was already committed. The board loads with the finished line.
- **Reload before the result:** The activity decides whether its attempt resumes. No partial result exists here.
- **Save unavailable, protected or in conflict:** Session tables continue and the phone root says "Records are not being saved". Never overwrite protected data. Clear the message after a durable save.
- **Corrupt entry:** Validate each definition separately. Drop only the invalid definition to its seeds and report it once.
- **Rules change:** If `rules` differs, move the player's old best to a line labelled "Earlier rules". It keeps its medal in the total until a new result exists, and it is not ranked.
- **Removed definition:** Keep the saved record and list it on the phone as no longer available.
- **A resident dies, moves away or is replaced:** Their entry remains with their name, as on a real board. They make no more tries and have no lines.
- **A holder is the current opponent:** They already know. Their next conversation may mention it, and their replay behaviour does not change.
- **Two holders share a displayed name:** The resident model stores a first name and one initial, not a surname. If two displayed names in one table are identical, add the row's rank in brackets to the lower one. IDs decide everything.
- **The player equals their best:** Keep the older entry and show the best without calling it a new one.
- **The player leaves a lawn end:** The present distance reset produces no result, and the table does not change.
- **Clock moved backwards by a test or restore:** Sort by value first, so ranks remain stable. Do not repeat a processed day of tries.
- **Two lanes finish in one frame:** Process them in the order received. Each has its own event ID.
- **Teardown or feature failure:** Stop animations, abort listeners, remove runtime textures, detach the HUD and resident subscriptions. The activity continues. A slate keeps its last completed drawing; if none exists it is a plain slate.
- **Language change:** Repaint all live boards through `display()`. Values do not change.
- **Broken slate or board:** Damage owners may hide or break the object. The table still exists on the phone and its paired board.
- **Private or illegal activity:** With `public:false`, make no board, no notice naming a location and no public observation. Witnesses still follow the perception and crime rules.

## Interfaces

Put code in `src/things/personal-records/`, tools in `tools/things/personal-records/` and assets in `public/assets/things/personal-records/`.

### Service

```ts
define(owner, definition, signal): Registration
submit(result): Decision | Rejection
table(definition): Readonly<TableView>
best(holder, definition): Readonly<Best> | undefined
target(definition): Readonly<Entry> | undefined
totals(): {gold:number, silver:number, bronze:number}
watch(definition, signal, listener): void
board(id, signal, consumer): void
```

`target` returns the next resident above the player's best, or tenth place if the player is unranked. All returned data is frozen. A listener that throws is removed and reported without affecting the decision.

The feature requires `save-state`, `hud-core-readouts`, `resident-model` and `localized-text-system`. `phone-shell`, perception, personality and gossip are optional. Without perception there are no `sight` observations. Without a gossip service that accepts general accounts there are no `retelling` observations. Today `phone-shell` and `personality-traits` do not exist.

### Activities outside the feature host

`src/things/personal-records/results.ts` exports `emit(result)` and `connect(signal, consumer)`. It imports no game system. `lawnGames` calls `emit` at the existing `game.complete` transition, in the branch of `site.animate` that already plays the two closing notes, once for each side. Its completion branch must carry an end counter so replaying creates new event IDs. The event is `lawn/<kind>/<lane>/<session>/<end count>/<side>`, where the session is a `crypto.randomUUID()` made once per page load, so a reload cannot reuse an ID that the saved record already knows. `training` in `src/eng-ping.ts` calls `emit` when `game.done` first becomes true.

### Code to replace or change

| Present code | Change |
| --- | --- |
| `src/aquatics.ts:140` | Remove the static `PAC swim records` label, which is drawn twice in a loop. Keep both housings and register two runtime boards |
| `tools/warriors.mjs:116` | Remove the `PAC swim records` branch, then run `npm run signs`, which rewrites `public/assets/signs.json`, `signs.webp`, `posters.webp` and `public/assets/things/campus-building-registry/signage.json`. The title is listed in the first and last of these, and no other source file uses it |
| `src/west-lawn-courts.ts` `scoreboard` | Keep the printed board. Add a slate and return its two faces |
| `src/west-lawn-game.ts` | Emit results. Keep all labels, camera and reset behaviour |
| `src/pac-east.ts` `climb` | Add the chalk board and its collision |
| `src/eng-ping.ts` `training` | Emit the finished rally and read the saved best for the serve label. `Rally.best` and its unit test stay |
| `src/crowd.ts` `find` | Add the optional `guests` hook described above |
| `src/things/night-light-rendering/thing.ts` `fixedRooms` | Return the baked value at the pool and climbing reading points. It returns 0 for a room whose own lights are converted, and no converted light reaches these points |
| `src/connections.ts` `phone` | Add an optional `records` page hook beside the existing optional page hooks |
| `src/connections.ts` `talk` | When `opening` is true and no `line` was passed, replace the ordinary greeting `reply` with one available record line. The rice, supply, courier and custody branches still win, and a wary resident says nothing about records |
| `src/things/localized-text-system/formats.ts` | Add the duration profile |

Extend `tests/west-lawn.test.mjs`, `tests/rally.test.mjs`, `tests/resident-model.test.mjs`, `tests/hud-core-readouts.test.mjs` and `tests/localized-text-system.test.mjs`. Run `tests/life-pac.test.mjs`, `tests/exterior-signs.test.mjs`, `tests/rooms.test.mjs` and `tests/porter.test.mjs` unchanged, because they load the PAC rooms or the rebuilt sign atlas. The table tennis part of `tests/play.mjs` also uses the serve label. New text needs entries in `messages.ts` and, where French is missing, in `tools/things/localized-text-system/fr-CA-pending.json`. The sign atlas cache changes; no earlier record save exists to migrate.

### Phone

Register one app with feature ID `personal-records`, root `records` and detail `record/:definition` through `registerApp`. Its availability is always true while the feature runs. Send notices through `offerNotice`. Until `phone-shell` exists, the optional `Connections` hook opens the same model as a page, and `city.notify` shows the notice. Remove both when the app registers, so there is never a second Records entry.

### Dependent activities

Every dependent registers definitions and submits a result. Until one is built, its table is tested with synthetic results.

| Dependents | Hook |
| --- | --- |
| `sport-running`, `sport-cycling`, `sport-parkour`, `sport-bmx-pump-track` | Time per course. Running uses joint ties. A missed gate makes the result unclean |
| `sport-swimming-lanes` | The 14 pool definitions, both PAC boards |
| `sport-kart-racing`, `comp-driving-time-trials` | Time per course and vehicle class, with a lap board from `board()` |
| `comp-road-race`, `sport-chicopee-skiing`, `comp-cardboard-boat-race` | Time plus finishing placement. Placement gives the medal in a race and time gives the table |
| `crime-street-racing` | Time per course with `public:false` |
| `comp-eating-challenge` | Time, plus the finisher's entry for the restaurant's photo wall |
| `game-arcade-cabinets` | Points and initials, drawn on the cabinet's own screen |
| `comp-stunt-jumps` | Distance per ramp in mm. `collections-log` owns which ramps were found |
| `sport-target-shooting`, `comp-math-contest` | Points per course or paper. The contest owns its certificate |
| `comp-fishing-derby` | Mass in g per species and derby, shown on its weigh-in table |
| `comp-arm-wrestling`, `comp-polar-plunge` | Placement for wrestling, time in the water for the plunge |
| `comp-hackathon`, `comp-design-teams`, `comp-snow-sculpture`, `comp-open-mic-talent-show`, `comp-case-competition`, `comp-bake-off-chili`, `comp-dance-battle`, `comp-pumpkin-carving` | Judges' placement, with the mark as display value |
| `comp-chess-tournament`, `comp-student-elections`, `comp-rec-league-playoffs` | Final placement only. The event owns brackets, votes and trophies |

`comp-polar-plunge` must set its own safe maximum time. Beyond it a longer stay gives no better value, so records never reward harm.

### Test control

With `?qa`, expose `walk.records` with `reset(seed)`, `submit(result)`, `state()`, `runDay(day)`, `learn(resident,event,channel)`, `guest(venue,resident,pose)` and `settled()`. `guest` puts a named resident at a venue in a given pose, and `null` empties the place. Milestone 4 delivers `learn` and `guest`. `submit` uses the production transaction. `settled` resolves when model, save and board painting are complete. None of these exists in a normal session.

## Coverage

Named coverage and its order:

1. All four Luther Village lanes: Bocce 1 and 2, Shuffleboard 1 and 2, all eight throwing ends.
2. Every definition on the phone, including private and unavailable ones.
3. Both PAC pool boards and all 14 events.
4. The climbing chalk board in the SLC room, the table tennis serve label at every table and the arcade table interface.
5. All 30 dependents through their hook types: timed, points, distance, mass, placement and private.

The last milestone audits every existing action that yields a time or a score. A definition is required for each one, or a written reason in the audit. These existing actions need a reason. PAC free throws always succeed. Claw machines only win or miss. The WMRC hockey shootout judges each shot as a goal or a miss, and its scoreboard is a running count with no end. The foosball tables count goals to five for both ends, but the player shoots for both. Park cricket plays a fixed delivery and drive. Live matches belong to `sports-rules`. Lawn games and table tennis have definitions. If one of these later gains a variable score, the audit fails until it has a definition.

No other public board is added by this item. A new venue supplies its object with its activity and paints it from `board()`.

## Art direction

The approved Bench in `design/specs/art-reference-set.md` is the finish standard for wood, metal and wear. The approved Stop sign is the standard for letters that belong to their surface. The built PAC board housings and lawn board posts set the scale and colours to match, because the reference set has no slate or screen.

### Lawn slates

Hang one two-sided slate under each printed board. It is 0.993 m wide and 0.480 m high, with its centre 0.690 m above the ground. It spans 0.450 to 0.930 m, leaving 8.5 mm below the board bottom at `1.143 − 0.409 / 2 = 0.9385 m`. The ground under the four slates' width changes by 14 mm or less at Bocce 1. Two steel straps join it to the post.

Draw three 0.150 m rows with 0.015 m above and below. Capitals are 0.075 m high. Across the 0.993 m width use a 0.0215 m margin, 0.080 m for the rank, 0.400 m for the name, 0.110 m for the medal rings, 0.090 m for the points, 0.270 m for the gap and another 0.0215 m margin, 0.993 m in total. Shuffleboard has no gap, so its points use the last two columns. In view L the game's lens is 59.55°, wider than its 55° base because the camera is close to the player, and the slate's place covers 58.6 pixels at 960 × 540. That is `58.6 / 0.480 = 122 pixels/m`, so capitals are 9.2 pixels there and 18.3 pixels at 1920 × 1080. Judge legibility at 1920 × 1080.

The printed board has no collision of its own today, only its post. Give the slate a collision box of 0.993 × 0.100 m from 0.450 to 0.930 m, because a player's shins would otherwise pass through it.

Rows show the top three. If the player ranks fourth to tenth, the third row becomes the player with their real rank. If the player is outside the ten, it shows "You" and their best without a rank. A player medal is one, two or three small chalk rings for bronze, silver and gold, in the matching chalk colour. The count makes it readable without colour.

Show uneven chalk density, a faint wiped trace of the last line only, and rounded slate edges. Letters follow a handwritten face with French accents. Do not add dirt that hides a digit.

### Pool boards

Keep both housings of 0.279 × 3.768 × 6.143 m. The live face remains 5.804 × 3.592 m. Seen from the deck, board A is on the left, centred at (−321.476, 5.449, −289.145), and board B is on the right, centred at (−329.029, 5.449, −291.408). Board A has the six freestyle events and 400 IM, so the list starts at the left. Board B has 100 and 200 back, 100 and 200 breast, 100 and 200 fly and 200 IM. Both boards print all 14 event names today, with grey bars in place of names and times.

- Header: 0.420 m, with the present Warriors swimming heading.
- Seven rows: 0.400 m each, 2.800 m in total, capitals 0.200 m.
- Foot: 0.372 m, with the player's latest swim in any event on that board, its time and rank. If there is none, leave a quiet dark strip.
- Columns: 1.250 m event, 2.900 m name, 1.350 m time and two 0.150 m margins, 5.800 m in total. The remaining 4 mm is trim.

The heights total `0.420 + 2.800 + 0.372 = 3.592 m`. Two joint holders use two lines with 0.150 m capitals. With three or more, show the first and a count. Keep the present charcoal, ivory and gold. Emission is dim enough to keep the black face and digits under the exposure system, with no bloom around letters.

### Climbing board

Use a free-standing two-sided A-frame, 0.900 m wide and 1.200 m high, with a wooden frame, hinge and rubber feet. Each face has a 0.160 m heading, six 0.140 m rows and a 0.200 m foot for the player's best: `0.160 + 0.840 + 0.200 = 1.200 m`. Capitals are 0.080 m. Indoors the lens is 72.55° in this pose, and in view C the board's 1.200 m covers 103.3 pixels at 960 × 540, or 86 pixels/m. Capitals are therefore 6.9 pixels there and 13.8 pixels at 1920 × 1080. Judge legibility there. Both faces show the same list and use one texture.

Place it at room east frame (−13.4, −39.4), world (−288.040, −288.880), to the right of the glass door as you face it from the wall. Turn it by `expansionAngle` in the room frame, so its two faces look along the frame's −v and +v axes. The −v face looks into the climbing room, toward world direction (−0.455 east, −0.890 south), and the +v face looks through the glass at the fitness centre. The floor there is the 1.014 m landing, 4.179 m in the world, and the crash mats on it are 0.066 m thick, so the feet stand on the mat top at 4.245 m. Its collision is 0.90 × 0.55 m. The door opening is 1.55 m wide, centred at frame u = −10.603. Its near edge is at −11.378 and the board's is at −12.950, which leaves 1.57 m. Keep at least 1.20 m clear on the door route.

### Budgets

| Object | Triangles each | Draw calls each | Runtime texture | Worst visible |
| --- | ---: | ---: | --- | ---: |
| Lawn slate | 600 | 2 | 1024 × 512, shared by a pair | 4 slates, 2 textures |
| Pool face | 200 added | 1 | 1536 × 952 | 2 |
| Climbing A-frame | 2,500 | 2 | 768 × 1024, shared by both faces | 1 |

These are 2,400, 400 and 2,500 triangles, and 8, 2 and 2 draw calls. The live faces need uncompressed RGBA8, since they are painted at runtime. With mipmaps, memory is `2 × 2.80 = 5.59 MB` for lawn, `2 × 7.80 = 15.60 MB` for the pool and 4.19 MB for climbing. The total cannot exceed 25.4 MB even if all are loaded. Shared slate and wood detail use the material library's existing compressed KTX2 maps, with no new maps.

Repaint only after a table, name, language or reveal change. Limit the 400 ms chalk reveal to 24 paints per second, or at most 10 paints. There is no reduced-detail model. Mipmaps and the ordinary streaming range handle distance, so the same mesh is always used.

## Milestones

```json
[
  {
    "title": "Judge real lawn-game results and chalk them on the lane slates",
    "goal": "Finish bocce or shuffleboard at any of the four Luther Village lanes and see one saved decision on the paired slates and HUD, with medals, ties, seeded residents, reload and replay working."
  },
  {
    "title": "Open every record and medal on the phone",
    "goal": "Show totals, bests, next targets and ten-place tables in English and French through the phone page, with a clean change to the phone app when phone-shell exists."
  },
  {
    "title": "Turn both PAC pool boards into live record boards",
    "goal": "Replace the grey bars with 14 readable events held by residents, show the player's latest swim and update both boards from submitted swimming results."
  },
  {
    "title": "Let residents learn they were beaten, mention it and try again",
    "goal": "Give passed holders truthful knowledge, including boards they can really read indoors, a place where the player can meet them, a conversation line and bounded later attempts that can take a place back."
  },
  {
    "title": "Finish the climbing board, table tennis, arcade tables and all activity hooks",
    "goal": "Install the chalk board at the climbing wall, save the table tennis best, supply cabinet tables, prove every dependent hook type and audit all existing timed or scored actions across the map."
  }
]
```

## Acceptance checks

No acceptance check has been run, because nothing in this item is built. The setups were tried in the running game on 23 December 2026, on a Mac with headless Chromium and the GPU. The places, floor heights, camera poses, present boards, door route and all eight lawn ends named below exist and were seen there. Slates, live pool faces, the climbing board, guests, the phone page and `walk.records` do not exist yet. The milestone named at the start of each check delivers them.

**Shared setup.** Use the capture harness with `?qa` in desktop Chrome on the Mac mini, 960 × 540 at scale 1. Set the harness case's `when` to `2026-12-19T12:00:00-05:00`, which is Toronto minute `12 × 60 = 720`, and its seed to 12345. The harness reads the minute from the local time in that string and replaces `Date`, `Math.random`, `performance.now` and `setTimeout`. Replacing `Date.now` alone does not work: the game then still shows today's date. Wait for `body.ready` and for `walk.things.ready` to be true, call `walk.freeze()` and await `walk.streaming.drain()`. Call `walk.records.reset(12345)`, `walk.update(0,true)`, `walk.records.settled()` and `walk.render()`. Read `walk.info()` straight after rendering. Weather is Clear at 720 unless stated. Poses are metres east and south, then yaw and pitch in radians. For indoor places, await `walk.go` to the first door of the layout in `walk.plan.layouts` whose `b.ref` is `PAC` or `SLC`. Then load the level with `walk.rooms.load(layout, level)`, pass the room to `walk.rooms.enter`, await `room.ready`, teleport the player to the stated point at the stated floor height, call `walk.chase.place(yaw, pitch)` and `walk.update(0,true)`. Set `walk.chase.distance` to 2.7 before placing the camera in every view. For an independent camera, set the position, target and lens directly after `walk.update` and before `walk.render`, and never call `walk.update` between the two. The HUD hold runs on `performance.now` and `setTimeout`, not on `walk.update`, so advance it with the harness's `__take.advance(tick)` at 60 ticks per second.

**Views.**

- L: Bocce 1 board at (567.906, 768.423), ground −1.421 m. Player at (569.164, 768.665), yaw 2.055, pitch 0.12, chase distance 2.7 m. The follow eye is at (571.420, 0.283, 767.195), and the printed board covers x 487 to 613 and y 242 to 294 at 960 × 540, just right of the player.
- LW: player as L, independent camera at (571.420, 1.683, 767.195), target (567.906, −0.350, 768.423), 76° vertical lens.
- S: PAC level 1 pool deck, floor 1.485 m. Player at (−330.763, −299.074), yaw −2.450, pitch 0.02. The follow eye is at (−332.759, 2.918, −300.926), 10.5 m from the centre of board B, which stands clear to the right of the player.
- SA: player as S, independent camera at (−318.936, 5.449, −297.618), target (−321.476, 5.449, −289.145), 55° vertical lens. Board A fills the middle of the frame.
- SW: player as S, independent camera at (−321.851, 4.500, −301.622), target (−325.252, 5.449, −290.277), 55° vertical lens. The view is 11.8 m from the wall, and `2 × atan(6.84 / 11.8) = 60°` is needed across, inside the lens's 86°.
- C: SLC level 1, on the 1.014 m landing at floor height 4.179 m, in the room titled PAC climbing wall. Player at (−287.877, −290.648), yaw −2.669, pitch 0.05. The board's place is 1.5 m in front and to the right, and covers x 492 to 571 and y 272 to 376 at 960 × 540.
- CW: player as C, independent camera at (−292.600, 7.200, −296.600), target (−288.040, 4.850, −288.880), 60° vertical lens. It shows the board's place, the glass door, the ropes and both walls.

1. **Milestone 1, normal view.** At L, submit player bocce 2 points with 200 mm as event `a1`. The order is 3/210, 2/120, 2/200, 2/340, so the player is third. Silver is 2. Wait for `settled`. The slate shows two rings and "You" in row three. Capture at 0, 200, 400, 3,100 and 3,300 ms with `__take.advance` at ticks 0, 12, 24, 186 and 198. The line is complete at 400 ms. The HUD row is present at 3,100 ms and absent at 3,300 ms.
2. **Milestone 1, wide view.** Capture LW in Clear at 720, Rain at 720 and Clear at 1140, which is after the 16:50 sunset. The slate hangs under the printed board, clears it by 8.5 mm, does not touch turf and is joined to the post. At 720 in Clear the slate and post cast one joined shadow. At 1140 the slate is no brighter than the dark panel of the printed board above it. The printed letters already look bright at that time, so do not match the chalk to them. Both faces have the same data and neither is mirrored.
3. **Milestone 1, edge values.** Submit `a1` again: revision and table are unchanged. Submit 3 points with 210 mm: the resident's earlier equal result stays first and the player is second with gold. Submit 3 with 209 mm: the player is first. In shuffleboard, submit −40, 0, 6, 7, 14, 15, 23 and 24 after separate resets. Medals are none, none, none, bronze, bronze, silver, silver and gold.
4. **Milestone 1, real play.** Start 0.30 m behind the throwing point, because the action is not reliably offered on it. The eight starts, as east, south and yaw, are Bocce 1 (569.438, 771.083, 5.197) and (586.802, 761.373, 2.055); Bocce 2 (571.474, 774.953, 5.197) and (588.837, 765.242, 2.055); Shuffleboard 1 (571.819, 786.677, 3.283) and (574.151, 801.550, 0.141); Shuffleboard 2 (575.269, 786.203, 3.283) and (577.601, 801.077, 0.141). Use pitch 0.205 and chase distance 4.85. Run four updates, then play all four player deliveries with `walk.action()`, waiting each time for the next label, until the label ends in Replay. An end takes 30 to 37 s of game time. Do this at all eight ends with 0.047 s steps and again with 0.011 s steps, reloading the page before each pass because a lane's opponent draws continue from one end to the next. Each end emits exactly two results, matching `LawnEnd.score()` and piece positions. The two passes give identical tables. Today, with no records code, Bocce 1 and Shuffleboard 1 already finish with identical piece positions at both step sizes: "Lost 0–1" and "Won 16–14" from their first starts. Leave a ninth end by walking beyond the reset range. It emits none.
5. **Milestone 1, movement.** Press Replay 100 ms after completion. Record the player and L views for 5 s. The new end starts without waiting, the slate finishes, and no control is lost. Reload at 200 ms in another run. The finished result returns once and has no second HUD row.
6. **Milestone 1, storage.** Test empty, unavailable, conflict, corrupt and newer saves with the save-state fixtures. Protected bytes are unchanged. Play continues in memory. One bad definition does not erase another.
7. **Milestone 2, normal view.** At L after check 1, open Records. Totals are 0 gold, 1 silver, 0 bronze. Bocce shows 2 points, silver and third. The next resident ahead has 2 points and 120 mm. Open the detail, change to French and back. Each page fits without cut text.
8. **Milestone 2, wide view and long list.** Capture LW with the phone raised. The page belongs to the phone surface. Supply 200 definitions and use keyboard, controller and touch at 393 × 852. Load all rows in 10 batches: `200 / 20 = 10`. The Bocce page and slate agree on every value.
9. **Milestone 2, formats and fallback.** Test 0, 24,000, 59,999, 60,000, 84,800 and 3,723,450 ms against the format table in both languages. Run with and without the phone-shell app. Exactly one Records entry exists in each case.
10. **Milestone 3, normal view.** Capture S for board B and SA for board A. Seven events are on each board, 14 in total, with no repeats. First-place names follow roles 0, 3, 6, 9, 2, 5, 8, 1, 4, 7, 0, 3, 6, 9. At 1920 × 1080 an independent reader can copy every name and time on board B from S and on board A from SA.
11. **Milestone 3, wide view.** Capture SW at 720 and at 1140. Both boards are fully visible, the faces sit inside their housings and letters have no bloom. No grey placeholder bars or old label remain.
12. **Milestone 3, ties and edges.** For 100 free, submit 63,600 ms. The player ties for fourth, the next person is sixth, and the medal is silver because 63.60 ≤ 68.90. After a reset, submit 56,534 and then a result of 56,539 for `['records-pool',2]`, who starts tenth in this event. Both become 56.53 and share second with the seed. After another reset, submit 52,990: the wall shows "You" and 52.99, with gold. Submit 90,000 with `clean:false`: only the foot changes and it says Unofficial. Two and three joint firsts stay inside one 0.400 m row.
13. **Milestone 4, normal view.** At L, submit player bocce 2 points with 119 mm. This passes `['lawn',1]`, whose seed is 2 points with 120 mm. Place that resident with `guest` at the lawn place, call `learn` with the channel `direct`, and open an ordinary conversation. The first opening mentions the bocce result. The second does not. A resident who has not learned gives the ordinary greeting.
14. **Milestone 4, wide view.** Capture LW with the resident at the lawn place. Then use `guest` to stand them at (572.375, 766.070), 4.98 m from the reading point to the eye, facing the board for 1.0 s in Clear at 720. One sight observation is stored. At (572.551, 765.977), 5.18 m away, none is stored. At 2 m, none is stored when they face 57° (1.0 rad) to one side, and one is when they face 52° (0.9 rad). None is stored behind the board. Today's `perception.probe` already gives these answers. Repeat at both pool places and expect one observation at each, with light of at least 0.65 where it is 0 today. Call `learn` twice with `retelling` and see one observation. Hearing it through play cannot be tested until gossip accepts general accounts.
15. **Milestone 4, later attempts.** Give a competitive swimmer a 24.00 s best and run 8,000 separately seeded first tries. The expected improving count is `8,000 × 0.125 = 1,000`. Accept 880 to 1,120, about four standard deviations of `√(8,000 × 0.125 × 0.875) = 29.6`. No try is below 23.52 s. No long run goes below 21.60 s. There is never more than one try a day or three after one defeat. A nine-day jump processes seven days. The board changes and at most one phone notice arrives per day.
16. **Milestone 5, normal view.** Empty the climbing place with `guest`, because its resident would stand in front of the board, and capture C. Six names, times from 20.00 to 26.67 and the player foot are readable. The sixth time is `20 + 12 × 5 / 9 = 26.67`. Submit 26,000 ms: the player has silver and is sixth, because the fifth seed is 25.33. Put the guest back: one sight observation is stored, with light of at least 0.45 where it is 0 today.
17. **Milestone 5, wide view and movement.** Capture CW. Walk from (−284.685, −288.462) in the fitness centre, through the door centre at (−285.126, −289.325), past the board to C and back at 1/60 s steps. The player never stalls, clips the frame or loses the 1.20 m route. Repeat with a climber crossing. The board's feet rest on the mat top at 4.245 m.
18. **Milestone 5, cabinet and hooks.** Submit one timed, points, distance, mass, placement and private result. For arcade ties, the earlier score stays above. Leaving initials early stores YOU, and "Éloïse" gives ELO. The private result has no board, notice or public observation. Placements 1 to 4 give gold, silver, bronze and none. A single entrant gives none. At an E7 table, play one rally until a miss. The result equals `Rally.last`, appears on the phone, and after a reload the label shows the saved best. Leave another rally early: nothing is sent.
19. **Milestone 5, whole coverage.** Run the audit over all current actions and all 30 dependent IDs. Every scored or timed action has a definition or a listed reason, all board IDs resolve, and no definition is duplicated. Start and stop the feature 20 times. Textures, listeners, HUD attachments and subscriptions return to the first count.
20. **Milestones 1, 3 and 5, performance.** For L, LW, S, SW, C and CW, capture the same frozen frame with this feature off and on. Added calls are at most 8, 2 and 2 for lawn, pool and climbing. Added triangles are at most 2,400, 400 and 2,500. Runtime textures are at most 5.6, 15.6 and 4.2 MB. After 300 warm-up frames, record 600 frames. Time the idle update outside the capture harness, which replaces `performance.now`. The browser's clock steps by 0.1 ms, so time 1,000 idle updates together and divide. The mean is at most 0.05 ms. A normal transaction is at most 2 ms and a pool repaint at most 6 ms. These timing limits are chosen to fit inside a 16.7 ms frame. Then check Arts Quad at (57.8, 58.1), yaw 1.438, pitch 0.084, Clear at 720. The feature adds zero calls and triangles there. Today L draws 190 calls and Arts Quad 483.
21. **Milestones 1, 3 and 5, distance.** No reduced model exists. Move an independent camera away from the Bocce 1 board along its front normal, at height 0.283 m with a 59.55° lens, from 4 to 80 m in 2 m steps. The slate's place shrinks from 53.7 to 2.9 pixels at 960 × 540. Repeat from S and C back to the far wall of each room. Mesh identity stays the same. Letters soften through mipmaps without flashing, and no board appears or disappears while visible.

## Out of scope

- Building swimming, climbing, arcade games, races or any other activity. Their owners time and judge them.
- Live scores, brackets, league standings, votes, trophies, certificates and prize money.
- Online tables, friends, ghosts and platform achievements.
- Real athletes' names or records.
- Rewards that change skill, prices or relationships directly. Other owners may read a medal and apply their own rules.
- New record boards at venues without a built activity, apart from the PAC pool and climbing wall named by this item.
