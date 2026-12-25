# Sports field and court fixtures

## Summary

Build one kit of usable fixtures for the parks and school grounds of Waterloo and Kitchener: soccer and football goals, dugouts and player benches, bleachers, tennis and pickleball nets, windscreens, basketball hoops, cricket wickets and field signs. A ball hits the rim, drops through the net or stops in a goal because of where it actually goes. Every seat can be used, and leagues arrive on their own evenings, play and leave. The player joins a pickup game by stepping on when somebody calls, never through a menu. Fixtures follow the season, wear, break, are saved and are repaired. Backstops and fences come from [chain-link-fences](chain-link-fences.md).

## References

Places and city records, read on 24 December 2026 unless noted:

- [Waterloo SportsFieldsDiamonds](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/SportsFieldsDiamonds/FeatureServer/0), edited 24 January 2018, 127 outlines. Take dugouts, bleachers, lights and permanent goals.
- Kitchener [ball diamonds](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Baseball_Diamonds/FeatureServer/0) (95), [basketball courts](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Basketball_Courts/FeatureServer/0) (54), both edited 9 December 2026, [tennis courts](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Tennis_Courts/FeatureServer/0) (47), [soccer fields](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Soccer_Fields/FeatureServer/0) (119) and [other sports](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Sports_Miscellaneous/FeatureServer/0) (34), all three edited 14 December 2026. Take outlines, court type, rating, closures and booking.
- [Kitchener, book a field](https://www.kitchener.ca/recreation-and-sports/sports-and-fitness/book-a-field/): turf runs 6 April to 1 November, natural grass 11 May to 30 September and diamonds to 13 October.
- Kitchener [allocation guidelines](https://www.kitchener.ca/recreation-and-sports/sports-and-fitness/sport-rental-allocation-guidelines/): unlit fields are used in daylight only. [Outdoor fitness options](https://www.kitchener.ca/recreation-and-sports/sports-and-fitness/outdoor-fitness-options/): courts are first come, first served, and four cricket grounds.
- [RBJ Schlegel Park amenities](https://www.kitchener.ca/parks-and-trails/parks/rbj-schlegel-park/outdoor-amenities/): player benches, seating, open courts and a cricket ground with protective netting.
- [Budd Park](https://www.kitchener.ca/parks-and-trails/parks/budd-park/): tennis nets are up May to September.
- [Waterloo, find a field or court](https://www.waterloo.ca/parks-and-trails/explore-our-parks/find-a-sports-field-or-court/): fields and diamonds with signs need a permit. Courts without signs are first come, first served.
- [Waterloo slo-pitch](https://waterloo.ca/recreation-and-sports/sport-programs-drop-ins-and-leagues/play-slo-pitch/): games last 90 minutes and teams come 10 minutes early. A search excerpt of the [older page](https://www.city.waterloo.on.ca/en/things-to-do/slo-pitch.aspx), which did not load, gives the co-ed evenings below.
- [Grand River Soccer co-ed](https://grandriversoccer.com/coed-registrations/) and its [facilities](https://grandriversoccer.com/facilities). A search excerpt gives the 2026 start dates below and 90-minute games. The facilities page names the three fields.
- [Waterloo parks by-law](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/city-parks-bylaw/), read as a search excerpt: parks close from 11 p.m. to 6 a.m.

Sizes and safety:

- [IFAB Law 1, 2026/27](https://www.theifab.com/laws/latest/the-field-of-play/): goals are 7.32 × 2.44 m inside, posts at most 0.12 m, white and firmly secured.
- [Ontario Soccer grassroots standards](https://cdn1.sportngin.com/attachments/document/7070-2478532/Ontario_Soccer_Grassroots_Standards_Approved.pdf), pages 8 and 9: largest goals of 4.88 × 1.83 m for seven a side and 5.49 × 1.83 m for nine a side.
- [Garrett's Legacy Act, 2024](https://www.ola.org/en/legislative-business/bills/parliament-43/session-1/bill-99): movable goals the public can use must be anchored.
- [Football Canada 2025 rulebook](https://footballcanada.com/wp-content/uploads/2025/03/2025-Tackle-Rulebook-English.pdf): posts 5.64 m apart, centred on the goal line. The [2016 edition](https://media.hometeamsonline.com/photos/football/LFMM/2016_2017_tackle_rule_book_electronic_version.pdf) puts the crossbar 3.05 m up and new posts at 9.14 m. Both were read as search excerpts.
- [USA Pickleball 2026 rulebook](https://usapickleball.org/docs/rules/USAP-Official-Rulebook.pdf): net 0.914 m at the sides and 0.864 m in the centre. [ITF rules, 2026](https://www.itftennis.com/media/7221/2026-rules-of-tennis-english.pdf): net 1.07 m at the posts and 0.914 m in the centre, with posts 0.914 m outside the doubles lines. The tennis values are from memory, so read the PDF before modelling.
- [Laws of Cricket, Law 8](http://static.espncricinfo.com/db/ABOUT_CRICKET/LAWS/1980_CODE/LAW_08_WICKETS.html): stumps 0.711 m high, wickets 0.2286 m wide and 20.12 m apart.
- [Forum Athletic gooseneck post](https://www.forumathletic.ca/product/gooseneck-basketball-post-front-mount/): a 114 mm post with a 1,219 mm reach and an 889 × 1,372 mm steel fan board. [Five-row bleacher](https://bleachers.net/products/5-row-standard): first seat 0.432 m, 0.203 m rise, 10 seats in each 4.57 m row and guardrails from five rows.

Games and project sources:

- [Basketball in GTA San Andreas](https://www.grandtheftwiki.com/Basketball), read as a search excerpt: courts across the map and a one-minute timer. Take ready courts and leave the timer.
- [Sports equipment and ball physics](sports-equipment-physics.md) owns ball flight, throws, kicks and hits. [Breakable street props](breakable-street-props.md) owns condition points. Today's fixtures are in [park-sports.ts](../../src/park-sports.ts), [park-ballparks.ts](../../src/park-ballparks.ts) and [park-kit.ts](../../src/park-kit.ts).

No drawing of a dugout, player bench or field sign was found, so those sizes come from today's models or are chosen.

## Player experience

On a warm Tuesday in July five people are shooting on Waterloo Park's basketball court. A short shot rings the rim, and a clean one snaps the net. You stop at the sideline. When the ball comes loose one of them looks over: "We could use one more. You in?" Step onto the court and somebody bounces you the ball. Walk away and nobody minds.

Down the hill the 6:30 slo-pitch teams play catch, bags along the bench. At eight o'clock they shake hands and the next two teams walk on. You climb the bleachers, sit anywhere and watch.

Kick a ball around on a signed field and at 6:25 somebody with a bag of balls walks up: "Hey, we've got this booked for six-thirty." If you stay they wait, ask again and, after ten minutes, go home annoyed.

In December only posts stand on the tennis courts, the small goals are chained beside the field and the hoops stand in snow.

There is no score on screen, no power bar and no "join game" prompt.

## Behaviour and numbers

Lengths are metres and a step is the [physics](physics-and-ragdoll.md) step of 1/120 s. "Chosen" marks a value with no source.

### Sites and layout

A site is one field, court or diamond outline with a stable ID, owner, sport, orientation and source. `layout(site)` is a pure function. A surveyed position from `park-plan.ts` or a photograph overrides a rule below, field by field. Fit the smallest rectangle around the outline. Its long axis is the playing axis, except on diamonds, where the plate and direction come from the chain-link backstop.

- **Soccer goals.** Two per field, inside faces on the end lines, centred. At 90 m or longer use 7.32 × 2.44 m. From 60 m to under 90 m use 5.49 × 1.83 m. Under 60 m use 4.88 × 1.83 m. The limits are chosen. One Kitchener record, "Fischer Park upper", holds six mini fields, so give each sixth two of the smallest goals. Waterloo Park keeps its measured 7.32 × 2.44 m main goals and 5.734 × 1.932 m junior ones.
- **Football uprights.** Only where the record or map says football. Two posts per end centred on the goal line: 5.64 m between posts, crossbar top at 3.05 m, tops at 9.14 m. A soccer goal on the same field stands under them. University Stadium and Warrior Field keep theirs.
- **Hoops.** Two for a full court, one for a half court, practice court or "net only" record. An untyped record gets two when its outline is at least 20 m long, otherwise one. A map count in the `hoops` tag wins. Put the rim centre 1.575 m inside the end line and the post 1.600 m behind the rim centre: 1.219 m of reach plus 0.381 m from board to rim centre. Today's hoops keep their rim centres, 1.569 m inside the line on the park's full court. Only their posts move, from 2.651 m back there and 2.459 m at the four practice hoops.
- **Tennis nets.** One court per 16 m of outline width, rounded, and at least one. Posts stand 6.40 m either side of the centre line. Today's stand at 6.18 m, so the park's six move out by 0.22 m. The net top falls in a straight line from 1.07 m at the posts to 0.914 m at the centre strap.
- **Pickleball nets.** Dedicated courts have fixed posts 6.71 m apart, 0.914 m high, with 0.864 m at the centre. Courts marked on a tennis court have no net of their own. A roll-out net belongs to a session.
- **Dugouts and player benches.** Every diamond gets two, one on each side. A dugout is today's one on the park's eastern diamonds: a roof 9.91 × 2.60 m with its ridge at 2.83 m, six posts, and two benches 3.886 m long, open towards the field. A diamond without a recorded dugout gets the benches with no roof. In Kitchener the 21 diamonds rated A1 or A2 get roofs. That link is chosen. Soccer fields get two open benches of 3.886 m, 2 m outside one touchline and 5 m each side of halfway, chosen.
- **Bleachers.** Waterloo: two at each diamond and one at each field whose record says YES. Kitchener: two at A1 diamonds and one at A1 fields, chosen. New ones have five rows, 4.57 m long.
- **Windscreens.** Only on club courts and where a photograph shows them. Today that is the Waterloo Tennis Club. Panels are 2.843 m high and hang from 0.55 to 3.39 m above ground, as today, on a 3.66 m fence.
- **Cricket.** Each ground has a synthetic strip and two wickets 20.12 m apart. Stumps and bails stand only while people play. The park keeps its strip and two-bay practice net. RBJ Schlegel's protective netting has no known height or line, so it is not drawn.
- **Field signs.** One per bookable field at the outline point nearest a path, 1 m outside the line, plus the number plate on each backstop. Courts get none.

Two fixtures may not overlap, and none may block a path, gate or a chain-link opening. Try the ruled position, then steps of 0.5 m outward to 3 m, then leave it out and report why. Hoops, goals, nets and wickets never move.

### Rims, boards and nets

Treat the rim as a steel ring with an inner radius of 0.2286 m, a rod radius of 0.008 m and its top at 3.05 m, so the rod's centreline radius is 0.2366 m. Collide it as 16 capsules. The board is a solid 0.028 m thick in the fan's outline, 0.381 m behind the ring's centre. Today only the post is solid, the ring's centreline radius is 0.229 m and the board is 0.419 m back.

Every hard fixture gets two static shells. The ball shell accepts only a new solver group, `ball`. The crash shell accepts `solid`, `actor`, `car` and `thrown`, and only it is bound to the damage model, which would otherwise charge a fast ball. Today's barriers in `physics.outdoor` are upright walls that the solver copies for every body, so a shot would stop at an invisible wall instead of the sloping net. Keep them for residents and the camera, hide each from the solver with `replaceWorld`, and let the crash shell stop the player.

The solver takes the lower rebound of two materials, and `hard` is 0.2. Register one material per ball and `surface` overrides against `hard`, `wall` and `road` with the ball's own rebound and friction 0.50, and against `turf` with 0.63 times that rebound and friction 0.80.

Balls pass through people today: the player is a cast capsule, and residents have solver bodies only for throws and falls. Until the equipment owner handles touch, a ball within its radius plus 0.29 m of a person's upright line, up to 1.75 m high, returns 0.1 of its inward speed, chosen.

A made shot is the ball's centre passing down through the rim plane less than 0.2286 m from the ring's centre and then reaching 0.40 m below it. Publish `made` there. A ball that comes up through the ring, or bounces out, publishes nothing. Touching the ring or board publishes `rim` or `board` once per contact.

While a ball that entered this way is 0 to 0.40 m below the plane, a whole net multiplies horizontal velocity by 0.80 each step. When the ball falls faster than 2.0 m/s, the net also removes 15% of the excess each step. A torn net uses 0.85 and 7%. A missing net does nothing. A free throw enters at 4.245 m/s. It leaves after 14 to 16 steps at 2.67 to 2.73 m/s through a whole net, 12 or 13 steps at 3.59 to 3.65 m/s through a torn one and 10 or 11 steps at 5.09 to 5.17 m/s with none. The range depends on when in a step it crosses the plane. It drifts at most 0.16 m sideways in a whole net and 0.19 m in a torn one. The rates are chosen.

Goal, tennis, pickleball and cricket netting stops balls the same way. Along the net's normal, with x the distance pushed in and v the speed, apply a = −(37.35² x + 2 × 0.591 × 37.35 v) as an impulse in `beforeStep`. The net only pushes back, never pulls. Along the net keep friction 0.60. A 30 m/s ball covers 0.25 m in one step, so the push would depend on where the step began. When the next step would cross the net, cut the speed so the ball ends on it, and give the full speed back a step later. A square hit then spends 0.058 s in the net. At 10 m/s it pushes 0.091 m deep and comes back at 1.81 m/s, and at 30 m/s 0.273 m and 5.42 m/s.

The constants are chosen. The push grows with speed to a hard limit of 0.60 m at 66 m/s: cut inward speed so that no step ends deeper. Move the drawn net by the same x at the contact, falling to zero 0.6 m away.

A ball over the net's top cord hits the cord first, as a 0.010 m radius capsule with rebound 0.25. A person cannot pass through any net. They push it 0.10 m and stop.

A goal is the whole ball over the whole line: the ball's centre passes the outer edge of the 0.12 m line by at least its radius, between the posts and under the bar. That is 0.170 m past the line's centre for a soccer ball. Publish `goal` once until the ball is back in play. Posts are capsules of 0.060 m radius.

A wicket is broken when a stump leans more than 5° or a bail comes off, by ball, bat or body. A body counts when a person's 0.29 m capsule overlaps a stump, tested here. Stumps are three 0.019 m radius bodies held by a 6 N m base link and the bails lie loose, chosen.

### Today's practice marks

Keep the park's 22 practice marks with their present prompts, clips and places. In milestone 1 change only the six basketball and six soccer ones. `practice` also serves `park-gym.ts`, `park-tennis.ts` and `west-site.ts`, so real balls are an option that only `parkGames` passes. The ball becomes a real body at the clip's release marker of 0.25 s, with the speed that the present `shot` formula solves. The ball stays where it rolls. Today 2.144 m is how near the player must be. Keep that, and also hide the prompt while no ball is within 2.144 m of the mark, by setting the action point's radius to −1, which `life.ts` skips. An untouched ball returns to its mark after 120 s, once the player can see neither.

Sports-equipment-physics will own ball profiles, but has no code today. Until it is installed, register the soccer ball (0.430 kg, 0.110 m, rebound 0.72) and basketball (0.620 kg, 0.120 m, rebound 0.84) directly with the physics service, with no air drag. Today's drawn balls are 0.113 and 0.122 m, so scale them to match. When it arrives, hand over each ball once with its current position and speed. Picking up, passing and shooting then use its left-click actions, and the old prompts go. Tennis, baseball and volleyball marks stay as they are until milestone 5.

### Sitting

Every place on a bench or bleacher row is a real seat, one per 0.457 m of plank, rounded down. That gives 8 on a 3.886 m bench, 16 in a dugout and 50 on a five-row bleacher. Today a bleacher has five seats in front of one solid box.

Seats use the existing sit action, `site.seat`: E within 1.77 m of a free seat you face and at most 0.79 m above or below, and the same key or movement to stand where you were. Link a row's seats as `left` and `right` for the present sideways shift. Today `life.ts` refuses any seat with a standing or seated resident within 0.494 m, which would block both neighbours at 0.457 m spacing. Add an optional `taken` test to `ActionPoint` that replaces that distance test for these seats. No claim system exists, so this item adds one: one person holds one seat, and if two ask on the same step the lower person ID gets it.

Bleacher rows are 0.59 m deep. The first seat is 0.432 m up and rows rise by 0.200 m. The player's step limit is 0.200 m. Foot planks sit 0.432 m below their seats, at 0, 0.20, 0.40, 0.60 and 0.80 m. Seats stand 0.232 m above the next foot plank, more than one step. So extend the foot planks 0.70 m past the seats at one end as steps, wider than the 0.58 m player. Both ends of all 15 present pieces calculate as clear. `physics.outdoor` shapes are walls that nobody can stand on, so register each plank as a static box with the physics service, and give seated residents their plank's height, because residents walk on terrain only. Bleachers of five or more rows have a guardrail 1.07 m above the top foot plank. The park's surveyed stands keep their seat length, rows and place but take the new heights.

### Seasons and condition

| Fixture | In place |
| --- | --- |
| Tennis and pickleball nets, club windscreens | 1 May to 30 September |
| Movable soccer goals on natural grass | 11 May to 30 September |
| Movable soccer goals on turf | 6 April to 1 November |
| Hoops, posts, dugouts, benches, bleachers, football uprights, permanent goals, signs | all year |

Kitchener's published seasons apply in both cities, because none was found for Waterloo. Change at 07:00 on the first day and the day after the last, once the site is out of the player's sight. A goal is permanent when the record says YES. In Waterloo Park only the junior goals go away.

Stored goals stand in face-to-face pairs, chained, 3 m outside the touchline farther from the nearest path. They keep collision but have no goal line. Outside the net season only the posts stay.

Hoop nets differ by site. Hash the UTF-8 text of `hoopID|net|year` with 32-bit FNV-1a, modulo 100: 0 to 59 is a whole net, 60 to 84 torn and 85 to 99 missing. Goal nets use `goalID|net|year`: 0 to 89 whole and 90 to 99 with a 0.60 m hole that lets a ball through. Shares are chosen. The year changes on 1 May. The park's seven hoops keep whole nets.

### Being hit and repaired

Every part has 100 condition points (CP). The damage model gives min(200, floor(v × √(m / 60))) damage points (DP) for closing speed v and mass m, and none below 0.75 m/s. That is 5v for a 1,500 kg car. It then divides by the part's material profile. Profiles are chosen.

| Fixture | Profile, divisor | CP lost at 20 m/s | At 30 m/s | At zero CP |
| --- | --- | ---: | ---: | --- |
| Soccer goal, bench, cricket cage bay | plastic, 1 | 100 | 100 | frame is bent and out of use |
| Dugout, hoop or net post, bleacher frame | metal, 2 | 50 | 75 | post falls, roof corner sags or frame buckles |
| Football upright | steel, 4 | 25 | 37 | upright leans 20° and stays |

The plastic profile stands for the anchors, as the props spec does for breakaway feet. A goal weighs 120 kg. At 60 DP its four anchors give and it slides as one body. In a square hit at 20 m/s with the solver's rebound of 0.2, the car keeps 18.22 m/s and the goal leaves at 22.22 m/s. A bench is 40 kg. A dugout falls only when three posts are at zero. Register the parts as kind `fixture`. A barrier's `placement` would make them wooden furniture.

People, bats and sports balls do no damage to frames: balls meet the ball shell, and the rest is not sent to the damage model. Climbing follows the climbing owner's rules.

A bent hoop's ring moves with its board. People on a buckled bleacher stand up and its seats close. Sessions skip a site whose goal, plate, net or only hoop is gone. The order appears after 120 h, the municipal delay the fence spec uses, as a `game-clock` participant. No repair crew exists in code. Until one is registered, finish the damage model's `beginRepair` to `finishRepair` steps here, as the part's owner, once nobody can see the site. Never repair with a person within 2 m of the piece.

### Bookings and league evenings

Hold bookings in one table, in Toronto time. Each row has site, date, start, end, league, two teams, evidence and a revision. Rules for any year:

| League | Where | When | Evidence |
| --- | --- | --- | --- |
| Co-ed slo-pitch | Waterloo Park 1 and 2, Hillside, RIM Park | Tuesday and Thursday, 18:30, 20:00 and 21:30, for 16 weeks from the second Tuesday in May | excerpt |
| Co-ed soccer | Budd Park 1, Woodside 1, Bridgeport 1 | Mondays, Tuesdays and Wednesdays, 18:30 and 20:00, from 25, 19 and 20 May 2026 to 31 August | excerpt, end and second start chosen |
| Youth soccer | mid and small bookable fields | Saturday 9:00, 10:00 and 11:00, late May to end of August | estimate |
| Minor ball | other bookable diamonds | Monday and Wednesday 18:00, May to end of June | estimate |
| Cricket | every cricket ground | Saturday and Sunday 10:00 and 14:30, June to end of August, 3.5 h each | estimate |

In 2026 slo-pitch runs from 12 May to 27 August, 32 evenings. Later soccer seasons start in the same weeks. Games last 90 minutes and youth soccer 60. A 21:30 game ends at 22:45, chosen so that the park empties by 23:00. An unlit site is booked only if the game ends by sunset. The audit labels every estimate.

Teams are made of residents of either city whose shift is over and whose `current(id)` activity ends before the game. The population file has 2,493 people, too few for every estimated game at once, so draw rosters, seeded by team ID, only for sites that load. No child body exists, so youth soccer and minor ball use the 230 people aged 13 to 17. Slo-pitch needs 10 a side and asks for 12, soccer 11 and 14, youth soccer 7 and 9, minor ball 9 and 11, cricket 11 and 11. With too few it plays short, down to 8, 7, 5, 7 and 7. Below that the game is off, and whoever came practises for 30 minutes and leaves. A team keeps its people all season.

A game evening:

1. Each person arrives 10 + (hash of `personID|bookingID` mod 16) minutes early, so 10 to 25. They put a bag by their bench and sit or stretch.
2. From 10 minutes before the start pairs throw or pass over 8 to 15 m.
3. At the start the lower team ID takes the field. Spare players sit on their bench.
4. Play runs until the booked end, plus at most 60 s to finish a play.
5. Both teams shake hands within 90 s and the next teams walk on. Everyone is gone 15 minutes later.

Bleachers get 2 + (hash of the booking ID mod 7) watchers, half of them people who know a player.

Call off a game when `rateMmH` is above 2 at 30 minutes before the start or for 10 minutes during play. The Rain setting alone means 3.68 mm/h. Also stop while the weather's `storm` flag is on and for 30 minutes after, because no lightning distance exists. Players wait in a roofed dugout if there is one. A called-off game's people leave within 10 minutes, and it puts a "field closed" tag on that day's booking, readable on the sign. These limits are chosen.

### Play before the sport items exist

Rules and scores belong to `sports-rules` and the `sport-` items. Until one of them registers an adapter for a sport, use the simple play below with the real ball. Decisions run 10 times a second.

- **Slo-pitch and minor ball.** The pitcher lobs the ball to the plate with its top at 3.0 m, at most once every 12 s. The batter hits it at 18 to 32 m/s, −5° to 45° up and within 50° of centre, drawn from the booking's seed and their skill. The nearest fielder throws to first. The runner goes at 5.5 m/s, and whoever touches the base first decides out or safe. After three outs or ten batters the teams swap.
- **Soccer.** The carrier runs for at most 4 s, then passes to the teammate nearest the goal whose line is clear by at least 1.0 m. The nearest opponent closes down and the rest spread towards their own goal. Within 16 m of goal with a clear line the carrier shoots. After a goal or a ball over a line play restarts there within 15 s.
- **Cricket.** Use the present bowling and drive clips with the real ball. Six balls, then change ends. Batters run when the ball is more than 30 m away.
- **Tennis and pickleball.** They serve in turn and rally until the ball bounces twice, stays in the net or lands out.

Every throw, kick and shot is aimed at its target with a launch speed error drawn evenly from ±(1% + 6% × (1 − skill)). Skill runs from 0 to 1. At skill 1 a free throw lands at most 0.109 m off, so it touches the rim or goes in. At skill 0 the limit is 7%, or about 0.78 m.

### Pickup games and joining

Casual groups use courts at any time and fields when nothing is booked. For each site and 2-hour block hash `siteID|date|start hour`, modulo 100, and compare it with the chance here:

| Block starts | 10 | 12 | 14 | 16 | 18 | 20 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Weekday | 10 | 10 | 15 | 45 | 60 | 40 |
| Weekend or holiday | 30 | 35 | 45 | 50 | 50 | 30 |

A group forms when the hash is below the chance. Halve the chance when it feels colder than 12 °C or hotter than 32 °C. Use zero when it feels colder than 5 °C, when rain is above 0.2 mm/h, when snow covers the surface or when a net the sport needs is down. An unlit site ends 20 minutes after sunset. All sites end at 22:45. Group size is 2 + (floor(hash / 100) mod 7), using the full 32-bit hash. Tennis and pickleball use 2 when that is odd and 4 when it is even. All these values are chosen.

At a hoop whoever scores gets the ball back, and whoever gets the rebound shoots within 6 s. At a goal one keeps and the others shoot in turn from 11 to 16 m, and a shooter who misses goes in next. Up to 10 people can use a full court, 6 a half court, 12 a goal, 4 a tennis or pickleball court.

Joining, on a court or field with a free place:

1. Stand within 2.0 m of the lines, outside them, facing the play, for 3 s.
2. At the next loose ball, and at most 20 s later, one person looks over, waves with `crowd.greeting` and asks through `ctx.city.voice.turn` with its subtitle, and no panel opens. The choice is whoever knows you best, or else is nearest.
3. Step inside the lines within 20 s and you are in. The person with the ball passes it to you within 5 s, once you face them and are at least 1.5 m away.
4. Turn away or walk more than 4 m off to say no. They ask again only after 3 minutes.

Handling the ball inside the lines for 3 s without being asked also counts as joining if there is a place. If the group is full, someone says so and play goes on.

You are out when you go 4 m past the lines for 10 s, sit down or get into a vehicle. If you walk off with their ball, they ask for it once it is 8 m from the lines, and after 30 s it is a theft for the ownership system. Hitting someone stops play.

Until sports-equipment-physics is installed, the player's catch and shot use the practice clips above. Milestone 5 supplies the residents' catch, pass, pitch, bat and sprint clips, which do not exist.

### Bodies for people who play

A player can talk only to someone in `crowd.selected`, and nothing today adds people at a field. Use the optional `crowd.guests` hook that [personal-records](personal-records.md) plans, or add it here. It returns extra residents in the form of room patrons, each with an unused numeric ID bound once with the resident model's `alias`. `find` ranks everyone and keeps 43, or 26 on a phone. One slo-pitch game of 24 with 8 watchers fits on desktop only, and two games never fit. Give people on the field rank distance − 9, as walkers get, and watchers their plain distance. Whoever is cut is not drawn but plays on in the session's own data, so drawing never changes a game. They walk in from out of sight with navigation's `guide`, which only walks, and the session takes over at the lines.

### When a booking meets other people

Five minutes before a booked start one player from the booked teams walks to the nearest person using the field and says it is booked. Casual residents leave within 2 minutes. Ask the player once more after 60 s. While the player stands inside the lines, the teams wait beside the field. When they leave, play starts and still ends on time. Ten minutes after the booked start the game is off and both teams leave. Each player who saw it commits one `observation` to the resident model: subject and actor `player`, source the booking ID, channel `sight`, event `booking-blocked`, place the site ID, outcome `game-lost`, no objects. Read each serial and revision just before its commit. Gossip accepts only its own fixed acts, so this does not spread.

If the player comes within 10 m of the ball in a running game for 3 s, play stops and someone shouts. It resumes once they are clear of the lines for 5 s. If somebody takes the game ball, a spare comes out after 60 s.

## States and edge cases

- **Mid-play interruptions.** Losing focus, opening a menu or getting into a car drops the player's place after 10 s of active time.
- **Two people for one place.** The first across the line gets it.
- **Site leaves the streamed area during play.** Freeze the ball and score nothing. The booking runs on, and coming back rebuilds the same people from the same seed. No past shot is invented.
- **Time skip.** Skipping past a game plays none of it. Skipping into a game starts it in progress, with state worked out from the seed and the minute.
- **Reload.** Save damage, moved goals, closures, called-off bookings, the player's joined site and the time it happened. Within 5 minutes of game time after a reload the place is still held. The ball starts at the nearest free spot inside the lines.
- **Unknown save version.** The feature host keeps its bytes, starts with the generated state and writes nothing for this item. Report that changes will not last.
- **Late or missing model.** Keep the present mesh and collision until the new ones are ready, then switch both in one frame. On failure keep the old ones and report it.
- **Closed courts.** Records marked temporarily closed keep their posts, have no nets and hold no sessions. Build the two planned records at RBJ Schlegel Park, whose page calls them open. Ormston Park's stays unbuilt until confirmed, but counts below.
- **Ball stuck.** After 20 s on a roof or board a spare comes out and the first stays there.
- **Sloping ground.** A fixture stands on its lowest foot, and shims or longer posts fill up to 0.30 m. Measure goals and hoops from the ground at mid-line or below the rim. Report a steeper site.
- **A car parked on the field.** It counts as a player in the way.
- **Missing dependencies.** A missing ID in `requires`, or an exception in `setup`, stops every feature and the map. So list only installed features, add those marked "no code yet" below when they land, and catch this item's own setup errors, leaving today's fixtures. Until then attach to today's backstop meshes, and fixtures are solid and never break.

## Interfaces

Put code in `src/things/park-sports-fixtures/`, Blender scripts and the audit in `tools/things/park-sports-fixtures/` and exports in `public/assets/things/park-sports-fixtures/`. Follow [feature-modules](feature-modules.md), with one update call.

### Service

`ctx.get<ParkSports>('park-sports-fixtures')` gives:

- `sites(filter)`, `fixtures(filter)` and `read(id)`: frozen records with pose, size, condition, season state, source and evidence.
- `anchor(id, name)`: named points such as `rim`, `board`, `goalCentre`, `netCentre`, `plate`, `seat/3`, `signFace` and `bagHook`.
- `seat(id)`, `claimSeat(actor, id)` and `releaseSeat(actor)`. A claim returns a receipt or `taken`, `broken` or `outOfReach`.
- `bookings(site, from, until)`, `registerBookings(owner, rows)`, `session(id)` and `join(actor, session)`, `leave(actor, session)`. `join` succeeds only by the movement rules above or when an adapter calls it for a resident.
- `registerPlay(sport, adapter)`. An adapter supplies `start`, `update`, `interrupt`, `finish` and `places`, and receives the site, teams, seats and ball. Adding or removing one takes effect at the next dead ball.
- `observe(kind, listener)`, which throws on an unknown kind and drops a listener that throws, for `made`, `rim`, `board`, `goal`, `netTouched`, `wicketBroken`, `sessionStarted`, `sessionEnded`, `calledOff`, `joined`, `left`, `seatTaken`, `changed` and `repaired`. Each event has a serial, instant, site, fixture, ball, position and actor if known. Deliver events after the physics step, not inside it.
- `coverage(city)` and `stats()` for the audit and the performance check.

Writing calls take an owner, a serial and the expected revision. A repeated serial returns its first receipt, and a stale revision is refused.

### Services this item uses

- **chain-link-fences**, no code yet: `anchor(id, name)` for number plates, padding and windscreens, `openings` for dugout gaps, and `registerRun` for the mesh around dugouts and cricket cages. This item then draws no chain-link run. A windscreen passes the fence its cover of 0.80 and wind load, 0.6 × 25² × 1.3 × 0.80 = 390 N/m² at 25 m/s.
- **placement-data**: accepted rows of the `park-sports-fixtures` family that street-furniture-survey registers. Tools use `readFamily` from `tools/things/placement-data/cli.mjs`. All its candidates are unresolved today, and the feeds miss Kitchener's soccer and miscellaneous layers and Waterloo's field layer. The audit tool reads those three into a dated file, and the game never fetches them.
- **physics-and-ragdoll**: `registerBody`, `material`, `surface`, `replaceWorld`, `beforeStep`, `impulseAt`, `sweep` and `on`. Static bodies are swept every step wherever they are, so register shells only within 60 m of the player or a ball, chosen. It saves only throws, cars and links, so save moved goals here.
- **sports-equipment-physics**, no code yet: `register`, `supplySurface`, `act`, `predict` and `on`.
- **breakable-street-props**, no code yet: `registerProp`, `commitImpact`, `readProp`, `observeProp` and `repairProp`, on top of **damage-model** parts.
- **level-of-detail** `registerPart`, **material-library** `registerFinish` and `bind`, the imported **asset-pipeline** function `loadLevel`, **sign-face-generator** for sign faces, **audio-system** `register` and `start` for real recordings of each contact, and **localized-text-system** for every line.
- **game-clock** `registerSchedule`, `participate` and `calendar`, **sun-moon-ephemeris** for sunset, **environment-state** `current` for rain and storms, **temperature-and-comfort** `current` for how cold it feels, and **resident-model** `get`, `current`, `edge`, `alias`, `serial` and `commit`. Its `members` returns a household, not who is free.
- **events-calendar** can only amend its own dated rows, so weekly bookings live here. If one of its events uses a site, that event wins and the booking is called off.
- **daily-routine-planner**, no code yet: register bookings as activities with travel.

### Files to change

`sportFields` in `park-sports.ts`, called from `park.ts`, stays the entry point. It runs before features start and merges its meshes into shared cells. So put each replaced fixture in its own group with its barriers, which this item can hide. To put a goal away, set its barriers' `top` to −Infinity, as `arts-furniture.ts` does. Replace the bodies of `goal`, `rim`, `fanBackboard`, `easternBasket`, `hoops`, `windscreen` and the net part of `tennisClub`. Keep field markings, lamps and clay, which other items own. In `park-ballparks.ts` replace `clubBench` and the backstop number plate and keep `diamondPaint`. Also add the seat test in `life.ts` and `actions.ts`, `guests` in `crowd.ts` and the QA getter in `main.ts`. `park-gym.ts` also draws `rim` and keeps today's mesh. `west-site.ts` also draws `fanBackboard`, and its two hoops take the new kit. In `park-kit.ts` replace `bleachers` behind its present signature, and leave `bench`, `picnicTable` and `parkSign`. In `park-cricket.ts` replace the stumps and bails.

Keep `Netting.panel`, `mount` and the woven material for goal nets, cricket roofs and the bike cage. `park-stadium.ts` and `field.ts` keep their stadiums and take the shared parts. `park-games.ts` keeps `plays`, `shot` and `practice`. `park-plan.ts` keeps every export.

Delete no file. Many modules import `park-kit` and `park-plan`, so run a full type check. Keep these passing: `park`, `park-lights`, `park-cricket`, `park-stadium`, `park-dogs`, `dog-walk`, `creek-deck`, `sun-moon-ephemeris`, `aerial-park` and `west-volleyball`, which import these files, and `park-clubs`, `approach` and `city-wmrc`. Also keep `tools/park.mjs`, `park-audit.mjs`, `park-assets.mjs` and `park-lake.mjs`, and the readers in `tools/things/` and `tools/world/findings/`. `park.test.mjs` builds the site without features, so its solid junior goals stay true. Test December in this item's own tests.

### Items that use this one

None of these is built. `sport-pickup-basketball`, `sport-soccer`, `sport-tennis`, `sport-pickleball`, `sport-slow-pitch` and `sport-ultimate-frisbee` register play. `sports-rules` counts from `made`, `goal` and `wicketBroken`. `job-sports-referee` takes the referee place. `sport-rec-leagues` and `comp-rec-league-playoffs` replace bookings and raise the number of watchers. `sport-watch-kids-games` adds folding chairs. `amateur-athletes-and-teams` supplies rosters, `ball-and-court-sports-actions` clips and `public-courts-and-greens` surfaces. `sports-field-floodlights` lights a site from 15 minutes before a booked start after sunset until 10 minutes after its end.

## Coverage

Waterloo's records are 55 fields, 47 diamonds, 5 basketball and 18 tennis courts, and Kitchener's are 119, 95, 54 and 47. The layout rules give these totals for them, recomputed by script on 24 December 2026:

| Fixture | Waterloo | Kitchener |
| --- | ---: | ---: |
| Soccer goals | 110 | 248 |
| Roofed or recorded dugouts | 34 | 42 |
| Open player benches, as sites for one team | 170 | 386 |
| Bleachers | 44 | 51 |
| Hoops | 8 | 83 |
| Tennis nets | 18 | 48 |
| Cricket grounds | 2 | 0 |

Kitchener's 248 goals are 118 × 2 + 12. Its 83 hoops are 27 × 2 + 11 half + 11 practice + 1 net only + 2 on a multi-purpose pad + 4 untyped. Its 48 tennis nets leave out the Highland Courts practice wall and count two double courts.

The survey's OpenStreetMap snapshot of 19 December 2026 has more pitches that no city record matches within 15 m: 56 goals, 45 hoops, 54 tennis nets and 17 pickleball nets in Waterloo, and 36, 28, 13 and 13 in Kitchener. With the city records that is 450 goals and 164 hoops, including stadium fields that other items own. Private pitches hold no public pickup games.

Football uprights: the map marks six fields in Waterloo and four in Kitchener. Other items own three, which leaves seven.

Cricket: Waterloo's page names Waterloo Park, Piller's and Laurel Creek, and its layer has two outlines. Kitchener's names Kiwanis, Laurentian, RBJ Schlegel and Resurrection, and the map has one. Find the others on aerial photographs or leave them as named leads.

Bookable signs: Kitchener marks 60 diamonds and 48 fields bookable. In Waterloo use the 23 diamonds and 38 fields listed as parks and both cricket grounds: 63 against Kitchener's 108.

Today's map holds 7 hoops, 6 soccer goals, 6 tennis nets, 4 pairs of team benches, 14 bleachers and a two-row player bench, 1 cricket ground and 1 practice net in Waterloo Park. The eastern half-court hoop at (960.0, 316.8) lies outside the walkable edge and keeps its simple mesh. The west campus court has 2 more hoops. Preview the rest on isolated pages until the map grows.

The audit prints one table per city: each source ID once, with fixtures, estimates, leads and rejections.

## Art direction

Match the finish of the approved blue-capped hydrant and STOP sign. Model every hard part in Blender from a script and export GLB, down to the rim's net hooks and the tennis post's winder.

Keep today's colours: goals off-white #e6e5de, rims orange #d3632f, dugout roof red #983936, aluminium planks #c4c8ca. Kitchener roofs are dark green #2f4a3a, chosen until photographs settle it.

Rims lose paint in front, boards have grey ball marks, goal posts are scuffed below 0.5 m and nets fray at the pegs.

Nets are flat sheets with a cut-out texture and a normal layer: 0.10 m squares for goals, 0.045 m for tennis, pickleball and cricket. Hoop nets are real tubes. The windscreen is a woven green #209071 with the present white "HEAD" lettering, tied every 0.30 m, and ripples by 0.05 m in a 10 m/s wind.

Signs are 0.61 × 0.91 m aluminium on one post, face centre at 1.6 m, size chosen. Waterloo's is the navy of the present park sign, Kitchener's green #1f5c45, chosen. The printed face has the field name, "Permit required", "To book, contact the City of Waterloo" or "of Kitchener", and the by-law hours in Waterloo. This wording comes from the cities' rules until a photograph replaces it.

Triangles at L0, L1 and L2, all chosen:

- Goal with net 1,800, 500, 80. Hoop with net 2,600, 700, 120. Dugout 3,000, 800, 140.
- Player bench 500, 140, 24. Five-row bleacher 1,600, 500, 90. Tennis or pickleball net 700, 200, 30.
- Wickets, both ends 900, 200, 24. Sign 120, 60, 12.

A lower level may be used only when its picture matches L0 within one code value per colour channel, as the level-of-detail service proves. The densest place in the records, around 43.4853 N, 80.4925 W, has within the 211 m unload distance 18 goals, 2 dugouts, 18 player benches, 9 bleachers and 8 nets. At L0 that is 32,400 + 6,000 + 9,000 + 14,400 + 5,600 = 67,400 triangles. Allow 70,000 with 20 signs, and the same again for all shadow passes. Use at most 12 main-view and 6 shadow draws through shared instances.

Textures: three net and fabric patterns with a cover and a normal layer at 512 × 512, and one 1024 × 1024 sign atlas, at one byte per pixel. With mipmaps that is (6 × 262,144 + 1,048,576) × 4 / 3 = 3.50 MB.

Updates take at most 1 ms at the 95th percentile on the build Mac with two league games and one pickup group running, not counting the crowd's own animation. A site with nobody on it costs nothing per frame beyond its shells. All limits are chosen and not measured. Before adding shells everywhere, milestone 1 measures a physics step with 0 and with 300 extra static bodies.

## Milestones

```json
[
  {
    "title": "Hoops and goals that the ball really hits",
    "goal": "Build the hoop and soccer goal kits, replace the ones in Waterloo Park, and make rims, boards, posts and nets answer a physical ball so that a made shot or goal comes only from where the ball went."
  },
  {
    "title": "Court nets, windscreens, cricket, uprights and signs",
    "goal": "Add tennis and pickleball nets, club windscreens, wickets that break, football uprights and both cities' field signs at the correct sizes, and refit the park's courts and cricket ground."
  },
  {
    "title": "Dugouts, player benches and bleachers people use",
    "goal": "Replace the team benches, dugouts and bleachers with ones whose every seat can be used, whose rows can be climbed, and which fit the chain-link backstops."
  },
  {
    "title": "Seasons, wear, damage and saving",
    "goal": "Put nets and movable goals away on the cities' dates, vary net condition by site, let cars move or break fixtures, and keep every change through a reload until a crew repairs it."
  },
  {
    "title": "League evenings and pickup games",
    "goal": "Fill fields from a dated booking table with teams that arrive, warm up, play, swap and leave, and let the player join a pickup group by standing at the side and stepping on when asked."
  },
  {
    "title": "Both cities, full audit and performance",
    "goal": "Place every supported fixture in Waterloo and Kitchener, account for each source record once, and prove image match, streaming and cost at the densest places."
  }
]
```

## Acceptance checks

### Setup for every check

No check has been run, because nothing here is built. Positions, floors, standing room, camera angles, sunsets, hashes and ball paths were computed with Node from the project's code and data. No place was seen in the game. The park, its marks, the present fixtures and the harness exist today. The milestone named in each check delivers the rest.

Use the capture harness with `?qa` at 1280 × 720, `seed` 17 and `sky` Clear. Set `when` to `2026-07-14T18:10:00-04:00`, a Tuesday, unless a check says otherwise. A pose is east, south, yaw and pitch. Other positions are metres east, up and south. Fixed cameras have a 56° vertical view and take a position and [yaw, pitch], where positive pitch looks down. Register one capture adapter, `park-sports-fixtures`, that takes site, condition, season and session, places residents, and holds other residents and traffic still in milestones 1 to 4. Add a `walk.parkSports` getter with `launch`, `events` and `stats`. A capture lasts at most one hour. A page reload loses fixtures, so drive reload checks from a browser script. The harness replaces the browser's clocks, so take timings outside it. Pin other rain rates with `replacePins`.

- **H**, basketball court, 5 m from the south-east hoop: 733.704, 441.169, yaw −1.0448, pitch −0.20, floor −4.880. Wide: (737.023, 0.947, 457.743), [0.1672, 0.2480].
- **G**, penalty spot of the main pitch: 615.688, 193.722, yaw −2.2328, pitch 0.05, floor −2.584. Wide: (591.148, 4.381, 207.561), [−1.3609, 0.1722].
- **J**, junior pitch: 235.022, 486.627, yaw 1.9978, pitch 0.05, floor −2.149.
- **N**, tennis baseline: 926.076, 120.327, yaw 0.4430, pitch 0.05, floor 3.860. Wide: (938.326, 10.860, 122.816), [0.9067, 0.2621].
- **D**, dugout of the eastern diamond 3, across the foul-line fence: 778.350, 185.500, yaw −2.3763, pitch 0.05, floor 0.182. Wide: (772.0, 7.15, 176.0), [−2.4919, 0.3303]. Walk in by the fence opening at (778.05, 191.64) and along the dugout's front, 12 m in all.
- **B**, step end of the same diamond's bleacher, outside the backstop: 778.249, 194.149, yaw −2.3702, pitch 0.05, floor 0.172. The backstop behind pulls the camera in to 1.70 m.
- **W**, cricket: 1090.532, 161.564, yaw 0.4470, pitch 0.08, floor −1.678. Wide: (1103.082, 5.250, 159.984), [1.4333, 0.4468], on the wicket at (1088.829, −1.643, 158.012).
- **L**, slo-pitch diamond 1: 614.500, 474.000, yaw 3.0892, pitch 0.05, floor −2.855. Wide: (614.0, 6.36, 498.0), [−0.0697, 0.2125].
- **T**, an isolated flat physics scene that milestone 1 builds, with one fixture at the origin.

### Hoops and goals

1. Milestone 1 at H measures the fixture. The rim top is 3.05 ± 0.005 m above the floor at (738.028, −1.830, 438.659), the inner radius is 0.2286 ± 0.001 m and the board is 0.381 ± 0.005 m behind the ring's centre. From a fixed eye 5 m away and level with the ring, the ring's centreline spans 677.06 × 0.4732 / 5 = 64.1 ± 2 pixels. Capture H, near and wide.
2. Milestone 1 launches a basketball with no drag from (734.291, −2.979, 440.828) towards the hoop at 3.9935 m/s along the ground and 6.3691 m/s up. Its centre crosses the rim plane 1.082 ± 0.009 s later, at 46.8° and 4.245 m/s, without touching steel. `made` comes 14 to 16 steps after that, at 2.70 ± 0.05 m/s and less than 0.17 m sideways of the ring's centre. With a missing net it takes 10 or 11 steps. Expect exactly one `made` and no `rim`. Capture the net at the crossing, 0.07 s and 0.30 s later.
3. Milestone 1 repeats it with both speeds multiplied by 0.98. The ball comes down 0.214 m short and hits the front of the ring. Expect `rim` first, and `made` only if the ball then leaves below the net. Throw a ball up through the ring and expect no `made`. Put a resident in a ball's path and expect it to stop on them.
4. Milestone 1 presses E at the free-throw mark from 732.605, 441.807, yaw −1.0448, then at the penalty mark from 614.112, 192.493, yaw −2.2328, where today's prompts already appear. The basketball leaves the hands at 0.25 s and crosses the rim at 1.332 ± 0.017 s. The soccer ball starts at 14.98 m/s along the pitch and gives one `goal` at 0.996 ± 0.017 s. Move 6 m away and come back before 120 s. The ball is where it stopped, and the mark has no prompt if the ball is more than 2.144 m from it.
5. Milestone 1 at T fires a soccer ball square at a flat net. At 10 m/s expect a 0.091 ± 0.005 m push and 1.81 ± 0.10 m/s back. At 30 m/s expect 0.273 ± 0.010 m and 5.42 ± 0.20 m/s. Both leave after 7 steps from each of 10 start distances 0.02 m apart. The drawn net and the ball touch within 0.01 m at the deepest point. At 70 m/s the push stops at 0.60 m and the ball does not get through.
6. Milestone 1 at G shoots three balls: one at a post's centre, one whose centre ends 0.169 m past the line's centre, and one that ends 0.171 m past it. Expect a rebound, no goal and one goal. Hold W from G for 8 s. The player stops at the net's back frame, about 12.6 m on. Capture G, near and wide.
7. Milestone 1 compares forced L0 with automatic detail at H, G, J and their wide views, and at T from 25, 27, 59, 61, 181 and 183 m, in Clear, Rain and at 21:00. No red, green or blue value differs by more than 1 of 255. During a 0.5 m/s sideways camera move, mean net cover changes by less than 0.002 from frame to frame over 120 frames.

### Nets, cricket and signs

8. Milestone 2 at N measures the six nets. Posts are 12.80 ± 0.01 m apart, 1.07 m high and the centre strap is 0.914 m, each within 0.005 m. A tennis ball fired at 20 m/s, 0.80 m high at the centre, stays on its side. One whose centre passes 0.95 m high goes over. One at 0.93 m touches the cord. Pickleball at T measures 6.71, 0.914 and 0.864 m. Capture N and its wide view with the windscreen and its lettering readable.
9. Milestone 2 at W forces a cricket session and rolls a cricket ball at 5 m/s into the middle stump. At least one bail leaves and `wicketBroken` appears once. A ball passing 0.02 m outside the off stump breaks nothing. The wickets are 20.12 ± 0.01 m apart and 0.711 ± 0.005 m high. Capture W and its wide view. End the session and expect a bare strip.
10. Milestone 2 at T measures the uprights at 5.64, 3.05 and 9.14 m within 0.01 m, alone and with a soccer goal beneath. At 3 m a person who has not seen either city's sign reads all of it, and it matches the site's record.

### Seats

11. Milestone 3 at D finds two benches with 8 seats each, a roof 9.91 m long with its ridge at 2.83 ± 0.01 m, and no chain-link run drawn twice. Fill 15 seats with adapter residents, walk in by the opening, press E at the last seat, between two people, sit and stand. Fill it and ask again: `taken`. The player ends on clear ground. Capture D and its wide view full and empty.
12. Milestone 3 starts at B. Hold W up the end steps to the top row and sit. The surveyed stand has four rows and floor(4.55 / 0.457) = 9 places per row, so 36 seats, with tops at 0.432, 0.632, 0.832 and 1.032 m within 0.005 m. Two actors claim one seat on the same step and the lower ID wins. From the top row the infield shows through the backstop mesh. Capture B from the ground and from the top seat.

### Seasons, damage and saving

13. Milestone 4 stays out of sight and uses the game clock's `skip` from 30 September 2026 12:00 to 1 October 12:00. At N only posts remain. At J both goals stand chained 3 m outside the touchline, clear of paths. At G both goals still stand. Repeat with J in view and expect no change until the player leaves. Set 24 December with snow and expect hoops with nets and no sessions. Capture J in July and December.
14. Milestone 4 hashes hoop IDs `test/0` to `test/99` for 2026. An independent FNV-1a function agrees on all 100, with 55 whole, 25 torn and 20 missing. At H all nets are whole. Whole, torn and missing nets look different side by side at T from 4 m.
15. Milestone 4 needs breakable-street-props for this check and the next. At T drive a 1,500 kg block at 11.99 m/s square into a goal: 59 DP, 41 CP left, no movement. At 12.00 m/s: 60 DP, and it slides. At 20 m/s it is at zero CP. Momentum along the hit stays 30,000 ± 150 kg m/s, and without spin the goal leaves at 22.22 ± 0.10 and the block at 18.22 ± 0.05 m/s. A hoop post or dugout post loses 50 CP at 20 m/s and fails on the second such hit. A dugout sags after one post and falls after three. Twenty kicks and bat hits leave 100 CP.
16. Milestone 4 slides the junior goal at J by 2 m, saves, reloads and returns. It is in the same place within 0.01 m, with one collision. Skip 119 h 59 min and expect no repair order, then 1 min more and expect one. Stand 1.5 m from the goal and the repair waits. Leave and the goal returns to its line. Load a save with version 99 and expect its bytes unchanged and a report that changes will not last.

### Leagues and pickup

17. Milestone 5 starts at L at 18:00 on 14 July 2026. By 18:20 every player has arrived, each 10 to 25 minutes early, 24 in all, with bags at the right benches. Play starts at 18:30 ± 5 s. The teams swap after three outs or ten batters. At 20:00 the play ends within 60 s, hands are shaken within 90 s and the next teams take the field. Use captures that start at 18:00, 19:30 and 22:15. By 23:00 no player is left inside the park. At most 43 people are drawn, and a second run with the phone limit of 26 gives the same outs. Capture L and its wide view at 18:15, 18:45 and 20:01.
18. Milestone 5 checks dates only. For 2026 it returns 32 slo-pitch evenings from 12 May to 27 August, starts in 2027 on 11 May and in 2028 on 9 May. An 18:30 game on an unlit site is allowed on 27 August, with sunset at 20:06, and refused on 31 August, with sunset at 19:59. Soccer appears on no Thursday. Every estimated row is labelled.
19. Milestone 5 starts at 734.200, 450.889, yaw 0.5260, floor −4.880, beside the basketball court at 18:10. The site ID is `waterloo-park/basketball`. Its 18:00 block hashes to 22, below 60, so there are 5 people. The 16:00 block gives 60, so nobody is there at 16:10. Stand still. Somebody asks between 3 s and 23 s. Hold W to step to 732.365, 447.728, about 3.7 m, which takes about 2 s. A pass comes within 5 s. Take a shot, rebound another and talk to one of them in the ordinary conversation. Walk off. Nobody loses regard, and no score or join prompt appears. Capture this pose and H's wide view.
20. Milestone 5 repeats it and declines by walking away. Nobody asks again for 3 minutes. Fill the court to 10 and expect a "we're full" line and no place. Carry the ball 8 m from the lines and expect a request, then a theft report 30 s later. Solve 200 shots each at skill 0, 0.5 and 1. The share made rises with skill.
21. Milestone 5 at diamond 1 has the player stand on the pitcher's spot from 18:20. Someone asks at 18:25 and again 60 s later. Leave at 18:36 and play starts, still ending at 20:00. In a second run stay. At 18:40 the game is off, both teams leave, each witness has one `booking-blocked` memory and nobody calls the police. In a third run pin `rateMmH` 3 at 18:00 and expect the game called off, and at 1 played.
22. Milestone 5 registers a test adapter for basketball while the simple game runs. It takes over at the next dead ball with the same people and ball. Remove it and simple play returns. Reload during a game and return within 5 minutes to the same booking, teams and place.

### Both cities and cost

23. Milestone 6 runs the audit on the dated records. It returns every number under Coverage, including 110 + 248 = 358 goals and 8 + 83 = 91 hoops from city records. Each source ID appears once. Remove one record and duplicate another in test copies for exactly one named error each. Every cricket ground's position has a source.
24. Milestone 6 previews four Kitchener sites, each at player height, wide and with one broken fixture: Woodside turf 1, a Budd Park A1 diamond, Vanier Park's pad with two hoops and the double tennis court at Stamson Park. Each matches the city's [2025 aerial photograph](https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2025_Aerial_Imagery/MapServer) within 1 m.
25. Milestone 6 previews the densest place, around 43.4853 N, 80.4925 W, with two league games and one pickup group, drawing as many people as the crowd allows. Turn a camera through a full circle at 12 m height. Require at most 70,000 main and 70,000 shadow triangles, 12 main and 6 shadow draws and 3.50 MB of textures from this item. Outside the harness, time 120 updates in each of three runs. The median of their rank 114 times is at most 1 ms. Leave and return 20 times and expect equal bodies, listeners, draws and bytes. Repeat check 7's pixel test.

## Out of scope

- Chain-link mesh, backstops, court and outfield fences: `chain-link-fences`.
- Surfaces, lines, clay and turf: `public-courts-and-greens` and `campus-and-park-turf`. Floodlights: `sports-field-floodlights`.
- Ball flight, throwing, kicking, bats and rackets: `sports-equipment-physics` and `ball-and-court-sports-actions`.
- Rules, scores, standings, playoffs, referees and full play for each sport: the items named above.
- Horseshoes, lawn bowling, table tennis, sand volleyball, disc golf, batting cages, ordinary benches, picnic tables, stadiums, gyms and arenas.
