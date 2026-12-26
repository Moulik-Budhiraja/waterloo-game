# Events listings

## Summary

Out & About is a website on the player's phone and laptop that lists what is on in Waterloo and Kitchener: Rangers and KW Titans games, varsity games, shows at Centre In The Square, campus club events, Oktoberfest, the Christkindl Market, the Kitchener Blues Festival, the farmers market and weekly trivia nights. Each event has a time, a place and a price, and the player can save it, see what clashes, add up the cost and get a reminder. Every date comes from the game's own calendar, so an event opens at that minute in the world, and a cancelled or moved event says so. This item also adds the missing programmes to that calendar and repairs a fault that today calls off one event in nine. The physical games, shows and pub rooms belong to other items.

## References

I retrieved all pages on 24 December 2026 and timed no footage, because this computer cannot play video.

- [Explore Waterloo Region events](https://explorewaterloo.ca/events/), a rolling page. It groups events by day, each with a title, time, venue, address and a price or "FREE", and has a month view and filters. Take that structure.
- [Centre In The Square listing](https://centreinthesquare.com/event/), [season announcement](https://centreinthesquare.com/2026/05/29/centre-in-the-square-2026-27-season-dare-to-be-there/) of 29 May 2026 and [season page](https://centreinthesquare.com/season-launch/). They give dates, starts and halls. The page of each show gives prices with fees. The listing puts Burton Cummings on 17 December, but our calendar's 18 December decides.
- [KW Titans schedule](https://www.kwtitans.com/schedule/) for 2027, with 12 home games, and [tickets](https://www.kwtitans.com/tickets/), $25.50 each in a flex pack. The [club blog](https://www.kwtitans.com/blog/) of December 2026 confirms the Aud.
- [Kitchener Rangers](https://chl.ca/ohl-rangers/): a 2026–27 membership is $952 for an adult and covers 35 games, so 952 ÷ 35 = $27.20 each. This comes from a search extract, because the ticket page refused me. I found no single-game price.
- [Warrior Field review](https://www.stadiumjourney.com/stadiums/warrior-field-waterloo-warriors), 9 September 2026: grandstand $12, berm $10, $1 more on the day, seniors $8, children $5, Waterloo students free. [Warriors tickets](https://athletics.uwaterloo.ca/news/2024/8/8/general-game-day-season-passes-tickets-now-available.aspx), 8 August 2024: tickets are sold only for basketball, football, hockey and volleyball, and students enter free.
- [Laurier tickets](https://laurierathletics.com/sports/2021/6/24/39_132690173786074836.aspx), undated. A student of another university pays $12 for football, $23 for Homecoming and $10 for basketball or hockey on game day.
- [Trivia Near Me, Waterloo](https://trivianearme.net/waterloo), updated 11 December 2026, and [Abe Erb events](https://abeerb.com/upcoming-events). They give the nights, starts and cover charges.
- [Computer Science Club events, winter 2026](https://csclub.uwaterloo.ca/events/2026/winter/), [spring 2025](https://csclub.uwaterloo.ca/events/2025/spring/) and [fall 2025](https://csclub.uwaterloo.ca/events/2025/fall/), [Ballroom Dance Club](https://athletics.uwaterloo.ca/sports/2022/12/19/ballroom-club.aspx) and [WUSA events](https://wusa.ca/events/). They give rooms and times.
- [Kitchener Blues Festival](https://www.kitchenerbluesfestival.com/): four days, four stages and mostly free. Its Thursday fundraiser cost $40 in 2025.
- [Kitchener Market](https://www.kitchenermarket.ca/shop-eat/saturday-farmers-market): Saturdays 7:00 to 14:00, 300 King Street East, no admission.
- [Oktoberfest tickets](https://www.oktoberfest.ca/tickets/): each festhalle sells its own. The Concordia Club asked $30 on a Friday in 2025.
- [Internet in GTA V](https://gta.wiki/w/Internet_in_GTA_V), edited 25 September 2026. Every site has a function, and a property page can set the GPS. Take both. The one-frame page change comes from [phone-shell](phone-shell.md).
- Project sources: [events-calendar](events-calendar.md) and its code, [game-clock](game-clock.md), [search-engine](search-engine.md), [landmark-register](landmark-register.md), [campus-building-registry](campus-building-registry.md), [phone-network-and-numbers](phone-network-and-numbers.md), [ui-framework](ui-framework.md) and [localized-text-system](localized-text-system.md). web-browser-and-sites has no spec, only a wishlist entry.

## Player experience

It is Thursday noon and I am in the Arts Quad with nothing planned. I open `outandabout.loo` on my phone. The first line says "Thursday, September 17". Under it are Laurier women's hockey at 7:00 p.m. for $10 and trivia at Abe Erb at 8:00 p.m., free. I tap Weekend and see the Rangers on Friday, the market on Saturday morning, Homecoming, and Lumen in the evening. I open the Rangers game. It gives the Aud, 400 East Avenue, 6.4 km away, 7:00 to 10:00 p.m., about $30. I press "Add to my plan".

Then I add the Warriors women's hockey game. The page tells me at once that it overlaps the Rangers. My plan shows both, the clash and the total, "About $30". On Friday at 5:30 p.m. the phone tells me that the Rangers start in 90 minutes. If the game is called off, I hear that instead, and My plan says "Called off".

In a good version every line answers what, when, where and how much without a second tap. A bad version shows "laurier whock", prints "$0" or "TBA", lists an event that has ended, or sends me to a door that never opens. It must not claim a crowd or "selling fast", because the world has no such numbers. There is no goal marker, no reward and no sound beyond the phone's own.

Nothing on the site moves except the scroll. A page changes in one frame, and by itself when the clock passes an opening or closing minute.

## Behaviour and numbers

All values are chosen unless a source is named.

### Site and pages

The site is "Out & About" at `outandabout.loo`. The name and address are our own, and `.loo` follows search-engine.

| Page | Route | Content |
| --- | --- | --- |
| Home | `/` | Today, Tomorrow, Weekend and Dates tabs, filters, entries grouped by day |
| Month | `/month/2026-09` | Number of events on each day, one tap to a day |
| Day | `/day/2026-09-19` | All entries of one date |
| Event | `/event/ID` | Everything about one session |
| Venue | `/venue/SITE` | Name, address, distance and the next 10 entries there |
| My plan | `/plan` | Saved events in time order, clashes, cost |

The site offers today to 365 days ahead, because no host publishes further. In a month or week, days before today are empty and disabled, and the counts leave out sessions that have ended. "Previous" on the first day and "Next" on the last day are disabled.

### Which events are listed

Ask the calendar with `list(from, until, {consumer: 'events-listings-site'})`. That filter exists and returns every public row. Then:

1. Leave out rows with admission `unsanctioned`, the three St. Patrick's Day street gatherings of 2026 and 2027.
2. Merge sessions that have the same date, site and title into one entry with several times, such as a double-header, "12:00 p.m. and 3:00 p.m.". Two different shows in one hall stay apart.
3. Leave out a session from the minute it ends. A session from yesterday that is still running stays at the top of Today.
4. Never show the calendar's `status: 'estimated'` as a doubt about the event. It says how we got the date, and the calendar opens both kinds the same way.

Today covers the current date. Tomorrow covers the next. Weekend covers Friday 17:00 to Sunday 24:00, and once that has begun, the rest of it. A session belongs to Weekend if it closes after the beginning. Dates opens the date strip and the month.

Sort by first start, then by ID. A session that starts at 0:00 goes to the end of its day and says "All day", or "Until 9:00 a.m." if it closes before 24:00. Show 10 entries and then "More events", which adds 10. The busiest day of the year from September 2026 has 11.

At noon on Thursday 17 September 2026 this gives 2 entries for Today, 6 for Friday, 8 for Saturday from 9 sessions and 7 for Sunday from 9.

### An entry

An entry has the title, then the start and the price on one line, then the venue and city. An empty price is an error. An entry adds one state line only when there is something to say:

| Condition | Text |
| --- | --- |
| The calendar reports a cancellation cause of rain | Called off because of rain |
| The cause is a storm | Called off because of a storm |
| Any other cancellation | Called off |
| A revision changed the date: `original` differs from `date` | Moved from Friday, September 18 |
| A revision changed only the hours | New time, was 7:00 p.m. |
| Phase is open and not cancelled | On now · until 10:00 p.m. |
| It starts in 1 to 60 minutes | Starts in 45 min |
| In the player's plan | Saved |

A cancellation decides over every other state. Take both from `operations(id)`, never from the clock alone. `list` leaves out every cancelled session at once. So the site also asks the new `calledOff` below, and keeps such an entry in its place until its planned end. A moved session leaves its old day and appears on its new one. The row keeps its old date in `original` but not its old hours. Read those from `change.priorOpen` in `history(id)`, and drop the line when repair 4 has removed that notice.

Round minutes up, so 30 seconds before the start is "Starts in 1 min" and the exact start is "On now". An end at 24:00 is "midnight", and an end after it is the clock time, so 1500 minutes is "1:00 a.m.". The `minute` format of localized-text-system refuses 1440 and above, so subtract 1440 first. It writes "7:00 PM" in English and "19 h 00" in French. The site changes the English ending to "p.m.", as the pages of search-engine show it.

### Titles

`titles.ts` turns a row into a title. Change these:

- Varsity rows, "laurier whock vs Guelph", become school, sport and opponent: "Laurier women's hockey vs Guelph". "warriors" becomes "Warriors". The codes are: `mhockey` and `mens-ice-hockey`, men's hockey; `whock` and `womens-ice-hockey`, women's hockey; `wsoc`, women's soccer; `wsoft`, women's softball; `mcurling`, men's curling; and `swimming-and-diving` with its men's prefix. The other codes read correctly after the hyphens and the apostrophe are set, such as `mens-basketball`, men's basketball.
- "Willkommen Platz" becomes "Oktoberfest: Willkommen Platz". "Oktoberfest at concordia" and "at alpine" become "Oktoberfest at the Concordia Club" and "at the Alpine Club". "Thanksgiving Day Parade" becomes "Oktoberfest Thanksgiving Day Parade".
- "Blues Festival" becomes "Kitchener Blues Festival", and "Clocktower fundraiser" becomes "Kitchener Blues Festival: Clocktower fundraiser".
- "Kitchener council" becomes "Kitchener city council", "Waterloo council" becomes "Waterloo city council", "Orientation" becomes "UW Orientation", "Public lecture" becomes "Perimeter Institute public lecture" and "Public observing" becomes "Stargazing at the Gustav Bakos Observatory".

search-engine needs the same 33 pairs of school and sport. Whichever item is built second imports the first one's table.

### Categories and filters

Each series has one category in `series.ts`: Shows, Sports, Festivals, Markets, Pub nights, Campus or City hall. The default comes from the calendar's category: sports to Sports, market to Markets, festival, street and procession to Festivals, screening to Shows, election to City hall, and meeting to Campus. The exceptions are:

- Shows: Centre In The Square, Roos Island Music Series, Rockin' it at Rockway, Beats in the Square and the Uptown Waterloo Jazz Festival.
- Pub nights: trivia and the Oktoberfest festhallen. The festhallen also appear under Festivals, the only series with two categories.
- Campus: clubs, Clubs Fair, convocation, Orientation, Hack the North, Warrior Weekend and Winter Carnival.
- City hall: council, Remembrance Day, the levee and the Service Centre open house.
- Festivals: cruise nights, charity runs, the Earth Day cleanup, Lunar New Year and the football viewing party.

Filters are category (one or all), city (Waterloo, Kitchener or both) and "Free only". They combine, apply in the next tick, return the scroll to the top and survive a reload. "Free only" keeps entries whose price for this player is 0. With no match a page says "Nothing matches on this day" and offers "Clear filters".

### Prices

Prices belong to this item and live in `prices.ts`. Never write them into an existing calendar row, because a changed field makes the calendar reject the player's save. Each price has the lowest amount this player pays, in cents, a list of named amounts for the event page, and a basis of `published` or `estimated`. An estimated amount shows "About". The player is a Waterloo student.

| Series | On the entry | Basis |
| --- | --- | --- |
| Rows with admission free and cost 0 | Free | calendar |
| Kitchener Rangers | About $30 | Estimated from $27.20 per game in a membership, plus 10% for one game, rounded |
| KW Titans | About $30 | Estimated from $25.50 in a pack, plus 18% for one game, rounded |
| Warriors football, Homecoming, basketball, hockey, volleyball | Free for UW students | Published. The football page also lists grandstand $13, berm $11, senior $8 and child $5 |
| Other Warriors sports | Free | Published: no ticket is sold |
| Laurier football | $12 student | Published. Also adult $15 |
| Laurier Homecoming | $23 student | Published. Also adult $34 |
| Laurier basketball and hockey | $10 student | Published. Also adult $12 |
| Other Laurier sports | Free | Estimated from the Warriors rule, so no "About" is shown |
| Centre In The Square, listed below | From $85.25 | Published, lowest of the levels |
| Other shows in the main hall | From about $74 | Estimated: median of the seven lowest levels below, 73.75, rounded |
| Studio shows | About $40 | Estimated, half of a main hall seat, rounded up |
| Blues Festival Thursday | About $40 | Estimated from 2025 |
| Oktoberfest, Concordia and Alpine | About $30 and about $16 | Estimated from 2025 and from the highest listed Alpine price |
| Games on Tap trivia | $5 cover, plus $5 minimum | Published. Counts as $10 |
| Abe Erb trivia | Free entry, buy something | Published. Counts as 0 |
| Other trivia | Free entry | Published for two venues, estimated for The Prohibition Warehouse and The Pub On King |
| Perimeter lecture | Free, ticket needed | calendar |
| Rockway concerts | Free, register first | calendar |
| Convocation | Guest ticket from a graduate | No amount. Not counted |
| Orientation, WUSA voting | For UW students, free | Counts as 0 |
| Municipal election | For registered voters, free | Counts as 0 |
| Hack the North | Free, by application | Counts as 0 |
| Earth Day cleanup | Free, register first | Counts as 0 |
| Charity runs | About $45 | Estimated, a usual entry for 5 km |

Published levels at Centre In The Square, all fees included: Blue Rodeo $128.75, $118.25, $107.75 and $85.25; Classic Albums Live: Elton John $86.25, $80.50, $69.00 and $57.50; Yuletide Pops and KWS Masterworks 2 $107.75, $96.75, $85.25 and $73.75; The Nutcracker $104.75, $86.25, $66.75 and $47.25; Can You Sing, Kitchener? $63.25, $57.50, $50.75 and $39.75; Barenaked Ladies $139.75, $113.50, $107.75 and $96.75; Burton Cummings $149.75, $139.25, $128.75 and $107.75.

When tickets-and-venue-entry attaches, its price for an event decides over this table.

### Event page

Show in this order: title, date and hours, state line, venue with address and city, distance and direction, prices, buttons, a weather line, other dates and the source line.

- Distance uses the player's position when the page opens: under 1,000 m to the nearest 10 m, then in km with one decimal, and one of eight directions. From (57.8, 58.1) the Aud at (5976.49, 2575.75) is √(5918.69² + 2517.65²) = 6,432 m, "6.4 km southeast".
- The weather line comes from the row's `cancellation` text: "Rain or a storm can call this off", "A storm can call this off", or no line.
- "Other dates" lists the next five sessions of the same series after this one, or of the same title at Centre In The Square.
- The source line says "Listed by" and the host's name, without a web address.

### My plan and reminders

"Add to my plan" saves the session. The button then says "Remove from my plan". A plan holds at most 50 sessions, and a full plan disables the button with "Your plan is full". A merged entry asks which time, with one button for each session.

Two sessions overlap if each starts before the other ends. Touching ends do not count: 12:00–15:00 and 15:00–18:00 fit. Mark both, name the other one on the event page before saving too, and never refuse to save.

The total adds the lowest price of each session that has not ended or been called off. It says "About" if any part is estimated. With no amounts it says "Free". The Rangers, about $30, and Laurier women's hockey, $10, give "About $40".

Remind the player once, 90 minutes before the start. The Arts Quad is 6,432 m from the Aud, 77 minutes at a walk of 1.4 m/s. A session saved later than that gets no reminder. If the clock jumps past the reminder but not the start, give it once with the true remaining minutes. If it jumps past the start, give none. A called-off or moved session, or one with new hours, gives one notice at once, and a new start sets a new reminder. Remove a session from the plan 7 days after its end, without a notice.

### Data use

Opening the site is one request of 250,000 bytes, and each later page is 60,000, both chosen. Tabs, filters, "More events" and Back use loaded data and cost nothing. A laptop without its own connection follows web-browser-and-sites. A refused request keeps the last page and shows the browser's own reason.

### Programmes added to the calendar

The calendar has no KW Titans games, trivia nights or single club events and only three shows at Centre In The Square. `register` cannot add rows. So put the rows in `src/things/events-listings-site/programme.ts` as plain data, and read them in one loop in `src/things/events-calendar/programmes.ts` with the existing `add`. The file imports nothing, so the site cannot stop the calendar. All rows are indoor, so only the operator can cancel them.

`relative(date, year)` moves a date to the same weekday and week of that month in another year. A row whose moved date equals the original is `confirmed`, and all others are `estimated`.

**KW Titans**, series `sport-watch-kw-titans`, site `aud`, category sports, admission ticket, capacity 7,777 and seats 7,234 as for the Rangers, 120 minutes, from 2027 on. Home games in 2027: at 16:00, April 24 Ottawa Blackjacks, May 8 Vancouver Bandits, May 15 Calgary Surge, May 30 Brampton Honey Badgers, June 27 and July 25 Montreal Alliance and July 31 Scarborough Shooting Stars; at 19:00, April 29 Scarborough, May 20 Niagara River Lions, May 27 Saskatoon Mamba, June 24 Ottawa and July 2 Brampton. None overlaps a Rangers game.

**Trivia**, series `game-trivia-night`, category meeting, admission free, empty inventory because the pub has its own tables. Every week of the year except January 1, July 1, December 24, 25, 26 and 31, when I assume the pubs close or hold another party:

| Day | Site and landmark | Address | Time |
| --- | --- | --- | --- |
| Monday | `duke-of-wellington` | 100 King Street South, Waterloo | 19:00–21:00 |
| Tuesday | `prohibition-warehouse` | 56 King Street North, Waterloo | 19:00–21:00, end estimated |
| Tuesday | `jack-astors`, landmark `site-node-1136693035` | 2960 Kingsway Drive, Kitchener | 19:30–21:30, end estimated |
| Wednesday | `games-on-tap`, landmark `games-on-tap-and-escape-rooms` | 321 Weber Street North, Waterloo | 19:00–21:00, end estimated |
| Wednesday | `the-pub-on-king` | 77 King Street North, Waterloo | 19:00–21:00, end estimated |
| Wednesday | `abe-erb-kitchener`, landmark `site-node-4965137317` | 151 Charles Street West, Kitchener | 20:00–22:00 |
| Thursday | `abe-erb-waterloo`, landmark `site-node-4612317037` | 15 King Street South, Waterloo | 20:00–22:00 |

Both Abe Erb nights and Games on Tap, which the venue or organiser published, are `confirmed` from 2026. The rest are `estimated`. Titles are "Trivia at" and the venue. The Games on Tap row has cost `null`, because it takes a cover.

**Centre In The Square**, series `centre-in-the-square`, category meeting, admission ticket, address 101 Queen Street North. The main hall is site `centre-square` with 2,047 seats. The Studio is a new site `centre-studio`, because both can play at once. The slot is `show-` and the starting minute. A show lasts 120 minutes, but 150 for a film with orchestra, a musical, a ballet or Shen Yun, and 90 for comedy in the Studio. All lengths are chosen, and 120 follows the three existing rows. S marks the Studio, F a length of 150 and C a length of 90. A date without a time starts at 20:00.

- 2026: July 11 The Tea Party; September 5 Celtic Thunder; September 21 The Australian Pink Floyd Show (start estimated); September 26 at 19:30 KWS Masterworks 1; October 2 Lorrie Morgan and Pam Tillis; October 10 Pat Metheny, and at 19:00 Billy Raffoul (S); October 18 Buena Vista Orchestra; October 28 Mariza; October 29 The Psychology of Cults; November 3 and 4 at 19:30 Mrs. Doubtfire (F); November 5 at 19:00 Michael Kaeshammer (S); November 7 at 19:30 Haydn's Creation; November 13 The Music of Billy Joel; November 14 Brass Transit; November 18 Ballets Jazz Montréal; November 20 Dwayne Gretzky; November 21 and 22 Barenaked Ladies; November 25 at 19:00 A Christmas Story (F); November 26 at 19:00 Cirque Musica; November 29 at 16:00 Cinderella (F); December 3 Love Actually in Concert (F); December 5 Marianas Trench; December 9 The Tenors; December 10 Five For Fighting; December 12 at 19:30 Messiah; December 15 Natalie MacMaster and Donnell Leahy; December 28 at 13:00 and 17:00 The Nutcracker.
- January to March 2027: January 7, 8 and 9 Blue Rodeo; January 23 at 19:30 KWS Masterworks 2; January 27 Romeo + Juliet Film in Concert (F); January 30 Classic Albums Live: Elton John; February 5 at 19:30 Amanda Marshall; February 6 YAMATO; February 11 War on the Catwalk; February 13 at 19:30 KWS Masterworks 3; February 14 at 19:00 Rob Lake; February 19 at 19:00 and February 20 at 14:00 The Princess Bride in Concert (F); February 20 at 19:00 Ali Hassan (S, C); February 23 and 24 at 19:00 33 Shadows of the Harvest (S); February 27 at 17:30 and 20:30 Toronto Comedy All Stars (S, C), and at 20:00 Cirque Éloize; March 6 at 19:00 and March 7 at 13:00 Miraculous Ladybug; March 6 at 19:00 Vnukowski (S); March 12 Led Zeppelin II; March 13 Choir! Choir! Choir!; March 16 to 19 at 19:30, March 20 and 21 at 14:00 and 19:30 The Book of Mormon (F); March 23 at 19:30 The Rankin Family; March 24 at 19:00 Swan Lake (F); March 26 at 19:30 Brahms's Requiem; March 27 at 19:30 Crystal Juke Box; March 30 and 31 at 19:30 Shen Yun (F).
- April to November 2027: April 4 at 19:00 David Sedaris; April 7 at 19:30 Mission: Impossible Fallout in Concert (F); April 9 Classic Albums Live: Dark Side of the Moon; April 10 Revival CCR; April 18 Postmodern Jukebox; April 25 at 19:00 Straight No Chaser; April 28, 29 and 30 at 19:00, May 1 at 14:00 and 19:00 BOOM (S); April 30 at 19:30 Can You Sing, Kitchener?; May 1 at 19:30 Hotel California; May 13 at 19:30 Queen: It's a Kinda Magic; May 15 at 19:30 KWS Masterworks 4; May 18 at 19:30 Legally Blonde (F); May 28 at 20:00, May 29 at 14:00 and 20:00 Jersey Boys (F); November 6 at 19:30 ABBAMANIA; November 19 ONES; November 20 The Night of Bon Jovi.

The three existing rows, December 18 at 20:00 and December 19 at 15:00 and 19:30, stay byte for byte as they are in 2026. In any other year add them with moved dates. Every year repeats the season with moved dates, except the three shows of November 2027, which exist only in 2027 and come first. Drop a moved show if a confirmed show is in the same hall on that date, or if a kept show has the same hall, date and start.

**Club events**, series `uw-club-events`, category meeting, admission free, city Waterloo. The site is the building code in lower case, the address is the room, and the slot is `club-` and the number of the row in this list:

1. 2026-01-19, 18:00–20:00, DC 1351, Computer Science Club elections
2. 2026-01-20, 19:00–22:00, STC 0020, Resume review night
3. 2026-01-27, 19:00–22:00, STC 0050, Computer Science Club start of term
4. 2026-02-07, 15:00–19:00, MC 1085, Rising Stars
5. 2026-02-11, 19:00–22:00, EIT 1015, Computer Science Club evening
6. 2026-03-05, 19:00–20:30, MC 2017, After Hours
7. 2026-03-16, 19:00–21:00, STC 0020, Computer Science Club trivia night
8. 2026-03-17, 19:30–21:00, STC 0060, Alt-Tab talks
9. 2026-03-22, 9:30–17:00, DC 1350, Future Cities hackathon
10. 2026-03-24, 18:00–22:00, PHY 150, Rising Stars
11. 2026-03-25, 18:00–20:00, EIT 1015, Professor talk
12. 2026-04-01, 18:00–20:00, EIT 1015, Rust 101
13. 2025-05-15, 19:00–22:00, DC 1350, Computer Science Club elections and LAN party
14. 2025-05-29, 19:00–21:00, DC 1350, Computer Science Club start of term
15. 2025-06-10, 17:00–19:00, STC 0050, Professor talk
16. 2025-06-23, 17:30–19:30, MC 4061, Professor talk
17. 2025-07-04, 20:00–22:00, PAC Small Gym, Badminton tournament
18. 2025-07-09, 19:00–20:00, STC 0020, Coding practice party
19. 2025-07-19, 17:00–19:00, E7 1427, Interview practice
20. 2025-09-23, 18:00–20:00, STC 0040, Computer Science Club trivia night
21. 2026-09-26, 19:00–21:00, PAC Small Gym, Ballroom Dance Club free lesson
22. 2025-09-30, 18:00–20:00, STC 0040, Start of term bingo
23. 2025-10-08, 19:00–22:00, STC 0060, Computer Science Club trivia night
24. 2025-10-26, 9:30–17:00, DC 1350, Future City hackathon
25. 2025-10-28, 19:00–21:00, EIT 1015, Projects programme kickoff
26. 2025-11-27, 18:00–19:00, QNC 1506, Professor talk
27. 2027-01-11, 11:30–13:00, Student Life Centre, First Day Bites
28. 2027-01-12, 11:00–15:00, Student Life Centre, Clay and Create
29. 2027-01-13, 19:30–21:30, Student Life Centre, Illusionist night
30. 2027-01-15, 19:00–23:00, Student Life Centre, Silent Disco
31. 2027-01-20, 11:00–14:00, Student Life Centre, Campus Life Fair
32. 2027-01-20, 11:00–15:00, Student Life Centre, Fruit and Veggie Market

Repeat all of them in every year with moved dates. Drop a row if an earlier one has the same date, room and start. An end the source leaves out, and the Student Life Centre for the WUSA events, are estimated.

In a scratch copy of the calendar this changed the public rows from 617 to 1,095 for 2026 and from 607 to 1,103 for 2027.

### Repairs in the calendar

Make five changes in `src/things/events-calendar/`, the first two in milestone 1 and the others in milestone 2.

**1. Crews that are never free.** `reserve` in `operations.ts` names its simulated crew `site/crew/0`, `site/crew/1` and so on, and only as many as the job needs. If an earlier event at the same site is not yet released, those names are taken, and the second event is called off at its opening minute with "perimeter refused". From 1 June 2026, over 230 days, that ends 56 of 503 events, including the second half of most double-headers, Grillefest and one day of Hack the North. So when no real pool is given, count on past names in use until enough free ones are found. Do the same for buses and police. In a scratch copy that gave 0 of 503, and 0 of 779 with the new rows. With a real roster, a lack of people still calls the event off.

**2. Cancelled sessions that vanish.** Add `calledOff(from, until, filter)` beside `list`. It takes the same arguments, order and filters, and returns exactly the rows that `list` leaves out because the row or its job is cancelled. `range` drops cancelled rows today, so `calledOff` reads the rows of the loaded years itself.

**3. One line for every resident who stays home.** Each job keeps an ID and two numbers for every resident who declined, about 121,000 characters for each event with the 2,493 residents. Seven days from 17 September 2026 made a save of 3,580,623 characters, or 4,741,737 with the new rows, and the browser allows about 5 million for the whole game. Store the number for each reason instead, in a new optional `declined: Record<string, number>`, and leave `declines` empty. `attendance` adds both. `validateLedger` accepts whole numbers from 0 and still accepts the old lists. The seven days with the new rows then take 256,944.

**4. Nothing is ever forgotten.** Even without those lists, 230 days with the new rows take 5,300,456 characters. So trim once each new game day, when every notice and effect has been delivered:

- Let `before` be local midnight 14 days before the current date. A midnight makes a skipped day and a stepped day save the same bytes, which an existing test compares.
- Remove the jobs released before it and the reports, effects and notices older than it. Keep all `batches`, and keep the latest report of each owner and link while its closure is still in force, because `restrictions()` rebuilds closures from the reports.
- Store the removed counts in a new optional `trim: {before, history}` in the save and `trimmed` in the ledger, only when something was removed. `sent` and `delivered` go down by the same counts.
- `emit` and `record` number events by the length of their list, so both must add the removed count. `accepts` and `validateLedger` expect the sequence to begin after it, apply revisions from before `before` first, and treat a missing count as zero.

In the scratch copy, without the rule for closures in force, the largest daily save of the 230 days had 576,777 characters. Fourteen days is chosen. The calendar itself looks back 2 days.

**5. The population copied for each event.** `offers` takes a full copy of the residents for every event that opens. On this computer one call took a median of 36 to 45 ms in two runs, 33 to 39 ms of it for the copy. With a shared copy it took about 3 ms. Take one copy for each `decide` and pass it in.

## States and edge cases

- **Loading.** The rows come from the calendar in memory, without a download. Building the rows of a new year took 34 to 54 ms on this computer in two runs, against 18 to 25 ms today, so ask for the current and next year once during setup, behind the loading screen.
- **No connection.** Home and any page already open stay readable, marked "Last updated 12:00 p.m.". My plan always opens, because it is on the device. A new page follows the browser's refusal, and nothing retries by itself.
- **The clock.** Mark the open page for an update when a calendar notice arrives, and at the next opening, closing or whole minute that changes a line on it. Draw in the Thing's `update`, never inside the listener, which would slow every step of the calendar. Never poll the calendar on every frame. A hidden page does nothing until it returns, then draws once.
- **Midnight.** Today becomes the new date in the same tick. A day page keeps its date.
- **Skips.** After a sleep or a wait, one update shows the final state. Notices for several saved events come in order of start, at most three, and then one line, "3 more changes in My plan".
- **Called off or moved.** A saved event keeps its place in the plan. A moved one sorts by its new date and says where it came from. If it is reinstated, it becomes normal again and gives one notice.
- **Unknown ID.** A link to an event that the calendar does not know shows "This event is no longer listed" and a link home. A saved ID that `get` does not find is removed on load and reported once in the log.
- **Rows without a job.** A new row in an old save, or a move, whose setup time has already passed gets no job and never admits anyone. `operations` then gives the phase from the hours. Show that phase.
- **Failure of one row.** A row without a title, price, venue or category is left out and reported once. The rest of the page still appears, and the audit of check 15 fails.
- **Failure of the site.** Setup catches its own errors in drawing and content, because a feature that throws in setup stops every feature.
- **Late answers.** A campus position arrives later than the page. Compare the page's ID when it arrives, and drop it if the player has moved on. When it fails, the page says "No map position" and leaves out the pin button.
- **Suspended.** When the phone is lowered, tab, filters, scroll and page stay. My plan never opens on another person's phone.
- **Saved state.** Version 1 has the plan, with ID, revision seen, reminder given and last notice, and the filters. A damaged save gives an empty plan and no error. An old calendar save keeps working, because no existing row changes.
- **Weather and season.** Only the calendar decides. Snow and cold cancel nothing.
- **Residents.** The site never says how many people will come. `attendance` counts almost nobody today, because only 2 of 1,000 households have a home and ticketed events decline everyone without a ticket.

## Interfaces

### What this item provides

The Thing is `src/things/events-listings-site/thing.ts` with ID `events-listings-site`.

- `open(route?)` opens the site in the browser. `openEvent(id)` opens an event, so search, posters, texts and news can link to it.
- `entries(from, until, filter?)` returns the merged entries with title, category, venue, price and session IDs, without a page.
- `title(row)`, `price(row)` and `venue(site)` are pure functions in `titles.ts`, `prices.ts` and `venues.ts`.
- `plan()` returns the saved sessions, and `subscribe(fn)` reports added, removed, reminder, called off and moved, each with ID and instant. phone-calendar-app and commitments-journal read these.
- `add(id)` and `remove(id)` change the plan. `add` returns `saved`, `already`, `full`, `ended` or `unknown`.
- `attachTickets(owner, provider)` gives tickets-and-venue-entry a "Get tickets" button. The provider has `offer(id)`, which returns `{state: 'on sale' | 'sold out' | 'closed', cents, held}`, and `open(id)`. Without it, there is no button and no sold-out text.
- `attachInvites(owner, {open(id)})` gives outings-with-friends an "Invite someone" button.
- `attachRoute(owner, {set(point)})` gives waypoints-and-gps-route a "Directions" button.

An attach call returns a removal function. A second holder or a missing function throws in the caller. No other wishlist item lists this one as a dependency, so the items that use a hook must add it to their `requires`.

### What it needs from web-browser-and-sites

It needs the five hooks that [search-engine](search-engine.md) names: the site registry, a handler for the address, a page mount with `present`, `open`, `back` and `cleanup` whose state survives suspension, one way to ask for data with a byte count, and a page host that is not itself a `div`. Keep the names in `src/things/events-listings-site/port.ts`. Register the name, "What's on in Waterloo and Kitchener", and as `search` only the five fixed pages. search-engine already indexes the events from the calendar, and its results should open `openEvent(id)`.

### What it uses today

Require events-calendar, game-clock, landmark-register, campus-building-registry, phone-network-and-numbers, ui-framework, localized-text-system, map-icon-set and save-state, which are installed today, and web-browser-and-sites and phone-shell, which are not and must be built first. A missing required ID stops the game at startup, and `ctx.get` throws for an ID outside `requires`.

- events-calendar: `list`, `get`, `operations`, `history` and `subscribe({consumer: 'events-listings-site'}, fn)`. A closure for rain or a storm sends no `phase` notice, only `service` and `presence` effects, so read `operations(id)` again after any notice for a listed or saved ID.
- game-clock: `now`, `at` and `boundary` for dates, and `subscribe` for skips.
- phone-shell: `offerNotice` for reminders. Without a notification owner it returns unavailable. Then use the existing `notify` of `src/connections.ts`. It shows one line on the HUD for 4 seconds of play, hides it while the phone is open, and lets the next call overwrite it. So keep a queue here: wait until the phone is closed, give one notice every 4 seconds, work out the remaining minutes when it is shown, and drop a reminder whose event has started.

### Changes to existing code

- `src/things/events-calendar/programmes.ts` gains one import and one loop. `operations.ts`, `attendance.ts` and `index.ts` get the five repairs. `capture.ts` line 125 lists declined guests from `declines`, so it must report the counts instead. Outside the tests nothing else reads them.
- `tools/things/events-calendar/coverage.test.mjs` expects 34 confirmed games at the Aud over 2026 and 2027. The Titans make it fail, so select the series `kitchener-rangers-fans` there. Repairs 3 and 4 break two more expectations. Line 36 of `scenarios.mjs`, used by `operations.test.mjs` and `check.mjs`, finds `p0002` among the declined guests, so expect a count there. Line 90 of `calendar.test.mjs` finds the July `drones` cue in a save made after a year, so collect it from `subscribe`.
- Other consumers of the calendar see more rows, and `recreation-registration-site`, which lists all sports, gets the Titans games.
- `src/hud.ts` places a pin only from a click. "Show on map" needs `pinAt([x,z])`, split from `dropPin` exactly as search-engine describes. Whichever item is built first makes it. It works while the map is open and inside `insideWorld`.
- `src/things/localized-text-system/messages.ts` gains the interface text in English and Canadian French. `inventory.mjs` stops the build on a missing French text. Names of shows, venues and festivals stay as they are. Sports, categories and states are translated.
- `src/main.ts` gains `walk.listingsQA` on loopback with `?qa`, with `entries`, `plan` and `bench`.

## Coverage

The site lists every public event in both cities. From 17 September 2026 to 16 September 2027 that is 1,103 sessions, of which 610 come from today's calendar. From 1 September 2026 to 31 August 2027, 25 dates have no event, against 122 today.

The wishlist names these, and each must be on the site at the date given:

| Event | First date after 17 September 2026 | Place |
| --- | --- | --- |
| Rangers | September 18, 19:00, Owen Sound Attack | The Aud |
| KW Titans | April 24, 2027, 16:00, Ottawa Blackjacks | The Aud |
| Warriors at Warrior Field | September 19, 11:30, UW Homecoming | Warrior Field |
| Centre In The Square | September 21, 20:00, The Australian Pink Floyd Show | Main hall |
| Campus club event | September 22, 18:00, Computer Science Club trivia night | STC 0040 |
| Oktoberfest | October 9, 11:00, Willkommen Platz | Kitchener City Hall |
| Christkindl Market | December 3, 16:00 | Kitchener City Hall |
| Blues Festival | August 5, 2027, 18:00, Clocktower fundraiser | Victoria Park |
| Farmers market | September 19, 7:00 | Kitchener Market |
| Trivia night | September 17, 20:00 | Abe Erb, Waterloo |

`venues.ts` has a row for each of the 68 listed sites of 2026 and 2027: display name, address, city and a position source. The calendar has a 69th, `university-district`, only for the street gatherings. Use these sources:

- A landmark for the city sites. `aud` is `kitchener-memorial-auditorium`, `centre-square` and `centre-studio` are `centre-in-the-square`, `market` is `kitchener-market`, `city-hall` is `kitchener-city-hall`, `waterloo-hall` and `regina` are `waterloo-city-hall`, `square`, `willis` and `uptown` are `waterloo-public-square`, `university-stadium` is `university-stadium-laurier`, `victoria` and `roos-island` are `victoria-park-kitchener`, `concordia` is `oktoberfest-festhallen`, `alpine` is `site-way-209204557`, `library-lot` is `waterloo-public-library-main`, and `perimeter` is `perimeter-institute`. The long arena name is `waterloo-memorial-recreation-complex`. More are `laurier-lazaridis-hall`, `laurier-athletic-complex`, `waterloo-park-layout`, `waterloo-tennis-club`, `kw-granite-club`, `waterloo-service-centre`, `wpl-eastside-branch`, `site-way-43648250` for Bechtel Park, `site-way-67791236` for Rockway Centre, `site-way-167410366` for Alumni Field, `site-way-87315940` for Diamond 1, and `site-node-1489635392` and `site-node-7508271550` for the Kitchener and Waterloo cenotaphs. Read the position with `get(id)` from the main entrance.
- `resolve(code)` of the campus registry for `slc`, `pac`, `cif`, `e7`, `dc`, `mc`, `stc`, `eit`, `phy` and `qnc`, and `resolve('Warrior Field')`. It returns a promise of `{status: 'found', record}`, and `record.anchor` is `[x, z]`. The raw names "cif-arena", "CIF Arena", "Columbia Icefield (CIF)" and "PAC Pool" come back missing, so `venues.ts` stores the code.
- No position for a site that neither has, such as `neighbourhoods`, both polling sites, `cruise-lot`, `observatory` and `greystone-racquet-club-waterloo`. Such a page has an address and no distance or pin.

Only places inside the playable circle, about 1,300 m around the campus, can take a pin. University Stadium, the Recreation Complex, Waterloo Park, the Perimeter Institute and Lazaridis Hall are inside. The Aud, Centre In The Square, both city halls, the market and all seven trivia pubs are outside. For those the button is disabled with "Outside the map for now". It asks `insideWorld` each time, so it works when the map grows.

## Art direction

Out & About looks like the listings page of a local weekly: warm paper, dark ink, rust red links and clear columns of times. The mark is a paper boat drawn as one SVG path in one colour, 24 px high. It has no photographs or real logos.

| Use | Day | Evening | Contrast |
| --- | --- | --- | --- |
| Page | #FFFCF5 | #1B1D22 | |
| Entry | #F6EFE1 | #26292F | |
| Text on entry | #22252B | #F1EDE4 | 13.42 and 12.48 |
| Secondary text on entry | #5A5F6B | #B4B7BF | 5.59 and 7.27 |
| Links and marks on page | #A33B12 | #FFB38A | 6.42 and 9.69 |
| Main button, label on fill | #FFFFFF on #A33B12 | #1B1D22 on #FFB38A | 6.58 and 9.69 |
| "On now" and "Free" on entry | #1C6B3A | #8FD6A6 | 5.71 and 8.56 |
| Called off and clashes on entry | #B3261E | #FFB4AB | 5.71 and 8.59 |

All are above 4.5. State and category also have words. Evening colours follow the handset's `.evening` class.

Use Inter as ui-framework defines it: 20/25 for the date, 16/22 semibold for titles and 14/19 for the rest. The phone panel is 256 px wide inside its border and padding. I assume 346 px of height below its header in a window 540 px high, to be measured first. The tab row takes 44 px and the filter row 44 px, so 258 px remain. An entry with a title of one line is 76 px high: 8 + 22 + 19 + 19 + 8. A second title line adds 22 px, and a state line adds 19 px. So three short entries fit, 3 × 76 + 2 × 8 = 244 px, or two with long titles, 2 × 98 + 8 = 204 px. A title is cut after two lines on the list and never on the event page. The longest, "Warriors men's swimming and diving vs Battle of Waterloo (Laurier Golden Hawks)", has 79 characters.

A month grid needs seven columns of 44 px, 308 px, so it appears only in Full view and on the laptop. In the 256 px panel, Month is a list of weeks, 44 px each, such as "Sep 14–20 · 23 events", which open the week. The date strip shows 5 dates of 44 px with 8 px between them, 252 px, and scrolls. On a laptop the page is 720 px wide with days on the left and the chosen event on the right.

Put entry buttons in the only `div` of the page, because the framework's 1 to 9 keys click the first nine buttons inside a `div`. Tabs and filters use `nav` and `form`.

The page is HTML on the existing handset. It adds 0 draw calls, 0 triangles and 0 MB of textures. Its code and data stay under 60 kB gzipped. The reference to render beside it is the home page for 17 September 2026 in the 256 px panel.

## Milestones

```json
[
  {
    "title": "What's on today, with titles, venues, prices and events that open",
    "goal": "Build outandabout.loo with Today, Tomorrow and Weekend, readable titles, venues and prices for every row of the existing calendar, the event page and live state lines, and repair the crew fault so listed events are not called off for a lack of simulated crew."
  },
  {
    "title": "Titans, theatre season, trivia and club events in the calendar",
    "goal": "Add the four programmes to the shared calendar as plain data with their titles, prices and venues, and make the calendar's save and its attendance decision small enough to carry them."
  },
  {
    "title": "Dates, filters, venues, My plan, reminders and the map pin",
    "goal": "Add the month, date strip, filters and venue pages, let the player save events with clashes and total cost, send reminders and notices about changes, place a pin, and provide the hooks for tickets, invitations and routes."
  },
  {
    "title": "Every screen, language, failure and the full audit",
    "goal": "Finish the phone, Full and laptop layouts, French, large text, evening colours, connection loss, suspension and damaged saves, and pass the audit of every row for two years and the performance limits."
  }
]
```

## Acceptance checks

I have not run any of these checks. The site does not exist yet, and this computer cannot run the game. The expected rows, counts and phases come from running this folder's calendar code in Node, and those of milestone 2 and the save sizes from a scratch copy with the new rows and repairs 1, 3, 4 and 5. `calledOff` and every page are only worked out on paper. web-browser-and-sites and phone-shell must be installed before any browser check can be set up.

Run `node tools/things/events-listings-site/check.mjs N ../proof` for the checks through milestone N, writing to a new folder. It uses `run` from the capture harness at 60 ticks per second. The checks marked "Node" are in `tools/things/events-listings-site/listings.test.mjs` and need no browser.

Unless a check says otherwise, use device desktop, viewport 960 × 540, `when` 2026-09-17T12:00:00-04:00, a Thursday, sky Clear, seed 37, a new save, text scale 1 and en-CA. Pose Q is `[57.8, 58.1, 1.438, 0.084]` in the Arts Quad, yaw and pitch in radians, ground 5.207 m. Record two cameras: `player`, and `wide`, a `fixed` camera with `at` (61.632, 7.267, 58.612) and `angles` [1.438, 0.219], the same as in search-engine. Only `player` shows pages. `wide` shows the student with the phone and must show no page or sign in the world. Wait for `game`, `fonts`, `terrain`, `pose` and this item's gate `events-listings-site/ready`, which loads the current and next year.

The capture adapter reads a list of steps from the case's `fixtures` and does each when `observe(tick)` reaches its tick. It opens the site on the phone or a laptop, follows a route, presses a button, revises an event through `register('qa-listings', …)`, attaches test providers, and sets network, language and text scale. `observe` returns route, tab, filters, entries with title, time, price, venue and state, plan, notices, focus and page rectangle on each tick, with `null` for a missing value. The clock is pinned to `when`. `walk.phoneQA.advanceTo` releases it, and then 60 ticks are one second of game time. A case ends with an error on a page reload or a failed request, so reloads are tested in a plain browser page.

1. **Milestone 1, this weekend at Q, player and wide views.** Open the site at tick 30. Expect "Thursday, September 17" and, first under Today, "Laurier women's hockey vs Guelph", "7:00 p.m. · $10 student", "Waterloo Memorial Recreation Complex, Waterloo". It is the only entry in milestone 1. From milestone 2, "Trivia at Abe Erb Waterloo", 8:00 p.m., follows it. Press Weekend at tick 90 and expect in the next frame 6 + 8 + 7 = 21 entries under three days. Friday's are in this order: Laurier women's soccer vs Brock 6:00 p.m., Kitchener Rangers vs Owen Sound Attack 7:00 p.m. About $30, Warriors women's hockey vs Brock Badgers 7:00 p.m. Free for UW students, Warrior Weekend 8:00 p.m., Laurier men's soccer vs Brock 8:15 p.m. and Hack the North 9:00 p.m. Saturday shows one Warriors baseball entry with "12:00 p.m. and 3:00 p.m." and ends with Hack the North, "All day". No observed tick shows an empty page. Take stills in both cameras at 60 and 120.

2. **Milestone 1, event page at Q.** Open the Rangers entry of 18 September. Expect "Friday, September 18, 7:00–10:00 p.m.", 400 East Avenue, Kitchener, "6.4 km southeast", "About $30" and no weather line. "Other dates" gives Erie Otters September 25, Kingston Frontenacs September 27 at 2:00 p.m., Saginaw Spirit October 2, London Knights October 13 and Niagara IceDogs October 16. Then open Lumen and expect "A storm can call this off". Take a still of each in the player view.

3. **Milestone 1, opening and closing, edge case.** Use `when` 2026-09-17T18:59:00-04:00 at Q and expect "Starts in 1 min" on the hockey game. At tick 120 call `advanceTo` for 18:59:58 and expect "Starts in 1 min" until the start and "On now · until 10:00 p.m." within 180 more ticks, with no change of scroll. Advance to 22:00:00 and expect the entry gone from Today in that tick. Then use `when` 2026-10-10T00:30:00-04:00. Both festhalle entries of 9 October are first under Today, Alpine before Concordia, "On now · until 1:00 a.m.", because the calendar reports phase open and admitting for both.

4. **Milestone 1, events that open (Node).** Create the clock at 2026-06-01T04:00:00Z and the calendar without residents, and skip 230 days one by one. After each day note every job and its cancellation, because milestone 2 removes old jobs. Today's code gives 56 of 503. Expect 0 of 503 in milestone 1, and 0 of 779 from milestone 2. At 2026-09-19T15:05:00-04:00 the second baseball game, `warriors-9683`, has phase open and admits. Today it is called off. Then use the residents and the roster of 12 that `controlled` in `src/things/events-calendar/fixture.ts` makes for 2026-09-18T12:00:00-04:00, because a roster has no effect without residents. Skip to 19:01. With the whole roster the Rangers game is open. With only its first person it is called off with "perimeter refused".

5. **Milestone 1, called off by rain, edge case, player and wide views.** Use `when` 2026-08-06T21:05:00-04:00, sky Rain, at Q. Expect "Movies in the Park" under Today with "Called off because of rain", and its page to keep the hours. `calledOff` returns the row and `list` does not. With sky Clear, expect "On now · until 11:00 p.m.". Take a still of the first case in both cameras.

6. **Milestone 2, the added rows (Node).** Count the public rows by series and year. For 2026 expect 1,095 rows, with 91 for Centre In The Square, 359 trivia nights, 31 club events and no Titans game. For 2027 expect 1,103, with 12 Titans games, 91, 363 and 30. Every ID is unique for 2000, 2026 to 2040 and 9999. The rows that existed before are unchanged: compare the JSON of each with a copy from before the change. No two rows at `aud` overlap from setup to release. All calendar tests pass after the three corrections named under Changes to existing code.

7. **Milestone 2, a show night and the Titans, player and wide views.** At Q with `when` 2026-10-10T12:00:00-04:00 open Today. Expect 11 entries, the first 10 and "More events", with Pat Metheny last at 8:00 p.m., "From about $74", and Billy Raffoul at 7:00 p.m., "About $40", both in Centre In The Square. Kitchener Market is there with "On now · until 2:00 p.m.". Repeat with `when` 2027-04-24T12:00:00-04:00 and expect two entries, the market and "KW Titans vs Ottawa Blackjacks", 4:00 p.m., The Aud, "About $30". Take stills in both cameras.

8. **Milestone 2, a season to save, edge case (Node).** Create residents from `population.json` and the calendar at 2026-09-17T16:00:00Z, without rain or storms, and skip 7 days one by one, delivering the notices after each. The save must be under 400,000 characters, against 3,580,623 today, and `attendance` must give the same number of declined people for each event as a copy without repair 3. Continue to 230 days. The save stays under 800,000 characters throughout, a chosen limit: the prototype needed 576,777 at most. Give `accepts` the save at days 7, 14, 15 and 230 and expect true. Expect true for a save from today's code with full lists too, load it, skip 16 days and expect no list left. Change one count to −1 and expect false. A road closure set through `report` and still in force after 15 days stays in `restrictions()`. On the evening of 2026-09-23 three events open at 7:00 p.m. and one at 8:00 p.m., and they cause two copies of the population.

9. **Milestone 3, a plan with a clash, player and wide views.** At Q open the Rangers game of 18 September and press "Add to my plan" at tick 60. In the next tick the button says "Remove from my plan". Open Warriors women's hockey of the same evening and expect "Overlaps Kitchener Rangers vs Owen Sound Attack" before saving. Save it, and save Laurier women's hockey of 17 September. My plan lists three sessions in time order, marks two as a clash and says "About $40", which is 30 + 0 + 10. Saving the two baseball games of 19 September, 12:00 to 15:00 and 15:00 to 18:00, adds no clash. Take stills in both cameras.

10. **Milestone 3, reminder, move and cancellation, edge case.** At Q save the Rangers game, with `when` 2026-09-18T17:29:00-04:00. At tick 120 advance to 17:29:58. Within 180 ticks expect one notice, "Kitchener Rangers vs Owen Sound Attack starts in 90 min". In a second case with the default `when`, register a move of the game to 19 September at 19:00, with `expected: 1`. Expect one notice, "Moved from Friday, September 18" in the plan, the entry absent from Friday and present on Saturday. Then register revision 2 with a cancellation and `expected: 2`, and expect one notice, "Called off", no amount in the total and no later reminder. In a third case save the game at noon and advance to 2026-09-18T18:15:00-04:00. Expect one notice with 45 min. In a fourth advance to 23:00 and expect none. In every case close the phone after saving, and open My plan again after the notice. Run each with a test notification owner and without one, and expect the same text from `offerNotice` and on the HUD. Without an owner, keep the phone open past 90 minutes once, and expect the notice only after it is closed.

11. **Milestone 3, dates, filters and venues.** At Q open Month in Full view. September 2026 has 65 entries, with none before the 17th, 2 on the 17th, 6 on the 18th, 8 on the 19th and 7 on the 20th. In the panel, the week "Sep 14–20" says 23 events, which is 2 + 6 + 8 + 7. Choose Sports and Kitchener for Weekend and expect the Rangers on Friday and the Warriors baseball entry on Saturday only. Choose "Free only" for Friday and expect the two Laurier soccer games, Warriors women's hockey, Warrior Weekend and Hack the North, 5 entries. Open the page of the Aud and expect the five Rangers games of check 2 after the opener. "Previous" is disabled on 17 September 2026 and "Next" on 17 September 2027. Reload in a plain browser page and expect the filters and the plan kept.

12. **Milestone 3, map pin and hooks, player and wide views.** At Q open Laurier women's rugby vs York of 19 September at University Stadium, "970 m east". Press "Show on map". Expect the phone closed, the map open, one `pin` event and the pin at (1010.59, −117.83), or at the safe landing that `landing` returns, with the map's own text for the offset. On the Rangers page the button is disabled with "Outside the map for now". Attach a test ticket provider and expect "Get tickets", then "Sold out" when it says so, and one call of `open` with the event's ID. Remove it and expect neither. Attaching a second provider throws. Do the same for invitations and routes. Take stills in both cameras with the map open and after closing it.

13. **Milestone 4, no signal, late answers and damage, edge case.** At Q open Weekend, then set the network with `walk.phoneQA.place('unknown')` at tick 200, which gives 0 bars. Press a loaded tab and expect it to work with "Last updated 12:00 p.m.". Open an event at 260 and expect the browser's message, the same `used` bytes and My plan still opening. Restore the network at 320 and expect no request by itself. In a second case the adapter keeps back the answer of the campus lookup for a page about PAC, after its file request has finished, because the harness waits for open requests. Go back, and release it. The page in view does not change. In a third put the phone away on Weekend, scrolled, wait 600 ticks, and expect the same tab and scroll. Remove the price of one series through the adapter and expect its rows left out, one report and all other rows present. In a plain browser page load a damaged save, a save with an unknown event and a save with 50 events. Expect an empty plan, one event fewer, and "Your plan is full".

14. **Milestone 4, every screen and language, player and wide views.** Repeat checks 1, 2 and 9 with device `phone` at 320 × 480, 480 × 320 and 768 × 1024, with the phone in Full, on a laptop, in fr-CA, at text scale 2 and at 2026-09-17T19:00:00-04:00 for the evening colours. Expect no sideways scrolling, no overlap, targets of at least 44 × 44 px, titles cut only on the lists and only after two lines, and at least two full entries in the panel at scale 1. In French the hockey game starts at "19 h 00" and has a French sport name. Measure each colour pair of the table from the stills.

15. **Milestone 4, audit of two years (Node).** Run `node tools/things/events-listings-site/audit.mjs`. It takes all public rows of 2026 and 2027 without the 3 street gatherings and fails on any row without a title, category, price, venue name or city. It finds 68 sites, and for each prints whether the position comes from a landmark, the campus registry or nowhere, and whether it is inside the playable area. No title contains "whock", "wsoc", "wsoft", "mhockey" or "mcurling". The ten rows of the coverage table exist at those dates and times. 1,103 sessions fall from 17 September 2026 to 16 September 2027.

16. **Milestone 4, performance at Q, player and wide views.** Freeze the scene, and read `walk.info()` after `walk.render()` with the phone's Home open and then with Weekend open. Expect 0 added draw calls, triangles and textures. Outside the harness, which replaces the clock, run `walk.listingsQA.bench()`: build Weekend, the busiest day, a month and My plan with 50 events, 200 times each. Expect a median of at most 4 ms and a maximum of at most 12 ms on Ralph, and at most 4 MB of added heap. Both limits are chosen. A `list` of one week with the new rows took 0.06 to 0.14 ms in the median and up to 4.4 ms once on this computer. Setup may take at most 120 ms for both years, chosen from the 54 ms above for one. Measure both on Ralph first.

## Out of scope

- The browser, its address bar, history and site hosting belong to web-browser-and-sites, and the business and city sites to in-game-web.
- Buying, holding and scanning tickets, sold-out shows and scalpers belong to tickets-and-venue-entry. This site only shows prices.
- The games belong to sport-watch-kitchener-rangers, sport-watch-kw-titans and the Warriors items, the hall to centre-in-the-square, the arena to kitchener-memorial-auditorium, the quiz to game-trivia-night, and stages, stalls and crowds to their own items.
- Inviting residents belongs to outings-with-friends, routes to waypoints-and-gps-route, the notice list to notification-system and the full calendar app to phone-calendar-app.
- Signing up for leagues belongs to recreation-registration-site, and written previews to local-news-outlet.
- Cambridge and the townships are outside both cities.
