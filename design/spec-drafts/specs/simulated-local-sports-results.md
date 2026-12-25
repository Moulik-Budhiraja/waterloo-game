# Simulated results for local teams

## Summary

The Kitchener Rangers, Waterloo Warriors, Laurier Golden Hawks, Kitchener Panthers, KW Titans, Waterloo Siskins and Kitchener Kodiaks play their seasons in the background while the player does other things. Their games fall on their real published dates wherever a schedule exists, and every game gets a simulated score, a goal by goal script and a final whistle at a definite minute. The rest of each league plays too, so the standings, streaks and playoff races add up. One service holds every result, and radio, TV, the phone, newspapers and residents all read from it, so they never disagree. A game the player attends is that same game. The item draws nothing itself, but residents who follow a team get one line of talk.

## References

All pages were read on 24 December 2026. Real results only calibrate the model and set team strengths. The game never shows a real result or athlete's name.

### Schedules and standings

- [Kitchener Rangers schedule, OurSports Central](https://www.oursportscentral.com/services/schedule/kitchener-rangers/t-1307), season 2026-27: 34 home and 34 away games. Take the dates. The home dates equal `src/things/events-calendar/rangers.ts`.
- [2026-27 OHL season, Wikipedia](https://en.wikipedia.org/wiki/2026%E2%80%9327_OHL_season): 20 teams, 68 games each, 17 September 2026 to 21 March 2027. Take the divisions and the goals for and against on 20 December 2026.
- [2025-26 OHL season, Wikipedia](https://en.wikipedia.org/wiki/2025%E2%80%9326_OHL_season): 6.78 goals a game over 680 games, 11.9 per cent of games decided in overtime and 7.8 per cent in a shootout. These are the calibration targets.
- [OHL playoff format](https://chl.ca/ohl/ohl-playoff-format/), read through a search excerpt: eight teams a conference, the two division leaders ranked first and second, re-seeding after each round, and every series best of seven.
- [Home advantage in Major Junior A hockey, Journal of Applied Sport Psychology](https://www.tandfonline.com/doi/abs/10.1080/10413209908402954), 1999, read through a search excerpt: a home winning share of 58.7 per cent. Take 58 per cent.
- [2026 CBL official schedule](https://cbl.ca/documents/2026_CBL_Official_Schedule.pdf), dated 20 December 2025: 216 games, with each of the 72 ordered pairs of teams meeting three times. Take every row.
- [2026 Canadian Baseball League season, Wikipedia](https://en.wikipedia.org/wiki/2026_Canadian_Baseball_League_season): final records and the playoff format. The Panthers finished 16-32. One game, between Toronto and Chatham-Kent, was never made up.
- [CEBL 2027 schedule release](https://www.cebl.ca/bigger-earlier-broader-cebl-unveils-2027-schedule-with-tip-off-set-for-april-21): 11 teams, 24 games each, 21 April to 1 August 2027, with the KW Titans at the Kitchener Memorial Auditorium. Three teams a conference reach the playoffs.
- [2026 CEBL season, Wikipedia](https://en.wikipedia.org/wiki/2026_CEBL_season): points for and against for ten teams, 92.66 a side per game.
- [CEBL Target Score Ending](https://www.cebl.ca/everything-is-different-five-seasons-later-target-score-endings-remain-as-complex-as-ever): late in the game the clock goes off, and the first team to reach the leader's score plus nine wins, with no overtime.
- [2025-26 GOHL season, Wikipedia](https://en.wikipedia.org/wiki/2025%E2%80%9326_GOHL_season): 23 teams, 50 games each, 3.573 goals a side, 54 overtime losses and 10 ties in 575 games. Woodstock joined for 2026-27.
- [Siskins schedule page](https://www.siskinshockey.ca/stats/schedule): its data did not load, so the six games below come from search excerpts.
- [OJLL arena rankings, Stadium Journey](https://www.stadiumjourney.com/stadiums/stadium-journey-s-ojll-rankings-2026), 23 August 2026: the 12 junior lacrosse teams. The Kodiaks play in the Kinsmen Arena at the Auditorium. A search excerpt gives them 14 wins, 9 losses, 10.35 goals for and 9.26 against per game in 2026.

### How the city should talk about it

From Grand Theft Auto V and Red Dead Redemption 2, named on the direction page, take only that news follows the event and that people repeat it in their own words. No footage was timed, because this item has no action with a contact and a recovery.

### What the project has now

- `src/things/events-calendar/` has the 34 Rangers home games, 132 Warriors and 117 Golden Hawks home rows. It knows when a crowd arrives but no scores. Keep it unchanged.
- `design/specs/sports-rules.md` is not built. It will own varsity and campus match play. This item simulates varsity results itself until then.
- `src/` and `tools/` have no code for the Panthers, Titans, Siskins or Kodiaks, so nothing is replaced or deleted.
- The scoreboards in `src/city-wmrc-arena.ts` and `src/park-stadium.ts` count only the player's own practice shots. Keep them.
- The playable world ends about 1,300 m from the origin (`insideWorld` in `src/geo.ts`). The Auditorium, about 6 km away, cannot be visited yet.
- The "KW Kodiaks lacrosse" the wishlist places in Waterloo was a senior team that left after 2015. The junior Kodiaks play in Kitchener.

## Player experience

The player drives home on a Friday in November. At 9:33 p.m. the Rangers win across town. At 10 p.m. the radio says that they beat Windsor 6-5 in overtime. The phone and the bar's TV show Kitchener 6, Windsor 5 (OT). A regular says it was a nervous one. The next morning's paper prints the same score and a table in which Kitchener has two more points.

At 9 p.m. nobody knew the final. The TV showed Kitchener leading 4-3 in the third period, and a resident asked about the game said it was still on.

Once the map reaches the Auditorium and `sport-watch-kitchener-rangers` stages the game, the goals happen in front of the player at the same minutes, and the next day a fan who was there too mentions it. Until then the player can attend varsity and Siskins games inside today's map. Over a season these make a record, such as 5 wins and 2 losses.

In a good version scores suit each sport, good teams usually win, and a losing streak makes people grumble for days. In a bad version the radio and the TV give different scores, a final is reported during the second period, a win leaves the points unmoved, last week's score changes after a reload, or residents all recite one sentence.

The only thing the player does is ask a resident about the game, through the existing talk menu.

## Behaviour and numbers

### Teams and leagues

| Team key | League key | Sport | First season simulated | Games | Schedule source |
|---|---|---|---|---|---|
| `rangers` | `ohl` | hockey | 2026-27 | 68 | all 68 published |
| `panthers` | `cbl` | baseball | 2026 | 48 | all 48 published |
| `titans` | `cebl` | basketball | 2027 | 24 | 18 found, 6 estimated |
| `siskins` | `gohl` | hockey | 2026-27 | 50 | 6 found, 44 estimated |
| `kodiaks` | `ojll` | box lacrosse | 2027 | 22 | all estimated |
| `warriors`, `golden-hawks` | `oua` | varsity sports | 2026-27 | calendar rows | events-calendar |

Before a team's first season, queries return an empty list. The Kodiaks' 22 games are chosen as two against each of the other 11 teams.

A match ID is `league.date.home.away`, with the slugs in the tables below, for example `ohl.2026-11-27.kitchener.windsor`. A second game on the same day between the same teams adds `.2`. The ID keeps the original date when a game is postponed. Varsity matches use the `sports-rules` ID, which is the calendar fixture ID and the date.

Every fixture has a `status`. `confirmed` means the date came from a source above. `estimated` means the generator or the season projection made it. Outlets may preview an estimated game, but must not print its date as a published fact.

### Published rows

These rows are data for `fixtures.ts`. "v" is a home game and "at" an away game. Dates are month and day.

Rangers home games come from `home` in `rangers.ts`, at 19:00, or 14:00 on Sundays, exactly as `programmes.ts` starts them. Rangers away games are:

```text
2026: 09-19,owen-sound 09-26,erie 10-04,guelph 10-07,flint 10-09,soo 10-10,saginaw
10-18,oshawa 10-25,guelph 11-07,owen-sound 11-12,erie,11:00 11-18,sudbury 11-20,north-bay
11-21,barrie 11-25,windsor 11-28,london 12-05,windsor 12-19,guelph
2027: 01-02,soo,19:07 01-03,flint,16:00 01-09,saginaw,19:05 01-13,sarnia,19:05
01-23,niagara,19:00 01-27,guelph,18:37 02-03,london,19:00 02-12,kingston,19:05
02-13,ottawa,15:00 02-15,peterborough,14:05 02-24,brantford,19:00 02-27,owen-sound,19:00
03-03,london,19:00 03-07,sarnia,14:05 03-13,erie,18:00 03-17,brampton,12:30 03-20,owen-sound,19:00
```

A row without a time starts at 19:00, or 14:00 on a Sunday (chosen, to match the home rule).

Panthers games in 2026 are:

```text
05-10,at,toronto,14:00 05-15,at,hamilton,19:35 05-17,v,chatham-kent,14:05 05-21,v,london,19:05
05-23,at,barrie,16:08 05-24,v,welland,14:05 05-28,v,london,19:05 05-29,at,chatham-kent,19:35
05-30,at,guelph,14:00 05-31,v,hamilton,14:05 06-04,v,hamilton,19:05 06-05,at,london,19:05
06-07,v,chatham-kent,14:05 06-12,v,toronto,19:05 06-13,at,guelph,14:00 06-14,v,guelph,14:05
06-18,v,brantford,19:05 06-19,at,london,19:05 06-21,v,barrie,14:05 06-26,at,hamilton,19:35
06-27,at,welland,18:05 07-01,v,guelph,14:05 07-03,v,brantford,19:05 07-04,at,brantford,14:00
07-09,v,brantford,19:05 07-10,at,chatham-kent,19:35 07-16,v,hamilton,19:05 07-17,at,toronto,19:30
07-19,at,brantford,14:00 07-23,v,toronto,19:05 07-24,at,hamilton,19:35 07-25,at,barrie,16:08
07-26,v,welland,17:05 07-30,at,welland,19:05 07-31,at,london,19:05 08-01,at,guelph,19:05
08-04,at,chatham-kent,19:35 08-06,v,guelph,19:05 08-08,at,barrie,16:08 08-09,v,barrie,14:05
08-13,v,toronto,19:05 08-15,at,welland,18:05 08-16,v,barrie,14:05 08-20,v,welland,19:05
08-23,v,chatham-kent,14:05 08-27,v,london,19:05 08-28,at,toronto,19:30 08-29,at,brantford,14:00
```

The other 168 CBL games come from the same PDF through `tools/things/simulated-local-sports-results/cbl.mjs`. The text streams are Flate compressed, each four-digit hexadecimal glyph code plus 29 is the character code, and text within 5 points of height forms a row. Two rows lack a name and are fixed by the count of three meetings: game 15 is Guelph at London on 22 May at 19:05, and game 23 is Welland at Guelph on 26 May at 19:05. The importer fails unless it has 216 rows and all 72 ordered pairs three times. If the PDF is offline, the generator makes the other 168, marked `estimated`.

Titans games found for 2027 are:

```text
04-24,v,ottawa,16:00 04-29,v,scarborough,19:00 05-08,v,vancouver,16:00 05-15,v,calgary,16:00
05-20,v,niagara,19:00 05-27,v,saskatoon,19:00 06-04,at,scarborough 06-14,at,brampton
06-18,at,edmonton,21:00 06-19,at,edmonton 06-24,at,ottawa,19:00 06-27,v,montreal,16:00
07-02,v,brampton,19:00 07-12,at,scarborough 07-14,at,winnipeg,20:00 07-16,at,vancouver,22:00
07-24,at,brampton 07-25,v,montreal,16:00
```

All times are Toronto times. The Vancouver game, listed as 7 p.m., is read as local time, which is 22:00 here (chosen). Rows without a time start at 19:00.

Siskins games found for 2026-27 are 11-29 v hamilton, 12-16 at fort-erie, 12-18 at st-catharines, 12-20 v brantford, 01-03 v brantford and 01-10 v st-catharines, all at 19:00.

### Team strength

Each team has an attack value `a` and a defence value `d`. They are natural logarithms, so 0 is average, a higher `a` scores more and a higher `d` concedes more. For teams with goals or points data:

```text
a = clamp(0.7 × ln(for ÷ games ÷ leagueMean), −0.6, 0.6)
d = clamp(0.7 × ln(against ÷ games ÷ leagueMean), −0.6, 0.6)
```

The factor 0.7 is chosen, because a partial season exaggerates real differences. The league means are 3.451 for the OHL, 3.573 for the GOHL, 92.66 for the CEBL and 9.8 for the OJLL.

The OHL inputs are games, goals for and goals against on 20 December 2026. The letters give the conference and division.

```text
kingston,E-East,35,147,115 sudbury,E-Central,34,130,98 peterborough,E-East,35,131,112
brantford,E-East,34,127,103 niagara,E-Central,34,113,137 north-bay,E-Central,33,121,118
ottawa,E-East,33,93,119 barrie,E-Central,36,89,137 oshawa,E-East,34,93,132
brampton,E-Central,34,91,137 guelph,W-Midwest,34,147,100 windsor,W-West,35,128,98
kitchener,W-Midwest,34,125,92 soo,W-West,36,123,124 flint,W-West,33,125,104
london,W-Midwest,33,119,115 erie,W-Midwest,34,116,126 saginaw,W-West,34,122,127
owen-sound,W-Midwest,34,99,134 sarnia,W-West,36,125,145
```

The GOHL inputs are the 2025-26 totals over 50 games.

```text
West: chatham,243,146 elmira,233,139 st-marys,209,120 stratford,183,133 london,223,169
strathroy,185,183 lasalle,188,180 st-thomas,189,189 listowel,146,164 komoka,162,218
sarnia,83,341 woodstock,150,206
East: waterloo,150,148 cambridge,262,117 st-catharines,218,113 fort-erie,218,109
pelham,191,128 port-colborne,175,145 brantford,170,192 ayr,164,199 caledonia,161,180
hamilton,125,178 welland,124,301 caledon,107,317
```

The Woodstock row is chosen, for an expansion team.

The CEBL inputs are 2026 points for and against over 24 games.

```text
West: vancouver,2355,2243 winnipeg,2316,2161 saskatoon,2319,2336 edmonton,2242,2314 calgary,2144,2256
East: scarborough,2304,2150 brampton,2138,2213 ottawa,2233,2251 niagara,2092,2166 montreal,2095,2148
```

The Titans join the East with `a = −0.02` and `d = 0.02` (chosen, as a new team in this league).

The CBL source has no runs, so strength comes from wins and losses, with `a = clamp(0.8 × ln(wins ÷ losses) ÷ 3.66, −0.6, 0.6)` and `d = −a`. The divisor is twice 1.83, baseball's usual runs-to-wins exponent. The 2026 records are Hamilton, London and Welland 31-17, Guelph 29-19, Barrie 27-21, Brantford 21-27, Kitchener 16-32, Toronto 15-32 and Chatham-Kent 14-33. Kitchener gets `a = −0.1515`.

In the OJLL, Kitchener uses 10.35 and 9.26 goals a game. The other 11 teams are brampton, burlington, elora, mimico, oakville, orangeville, peterborough, six-nations, st-catharines, toronto and whitby. Each of their values is a normal draw with a standard deviation of 0.12, held within 0.35, because no totals were found.

For each later season, `next = 0.5 × previous + normal draw × 0.10`, held between −0.35 and 0.35 (chosen). The largest hockey mismatch this season is Sarnia at Cambridge in the GOHL, with about 7.8 and 1.4 goals expected.

### Random draws

All draws use `random` from `src/geo.ts` seeded with `seed` from `src/things/resident-model/index.ts`. The key for a match is:

```text
simulated-local-sports-results/1/<world>/<match ID>
```

`1` is the model version and `<world>` is 12345, the seed the events calendar uses. Rating draws use `simulated-local-sports-results/rating/1/<league>/<team>/<a or d>`, with the season added after the league for later seasons. A normal draw is `sqrt(−2 × ln(1 − u1)) × cos(2π × u2)`. Each match has its own generator, so the order in which games are computed cannot change them.

### Hockey and lacrosse

The expected goals in 60 minutes are `H = base × edge × exp(home.a + away.d)` and `A = base ÷ edge × exp(away.a + home.d)`. The home share is `p = H ÷ (H + A)`.

| League | base | edge | late | overtime share | If still level |
|---|---|---|---|---|---|
| OHL | 3.293 | 1.08 | 0.15 | 0.604 | shootout |
| GOHL | 3.526 | 1.08 | 0 | 0.844 | tie |
| OJLL | 9.8 | 1.04 | 0 | sudden death | never |

The OHL base is 4,613 goals less 134 deciding goals, divided by 1,360 team games. The GOHL base is 4,109 less 54, divided by 1,150. The overtime shares are 81 of 134 and 54 of 64. The edges and `late` are chosen to meet the calibration targets.

The draws are taken in this order.

1. Repeat: `t += −ln(1 − u) ÷ (H + A) × 3600`. Stop when `t` reaches 3,600. Otherwise the next `u` below `p` gives the home team a goal, and any other value the away team. The goal's second is `floor(t)`.
2. Draw `r`. If the margin is exactly 1 and `r` is below `late`, the trailing team ties the game with its goalie pulled. The second is `from + floor(u × (3600 − from))`, where `from` is the larger of 3,480 and one second after the last goal, and the result is held at 3,599.3. If level, draw `v` and then `x`. In the OHL and GOHL regular season, `v` below the overtime share means a goal at `3600 + floor(v ÷ share × 300)`, for the home team when `x` is below `p`. Otherwise an OHL game goes to a shootout, won by the home team when `x` is below 0.5, and a GOHL game is a tie. In the OJLL and in every playoff game the goal is at `3600 + floor(min(3599, −ln(1 − v) × 600))`, with the winner from `x` and `p`.

The shootout winner gets one goal in the final score, and no script goal carries it.

In Node, 200 full OHL seasons gave 6.85 goals a game, 57.6 per cent home wins, 11.5 per cent overtime and 7.5 per cent shootouts, against targets of 6.78, 58, 11.9 and 7.8. The highest score for one side in 136,000 games was 15. The Rangers' median was 88 points, with 79 to 98 in nine seasons of ten.

### Baseball

Each half inning of the away side has the mean `m = 5.5 ÷ 1.04 × exp(away.a + home.d) ÷ 9`, and the home side `5.5 × 1.04 × exp(home.a + away.d) ÷ 9`. The base of 5.5 runs is chosen, because no run totals were found. The away side bats first.

A half inning scores at all when `u` is below `min(0.85, m ÷ 2)`. It then has one run, plus one more for each following draw below 0.5, up to nine. The mean is therefore `m`. The largest mean in this league is 0.88, which gives 0.44, under the cap.

The home half of the ninth or a later inning is skipped when the home side leads. When a home side goes ahead in that half, the game ends at once and it wins by one. After nine innings a level game goes on. If the 18th inning would otherwise end level or with the home side behind, the home side is given the winning run, so no game passes 36 halves (chosen). Over 200 seasons this gave 10.96 runs a game, 53.4 per cent home wins and 7.7 per cent extra innings.

### Basketball

The first draw decides who starts, the home team when it is below 0.5. Possessions then alternate. The multiplier is `Q = 1.01 × exp(home.a + away.d)` for the home side and `exp(away.a + home.d) ÷ 1.01` for the away side. `Q` is held at 1.6 at most, so that the last threshold below never passes 0.88. No match in the 2027 season reaches that limit. A draw below `0.35 × Q` is two points, below `0.47 × Q` three points, below `0.55 × Q` one point, and anything else nothing.

After 148 possessions, 74 a side, the target is the leader's score plus 9. Possessions go on until one side reaches it. The winner therefore finishes on the target or up to two points above it, and a tie cannot happen. The mean was 186.6 points a game against the real 185.3, with 55 per cent home wins (the edge is chosen, since no source was found).

### When things happen

Scripts use game seconds. These rules turn them into world time after the start. All breaks and stretch factors are chosen to match usual game lengths.

- **Hockey, regulation:** second `g` of period `k` falls at `(k − 1) × 3,300 + g × 1.9` seconds, which is a 38 minute period and a 17 minute break. Regulation ends at 8,880 s, or 148 minutes.
- **Hockey, regular-season overtime:** a goal `g` seconds in ends the game at `8,880 + 180 + round(1.6 × g)`. A shootout or a GOHL tie ends it at 8,880 + 660 = 9,540 s, or 159 minutes. Both are within the calendar's 180 minutes.
- **Hockey, playoff overtime:** periods last 1,200 game seconds. A goal in overtime period `n`, `g` seconds in, falls at `8,880 + (n − 1) × 2,280 + n × 1,020 + round(1.9 × g)`. The latest possible end is in the third overtime at 18,778 s, or 313 minutes.
- **Lacrosse:** periods stretch by 1.7 with 600 s breaks, so regulation ends at 7,320 s. An overtime goal falls at `7,320 + 120 + round(1.7 × g)`.
- **Baseball:** each half inning played takes 570 s. A game of 17 halves ends after 9,690 s. A run counts at the end of its half inning.
- **Basketball:** possession `i` ends at `36 × i` seconds plus breaks of 120, 900 and 120 s after possessions 41, 82 and 123.

A goal becomes public at its world instant, and the result becomes final at the end instant.

### The rest of each league

Standings need every team's games. The CBL schedule is complete. For the other leagues, `schedule.mjs` makes the missing games once and writes them to `schedules.json`, which is shipped.

1. Every team's remaining count is the league total less its fixed games, which are the local team's rows.
2. Pair teams until no counts remain. Take the team with the most games left, first in table order when level. Give it the opponent with the lowest `(meetings + 1) ÷ weight`, then the most games left. The weights for the same division, the same conference and the other conference are 6, 3 and 1.5 in the OHL, 3, 3 and 2 in the CEBL, 4, 4 and 1 in the GOHL and 1 for all in the OJLL. The team that still needs the larger share of home games is host.
3. While a team has more than half its games at home, follow generated games from host to visitor until a team with fewer is reached, and swap host and visitor along that path. Fixed games are never swapped.
4. Shuffle the pairs with the key `simulated-local-sports-results/schedule/1/<league>.<season>`. Place each on the date with the highest `(cap − games that day) ÷ cap − 0.15 × (games of both teams within five days)`. A team plays at most once a day and three times in any four days.
5. Siskins home games are placed first and use Sundays while a valid one exists, as every Sunday game found was at home.

The daily caps from Sunday to Saturday are 7, 0, 1, 4, 4, 8, 8 in the OHL, 3, 1, 1, 1, 2, 3, 3 in the CEBL, 8, 1, 1, 4, 5, 9, 6 in the GOHL and 3, 0, 1, 1, 1, 3, 2 in the OJLL. The OHL season runs 17 September 2026 to 21 March 2027, the CEBL 21 April to 1 August 2027, the GOHL 4 September 2026 to 28 February 2027 (chosen) and the OJLL 30 April to 18 July 2027 (chosen). Generated games start at 19:00, or 14:00 on Sundays outside the GOHL.

In Node these steps gave 680, 132, 600 and 132 games, with exactly half of every team's games at home.

### Standings, streaks and playoffs

| League | Win | Overtime or shootout loss | Tie | Order |
|---|---|---|---|---|
| OHL | 2 | 1 | none | points |
| GOHL | 2 | 1 | 1 | points |
| CBL, CEBL, OJLL | 1 | 0 | none | share of games won |

Teams that are level are ordered by wins, then goal, run or point difference, then goals for, then slug. This order is chosen. The OHL table orders each conference with its two division leaders first.

An OHL record gives wins, losses, overtime losses and shootout losses. Baseball and basketball records give wins and losses.

- **Streak:** the number of latest games in a row with the same outcome. Any loss counts as a loss, so three regulation losses and one overtime loss are "lost four". A tie is its own outcome.
- **Last ten:** wins and losses in the latest ten finals.
- **Season series:** wins against one opponent this season.
- **Head line facts:** clinched, eliminated and first place, worked out only when every remaining game cannot change it on points or games won.

Playoff games use the match model with sudden-death overtime for hockey. Baseball and basketball games are unchanged. The bracket is fixed at the final instant of the last regular-season game.

| League | Field and rounds | First day | Days between games |
|---|---|---|---|
| OHL | Eight a conference, four rounds, best of seven, re-seeded | first Friday after the season | 2, each round 15 days after the last |
| CBL | Five teams, 4 v 5 one game, then two rounds best of seven, 1 v that winner and 2 v 3 | 2 days after the season | 1, each round 8 days after the last |
| CEBL | Three a conference, 2 v 3 one game, one game at the first seed, final best of three | 2 days after the season | 2 |
| GOHL | Eight a conference, four rounds, best of seven | first Wednesday after the season | 2, each round 15 days after the last |
| OJLL | Eight teams, three rounds, best of five | first Friday after the season | 2, each round 11 days after the last |

The higher seed hosts games 1, 2, 5 and 7 of a best of seven, 1, 2 and 5 of a best of five, and 1 and 3 of a best of three. The dates and the OJLL field are chosen, and the other fields are sourced. The bracket's rows are `estimated`.

### Later seasons

A later season moves every row of the latest known season by the same number of days, `key(relative(anchor, year)) − key(anchor)`, which is how `programmes.ts` moves the Rangers' home games. `key` is exported from `game-clock/calendar.ts`, but `relative` is private to `programmes(year)`, so Milestone 3 moves it to an exported function with the same results. The calendar also projects Rangers and varsity rows into years before a team's first season. Those sessions have no match here. The OHL anchor must stay 2026-09-18 so that both files give the same dates. The anchors of the others are their first games: 2026-05-10, 2027-04-24, 2026-09-04 and 2027-04-30. Moved rows are `estimated`, and opponents repeat until a new schedule is imported.

### Rain and postponements

Only a Panthers home game can be rained out. When the clock reaches or skips past its start instant, read `weather-system.effectiveAt(startInstant, snapshotOverrides())`. If its `precipitation` is `rain` and its `rateMmH` is above 0, the game is postponed. A thunderstorm counts as `rain`, while `drizzle` and `freezingRain` do not. A sky the player has fixed applies to every instant, so a fixed Clear sky means no rainouts. If the call throws, the game is played as dry. A postponed game moves to the first day after that on which neither team plays, at 19:00, until 30 August. If there is none, it is cancelled and never counts. The score keeps the same key, so a postponed game has the result it would have had. Seasons before the save existed count as dry.

For a Rangers or varsity match, read `get(sessionId).cancelled` from `events-calendar` when the start is reached. It is null or `{instant, reason}`. An instant at or before the start postpones the match by the same rule, inside its own season, and a later one does not. When it is null, a `phase` of `clearing` or `released` from `operations(sessionId, start)` also postpones it. Do not use `operations().cancellation`, which ignores its time argument. When the calendar moves a session before its start, the match takes the new time and keeps its ID.

`warriors-9407` and `laurier-10589` have no session of their own, because they are part of the two `event-homecoming` sessions. They are cancelled with that session and move by the same number of minutes. Their kick-off is the time in `varsity.ts`, 13:00 for the Warriors, not the session's 11:30 opening.

### One wording for everyone

`say(id, style, at)` is the only place that turns a match into words. All four styles read one frozen record and return its `revision`.

- `board` is for TV, phone and scoreboards: "Kitchener 6, Windsor 5 (OT)". The winner is first in a final. During play the home team is first and the period follows, as in "Kitchener 4, Windsor 3 · 3rd".
- `spoken` is for presenters: "The Rangers beat Windsor 6-5 in overtime." Numbers are words in the voice text.
- `print` adds the date, the venue and the scoring by period or inning.
- `talk` is for residents. It joins an opener, one fact and a closing remark.

The talk opener depends on the result from the side of the person's team. A big margin is 4 goals in hockey, 6 in baseball and lacrosse, 15 points in basketball, 21 in football and 3 in soccer (chosen). The seven moods are big win, win, narrow win, tie, narrow loss, loss and big loss. Narrow means one goal or run, three points in basketball, or any game past regulation.

There are 6 openers for each mood, 4 fact patterns (the score, the streak, the table position, the next game) and 8 closings, which makes 42 × 4 × 8 = 1,344 remarks from 54 lines. A person's choice is seeded with their ID and the match ID, so asking again gives the same view. No line may contain a score as fixed text, and all are written in English and French in the localized text catalogue.

### Who knows

A resident follows a team when `seed(id + '/follows/' + team) ÷ 2^32` is below that team's share. This is the formula `sports-rules` uses for varsity teams at 0.02. The shares are 0.10 for the Rangers, 0.03 for the Panthers and Titans and 0.02 for the Siskins and Kodiaks. They are chosen. With resident IDs `p0001` to `p2493` this gives 239, 83, 73, 44 and 50 people. The formula also applies to resident IDs outside these counts.

A follower who is awake learns a result at the next whole hour after the final. A person reported through `present` knows it at the final instant. A person who is asleep learns it 30 minutes after waking. Until `daily-routine-planner` supplies sleep times, everyone without a visible body counts as asleep from 23:00 to 07:00 and learns at 07:30 (chosen). During a game a follower only says that it is on. Anyone who does not follow the team has no sport line. A person keeps talking about a game until the team's next final or for 7 days, whichever is first.

### Mood in the city

`mood(team, at)` lets other items make downtown livelier or quieter. At a final it is `+` for a win or `−` for a loss times `0.3 + 0.3 if the margin was big + 0.4 if it was a playoff game`. It falls in a straight line to 0 over 180 minutes. A tie gives 0. This item only provides the number.

### Chances for betting

`chance(id)` returns the home win share of 1,000 runs of the match model, with the keys `odds/0/<match ID>` to `odds/999/<match ID>` in place of the match ID. The real key is never used, so the result cannot leak. It returns null from the start on.

### Varsity results until sports-rules exists

Until the `sports-rules` service is registered, this item simulates the 249 varsity home rows in `src/things/events-calendar/varsity.ts` itself. Of these, 236 get a result. The other 13 are squash (4), tennis (4), swimming (3), cross-country (1) and curling (1). They have no two-sided score, so their state is `no-result`.

The sport codes `mhockey`, `whock`, `wsoc`, `wsoft` and `mcurling` are read as `mens-ice-hockey`, `womens-ice-hockey`, `womens-soccer`, `softball` and `curling`. The home team is `waterloo` or `laurier`. The opponent's name is put in lower case, apostrophes are removed and every other run of symbols becomes a hyphen. The opponent is then the first of these schools whose whole slug appears in it: laurier, waterloo, algoma, brock, carleton, conestoga, dalhousie, guelph, lakehead, laurentian, manitoba, mcmaster, memorial, mount-royal, nipissing, ontario-tech, ottawa, queens, seneca, tmu, toronto, trent, ubc, unb, victoria, western, windsor, york. "New Brunswick" is `unb`. Any other name keeps its slug.

Each value is a normal draw with the key `simulated-local-sports-results/rating/1/oua/<sport>/<school>/<a or d>`. Its standard deviation is 0.06 in basketball and 0.12 elsewhere, held within 0.35. The scoring rates below are the ones `sports-rules` uses for its background matches. All other values are chosen.

| Sport | Games | Rule | Ends after the start |
|---|---|---|---|
| Ice hockey | 60 | hockey model, base 3.0, edge 1.08, late 0.15, OHL overtime and shootout | OHL timetable |
| Soccer | 29 | hockey model, base 1.25, edge 1.15, late 0, a level game is a tie | 110 min |
| Field hockey | 6 | hockey model, base 1.5, edge 1.15, late 0, a level game is a tie | 80 min |
| Lacrosse | 9 | hockey model, base 10, edge 1.04, late 0, sudden death | OJLL timetable |
| Baseball | 25 | baseball model with 5 runs in place of 5.5 | 570 s a half inning |
| Softball | 8 | the same over 7 innings, half-inning mean multiplied by 9/7 | 420 s a half inning |
| Basketball | 55 | 72 possessions a side, edge 1.05, two points below 0.30Q, three below 0.39Q, one below 0.47Q, then 10 more a side until unequal | 95 min |
| Football | 8 | 11 drives a side, edge 1.05, seven points below 0.22Q, three below 0.36Q, then one more a side until unequal | 170 min |
| Rugby | 16 | 10 attacks a side with the football numbers, a level game is a tie | 100 min |
| Volleyball | 20 | best of five sets, each won by the home side when a draw is below `1 ÷ (1 + e^(−(2S + 0.25)))` | 25 min a set |

`S` is `home.a + away.d − away.a − home.d`. In basketball, football and rugby the first draw picks who starts, as in the CEBL, and sides alternate. Soccer and field hockey goals fall at `t ÷ 3600` of the match length. Basketball, football and rugby scores fall at `c ÷ n` of it, where `c` counts turns and `n` is their total.

In Node, over 200 forced seeds for each row, men's basketball averaged 77.7 to 68.7 and football 24.9 to 24.0.

Only home rows are known, so no varsity standings exist before `sports-rules`. Outlets may quote a "home record" and a home streak. When `sports-rules` registers, it decides every match that starts afterwards. Varsity finals already published stay in this item's save and are never recomputed.

### Attending in person

The `sport-watch-*` items stage this item's script in the venue. Athletes may take any route to a goal but must score it at the scripted instant, whatever the player does.
A game counts as attended when the player was present for 30 game minutes in total between the start and the end, or was present at the end instant (chosen, so that a late arrival who sees the overtime goal counts). Skipped minutes, and an end instant that a skip passes over, do not count unless `spectating` reports the player seated during the skip.

`spectating` or the venue item reports presence with `present(matchId, personId, inside)`. Its report always wins. Until one of them exists, the player is present while on foot within a radius of a point in this item's own table. Do not use the anchors in `src/things/events-calendar/places.ts`. They are parcel centres or null, and the recreation complex's is 166 m from its arena.

| Venue | Matches | Point east, south | Radius |
|---|---|---|---|
| Waterloo Memorial Recreation Complex | Siskins, Golden Hawks hockey | 780.4, 685.5 | 90 m |
| Columbia Icefield | Warriors hockey | −527.3, −594.4 | 75 m |
| Warrior Field | Warriors field sports | −622.4, −472.5 | 75 m |
| Physical Activities Complex | Warriors court sports | −339.5, −257.1 | 90 m |
| University Stadium | Golden Hawks field sports | 957.4, −11.3 | 90 m |

The Icefield and Warrior Field are 154.6 m apart, so their circles do not meet. The radii are chosen and also take in the pavement outside. Every other venue counts only through `present`. The Auditorium (Rangers, Titans, Kodiaks), Jack Couch Park (Panthers), the Laurier Athletic Complex and Alumni Field also wait for a map extension, because they lie outside the playable world. Away games cannot be attended.

Each match is recorded once, at its end instant, with its ID, final and minutes present. `attended(team)` returns the record from the team's side. A follower whom a venue item also reported through `present` for that match opens with "You were there, weren't you?" when the player asks about it. Nobody else mentions it. The calendar admits nobody to a ticketed session and gossip carries only the station shove story, so until a venue item reports residents, nobody says this line in play.

### Editions

Fixtures, ratings and generated schedules form an edition for each league season, numbered from 1. An edition never changes after it ships. A corrected schedule is a new edition, for seasons not yet started in that save. The save stores the edition and model version of each season begun, and the game keeps shipping the old ones, so an update cannot rewrite last week's score.

## States and edge cases

A match has these states.

| State | Enters when | What is public | Leaves to |
|---|---|---|---|
| `scheduled` | the season exists | teams, date, start, venue, `chance` | `live`, `postponed`, `cancelled` |
| `live` | the start instant is reached | goals up to now, the period or inning | `final` |
| `final` | the end instant is reached | everything, for good | none |
| `postponed` | rain or a calendar cancellation at the start | the new date | `live` on the new date, or `postponed` again |
| `cancelled` | no free day is left | that it never counted | none |
| `no-result` | a varsity sport without a score | teams and date only | none |

- **Asking too early.** Most functions take an optional `at`. An `at` later than the clock's present instant is treated as the present.
- **Between the final and the hour.** A follower who has not yet heard still says that the game is on.
- **Calendar cancels during play.** A `live` match can no longer be postponed, and its score stands.
- **Skipping time.** A skip delivers every start, score and final it passed, in time order, on the updates that follow, with at most 200 events in one frame (chosen). Queries are correct at once and do not wait for the events.
- **A long absence.** When one skip passes more than 7 days, only starts and finals of the local teams from its last 7 days are delivered, and one `caught-up` event replaces the rest. Rain and cancellations are still checked for every match in the gap, in date order.
- **Event order.** Events at one instant are ordered by match ID, and a final comes after the last score. Subscribers ignore event IDs repeated after an older save loads.
- **Reload.** Results are computed again from the ID. The save holds the edition and model version of each season begun, the delivery cursor, postponements and cancellations, attendance with presence minutes, and varsity finals.
- **What is kept.** Queries answer for the current season and the one before it. Older varsity finals are dropped. Attendance is kept for the latest 500 games (chosen).
- **Damaged save.** `accepts` checks only the shape, the version and that the cursor is a finite number, because it runs at once, before `schedules.json` arrives, and also guards every write. A rejected record stays protected in `save-state`, which refuses later writes. The item then runs from an empty record in memory: scores and postponements are worked out again, and attendance is not saved. An unknown edition or match ID in an accepted record is dropped alone, after the fixtures load.
- **Schedule file fails to load.** Setup catches the error, because one that escapes stops every feature. The service still registers. The local teams' published rows and results work, and `table` returns `null` with the reason `league-unavailable`. The load is tried again after 5, 20 and 60 seconds (chosen). `ctx.signal` drops a response that arrives after teardown.
- **A subscriber throws.** This service catches it, because an error that leaves `update` releases the feature and its dependents. It is logged once per owner, and the other subscribers still receive the event.
- **Storage is full.** The record stays in memory while `save-state` reports `pending`.
- **Out of season.** Queries give the last record and the next first game.
- **Clock changes.** Start times are local, and `game-clock.boundary(date, minute)` turns them into instants, so games after 1 November 2026 and 14 March 2027 keep their printed times. All lengths are added to the instant.

## Interfaces

### Files

The module is `src/things/simulated-local-sports-results/`, with `thing.ts` (setup and save), `index.ts` (the service), `fixtures.ts` (published rows, ratings and editions), `model.ts` (the match models), `league.ts` (tables, streaks and playoffs), `varsity.ts` (the fallback), `say.ts` and `messages.ts` (wording), `follow.ts` (who knows) and `qa.ts`. The tools are `cbl.mjs`, `schedule.mjs`, `check.mjs` and the browser driver `live.mjs` in `tools/things/simulated-local-sports-results/`. The generated file is `public/assets/things/simulated-local-sports-results/schedules.json`.

`requires` is `game-clock`, `save-state`, `events-calendar`, `weather-system`, `resident-model` and `localized-text-system`. All exist in `src/things/`. A missing required ID stops every feature, so unbuilt items must not be listed. They register themselves with this item.

### What this item provides

The service `simulated-local-sports-results` has these functions. Times are instants in milliseconds, as in `game-clock`.

```text
teams()                         the local teams with league, sport and venue
fixtures(team, from, until)     matches in time order: id, start, home, away, venue, status, state
next(team, at?)                 the next scheduled match or null
last(team, at?)                 the latest final or null
result(id, at?)                 { id, state, home, away, h, a, how, period, end, scores[], revision }
table(league, at?)              rows in order, or null with a reason
form(team, at?)                 { record, points, streak, lastTen, series(opponent), facts[] }
bracket(league, at?)            playoff series, or null before they are fixed
say(id, style, at?, person?)    { text, voice, revision }
knows(person, id, at?)          whether that resident knows the final
topics(person, at?)             the match that person would talk about, or null
follows(person)                 team keys
mood(team, at?)                 -1 to 1
chance(id)                      home win share, or null from the start instant on
script(id, owner)               the full script, for staging only
present(id, person, inside)     presence reports from a venue
attended(team?)                 the player's record and games
postpone(id, reason)            before the start only, for the calendar and venue items
rules(service)                  registration by sports-rules
subscribe(filter, fn)           start, score, final, postponed, table, caught-up
```

Every event carries `id`, `matchId`, `at`, `revision` and the public record. A final's event ID is `<match ID>/final`. `revision` rises by one with each public change of that match.

`script` alone shows the future. It works only for a `sport-watch-*` owner, and only from 10 minutes before the start (chosen, enough to place the players). `check.mjs` searches `src/` and fails when a file outside `src/things/sport-watch-*` and this module calls it.

### Hooks for other items

| Item | Uses |
|---|---|
| `sports-broadcasts` | `subscribe`, `result().scores` for highlights, `say` for every number, `mood` |
| `radio-broadcast-system`, `radio-news-and-traffic-reports` | `final` events and `say(id, 'spoken')`, sent through the radio's own `publish` |
| `television-channels` | `say(id, 'board')` and `table` |
| `local-news-outlet`, `newspaper-boxes` | `say(id, 'print', at)` with the time of printing as `at` |
| `events-listings-site`, `tickets-and-venue-entry` | `fixtures` with `status`, and `postponed` events |
| `wagering` | `chance`, and `final` to settle. A postponed match stays open and a cancelled one is refunded |
| `resident-dialogue`, `job-bartender` | `topics` and `say(id, 'talk')` |
| `sport-watch-kitchener-rangers`, `sport-watch-kitchener-panthers`, `sport-watch-kw-titans`, `sport-watch-junior-hockey` | `script` and `present` |
| `kitchener-memorial-auditorium`, `waterloo-memorial-recreation-complex` | `result` for the scoreboard, read once a second |
| `public-address-announcements`, `ambience-arenas-and-rinks`, `activity-tailgating` | `score` and `final` events, and `mood` |
| `spectating` | `present` |

No outlet today can show a league score, so each connects itself when it is built. An outlet prints the text of `say` or the fields of `result`, never a score of its own.

### Who decides

This item decides the score, the scoring instants and the end, except for varsity matches once `sports-rules` is registered. `events-calendar` decides whether and when a varsity or Rangers session takes place, as Rain and postponements says. The outlet decides what a presenter says around the numbers.

The sport-watch items need a `script` field on the `MatchDef` of `sports-rules`, which cannot accept a supplied result as specified. Until that exists they read `script` here and stage the goals themselves.

### The talk line

The choice "Ask about the game" is added beside `this.devices.conversation(r, choices)` in `talk()` in `src/connections.ts`. `sports-rules` plans the same choice. One button uses a shared list of providers with `topic(person)` and `line(person)`. Whichever item is built first adds it, and the other registers a provider. When both have something to say, a live game goes first, then the later final.

The choice appears only when `topics(person)` is not null and trust is 0 or more. Pressing it checks `this.near(r)`, as the neighbouring choices do, then shows the line with the existing `talk(r, line)`, which also saves the text as a `conversation` observation. If the resident has moved off, the menu closes. The line is fixed at the press.

Only a body in `crowd.selected` with a numeric ID can be talked to. `resident-model.resolve('city', r.id)` gives the resident ID. Of the 2,493 only `p0054`, `p0026`, `p0018` and `p0021` have such a body today, so most people the player asks have other IDs.

### Test controls

`qa.ts` adds `walk.localSportsQA`, through a getter in `src/main.ts` like the one for `walk.clockQA`. It exists only on localhost with `?qa`. Milestone 1 delivers `reset()`, which empties the record, `service()`, `panel(options)`, `stats()` and `fail(stage)`. `fail` restarts nothing, because one feature cannot restart alone. `fail('schedule')` drops the loaded file and makes every retry fail inside the loader, without a network request. `fail('save')` makes this item's writes fail. `fail(null)` ends both. Milestone 4 adds `weather('rain' | 'dry' | null)`, `cancel(sessionId)`, which answers in place of the calendar with the present instant, and `stub()`, which registers a fake `sports-rules` that returns 1-0 for every match. Milestone 6 adds `follow(person, teams)`, which sets a person's whole list of teams.

`panel` draws a plain page 380 pixels wide at the left edge over the game. It shows any query, the four styles of `say` or the event log. With `wide: true` it fills the screen.

## Coverage

- **Teams.** The seven in the first table. Minor and recreational leagues belong to the `activity-*` items.
- **Matches in the first edition.** 1,760 league games and 249 varsity rows make 2,009 before playoffs. The five clubs play 212 of them, half at home.
- **Residents.** All 2,493 people in `public/assets/population.json`.
- **Wording.** All ten sports with results have text for every mood and ending, in both languages.
- **Everywhere.** Results do not depend on the player's place.

## Art direction

This item draws nothing in the world, so its budgets are 0 triangles, 0 draw calls and 0 MB of textures, with no reduced version to compare. The choice in the talk menu must match "Ask directions" in size and type. No real logos are used.

## Milestones

```json
[
  {"title":"Fixtures and league schedules","goal":"Every local team's season is in the game as dated fixtures, the generator has made the missing league games, the QA panel lists them, and live.mjs runs the checks."},
  {"title":"Match results that unfold in time","goal":"The four models give each match one script, and queries and events reveal it score by score up to the final instant, across skips and reloads."},
  {"title":"Tables, streaks, playoffs and later seasons","goal":"Standings, records, streaks, series and brackets are worked out from the finals of every team, and later seasons are projected and rated."},
  {"title":"Varsity results, rain and postponements","goal":"Warriors and Golden Hawks home games have results, and rain or a calendar cancellation moves a match without changing its score."},
  {"title":"One wording for every outlet","goal":"The four styles read one frozen record in English and French, so they always agree."},
  {"title":"Residents who follow a team","goal":"Followers learn a result at the right time and answer when the player asks about the game, while everyone else has no sport line."},
  {"title":"Attending, mood and betting chances","goal":"An attended game is recorded with its true final, the city's mood follows each final, and the chance before a match does not leak the result."},
  {"title":"Whole season across the city","goal":"All teams run together for a full year with every outlet hook in place, within the frame, load and save budgets."}
]
```

## Acceptance checks

**Shared setup.** None of these checks has been run in the game. The expected scores come from running these rules in Node for world 12345. The capture harness's own runner cannot call this item's controls or reload a page, so Milestone 1 delivers `live.mjs`, modelled on `tools/things/game-clock/check.mjs`. It builds with `withViewBuild` from `tools/build.mjs`, starts `tools/server.mjs --view-root`, installs `prime` from `src/things/capture-harness/browser.mjs` as an init script, answers `**/conditions` with `{clock: Date.parse(when), report: null}`, and calls `settle` before the first input. Each check runs on Ralph with `?qa`, a fresh page, 960 × 600 pixels, seed 12345 and empty storage. "Start at" means a fresh load with the fixture's `when` set to that time and `sky` Clear. Wait for `walk.things.ready`, await `walk.streaming.drain()`, then call `walk.clockQA.live()` and `walk.clockQA.unpin()`, because the fixture holds the minute still. "Reload" means await `walk.things.flush()`, load the page again with storage kept, and make the same waits and two calls. The saved clock then wins over `when`. "Skip to" means `walk.clockQA.live().skip({owner:'sports-check', id, reason:'test', untilMs})` with a new ID each time, repeated if the receipt says `interrupted` and failed if it says `failed`, followed by `walk.step(1/60)` until no event is waiting. "Step to" means `walk.step(1/60)` until the clock reaches the instant. Do not use `walk.clockQA.pin`, which changes only the displayed time. After "Start at", but not after a reload, call `walk.localSportsQA.reset()`.

Poses are metres east and south, and yaw and pitch in radians, set with `walk.go(x, z, yaw, pitch)`. "On the plaza" is `walk.go(268.4, -239.2, 0.534, 0.069)`, which `tools/things/map-icon-set/check.mjs` already uses. "At the Icefield" is `walk.go(-504, -620, 3.14, 0.1)`, on open ground by the map data, about 7 m north of the Columbia Icefield's wall and 34.6 m from its point. If `settle` rejects it, use the nearest free point outside the wall and within 75 m, and record it in `live.mjs`. No check goes to the Auditorium, where `walk.go` throws today. A player view shows the panel or the talk menu over the player camera, and a wide view uses the wide panel.

1. **Milestone 1, player view.** Start at `2026-11-26T12:00:00-05:00` on the plaza and open the panel on the Rangers' next fixtures. The first two rows are 27 November, home to Windsor, and 28 November, away to London, both at 19:00 and `confirmed`.
2. **Milestone 1, wide view.** Then open the wide panel on all leagues. The counts are OHL 680, GOHL 600, CBL 216, CEBL 132 and OJLL 132, which add to 1,760. Every team in the OHL, GOHL, CEBL and OJLL has 68, 50, 24 and 22 games, half of them at home. The 34 Rangers home dates equal the dates of the calendar's `kitchener-rangers-fans` sessions for that season.
3. **Milestone 1, edge case.** Run `check.mjs`. No team in a generated league has two games in one day or four in any four days, no ID appears twice, and a second run of `schedule.mjs` gives a file with the same bytes. Then start as in check 1 and call `fail('schedule')`. The Rangers' 68 games are still listed, and the OHL as a whole shows `league-unavailable`.
4. **Milestone 2, player view.** Start at `2026-11-27T18:59:00-05:00` on the plaza with the panel on `ohl.2026-11-27.kitchener.windsor`. Skip to 21:00:00. The panel shows Kitchener 4, Windsor 3 in the third period and `live`. Skip to 21:33:21. It shows 5-5 in overtime. Step to 21:33:23. It shows a final of 6-5 in overtime. The winning goal is at game second 3,689, so the end is 8,880 + 180 + round(1.6 × 89) = 9,202 s after 19:00, at 21:33:22.
5. **Milestone 2, wide view.** Continue from check 4, skip to 28 November 12:00 and open the wide event log for the match. It has one start, 11 scores and one final, in time order. The scores are at 19:15:02, 19:32:44, 19:34:48, 19:56:31, 20:01:40, 20:53:42, 20:58:06, 21:05:40, 21:21:19, 21:26:47 and 21:33:22, by K, W, K, W, W, K, K, W, W, K and K, where K is Kitchener and W is Windsor.
6. **Milestone 2, other models.** Start at `2027-07-20T12:00:00-04:00` on the plaza and query four matches. `cbl.2026-05-17.kitchener.chatham-kent` is 6-5 over 18 half innings, ending 18 × 570 = 10,260 s after 14:05, at 16:56:00. `cbl.2026-07-24.hamilton.kitchener` is 3-2 in 10 innings, after 20 × 570 = 11,400 s. `cebl.2027-04-24.kitchener.ottawa` is 83-92 with a target of 91 after 159 possessions, 159 × 36 + 1,140 = 6,864 s, ending at 17:54:24. `ohl.2026-09-19.owen-sound.kitchener` is 3-4 in a shootout after 9,540 s.
7. **Milestone 2, edge case.** Start at `2026-11-27T20:00:00-05:00`. `result(id, t)` for the Windsor match with `t` at 23:00 returns the state at 20:00, which is 2-2 in the second period, and no field holds a later goal. Skip to 21:00 and reload. Score, period and revision are the same as before the reload. `check.mjs` also computes the 34 Rangers home games in date order and in reverse order, and all scripts are equal.
8. **Milestone 3, player view.** Start at `2026-11-27T21:33:00-05:00` on the plaza with the panel on `form('rangers')`. It shows 16-9-1-0, 33 points and "won 1". Step to 21:33:23. It shows 17-9-1-0, 33 + 2 = 35 points, "won 2", last ten 6-4 and 2-0 in the series with Windsor.
9. **Milestone 3, wide view.** Continue from check 8, skip to 28 November 03:00 and open the wide OHL table. The West reads Guelph 41, Flint 31, Kitchener 35, London 32, Windsor 29, Owen Sound 27, Sarnia 26, Erie 26, Soo 25, Saginaw 22. Flint is second because it leads the West Division. In every league the teams' wins add up to the finals that are not ties.
10. **Milestone 3, edge case.** Start at `2027-04-06T12:00:00-04:00`. The Rangers finished 43-23-1-1 with 86 + 1 + 1 = 88 points, third in the West behind the division leaders Guelph (97) and Windsor (90). They meet Erie, sixth with 70. From Kitchener's side the series from 26 March is 5-4 in overtime, 1-5, 6-5 in overtime, 3-4, 1-2 and 2-5, so Erie wins it 4-2, and no seventh game exists on 7 April. The next season's first Rangers game is on 17 September 2027, which is 18 September 2026 plus 364 days, with the status `estimated`.
11. **Milestone 4, player view.** Start at `2026-06-18T19:00:00-04:00` on the plaza with `weather('rain')` and the panel on `cbl.2026-06-18.kitchener.brantford`. Skip to 19:06. The state is `postponed` and the new date is 20 June at 19:00. Kitchener plays at London on 19 June, so the 20th is the first day free for both teams. Call `weather('dry')` and skip to 20 June 21:42. The final is 3-0 over 17 half innings, ending 17 × 570 = 9,690 s after 19:00, at 21:41:30. The record is 8-10 and "won 1".
12. **Milestone 4, wide view.** Start at `2027-05-01T12:00:00-04:00` and open the wide varsity list. It holds 249 rows, of which 236 have a final and 13 have `no-result`. `warriors-9561.2026-11-26` is Waterloo 6, Lakehead 2 and `warriors-9407.2026-09-19` is Waterloo 17, Windsor 6.
13. **Milestone 4, edge case.** Start at `2026-11-27T18:00:00-05:00`, call `cancel('kitchener-rangers-fans.2026-11-27.aud.main')` and skip to 19:01. The match is postponed and no score event appears. On a fresh page, skip to 19:01 first and then call `cancel`. The match stays `live` and ends 6-5. On a third page, start at `2026-11-26T12:00:00-05:00`, call `stub()` and skip to 23:00. The Lakehead match is 1-0, and earlier varsity finals keep their scores and revisions.
14. **Milestone 5, player view.** Start at `2026-11-27T22:00:00-05:00` on the plaza with the panel on the four styles of the Windsor match. The board reads "Kitchener 6, Windsor 5 (OT)" and the spoken text reads "The Rangers beat Windsor 6-5 in overtime." The print text has the date and the goals by period, 2-1, 0-2, 3-2 and 1-0. All four styles give one `revision`.
15. **Milestone 5, wide view.** Show on the wide panel a wording test over every final of the seven local teams in the first edition, in four styles and two languages. Every score read back out of a text equals `result`, no text is empty and no message key is missing. One match and 1,000 resident IDs give at least 400 different talk lines.
16. **Milestone 5, edge case.** Start at `2026-11-27T21:00:00-05:00`. The board reads "Kitchener 4, Windsor 3 · 3rd", and the spoken and print texts call the game unfinished. Skip to 28 November 12:00. `say(id, 'print', t)` with `t` at 21:00 the evening before gives the same unfinished text.
17. **Milestone 6, player view.** Start at `2026-11-26T12:00:00-05:00` on the plaza. Take the visible resident in `walk.crowd.selected` nearest the player, with the lowest ID when level, as `r`. Resolve the resident ID with `walk.residents.service.resolve('city', r.id)` and call `follow` with it and `['rangers']`. Use `walk.go` to stand 1 m in front of them, facing them, and open the menu with `walk.city.talk(r)`, the method the talk prompt calls. "Ask about the game" is listed in the same style as "Ask directions", which only this first menu shows. Choose it. The reply is about the 25 November game, which Kitchener won 3-1 at Windsor. Ask again and the reply is the same.
18. **Milestone 6, wide view.** Start as in check 17 and open the wide list of followers. The counts are 239 Rangers, 83 Panthers, 73 Titans, 50 Kodiaks and 44 Siskins of 2,493 residents. The first Rangers follower is `p0006`.
19. **Milestone 6, edge case.** Start at `2026-11-27T21:50:00-05:00` and call `follow('p0006', ['rangers'])`. The talk line says the game is on. `knows('p0006', id)` is false at 21:59 and true at 22:00, the first whole hour after 21:33:22. `p0001` does not follow the Rangers and never has a line about them. Repeat check 17 with an empty list in `follow`. The choice is not in the menu. Start at `2026-12-04T12:00:00-05:00`. A Rangers follower speaks of the 28 November loss, which is less than 7 days old and is the latest final.
20. **Milestone 7, player view.** Start at `2026-11-26T21:27:00-05:00` at the Icefield, where `warriors-9561.2026-11-26` ends 8,880 s after 19:00, at 21:28:00. Step to 21:28:05. `attended('warriors')` has one game, a 6-2 win. It counts after under 30 minutes, because the player was present at the end. Skip to 27 November 21:33:00, call `present('ohl.2026-11-27.kitchener.windsor', 'player', true)` in place of the missing venue item and step to 21:33:30. `attended('rangers')` has one game, a 6-5 overtime win. `attended('warriors')` still has one, because the skip passed over that evening's whole women's game. Reload. Both records are unchanged.
21. **Milestone 7, wide view.** Start at `2026-12-24T12:00:00-05:00` and open the wide list of `chance` for the Rangers' remaining regular-season games. The lowest is 0.346, at Brampton on 17 March, and the highest is 0.783, at home to Brampton on 26 February. `ohl.2026-12-29.kitchener.guelph` is 0.537. Skip to 29 December 19:00. That match now returns `null`.
22. **Milestone 7, edge case.** Start at `2026-11-27T21:33:00-05:00` on the plaza, 6.4 km from the Auditorium, and step to 21:33:30. `attended()` is empty. Skip to 28 November 00:34. `mood('rangers', t)` is 0.3 at 21:33:22, for a win by one goal, 0.15 at 23:03:22, 90 of 180 minutes later, and 0 at 00:33:22. After the 9-3 win on 18 September it is 0.3 + 0.3 = 0.6 at 21:28:00.
23. **Milestone 8, player view.** Start at `2026-11-27T21:30:00-05:00` on the plaza. Four test subscribers stand in for radio, TV, phone and bar. Skip to 21:33:21. None holds a final. Skip to 22:00. The panel shows all four with the same match ID, score, ending and revision.
24. **Milestone 8, wide view.** Start at `2026-09-01T12:00:00-04:00` and skip in steps of 7 days until `2027-08-31T12:00:00-04:00`. At each stop every league's table on the wide panel agrees with a table built only from the public finals, no public record has changed after its final, and no error is logged. All seven local teams have played.
25. **Milestone 8, performance.** Start at `2026-11-27T19:00:00-05:00` on the plaza and step 600 frames after 120 frames of warm-up. For this check `live.mjs` leaves out `prime`, which replaces `performance.now`, and fixes only `Date.now` as the clock check does. `stats()` sums this item's own update time over the 600 frames, because one update is below the browser's timer resolution. The sum is at most 60 ms, which is 0.1 ms a frame. A first full OHL table takes at most 16 ms, against 7.8 ms measured in Node. `schedules.json` is at most 150 KB, since the plain list of all rows is 64 KB. The saved record is at most 48 KB at the end of check 24. With the panel closed, one update of this item leaves the renderer's draw calls and triangles unchanged. All limits are chosen.
26. **Milestone 8, edge case.** Start at `2026-11-27T18:00:00-05:00` with one subscriber that throws and `fail('save')`. Skip to 28 November 12:00. The other subscribers receive the final once, the error is logged once, and queries keep answering. Then skip 300 days in one step. One `caught-up` event arrives, no frame delivers more than 200 events, and `last('rangers')` is correct at once.

## Out of scope

- Commentary and highlights: `sports-broadcasts`.
- Phone and web pages for scores: `events-listings-site` and `local-news-outlet`.
- Players, crowds and scoreboards in the venue: `sport-watch-*`, `spectating` and the venue items.
- Names of athletes. The script names a side, never a person. `sports-broadcasts` may invent names.
- The rules of play and varsity standings: `sports-rules`.
- Tickets: `tickets-and-venue-entry`. Bets and payouts: `wagering`.
- Arrival crowds and traffic: `events-calendar`.
- National leagues and the Memorial Cup.
