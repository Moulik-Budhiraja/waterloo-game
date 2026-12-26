# Worship and congregations

## Summary

Mosques fill on Friday, synagogues on Friday evening and Saturday, Catholic churches from Saturday evening, and most others on Sunday. Congregations arrive in families and small groups, sit, stand, kneel or bow through a service of the right length, leave by the real doors and talk outside when the weather allows. In Ramadan, people gather at sunset to break the fast and stay to pray. Residents also pray at home and sit quietly in a chapel or on a bench. Congregation sizes follow the census and a national survey, and the third of residents with no religion take no part. The player can walk in, sit, listen and leave, and nothing ever shows a resident's religion.

## References

I read each source on 24 December 2026. The basis is place, so nothing is timed.

- [Census of Population 2021, City of Waterloo and City of Kitchener profiles](https://www12.statcan.gc.ca/census-recensement/2021/dp-pd/prof/index.cfm?Lang=E), Statistics Canada, religion, read through its data service.
- [Religiosity in Canada and its evolution from 1985 to 2019](https://www150.statcan.gc.ca/n1/pub/75-006-x/2021001/article/00010-eng.htm), Statistics Canada, 28 October 2021, archived copy. From age 15, 16% took part in a group at least weekly, 7% monthly, 24% yearly and 53% never, and 20% prayed alone daily and 10% weekly. Its third table gives the practice shares below.
- [National Congregations Study, fourth wave tables](https://sites.duke.edu/ncsweb/files/2022/02/NCSIV_Report_Tables_Web_FINAL2.pdf), Duke University, 2022. The median worshipper's service lasts 70 minutes, with a 23 minute sermon, 20 minutes of music and 30 minutes of socialising. I found no Canadian figures.
- [Parish search, Diocese of Hamilton](https://crm.hamiltondiocese.com/parishsearch/), for Mass times and languages.
- [Knox Presbyterian](https://knoxwaterloo.ca/sunday-worship), [First United](https://www.firstunitedchurch.ca/), [Emmanuel United](https://emmanuelunited.ca/worship/sunday-service/) and [Westminster United](https://rainbowdirectory.ourspectrum.com/directory-rainbowdir/listing/westminster-united-church/), for Sunday times. Knox, Emmanuel and Westminster serve coffee indoors afterwards.
- [St. Peter's Lutheran](https://www.stpeterslutheran.ca/), [St. Andrew's Presbyterian](https://www.standrewskw.com/), [Historic St. Paul's](https://www.historicstpauls.ca/), [St. John the Evangelist](https://stjohn316.com/), [First Mennonite](https://www.firstmennonitekitchener.ca/), [Waterloo Pentecostal](https://wpa.church/) and [WMB](https://www.wmbchurch.ca/), for Sunday times.
- [Waterloo Masjid](https://waterloomasjid.com/main/), [Islamic Centre of Waterloo](https://centres.macnet.ca/icwaterloo/) and [Kitchener Masjid](https://centres.macnet.ca/kitchenermasjid/), December 2026. Each has two or three Friday prayers. Waterloo Masjid's takes 20 minutes. The Islamic Centre lists dawn, sunset and night prayers on 24 December at 6:27, 16:50 and 18:17.
- [Kitchener Masjid renovation](https://centres.macnet.ca/kitchenermasjid/renovation-project-mac-kitchener-masjid/), undated. Friday attendance is above 1,500.
- [CBC, 10 April 2023](https://www.cbc.ca/lite/story/1.6796559). About 500 people attend evening prayers on campus in Ramadan.
- [CTV, 17 February 2026](https://www.ctvnews.ca/kitchener/article/islamic-community-prepares-to-mark-ramadan-in-waterloo-region/) and [Ramadan dates](https://www.timeanddate.com/holidays/canada/ramadan-begins). Ramadan began on 18 February 2026 and is expected on 8 February 2027.
- [Multi-faith spaces, University of Waterloo](https://uwaterloo.ca/equity-diversity-inclusion-anti-racism/resources/multi-faith-spaces), 2026, for the prayer rooms, their hours and St. Bede's times.
- [UWMSA](https://uwmsa.com/). A search summary gave Friday prayers in SLC 3252 at 12:19 and 13:50 on 25 December 2026. Label these `summary`.
- [Chapel and Community Supper](https://uwaterloo.ca/grebel/current-students/chapel-and-community-supper) and [About the Chapel](https://uwaterloo.ca/grebel/about-chapel), Conrad Grebel, current. Chapel is on Wednesday at 16:30, or 16:45 in spring term.
- [St. Jerome's campus ministry](https://uwaterloo.ca/st-jeromes/student-life/campus-ministry), for Mass and meditation times.
- [Temple Shalom](https://templeshalom.ca/), archived 16 April 2026. Services run from 10:30 to 12:00. It has its own sanctuary in Westminster United's building.
- [Brahmrishi Mission Kitchener](https://brahmrishimission.org/services.htm), read December 2026. Sunday has 150 minutes of songs, talk and lamps from 11:00, then a meal. The [Golden Triangle Sikh Association](https://thegtsa.com/) meets on Sunday morning in Petersburg, off the map.
- [St. John's Romanian Orthodox](https://orthodox-world.org/en/i/24174/canada/ontario/kitchener/church/saint-john-the-baptist-orthodox-church), undated, read in a search summary. The liturgy is on Sunday at 10:00. The register says "Saint John the Baptizer".
- [Pedestrian flow through doors](https://puc.overheid.nl/doc/PUC_1878_14/1), Dutch government, 1.3 people a second for each metre.

## Player experience

Just before 11:00 on a Sunday, people come up the path to St. Michael's in twos and threes. A father holds a small girl's hand.

Inside, most seats are taken, with gaps between families. A latecomer slips into the back row. I press E beside an empty seat and sit. The room moves together but not in step.

Afterwards circles of three to five stand on the grass. In January the doorway is crowded instead.

On Friday at noon shoes sit in pairs outside the prayer room on the third floor of the Student Life Centre. Inside, people sit on the carpet listening. Then they rise, close the gaps, and bow in rows not quite in line with the walls. On a Ramadan evening somebody passes dates, and at sunset the whole room eats.

A bad version shows clones that rise on one frame, a room that is always full, a crowd that vanishes, prayer rows facing the wrong way, or a pop-up that names somebody's faith.

If I run between the seats, people turn. An usher asks me quietly to stop, and then to leave. If I hurt somebody, people run for the doors and the service is over.

## Behaviour and numbers

World seed, dates and draws follow the [daily routine planner](daily-routine-planner.md). A draw is `floor(1000 × random(seed(JSON.stringify([worldSeed, key, date, 'worship', 0, purpose])))())`, using `random` in `src/geo.ts`, which returns a generator, and `seed` in `src/things/resident-model/index.ts`. A choice for life uses `'habit'` in place of the date. An event happens when its draw is below its cutoff. The world seed is 1. Every number below without a source is chosen, to keep people apart and at an ordinary pace.

### Who belongs to what

Population synthesis and personality traits leave religion to this item. Assign it by quota alone. Never use a name, language, birthplace, address or looks.

Assign by unit. A unit is the adults of a family with everyone under 18 in the household. Each adult in a `nonFamilyShared` household is a unit, and so is each lodger. Any child joins the first. In a family with two or more adults, the adult with the second-lowest ID becomes a separate unit when the household's `mixed` draw is below 200. I found no local count. The key of a unit is its lowest member ID, and the key of the `mixed` draw is the household ID.

Take each city's units in rising order of their raw `order` draw, before it is multiplied, then by key. Give each whole unit of n people the affiliation with the largest shortfall, share × (people assigned so far + n) − people already in it. Ties go to the earlier table row. Units from a later population revision come after all earlier ones, so nobody's affiliation changes. A household with no known city counts as Waterloo.

Counts are from the census and practice shares, in percent, from the survey. A is monthly or more in a group, B is weekly or more alone but less in a group, and C is at least yearly.

|Affiliation, in table order|Waterloo|Kitchener|A|B|C|
|---|---|---|---|---|---|
|No religion|44,575|81,475|0|0|0|
|Catholic|21,185|56,665|25|17|27|
|Christian, not specified|9,720|22,625|44|15|20|
|Muslim|9,540|19,140|42|23|15|
|Hindu|5,580|9,610|31|23|34|
|United Church|3,960|5,810|19|15|26|
|Lutheran|3,780|7,750|31|15|26|
|Anglican|3,290|6,090|19|17|26|
|Christian Orthodox|2,810|11,020|26|19|34|
|Other Christian|2,510|4,860|35|17|18|
|Presbyterian|2,030|3,555|35|12|20|
|Anabaptist, including Mennonite|1,545|2,525|75|10|8|
|Sikh|1,390|6,520|48|12|36|
|Buddhist|1,335|3,015|15|17|45|
|Baptist|1,280|3,520|54|12|15|
|Pentecostal|1,145|4,170|72|9|8|
|Other religions|1,085|2,400|24|30|25|
|Jewish|640|525|24|9|49|
|Jehovah's Witness|370|1,020|86|5|5|
|Reformed|215|655|35|12|20|
|Methodist and Wesleyan|205|795|46|12|19|
|Latter Day Saints|170|330|80|7|7|
|Indigenous spirituality|35|70|22|34|15|

The columns add to 118,395 and 254,145. Divide by these sums. Catholics are 17.9% of Waterloo and 22.3% of Kitchener.

Each unit makes one lifelong `practice` draw. It is `weekly` below 7 × A rounded, `monthly` below 10 × A, `private` below 10 × (A + B), `occasional` below 10 × (A + B + C) and `none` otherwise. Seven in ten of A are weekly, from 16 ÷ 23. For Catholics the cutoffs are 175, 250, 420 and 690. Label these shares `national`.

A unit in which an adult has the `devout` trait moves up one step, from `occasional` to `private` to `monthly` to `weekly`. A unit of `none` does not move.

### Who goes this week

Each unit makes one `attend` draw for each week. Its key uses the Sunday that ends the week. The cutoff is 850 for `weekly`, 300 for `monthly`, 30 for `occasional`, or 1.5 weeks a year, and 0 for others. Holiday owners raise `occasional` on their days.

The expected share of an affiliation in one week is A × (0.7 × 0.85 + 0.3 × 0.30) + C × 0.03, or 0.685A + 0.03C. Both cities together expect 58,808 people a week, or 15.8% of residents. The survey's national shares give 16.4% the same way.

A unit goes together. If one member has a shift, class or care duty, the others still go. A child under 13 never goes or stays home alone.

### Which congregation and which service

A row is a place in the [landmark register](landmark-register.md). Give each a tradition in `tools/things/worship-and-congregations/traditions.json`, keyed by register ID, with its evidence. Christian, not specified, and Other Christian share the `christian` rows. One unit in ten of Other religions uses the Unitarian row. The rest, and Indigenous spirituality, stay private.

Seats come from the place's own space when it supplies one. Until then a row has floor(footprint × 0.5 ÷ 1.2) seats, and a mosque floor(footprint × 0.5 ÷ 0.75), held between 40 and 900. St. Michael's has 1,530 m² and gets 637. Kitchener Masjid's 2,477 m² gives 1,651, held at 900. Three Friday prayers then hold 2,700, above its reported 1,500. Notre Dame Chapel, St. Bede, Simply Church, World Outreach Ministries and Martin Luther University College sit in larger buildings, so give them 150. Conrad Grebel's has 120 chairs.

Each unit has a home congregation for life. Take its tradition's rows in rising ID order, weigh each by seats × exp(−distance ÷ 2,500 m), and pick with the `congregation` draw. A home with no address uses seats alone. Only 2 of the 1,000 present households have one. Multiply by 3 when a service there is in a language other than English that an adult of the unit speaks. Skip a service in a language nobody in the unit speaks, unless the tradition has no other.

A unit has a favourite service for life, by weight. Saturday from 16:00 has 20, Sunday before 9:45 has 20, Sunday from 9:45 to 13:59 has 45 and Sunday from 14:00 has 15. Services in one band share its weight. Friday services share equally.

When a service is booked to 95% of its seats, the next unit takes the next service there that week, then the next nearest congregation of the tradition. If a whole tradition passes 95%, open a sitting, labelled `added`, at the row with the most wanted seats, 135 minutes after its last service that day, up to three a day. A unit that still has no place prays at home and counts as `unserved`. Hindus want 3,381 places against 406 seats, and Buddhists 506 against 58, because their other temples are not in the register. On Friday 8,380 Muslims want 5,537 listed places, so Al-Salaam and Umul-Qura add sittings. Sikhs have no row. They leave by car on Sunday for the Golden Triangle gurdwara between 8:30 and 10:30 and return three hours later, through the planner's off-map destination.

### The week's timetable

Times are Toronto time. `published` means the community or diocese says so. Other times are `inferred`.

|Row|Services|
|---|---|
|St. Michael's; St. Aloysius|Sat 17:00; Sun 9:00, 11:00, 19:00|
|St. Agnes|Sat 17:00; Sun 6:00 (Ge'ez), 9:00, 11:00, 19:00. In July and August Sat 17:00, Sun 6:00, 10:00, 19:00|
|Our Lady of Lourdes|Sat 17:00; Sun 9:00, 11:00|
|St. Louis; St. Mark's|Sat 17:00; Sun 9:30, 11:30|
|Blessed Sacrament|Sat 19:00; Sun 8:15, 10:00, 11:45|
|Holy Family|Sat 17:00; Sun 11:00 (Croatian)|
|Our Lady of Fatima|Sun 9:00 (Portuguese)|
|St. John's, 85 Strange|Sat 17:00, 19:00 (Spanish); Sun 9:00, 11:00 and 13:00 (Spanish)|
|Sacred Heart|Sat 17:00 (Polish); Sun 8:30 (Polish), 10:00, 11:30 (Polish), and 19:00 from September to June|
|St. Anne's|Sat 16:00; Sun 9:30, 14:00 (Vietnamese)|
|St. Anthony Daniel|Sat 17:00; Sun 9:00, 11:00, 17:00 (Korean)|
|St. Mary's, Kitchener|Sat 17:00; Sun 8:30, 11:00|
|St. Teresa's|Sat 17:00; Sun 10:00|
|St. Francis|Sat 17:00; Sun 9:00, 11:00, 17:30 (Malayalam)|
|Notre Dame Chapel|September to June: Sun 19:00; Tue to Thu 12:15|
|Conrad Grebel Chapel|Term Wednesdays 16:30, or 16:45 in spring|
|St. Bede|Mon 18:00; prayer Mon, Wed, Fri 12:00; meditation Tue 12:00|
|First United; Westminster United|Sun 10:30|
|St. Peter's Lutheran, Kitchener|Sun 11:00|
|Waterloo Pentecostal|Sun 9:00, 11:15|
|WMB|Sun 10:15, and 10:00 from 3 January 2027|
|Waterloo Masjid|Fri 12:40, 13:55|
|Islamic Centre of Waterloo|Fri 12:00 (Arabic), 13:00, 14:00|
|Kitchener Masjid|Fri 12:15, 13:15, 14:15 (Arabic)|
|SLC 3252 and 3254|Fri 12:20, 13:50, labelled `summary`|
|Temple Shalom|Sat 10:30. Friday 19:00 is inferred|

Knox, Emmanuel, Parkminster, St. Andrew's Presbyterian, Historic St. Paul's, St. John the Evangelist, First Mennonite, KMB and St. John the Baptizer meet on Sunday at 10:00, published. Every row not named uses a default. Christian, Buddhist and Unitarian rows meet on Sunday at 10:00 and the Hindu row at 11:00, as the Brahmrishi Mission does. St. Joseph's also has Saturday 17:00. The Adventist church meets on Saturday at 11:00. Mosques meet on Friday at 13:15, and Beth Jacob on Friday at 19:00 and Saturday at 9:00. Add 60 minutes to every mosque time during daylight saving time, because solar noon moves by an hour. Label those `inferred`. St. George in Waterloo stays in `christian` until somebody identifies it.

Weekday chapel, Mass and meditation take units of the tradition with a home, class or job within 900 m, when a daily `weekday` draw is below 100.

### Going there and going in

A party is the people of one unit who attend. Parties enter the building at these minutes from the start, spread evenly by rank between the points.

|Share of parties in|0%|15%|25%|30%|50%|70%|90%|95%|100%|
|---|---|---|---|---|---|---|---|---|---|
|Ordinary service|−20||−10|||−3||+2|+8|
|Friday prayer|−25|−12|||0||+10||+14|
|Ramadan evening, from sunset|−40|||−20|||−3||+10|

The planner sets off each party to arrive then. Until commute-mode-choice is built, parties within 900 m by path walk, others with a car drive, and the rest use the planner's transit. A full lot sends cars to a legal space the parking owner offers within 600 m. Without that owner, draw no car and bring the party in on foot from an unseen path point 60 to 120 m away.

A child under 7 holds an adult's hand. People hold the door for anyone 2.5 m behind. A door passes 1.3 people a second for each metre of clear width less 0.3 m. A 1.8 m door passes 1.3 × 1.5 = 1.95 a second and a 0.9 m door 0.78. None may be narrower than 0.6 m.

A party sits side by side, in the row nearest its preferred depth that has room. By lifelong draw, below 200 prefers the front third, below 550 the middle and the rest the back. Under 70% booked, leave one empty seat between parties. A latecomer waits at the back up to 60 s for people to stand or sing, then takes the nearest free seats. Before the start 60% talk softly, 25% sit still and 15% pray.

In mosques, the Hindu temple and the campus prayer rooms, people take off their shoes at the racks in 6 s and put them on again in 10 s. Before prayer 35% wash for 60 s at a basin, two people to a metre of counter. Where a space has a separate women's area or screen, use its owner's split. Otherwise women and men use the same hall in separate rows with a 1.2 m gap, and nobody is refused.

### The order of service

Each step has a start in minutes and a posture. A place may replace its own. Never use the words of a real rite or copy a real leader.

|Outline|Used by|Steps|Length|
|---|---|---|---|
|`mass`|Catholic and Anglican, weekends|0 stand and sing, 5 sit, 15 stand, 18 sit, 30 stand, 34 sit, 38 stand, 42 kneel, 48 stand, 51 walk to the front by rows and kneel after, 57 stand|60|
|`word`|Other Protestant and `christian`|0 stand and sing, 7 sit, 20 stand and sing, 26 sit for the sermon, 49 stand and sing, 56 sit, 66 stand|70|
|`praise`|Pentecostal|0 stand and sing, 25 sit, 35 sit for the sermon, 75 stand and sing|90|
|`liturgy`|Orthodox|0 stand, 40 sit, 55 stand|105|
|`short`|Weekday chapel, weekday Mass, campus prayer|0 stand and sing, 4 sit, 22 stand, 26 sit, 29 stand|30|
|`friday`|Mosques, SLC|0 sit on the floor and listen, 13 stand and close the rows, 14 pray two units|20|
|`shabbat`|Synagogues|0 stand, 5 sit, 30 stand, 38 sit, 60 stand, 66 sit, 84 stand|90|
|`evening`|Synagogues on Friday|0 sit, 15 stand, 25 sit, 45 stand|60|
|`lamps`|Hindu|0 sit on the floor and sing, 90 sit and listen, 120 stand with the lamps, 150 end, then a shared meal of 35|150|
|`still`|Buddhist, meditation|0 bow, 1 sit still, 59 bow|60|

`word` has the study's 20 minutes of singing and 23 minute sermon. Weekday Mass lasts 25 minutes and First United's service 60, so shorten their outlines in proportion, as when the next service there starts less than 15 minutes after the end.

At each change everyone starts after a personal delay of 0 to 0.9 s, by lifelong draw, plus 0.04 s for each row behind the front. Sitting to standing takes 1.2 s, and 1.9 s from age 70. Standing to kneeling takes 1.6 s. From 75, one in four stays seated throughout and bows the head for kneeling. During singing 60% hold a booklet, and in `praise` 40% raise a hand for 5 to 20 s. In a sermon each person shifts or looks round once in 25 to 70 s, and 2% close their eyes. A child under 7 turns, leans or whispers every 8 to 25 s. One child in 12 is taken out for 3 minutes.

One unit of Friday prayer lasts 180 s, with 118 standing, 12 bowed, 6 standing, 15 face down, 8 sitting, 15 face down and 6 rising. In daily prayer with others a unit takes 90 s, with each part halved. Everyone moves within 0.5 s of the leader's cue. Prayer rows face Mecca, at 21.4225° N, 39.8262° E, along the great circle. From Waterloo that is 53.8° east of north, or yaw −0.938. Rows are 1.2 m apart with 0.6 m for each person, and they do not turn to match the walls.

### Leaving and talking outside

Parties rise in an order drawn for that service. From the end, 10% are up by 30 s, 60% by 120 s, 90% by 300 s and all by 900 s, evenly between those points. After a Friday prayer it is 50% by 40 s, 85% by 120 s and all by 600 s. Each walks 20 s to the door and waits its turn. A party counts as out when its last person has passed.

Where there is a hall with coffee, 45% of parties go there for 20 to 35 minutes, 25% talk outside and 30% leave. Elsewhere 45% talk outside and 55% leave.

Take the talking parties in the order they come out. Each joins the next one if that comes out within 60 s and they make at most five people. A pair takes no third party, and a person alone with nobody to join leaves. A circle stands for 3 to 20 minutes. By its draw 40% end by 6 minutes, 80% by 12 and all by 20, a mean of 8.6.

Use the first line that applies, from the comfort service's felt temperature.

|Weather|Share that talks outside|Time multiplied by|
|---|---|---|
|Felt below −10 °C|8%|0.4|
|Rain or snow falling|Under a roof only, 15%|0.6|
|Felt from −10 to below 0 °C|20%|0.6|
|Felt from 0 to below 10 °C|35%|0.8|
|Anything warmer|45%, or 30% above 32 °C, in shade if there is any|1.0|

Multiply the share by two thirds after a Friday prayer, and by five ninths where there is coffee. Those kept in by weather talk in the lobby for half the time, up to one person for each 0.8 m², and the rest leave.

A circle stands on level ground 4 to 18 m from the door, at least 1.5 m from the middle of any path, 2.2 m from the next circle, off roads, planting and wet ground, and never before a ramp. Its people face in, 0.45 m from its centre for two and up to 0.95 m for five. One talks at a time for 3 to 7 s while others nod, look away or laugh. Children under 10 play within 6 m, away from the road. People say goodbye for 2 to 4 s and go on.

### One attendance from decision to end

|Moment|What happens|Who can see it|
|---|---|---|
|Monday 04:00|`attend` is drawn and seats are requested|Planner `quote` and `reserve`|
|Service day, 04:00|The booking and arrival are final unless a duty changes|Planner, off-screen simulation|
|Departure|The party leaves home together|`on` sends `departed`|
|At the door|A hand meets the handle|`arrived`, once a person|
|Seated|The seat is held by name|`scene` shows the person|
|Each step|The leader's cue, then each delay|`step`|
|End|Seats free as people stand|`ended`|
|Outside|A circle forms, with its end time fixed|`gathered`, then `dispersed`|

A party later than half the service turns back. A cancelled booking frees its seat at once.

### Friday at work

The free lunch must hold the walk there, 20 minutes, 5 minutes for shoes and the walk back. Take the earliest service that fits. When none does, the person prays the midday prayer for 8 minutes in a prayer room within 400 m, or at home later. People on campus that day use the SLC, whatever their home mosque.

### Ramadan

Until holiday-and-cultural-observances supplies the calendar, use Ramadan from 18 February to 19 March 2026 and from 8 February to 8 March 2027. Label dates `expected` until a community announces them, then move the month.

Sunset comes from `Ephemeris.day(point, date)`. Dawn and night prayer begin when the sun is 15° below the horizon, which `day` does not give. Find it with `crossings` in the ephemeris's `events.ts` and `sunDirection` in its `orbits.ts`. Round times up to the next whole minute. For 24 December 2026 the game's ephemeris gives 6:27 and 18:17 and sunset at 16:50:31, against the Islamic Centre's 6:27, 18:17 and 16:50.

Each evening a Muslim unit that did not book elsewhere makes two draws, `iftar` and `night`. The cutoffs are 120 and 250 for `weekly`, 60 and 100 for `monthly`, 20 and 30 for `occasional` and 0 for others. The cities' 28,680 Muslims then give 1,315 meals out and 2,598 at night prayer, against 3,186 places in the six mosques. Mosques share a meal every evening, and SLC on weekdays in term for up to 297 people. The reported 500 need a larger room, which student-life-centre must name.

At the SLC on Friday 12 February 2027 sunset is at 17:48:28. People arrive from 17:08, and dates and water are out by 17:38. At 17:49 everyone eats dates. At 17:53 they pray three units of 90 s, until 17:57:30. The meal is from 18:00 to 18:40. Night prayer begins at the later of 19:30 and ten minutes after its time, here 19:09. Its four units end at 19:36. Extra prayers run from 19:38 to 20:29, as four of five minutes, a five minute rest, four more and three units of two minutes, or 20 + 5 + 20 + 6 = 51 minutes. The wait and 19:30 start are the Islamic Centre's.

Adults of 18 to 74 in `weekly` and `monthly` units fast, except anyone recorded as ill, travelling, pregnant or nursing. At home the household has a 25 minute meal starting 40 minutes before dawn, and dinner moves to sunset.

### Prayer at home and quiet reflection

Each unit has a lifelong `home` draw. Below the first number it prays at home daily, and below the second weekly. The cutoffs are 800 and 950 for `weekly`, 400 and 800 for `monthly`, 500 and 1,000 for `private`, and 0 for the others. National shares then give 20.2% daily and 10.3% weekly, against the survey's 20% and 10%.

- Muslim units that pray daily pray five times. Those at home pray within 30 minutes after dawn, 13:00 (14:00 in daylight time), mid-afternoon, sunset and night. Mid-afternoon is 2 hours 45 minutes before sunset. Washing takes 90 s. A unit at home lasts 75 s, with 40 standing, 6 bowed, 3 standing, 8 face down, 4 sitting, 8 face down and 6 rising. The five prayers have 2, 4, 4, 3 and 4 units, so they take 150, 300, 300, 225 and 300 s. The mat lies along yaw −0.938 in a clear 0.8 × 1.4 m.
- Other units sit, stand or kneel in a bedroom or living room for 5 to 15 minutes, by daily draw, within an hour of waking or of bed. Hindu and Buddhist units use a small shelf. Others at home join when the draw is below 400.
- Weekly units do so on one lifelong weekday evening between 19:00 and 21:30.

Quiet reflection is for everyone. When the planner has a free passive window of 20 minutes or more, 30 in 1,000 become a quiet sit of 5 to 20 minutes, spread evenly. The person takes the nearest bench within 400 m facing water or trees, or a window at home in rain or below 0 °C. Units with a religion use an open chapel within 600 m instead half the time. A chapel has two visitors an hour from 9:00 to 17:00 and one an hour otherwise. A quiet person moves once in 20 to 60 s and holds no phone, drink or book.

Quiet visitors may enter Notre Dame Chapel from 8:30 to 21:30 on weekdays and to 17:30 at weekends, the SLC room from 5:30 to 23:30, other campus rooms at their published hours, and any church in the hour before and after a service. Meditation is at Notre Dame on Monday at 19:00 and Renison room 0103 on Thursday at 12:00, with `still` cut to 30 minutes.

### The player

The player enters by the ordinary door and sits with E through the present action in `src/actions.ts`, which `src/life.ts` refuses within 0.494 m of somebody standing still or seated. It adds no key, prompt or score. Talk already works on anybody the crowd draws within reach, except while the player sits. If the player takes a booked seat, the party moves along.

When the player stands within 2.2 m of a circle for 1.5 s, facing it within 40°, the nearest person turns, steps back 0.3 m and greets the player once. The circle closes 2 s after the player walks away.

A disturbance is a run between the rows, a jump onto a seat, a shout, a thrown object or a loud device, in the room or within 8 m outside an open door. Walls, glass, closed doors and other floors stop it. Perception reports none, so read the player's position, `running` and jump each frame. The game has no player shout or loud device, so those and throws arrive only through `disturb(owner, kind, point)`, for later owners and the checks. On the first, people within 6 m turn their heads for 1.5 s. On a second within 60 s, the usher walks over at 1.3 m/s, stops 1.2 m away and says one soft line. Show it with `city.notify`, because an unrecorded line gets no caption. On a third within 5 minutes, the usher asks the player to leave and points at the door for up to 45 s. Trespass-and-bans decides the rest once built. Five quiet minutes clear the count, and leaving clears the request.

A punch, a weapon or a fall that injures ends the service at once. Read it from `crowd.encounters.active`, which moves nobody inside a building, so the person struck reacts on the spot and leaves afterwards. Until panic-and-crowd-flight decides otherwise, everybody else hurries to the nearest door away from the danger, at the door flow above, starting within 15 m and the rest 3 s later. The next service starts on time unless the police or fire owner holds the room.

A resident who meets the player in an aisle stops, waits 0.8 s and goes round. The crowd's `separateContacts` already stops the player 0.69 m from anybody it draws, and this item's figures need the same. The one touched steps back up to 0.3 m if that is free, unless kneeling or face down.

### Sound

Make five sounds by script with the sound pipeline: a room rising, a low murmur, a new tune sung without words, feet on carpet, and shoes set down. Play at most eight at once. Singing is at 62 dB at 5 m in a room of 100 people, plus 3 dB for each doubling up to 68 dB. A closed door takes off 30 dB and an open one 12 dB. Add no bell or recorded rite.

## States and edge cases

A service is `planned`, `gathering` from 25 minutes before the start, or 40 in Ramadan, `running`, `leaving`, `social`, `over`, `cancelled` or `stopped`. A person is `booked`, `travelling`, `entering`, `seated`, `out`, `leaving`, `talking`, `hall` or `gone`. Both are computed from the instant, so late arrival, a clock jump and a reload give the same scene.

- **Closed or missing building.** If the place is shut, dark, flooded or held, the service is cancelled with that reason, and those on the way turn round. If a place has no interior, people go through the outside door and are counted but not drawn.
- **No seat list.** If a space gives no seats, use the chairs already in the room. If there are none, stand people on a grid in the largest room, 1.5 m in from the walls, with rows 0.95 m apart, 0.55 m a place and a centre aisle of 1.6 m.
- **Full room.** Up to 10% more may stand along the back wall, 1.2 m clear of every door. The usher turns back the next party.
- **Overlap.** The next congregation waits outside until 80% of the last has left, or five minutes before its own start.
- **Two congregations in one room.** If they clash, the `published` service wins, or else the lower row ID, and the other moves by its own length plus 15 minutes. Forest Hill United and the Dream Korean Methodist church clash today.
- **Clock changes.** Plan nothing between 02:00 and 02:59 on 14 March 2027. The key uses date and start, so the repeated hour on 1 November 2026 adds nothing.
- **Term and storms.** Notre Dame and Grebel stop outside their terms. A storm that closes roads cuts attendance to those within 900 m.
- **Existing sitters.** The room draws two seated patrons in the Grebel Chapel at all hours, at (−284.52, 348.25) and (−270.86, 355.19). Hide each with a `Crowd.guidance` entry for its number, `200000 + block × 149 + level × 8192 + index`, now 6,444,565,491 and 6,444,565,492. Give the entry `inLift` and a position 1,000 km away, so that it takes no place in the crowd. Delete it to show them again. The room's random sequence is untouched.
- **Late work.** Every load carries the service's key and a generation number. Drop a result for an older one. A failed load keeps the people already drawn, retries after 5, 20 and 60 s, and reports. Catch it here, because a `setup` that throws stops every feature and the map, and an `update` that throws stops this item and all that require it.
- **Stop and restart.** Stopping releases bookings, seats, listeners, figures, sounds and guidance entries, and hands residents to the planner where they stand. The host restarts only all features together, so `worshipQA.enable(false)` runs this clean-up alone.

Save only what the player did, as `worship.1`. For each place it holds the last visit, the disturbance count, any request to leave and the start of any service the player stopped. Keep the latest 64 places at 56 bytes each, or 3,584 bytes. Affiliation, practice and attendance are recomputed, never saved.

### Privacy and respect

Nothing in a player build shows or prints a resident's affiliation, though a weekly attender may tell a friend. No clothing, reaction, price, crime or suspicion depends on it.

## Interfaces

### Code and service

Put the code in `src/things/worship-and-congregations/`, as `index.ts`, `belong.ts`, `timetable.ts`, `scene.ts`, `figures.ts` and `thing.ts`. Data and checks go in `tools/things/worship-and-congregations/`, exports in `public/assets/things/worship-and-congregations/` and tests in `tests/worship-and-congregations.test.mjs`.

```ts
type Evidence='published'|'summary'|'inferred'|'added'|'expected'
type Place={kind:'row',id:string}|{kind:'room',block:number,level:number,zone:string}
type Service={key:string,place:Place,start:number,end:number,outline:string,language:string[],evidence:Evidence,seats:number,state:string}
type Space={room:Place,doors:Door[],seats:{at:V,yaw:number,row:number}[],front:V,lobby?:Zone,hall?:Zone,racks?:V[],basins?:V[],outside:Zone[],views:{back:V}}
interface Worship{
  services(place:Place,from:number,until:number):Service[]
  next(place:Place,after:number,language?:string):Service|undefined
  attendance(key:string):{wanted:number,booked:number,inside:number,outside:number,unserved:number}
  scene(place:Place,instant:number):{state:string,step?:string,people:Person[],circles:Circle[]}
  schedule(owner:string,revision:number,place:Place,rules:Rule[]):()=>void
  space(owner:string,revision:number,place:Place,read:()=>Space|undefined):()=>void
  outline(owner:string,revision:number,id:string,steps:Step[]):()=>void
  season(owner:string,revision:number,read:(year:number)=>Season[]):()=>void
  hold(owner:string,place:Place,from:number,until:number):()=>void
  invite(owner:string,key:string,people:string[]):{accepted:string[]}
  admit(key:string,actor:string):{seat?:number,reason?:string}
  confides(resident:string,listener:string):string|undefined
  disturb(owner:string,kind:string,point:V):void
  on(filter:Filter,listener:(event:Event)=>void):()=>void
  adopt(id:string,service:unknown):void
}
```

Results are immutable. A later revision replaces an earlier one. An older one, or an unknown outline, posture, tradition, place or kind, throws. A place's own item beats this item's table, which beats the defaults. Events are `departed`, `arrived`, `step`, `ended`, `gathered`, `dispersed`, `disturbed`, `cancelled` and `stopped`, sent after the change with the key, place, people and instant. Drop a listener that throws, and name in the console one that takes over 2 ms.

### What this item uses

On 24 December 2026 none of this item's fourteen dependencies is in `src/things/`. The planner has a spec and the rest are wishlist entries, built before this item. List `daily-routine-planner` in `requires`, with the built `landmark-register`, `resident-model`, `game-clock`, `sun-moon-ephemeris`, `temperature-and-comfort`, `level-of-detail`, `navigation`, `relationships`, `audio-system` and `save-state`, because `ctx.get` reads only listed IDs. A missing listed ID stops every feature, so an unbuilt item is never listed and calls `adopt` when it arrives.

- [Daily routine planner](daily-routine-planner.md). Register one provider with `Routines.register`, family `worship`, as social leisure at a fixed time. It may move a meal by up to 60 minutes.
- group-walking-and-formations must give `start(people, route, formation)` with an arrival event and `cancel`. Until then give each person a navigation route, 0.65 m beside the leader where the path is 1.8 m wide and 0.9 m behind elsewhere. The leader waits for anyone 4 m back.
- places-of-worship and the eleven landmark [entries](../wishlist/city-landmarks.json) promise interiors but no list of seats. Each must call `space`. Until one does, use the fallback above.
- [Landmark register](landmark-register.md). Its worship records hold placeholder hours, Sunday 9:00 to 11:00, except St. John's Lutheran, Monday to Friday 8:30 to 17:00. Replace them with one `attach('worship-and-congregations', version, bindings)` call for all places. Each needs two bindings for its service `worship`, both open from 45 minutes before the first service of a run to 45 minutes after the last, plus quiet hours. One without a `route` sets the posted hours. The other has the route `worship-door`, because outside the placeholder hours only a routed binding makes a place `open`. `Hours` needs a `url`, and dated changes go in `exceptions`. Each call replaces the last and throws unless the version rises. Never call it from a register listener.
- [Resident model](../../src/things/resident-model/index.ts). Read `get`, `household` and `alias`. The live game holds only its starting cast, so await `loadIdentity(id)` for anybody else. Never commit an affiliation there, because every feature can read it.
- [Personality traits](personality-traits.md) `has(id, 'devout')`.
- [Population synthesis](population-synthesis.md) supplies homes, cities and languages. Until it is built, fetch `public/assets/population.json` once, 1,089,926 bytes with 2,493 people, to assign everybody. If that fails, hold no services and retry as above.
- [Household home routines](household-home-routines.md) `activity` takes home prayers, and `rhythm` the dawn meal and sunset dinner. Without it, home prayer is planned but not drawn.
- [Off-screen simulation](off-screen-resident-simulation.md) owns presence away from the player. [Perception](perception.md) already reads everybody the crowd draws, so call no `track` for them. [Relationships](relationships.md) `apply` takes one `warm` outcome for each pair that shared a circle, once a week. Skip pairs the player has never met, because commits stay in the save.

**Bodies.** Near people use the crowd's bodies through `Crowd.guidance`, under the number 9,200,000,000 plus the resident's number, which no map room uses today. From 9,000,000,000, numbers 1, 18, 21, 26, 54 and 87 already belong to shop staff. After `loadIdentity`, bind each with `Residents.alias` at every start, because that link is not saved. Talk shows `firstName(number)` from `src/city-state.ts`, which would invent a name, so make it look first in a map that this item fills. Use the planner's number when it has one, so that nobody gets two bodies.

`Guidance` in `src/crowd.ts` line 33 has no pose, so add an optional `action`. Leave `Crowd.find` setting `walk`, which keeps one body through sitting and standing. `Crowd.tick` then copies every field to the row and passes `action` to `Person.pose`. `seated` and `talk` exist. Apply kneeling, bowing, face down, singing and booklet poses after `crowd.tick`, in this item's `update`, until sitting-leaning-lying-poses supplies them. Navigation deletes the entry on arrival, on a cancelled route and in a fight, so write this item's own entry in the same frame, and again after a fight.

The crowd draws at most 43 people, or 26 on a phone, less `reserved`, and within 29 m on an upper floor. Give entries only to that many, those nearest in the camera's view. All its bodies are adults, so until children-and-toddlers supplies others, scale one to the child's height and report it as a stand-in. [Crowd rendering](crowd-rendering.md) `register` takes everyone as rows when it exists. Until then `figures.ts` draws the rest as below. The crowd's body wins, so nobody is drawn twice.

### Items that depend on this one

- social-religious-services uses `services`, `admit`, `on` and `scene`.
- social-weddings uses `hold`, `outline`, `invite` and `space`. A hold is refused if it overlaps a published service.
- st-mary-our-lady-of-seven-sorrows, st-john-the-evangelist-kitchener, st-peters-lutheran-kitchener, st-andrews-presbyterian-kitchener, historic-st-pauls-lutheran, first-mennonite-church-kitchener, kitchener-masjid and beth-jacob-congregation use `schedule`, `space` and `outline`.
- martin-luther-university-college uses the same calls. Its chapel has no service until it supplies one.
- newcomer-and-cultural-community-life uses `next` with a language, `invite` and `on`.

social-funerals may use `hold`, and holiday and event items `season`, `schedule` and `outline`. Commute-mode-choice and surface-parking-lots read `services` and `attendance`.

### Existing game code

Keep the Grebel Chapel in [west-grebel-chapel.ts](../../src/west-grebel-chapel.ts), with its test. Keep the Multi-Faith Room in [student-rooms.ts](../../src/student-rooms.ts). Its sign says 3250, and its carpet lines do not set the rows. The game also has prayer rooms in Grebel, Renison, room 191 and BMH 3023. [neighbours.ts](../../src/neighbours.ts) draws p0001 to p0004 every day, so leave them out of every service until it lets them go. This item deletes nothing. The shared files it changes are `src/crowd.ts`, for the optional field, `src/city-state.ts`, for names, and `src/main.ts`, for the QA getter.

## Coverage

`tools/things/landmark-register/city.json` has 161 rows tagged `amenity=place_of_worship`, 47 in Waterloo and 114 in Kitchener. The live `worship` category has 164, because it adds the Beth Jacob, First Mennonite and Saint Peters Lutheran cemeteries. Leave out those three. I classified the rest by name, and the builder must check each.

|Tradition|Waterloo|Kitchener|Rows|Expected each week, both cities|
|---|---|---|---|---|
|`christian`, with one Adventist|13|34|47|11,750|
|Catholic|5|14|19|13,962|
|Lutheran|6|12|18|2,538|
|Baptist|1|9|10|1,797|
|United|4|5|9|1,348|
|Anglican|4|5|9|1,294|
|Mennonite and other Anabaptist|4|5|9|2,101|
|Orthodox|2|6|8|2,604|
|Pentecostal|1|7|8|2,634|
|Muslim|2|4|6|8,380|
|Presbyterian|1|4|5|1,373|
|Jehovah's Witness|1|2|3|821|
|Jewish|1|1|2|209|
|Reformed|1|1|2|214|
|Latter Day Saints|0|2|2|275|
|Methodist, Hindu, Unitarian|0|3|3|321, 3,381 and about 60|
|Buddhist|1|0|1|506|
|Sikh, outside the map|0|0|0|2,686|

The college chapels St. Bede, Conrad Grebel and Martin Luther have no weekend service. The other 158 rows hold 206 services in an ordinary September weekend before any is added, 13 on Friday, 20 on Saturday and 173 on Sunday. Of these 8, 17 and 55, or 80, are published, from 35 rows. Of the Sunday services 129 begin at 10:00.

The SLC Multi-Faith Room, which is not a row, is 12.64 × 22.78 m. Lay a grid from its middle, 1.2 m apart towards Mecca and 0.6 m across. Drop every place less than 0.4 m from a side or back wall, 2.4 m from the front wall or 1.2 m from the door. That leaves 299 − 2 = 297 people.

In the present extract, with traits off and every household counted in Waterloo, 1,000 households make 1,323 units, 129 of them from mixed families. The 2,493 people include 938 with no religion, 448 Catholics, 201 Muslims, 117 Hindus and 59 Orthodox. No affiliation is over 2.2 people from its share. There are 359 people in weekly units, 148 monthly, 254 private, 384 occasional and 1,348 with none. In the week of 20 September 2026, 217 units with 353 people wish to attend, or 14.2%. That is under two for each service, so rooms stay almost empty until population synthesis is built, and the checks load their own people. Units holding 446 people pray at home daily and units holding 259 weekly.

By seats alone St. Michael's would get 637 ÷ 9,796 of 13,962 Catholics, or 908, with 45% or 409 at 11:00. The checks use 403, the nearest whole set of fixture parties.

## Art direction

Rooms and furniture belong to the place items. Model these in Blender with `tools/things/worship-and-congregations/build_props.py`. Sizes are chosen.

|Object|Size in metres|Look|Triangles, full and reduced|
|---|---|---|---|
|Prayer mat|0.70 × 1.15 × 0.006|Woven, fringed ends, four original patterns|400 and 60|
|Booklet|0.14 × 0.21 × 0.012|Soft cover, bent spine, two open leaves|300 and 60|
|Shoe rack|1.0 × 0.3 × 0.9|Pale birch, four shelves, scuffed|600 and 150|
|Pair of shoes|0.30 long|Runner, boot, flat and child's, each worn|500 and 100|
|Date plate with cup|0.24 across|Steel, twelve dates, paper cup|500 and 100|
|Floor cloth|1.0 × 6.0|Thin patterned plastic, soft folds|600 and 120|
|Home shelf|0.5 × 0.3 × 0.6|Wood, brass lamp, cloth, no named figure|700 and 160|

Use the material library's wood, cotton, paper, steel and rubber. Patterns are new and geometric. Booklets show the place's name in 5 mm type. Shoes match their owners'.

All seven objects share one 1,024 × 1,024 atlas. The mats take the top half, as four 256 × 512 tiles. The lower half holds the cloth at 512 × 256, the shoes at 512 × 128, the rack, shelf and booklet at 256 × 128 each and the plate at 128 × 128. Three maps in KTX2 at 1 byte a texel with mipmaps take 4.0 MB.

**Figures until crowd rendering exists.** Derive them by script from the five street bodies that `Crowd.outfit` gives a walker, with the palette, scale and width of `Crowd.appearance` for the same number. `public/assets/pedestrian.glb` has 8,172 triangles. Make a near mesh of 1,500 triangles and 900 vertices, within 2 mm of the full surface, and a far mesh of 500 triangles and 300 vertices, within 5 mm. Nobody has tried this. If it takes more triangles, allow fewer figures, not a larger error. At 15 m a metre covers 540 ÷ (2 × tan 28° × 15) = 33.9 pixels, so 5 mm covers 0.17. The crowd's 43 bodies reach 6.3 m in the densest prayer rows, where 2 mm covers 0.16. Use the near mesh from there to 15 m and the far mesh past that. On a phone 390 pixels high, change at 8 m, where 5 mm covers 0.23.

Bake eight motions of 14 frames for each body: sitting, standing, kneeling, bowing, face down, talking, singing and walking. Blend two at each change. Positions at 8 bytes and normals at 4 take 900 × 5 × 112 × 12 = 6,048,000 bytes for the near set and a third of that, 2,016,000, for the far set. Together they take 7.7 MB. Two shared atlases of the same size add 2.7 MB.

The most people at once is 900 in one room. A 16:9 view is 87° wide, and people outside it are not drawn. A quarter circle of 15 m has 177 m² and holds 177 ÷ 0.72 = 246 people at prayer, so allow 250 near. The worst case is 250 × 1,500 + 650 × 500 = 700,000 triangles, plus shadows for the nearest 100 at 500 each, or 50,000. On a phone 8 m holds 70, so allow 110, which gives 110 × 1,500 + 790 × 500 + 50,000 = 610,000. Instancing gives 10 draw calls for bodies and 5 for shadows. Objects add at most 14 calls and 40,000 triangles, because reduced ones take over at 6 m. The crowd's bodies are counted there.

|Limit for this item|Computer|Phone|
|---|---|---|
|Triangles, shadows included|800,000|650,000|
|Draw calls|30|30|
|Texture and motion data|15 MB, against 7.7 + 2.7 + 4.0 = 14.4|15 MB|
|Processor time a frame, mean and 95th percentile|1.0 ms and 1.8 ms|1.5 ms and 2.5 ms|

Affiliation runs in slices of at most 2 ms a frame. All limits are chosen and none is measured. Milestone 6 measures the view without this item first. Once crowd rendering draws the bodies, 40,000 triangles, 14 calls and 4.0 MB remain.

Sitting, standing, kneeling and face down must differ in outline at 20 m, where a person of 1.70 m is 43 pixels tall. Below 10 °C coats lie on laps or seat backs. Render everything beside the approved adult of the [art reference set](art-reference-set.md), or `pedestrian.glb` until then.

## Milestones

```json
[
 {"title":"Give every resident a congregation and fill a chapel","goal":"Assign affiliation, practice, congregation and service, publish the week's timetable, and let 26 residents arrive at the Conrad Grebel chapel in parties, take seats and walk out at the end."},
 {"title":"Carry a service from the first song to the end","goal":"Play each order of service with its postures, personal delays, latecomers, children and sounds."},
 {"title":"Leave by the doors and talk outside","goal":"Empty the room at the flow of its doors, form circles outside that fit the weather and the ground, and open them to the player."},
 {"title":"Friday prayer and Ramadan evenings","goal":"Play Friday prayer in the campus prayer room, with rows that face Mecca, and Ramadan evenings from sunset to the last prayer."},
 {"title":"Prayer at home and quiet reflection","goal":"Place prayer in homes, and quiet visitors in chapels and on benches, as often as the survey says."},
 {"title":"Full congregations, visitors and trouble","goal":"Draw up to 900 people in one room within the limits, handle a disturbing player, an attack, a full room, a closed building, failures and reloads."},
 {"title":"Every congregation in both cities","goal":"Check and classify all 161 rows, bind their hours and spaces, run a full week in Waterloo and Kitchener, and give each dependent item its hooks."}
]
```

From milestone 1 the timetable runs in the ordinary game wherever a place has a door. Until milestone 3 people simply walk out and go home.

## Acceptance checks

No check has been run, because the computer that wrote this spec cannot run the game. Expected values come from Node, with these rules and the present data. There I tested each standing point, following camera and fixed line of sight against the room and collision data. Nobody has seen the pictures.

Milestone 1 supplies `node tools/things/worship-and-congregations/check.mjs --through N --out DIR`, with DIR outside the source folder, a `registerCapture` fixture named `worship-and-congregations`, and `walk.worshipQA`, only on localhost with `?qa`, through a getter in `main.ts` near line 1265. Its controls are reset, fixture, force, at, play, trace, disturb, weather, withhold, enable, detail, measure and stats.

**Setup.** Use Chrome on Ralph, Metal, 960 × 540, scale 1, empty storage and seed 12345, through the [capture harness](capture-harness.md). Poses are metres east and south, then yaw and pitch in radians. Fixed cameras give east, height and south, with a 56° field. World seed is 1, traits are off and the weather is Clear at a felt 18 °C unless stated. The fixture marks other walkers `absent`, hides other patrons as it does the Grebel sitters, and has its own clock, which starts at `when`. `at(minute)` places the scene at a minute from the start of the service, and `play(from, to)` runs it at 60 steps a second. Wait on named events for at most 90 s. A missing picture or a console error is a failure.

A harness case takes whole minutes, pins the city's clock and fails on a reload or failed request, so it serves only still pictures. An inside case names its `level`, and an outside one leaves it out. For `play`, reloads, clock jumps and withheld files, `check.mjs` opens its own page with the harness's `prime` and `settle` and steps it with `__take.advance`. A reload clears the fixture, so load it again. `prime` replaces `performance.now`, so time costs on a page without it.

**Fixture parties.** The people are p0005 onward, all treated as adults. Party i, from 0, has 1, 2, 1, 3, 2 or 4 people in turn. Its rank is (i + 0.5) ÷ n for arriving and leaving. Where there are two doors, parties 3, 7, 11 and so on use the side one. Parties with i mod 20 below 9 talk outside. Circle j, in order of forming, lasts the time at rank (0.618j + 0.5) mod 1.

**Setup G**, Conrad Grebel Chapel, block 43250610, level `3`, floor 7.36 m. Inside, the player is at (−285.33, 351.24), behind the last row, yaw −1.465, pitch 0.05, and the wide camera at (−274.60, 9.96, 348.00), yaw 2.441, pitch 0.196. Outside, the player is at (−295.10, 349.70), yaw −2.372, pitch 0.05, and the wide camera at (−300.00, 12.16, 344.00), yaw −2.406, pitch 0.236. The outside door is at (−288.75, 356.25). It is 2.34 m wide, and the fixture limits it to 0.9 m. `when` is Wednesday 23 September 2026 at 16:00, for the service at 16:30.

**Setup M**, St. Michael's. The player is at (947.00, −481.00), yaw 0.488, pitch 0.03, facing the front door at (940.42, −493.40). The wide camera is at (958.00, 15.60, −466.00), yaw 0.637, pitch 0.163. The church has no interior today. st-michaels-catholic-church is built before this item and supplies one, with `views.back` for the inside view at 1.6 m. If it has not called `space`, take inside pictures in setup F and report that. Fix the front door at 1.8 m and the side door at (910.01, −520.63) at 0.9 m. `when` is Sunday 20 September 2026 at 10:30, for the Mass at 11:00.

**Setup S**, SLC Multi-Faith Room, block 43250627, level `3`, floor 12.26 m, centre (−277.40, −276.14). The player is at (−279.17, −274.12), yaw −0.938, pitch 0.05. The wide camera is at (−267.86, 15.16, −269.33), yaw 0.951, pitch 0.190.

**Setup F**, for numbers and cost, is the flat sports field round (−600, −480), height 16.27 m, where 36 m east to west by 24 m is clear. It holds 60 × 20 = 1,200 places at 0.6 × 1.2 m. The player is at (−600, −467), and a fixed camera is at (−600, 17.87, −468), yaw 0, pitch 0.05.

1. Milestone 1, belonging. Run `check.mjs` on the extract in Node. Require every count in Coverage's extract paragraph. Reverse the households and require equal results. Add ten and require no earlier unit to change.

2. Milestone 1, boundaries. For a Catholic unit force `practice` to 174, 175, 249, 250, 419, 420, 689 and 690 and require weekly, monthly, monthly, private, private, occasional, occasional and none. For a weekly unit force `attend` to 849 and 850 and require yes and no. For a United unit with its home at (510, −665), by 308 Lester Street, force `congregation` to 0.10 and 0.40 and require Emmanuel and First United, whose shares end at 0.237 and 0.544.

3. Milestone 1, filling, both views. In setup G load 12 parties, 2 × 13 = 26 people, and play from −20 to 8. Require 4 people in the room at −10, 14 at −5, 20 at 0, 22 at 2 and 26 at 8. Require parties side by side, everyone walking to a chair and nobody through a wall. Require the room's two sitters absent, and back after `enable(false)`.

4. Milestone 2, a whole service, both views. In setup G run `short` from 0 to 30. Require standing, sitting, standing, sitting and standing from 0, 4, 22, 26 and 29. Among the chairs' five rows require the last person to begin sitting by 0.9 + 4 × 0.04 = 1.06 s after minute 4, and require starts that differ within each party. Capture 2, 10 and 24 minutes, with everyone present seated at 10.

5. Milestone 2, outlines. In Node require the lengths in the table. In setup G force `mass` and capture the wide view at 43, with people kneeling and one of 76 seated, and at 52, with rows walking to the front.

6. Milestone 2, late and restless. In setup G force the last party to arrive at 5:30, while the room sits. Sit the player with E in a chair it booked. Require the party to wait at the back for 60 s, then take other chairs together.

7. Milestone 3, emptying, both views. In setup G play 15 minutes from the end. At 0.78 people a second require 3, 13, 16, 20, 22 and 26 people out at 60, 120, 180, 300, 600 and 900 s. Require 4 circles of 14 people at 180 s, 5 of 17 at 300, 2 of 5 at 600 and 1 of 3 at 900. They have 3, 4, 2, 5 and 3 people, and the last ends at 1,339 s.

8. Milestone 3, the street, both views. In setup M load the same 12 parties and play the first 10 minutes after the end. Require every circle to meet the rules for its place, with none on the road. Capture 5 and 10 minutes.

9. Milestone 3, weather and the player. In setup M force `Comfort.at(point).apparent` to 10, 9.9, 0, −0.1, −10 and −10.1 °C and require shares of 45, 35, 35, 20, 20 and 8%. Force rain at 18 °C and require nobody talking in the open. At 18 °C and 300 s walk the player to 2.0 m from the nearest circle, face it and stand for 1.5 s. Require one greeting and an opening of 0.3 m, which closes 2 s after the player walks off.

10. Milestone 4, Friday prayer, both views. In setup S load 32 parties of 1, 1, 1 and 2 people in turn, 8 × 5 = 40, for Friday 25 September 2026 at 12:20 plus 60 minutes, or 13:20. Require 6 people in at −12, 20 at 0, 36 at 10 and 40 at 14, each leaving a pair of shoes. The first bow comes at 14 minutes plus 118 s, or 15:58. Require rows 1.2 m apart, every body at yaw −0.938 within 0.02, 9.2° off the room's width, and all bowing within 0.5 s. Capture 5:00, 15:00 and 16:05.

11. Milestone 4, a Ramadan evening, both views. In setup S use Friday 12 February 2027 and the same 40 people. Require sunset at 17:48:28 within 1 s at (528.1, 1214.8), and every time in the example above. Require 12, 26, 36, 37 and 40 people in at −20, −10, −3, 0 and 10 minutes from sunset, and nobody eating before 17:49. Capture 17:45, 17:50, 17:55 and 18:20.

12. Milestone 4, edges. In Node require dawn and night prayer on 24 December 2026 at 6:27 and 18:17, and sunset at 16:50:31 within 1 s. Require no Ramadan evening on 7 February 2027 and one on 8 February. With a 5 minute walk each way, Friday prayer needs 5 + 5 + 20 + 5 = 35 minutes. Give a worker 34 and 35 free and require prayer at work and then at SLC. Load 298 people and require 297 in the grid and one standing at the back, clear of the door.

13. Milestone 5, homes. In Node require units of 446 people that pray daily and 259 weekly, and for a daily Muslim unit at home prayers of 150, 300, 300, 225 and 300 s. If household-home-routines is built, use its setup H and both its views with h0003 forced to such a unit. Require the sunset prayer on a mat at yaw −0.938 within 0.02, clear of furniture. Otherwise report the pictures as skipped.

14. Milestone 5, quiet, both views. In setup G on Thursday 24 September force one visitor from 10:05 to 10:17. Require one still person in a chair with empty hands, and nobody at 10:04 and 10:20. Draw 10,000 hours between 9:00 and 17:00 and require a mean of 2.0 visitors within 0.05.

15. Milestone 6, a full church, both views. In setup M load 186 parties, 31 × 13 = 403 people. Require 100, 341 and 403 inside at −10, 0 and 8 minutes. After the end require 56, 188, 264, 347, 380 and 399 out at 60, 120, 180, 300, 600 and 900 s, and no party to wait more than 1.3 s at a door. Require 37 circles of 137 people at 300 s and 11 of 41 at 900. Capture outside at 300 s and inside at 10 and 45 minutes, and require the people drawn to equal `scene`.

16. Milestone 6, trouble. In setup G at minute 10 call `disturb('shout')` at 0, 30 and 90 s. Require heads within 6 m to turn, then an usher who stops at 1.2 m and speaks once, then a request to leave. Repeat from outside a closed door and require no reaction. In a new run call `walk.crowd.encounters.strike` on one person. Require that person to react on the spot, then `stopped`, a room that empties at no more than 0.78 people a second and stays empty after a reload, and the next service still planned.

17. Milestone 6, failures. In setup G call `enable(false)` and `enable(true)` at minute 10 and require the same people in the same chairs. Withhold the figures' file, restart, then deliver the old one, and require one dropped result, no double body and `walk.things.ready` true throughout. Close the chapel at −15 and require `cancelled` and nobody new. Jump to 180 s after the end, then reload, and require check 7's counts both times. Visit 65 places and require 64 records.

18. Milestone 6, detail. In setup F with 403 people, hold the simulation. Capture it with every figure as the crowd's full body, then with ordinary detail. An outline that moves 0.17 of a pixel can change an edge by 0.17 × 255 = 43. Require no 8-bit colour value to differ by more than 48, and none by more than 8 outside a one pixel band round each outline. Repeat with a figure at 14.9 and 15.1 m, an object at 5.9 and 6.1 m, and as the crowd's body takes over.

19. Milestone 6, cost. In setup F load 900 people. Time this item's `scope` spans from `src/things/performance-budget/index.ts` for 600 frames after 300 warm-up frames, with the item on and off, on the desktop and on Chrome's phone emulation. That item's `run.mjs` runs only its own scenes. Require the limits in the art table. Load and clear 20 times and require no growth in listeners, textures or guidance entries. Assign 378,321 made-up residents in slices of at most 2 ms.

20. Milestone 7, the week. Run 14 to 20 September 2026 in Node. Require 161 rows with a tradition and evidence, and Coverage's service counts before any is added. Require no two services in one room at once. If population synthesis is built, require affiliations within 0.1 percentage points of the census in each city, and 15.3 to 16.3% of residents wishing to attend. Otherwise repeat the extract to that size. List `unserved` people by tradition.

21. Milestone 7, real places, both views. Until population synthesis is built, give each service its setup's fixture parties and label the pictures so. In setup M pin the clock to Saturday 19 September at 16:55 and Sunday 20 September at 12:04 and 15:00. Require people going in, people talking outside, and nobody. In setup S on Friday 25 September at 13:30 require a congregation. Each time walk the player for 30 s and require nobody to appear, vanish or change step because of it. Require `scene` to answer for all 114 Kitchener rows.

22. Milestone 7, hooks. Register a test consumer for each of the twelve dependent items and require its calls to answer. Change a place's schedule and require the register's `status` to open 45 minutes before the first service, on a Friday, a Saturday and a Sunday, and to return to its old hours after `enable(false)`. Require no resident's affiliation in a player build's save, map, captions or console.

## Out of scope

- Buildings, sanctuaries, seats, bells and lots belong to the landmark items, places-of-worship and surface-parking-lots, and outdoor signs to church and school letter boards.
- The player's own services, meals and friendships belong to social-religious-services, and prayer and meditation to hobby-meditation-prayer.
- Festivals belong to holiday-and-cultural-observances and the event items.
- Weddings, funerals, cemeteries and food banks belong to social-weddings, social-funerals, waterloo-cemeteries and community-meals-and-food-banks.
- Dress belongs to cultural-and-religious-dress, choirs to music-and-dancing, and speech to ambient-resident-conversations and resident-dialogue.
- Old Order Mennonite worship belongs to old-order-mennonite-families.
