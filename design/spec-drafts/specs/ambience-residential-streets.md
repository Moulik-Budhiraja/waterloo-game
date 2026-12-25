# Residential street ambience

## Summary

The map's residential streets are sorted into five types: family streets, student blocks, older brick streets, newer subdivisions and apartment courts. Each type gets a quiet recorded bed for day and one for night through the ambience director. Over it the player hears mowers, air conditioners, basketballs, framing crews, porch talk, open windows, balcony doors, parked cars and ION bells, each at a real place on the map.

A sound comes from a resident's confirmed activity when one exists. When none exists it comes from a named house, court, permit or train, is marked as inferred, and plays only where the player cannot see that nobody is there.

## References

I read all web pages and city data on 24 December 2026. I have not timed any video or game footage.

**Rules and hours**

- [City of Waterloo Noise Bylaw 2025-028](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/noise-bylaw/), in force 1 June 2025. Construction equipment is prohibited from 19:00 to 07:00 and all day on Sundays and statutory holidays. Domestic tools are prohibited from 21:00 to 07:00, or to 09:00 on Sundays. Shouting is prohibited from 23:00 to 07:00, or to 09:00 on Sundays. A home air conditioner may not exceed 50 dBA where a neighbour receives it. Treat a mower as a domestic tool.
- [City of Kitchener noise page](https://www.kitchener.ca/bylaws-and-enforcement/noise-complaints-and-exemptions/), undated. Construction is allowed from 07:00 to 19:00 on all seven days.
- [Waterloo post-secondary safety page](https://www.waterloo.ca/post-secondary-safety), footer 2026. The student safety district takes in Northdale, MacGregor, southern Sugarbush, most of uptown and Waterloo Park. Take the student type beyond Northdale's border.

**Where each type is**

- [Waterloo neighbourhood associations](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/NeighbourhoodAssociations/FeatureServer/0), 45 polygons.
- [Kitchener planning communities](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Planning_Communities/FeatureServer/0), 55 polygons, and [Kitchener neighbourhood associations](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Neighbourhood_Association/FeatureServer/0), 23 polygons.
- [Kitchener building outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Building_Outlines/FeatureServer/0), 112,742 records edited 8 December 2026, with a year built and a use. Take the age rule.
- [Kitchener building permits](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Building_Permits/FeatureServer/0), edited 14 December 2026, and the City of Waterloo permit layer on the same account as its neighbourhood layer, edited 23 December 2026. Take the places and dates of new houses. Never store the owner, applicant or contractor fields.
- [Kitchener basketball courts](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Basketball_Courts/FeatureServer/0), 54 records edited 9 December 2026.
- [Kitchener railway lines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Railway_Lines/FeatureServer/0), 174 records of which 27 are light rail. Take the distance to older houses.
- [Victoria Park Area Heritage Conservation District Plan](https://www.kitchener.ca/media/boumhgdy/dsd_plan_heritage_plan_victoria_park.pdf), 1996. It says most houses are brick, built largely between 1900 and 1920, with verandahs that become "an outdoor living room in summer". Take porch talk as their main sound.

**How loud things are**

- [Directive 2000/14/EC, article 12](https://www.legislation.gov.uk/eudr/2000/14/article/12). A mower up to 50 cm wide may emit 96 dB of sound power. Take 96 dBA for a petrol mower.
- [Lennox EL15KC1 specifications](https://www.lennox.com/residential/products/specifications/el15kc1). The rating is as low as 72 dB of sound power. Take 72 dBA for a condenser.
- [BKL basketball court noise assessment](https://planning.ubc.ca/sites/default/files/2022-04/2407-22A-R02%20BKL%20Report.pdf), 12 April 2022. Table 4 gives sound power of 85 dBA for bouncing with maximum levels 4 dB higher, 78 dBA for shots at the hoop and 75 dBA for players talking in a raised voice. Take 89 dBA for a bounce and 75 dBA for porch talk.
- [Speech and hearing article in Acoustics Today](https://acousticstoday.org/issues/2007AT/Jan2007/files/basic-html/page31.html), January 2007. A loud voice is 74 dBA at 1 m, which is about 82 dBA of sound power. Take it for a lively room behind an open window.
- [Ridgid R350CHA nailer manual](https://office.manualsonline.com/manuals/mfg/ridgid/r350cha.html?p=8), undated. Sound power is 99.9 dBA for a shot. Take 100 dBA.

**How people live**

- [Statistics Canada, 8 July 2025](https://www150.statcan.gc.ca/n1/daily-quotidien/250708/dq250708a-eng.htm) and [its regional table](https://www150.statcan.gc.ca/n1/daily-quotidien/250708/t001a-eng.htm). Air conditioning is in 83.0% of Ontario homes and 68.3% of Canadian homes. It is 80% for homes built since 2001, 58% for homes built before 1960 and 52% for renters.
- [Mowing advice for southern Ontario](https://maplelanefarmservice.ca/news/how-often-should-you-mow-your-lawn-southern-ontario/), updated 20 May 2025. Lawns need a cut every 7 to 10 days in spring, 5 to 7 days in June and July and 10 to 14 days in autumn.
- [Global News on ION rules](https://globalnews.ca/news/5408173/rules-ion-trains-kitchener-waterloo), June 2019. ION trains have a gong and a horn.

**Reference games**

- [TechRadar interview on Grand Theft Auto VI sound](https://www.techradar.com/gaming/gta-6-dev-says-rockstars-new-dynamic-soundscape-was-used-for-vice-city-and-even-convenience-store-fridges-which-have-their-unique-sounds-in-a-run-down-store-the-refrigerators-and-freezers-are-loud-and-sound-like-they-are-badly-maintained), 26 November 2026. Each area's background is made for its residents. Take the contrast between neighbourhoods.
- [A mod that removes mowing from Rockford Hills in GTA V](https://www.gta5-mods.com/ro/misc/no-lawnmower-sounds-in-rockford-hills), 5 January 2016. A commenter says of the constant mower there, "No one is actually mowing. It's just ambience sound." Avoid exactly this.
- [Interview with the audio director of Red Dead Redemption](https://designingsound.org/2010/08/20/red-dead-redemption-exclusive-interview-with-audio-director-jeffrey-whitcher/), 20 August 2010. Take one mood for each street type.

**Candidate recordings**

Each page states CC0. A listener on Ralph must still approve each file.

| Recording | Length | Use |
| --- | ---: | --- |
| [Quiet suburban neighbourhood](https://freesound.org/people/ahriik/sounds/481964/), August 2019, 48 kHz mono | 39 s | Family day bed |
| [Driveway basketball](https://freesound.org/people/fattirewhitey/sounds/381410/), February 2017, 44.1 kHz | 13 s | Ball and rim. The player is a child, so use no voice. |
| [Small condenser](https://freesound.org/people/gawatt/sounds/317350/), July 2015, 96 kHz | 91 s | Air conditioner loop |
| [Balcony door](https://freesound.org/people/giddster/sounds/805638/), May 2025, 44.1 kHz | 18 s | Closing takes |
| [Party spilling from a flat](https://freesound.org/people/be_a_hero_not_a_patriot/sounds/517472/), May 2020, 96 kHz | 208 s | Open window. Use only after filtering makes the words unintelligible. |

I found no framing recording with a clear licence. Record one.

## Player experience

On a Saturday in July I walk down Shakespeare Drive in Beechwood. A mower drones a few houses over, muffled by the roofs between us, and another further away stops. I turn towards the nearer one. Its engine cuts out before I reach the yard, and the lawn is empty. The next day a mower is running behind number 274. I walk round and somebody is pushing it.

On a warm evening a condenser hums beside one house and clicks off later. At a quarter past one on a Saturday morning on Lester Street I hear people talking behind an upstairs window, too far away to make out words. Two housemates by the door of number 308 are talking too. On a Tuesday at that hour the street is nearly silent.

Off Victoria Park in Kitchener people sit on the porches. When a train passes a crossing a block away, I hear its bell over the roofs. In Doon South nail guns fire in bursts from a row of new frames on a weekday morning, and stop for lunch. Behind a tower near Westmount Road a car door thumps, and a balcony door slides shut above me.

In a good version each street type differs and each sound has a direction and a reason. A bad version plays a mower from nowhere all day or at night, a ball on an empty court in front of me, or chatter from an empty porch.

## Behaviour and numbers

### Five street types

| Type | Tag | Named places |
| --- | --- | --- |
| Family street | `residential-family` | Laurelwood, Clair Hills, Beechwood, Forest Heights, Country Hills and every place with no other type |
| Student block | `residential-student` | Northdale and nearby apartment buildings |
| Older brick street | `residential-brick` | Victoria Park, Cherry Park, Mill-Courtland, MacGregor Albert, Uptown West and Mary Allen |
| Newer subdivision | `residential-new` | Doon South, the newer half of Williamsburg, Rosenberg, Huron South and Vista Hills |
| Apartment court | `residential-apartment` | The surroundings of an apartment building with a parking lot, outside student blocks |

Give a point the first type that matches:

1. **Student.** The point is inside the Northdale polygon, or it is within 45 m of an apartment court and within 100 m of the Northdale polygon.
2. **Apartment court.** The point is within 45 m of the outline of an apartment court. An apartment court is a building classified `apartment` that has at least 3 levels or is at least 9 m high, and that has at least 12 stalls in the `parking` banks of `campus.json` whose centres are within 60 m of the mean of its outline points. In play the banks are in `ctx.plan.data.parking`. Read levels and height from the map block, because the classification gives the 11-storey tower 67691550 two storeys.
3. **Kitchener by age.** Use the 256 m cell the point is in. If the cell has at least 10 dwellings with a year built, it is older brick when at least 40% are from before 1946, newer when at least 60% are from 2006 or later, and otherwise family. If the cell has fewer, apply the same test to the whole planning community when that has at least 20 dated dwellings. Otherwise use family.
4. **Waterloo by name.** Waterloo's outlines have no year. MacGregor Albert, Uptown West and Mary Allen are older brick. Vista Hills is newer, because it holds 61 of the city's 98 open new-house permits. All other polygons are family.

All limits in these rules are chosen. I checked the percentages against the wishlist's places. Victoria Park is 90.4% from before 1946, Cherry Park 70.9%, the Mill-Courtland association 60.2%, Doon South 71.7% from 2006 or later, Forest Heights 1.7% and Country Hills 1.5%. The Waterloo brick names are inferred.

The Williamsburg association is 45.3% new as a whole. The cell rule splits it into 3,103 newer and 4,020 family dwellings.

### Zones

A director zone overrides parks, shops and campus inside its ring, so a whole neighbourhood must never be one zone. Use the director's grid of points 16 m apart.

- Before registering anything in a 256 m cell, call `placeAt` at each point.
- Keep the points whose `residential` weight is 1.
- Give each kept point a type.
- Join neighbouring points of the same type along rows and then join equal rows into rectangles. A rectangle extends 8 m past its outer points.
- Register each rectangle with `zone(owner,{id,ring,fabric:'residential',tags:[tag],priority:10})`. Priority 10 is chosen so that a landmark's zone can be set above it.

This changes no point's fabric. A cell has 256 points, so it never needs more than 256 rectangles.

### Beds

Supply ten beds in the director's `detail` slot. Each type has a day bed for 07:00 to 21:00 and a night bed for 21:00 to 07:00. The director's own `air` bed stays.

A detail bed is a real recording of a quiet street of that type. It must not contain a bird, dog, mower, siren, bell, clear word or any event that stands out by 6 dB or more from its surroundings. The 6 dB is chosen.

| Type | Gain | 00:00 | 03:00 | 05:00 | 07:00 | 09:00 to 17:00 | 21:00 | 24:00 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Family | 0.020 | 0.35 | 0.25 | 0.35 | 0.80 | 1 | 0.70 | 0.35 |
| Newer | 0.022 | 0.35 | 0.25 | 0.35 | 0.80 | 1 | 0.70 | 0.35 |
| Older brick | 0.026 | 0.45 | 0.30 | 0.40 | 0.80 | 1 | 0.80 | 0.45 |
| Student | 0.030 | 0.70 | 0.35 | 0.30 | 0.50 | 1 | 1 | 0.70 |
| Apartment | 0.030 | 0.60 | 0.40 | 0.50 | 0.90 | 1 | 0.90 | 0.60 |

Join the hours with straight lines. The final gain is the table gain × hour value × S, where S is the director's snow factor. For student blocks on the nights that begin on Friday and Saturday, use 1 at 21:00, 1 at 24:00, 0.9 at 02:00 and 0.30 at 05:00, then return to the table. All these numbers are chosen. The director's air bed is 0.0187 at 02:00 in July and at most 0.119. The detail bed stays under it, except on a student block on a weekend night.

- The smallest is 0.020 × 0.25 × 0.7 = 0.0035 on a family street at 03:00 in deep snow.
- A student block at 01:15 on a Saturday is 0.030 × 0.9375 = 0.0281. At 01:15 on a Tuesday it is 0.030 × 0.554 = 0.0166.

The director multiplies its own beds by X, the share of outdoor sound that enters a room. Its spec does not say whether it does the same for a pack's bed. Milestone 1 must find out from the installed code. If the director leaves it out, apply it in the bed's `live` function.

### From real loudness to game gain

K = 0.05 × 10^((L − 53)/20) metres, where L is sound power in dBA.

A sound over hard ground is about L − 8 − 20 × log10(d) dBA at d metres. The rule matches a chosen background of 45 dBA to the gain 0.05. The audio system's gain at distance d is gain × r/d, so K is gain × r. Bring all recordings to −21 LUFS so the rule holds.

| Sound | L, dBA | K, m | Gain | r, m | R, m |
| --- | ---: | ---: | ---: | ---: | ---: |
| Petrol mower | 96 | 7.063 | 0.50 | 14.1 | 300 |
| Air conditioner | 72 | 0.446 | 0.15 | 2.97 | 60 |
| Basketball | 89 | 3.155 | 0.40 | 7.89 | 220 |
| Framing shot | 100 | 11.194 | 0.45 | 24.87 | 400 |
| Crossing bell | 100 | 11.194 | 0.45 | 24.87 | 320 |
| Porch talk | 75 | 0.629 | 0.21 | 3.00 | 80 |
| Open window | 82 | 1.409 | 0.28 | 5.03 | 90 |
| Balcony door | 82 | 1.409 | 0.28 | 5.03 | 90 |
| Car door and start | 88 | 2.812 | 0.35 | 8.03 | 120 |

The bell, balcony and car values of L are chosen, and so are the gains and R.

The audio system adds walls. A solid building gives strength 1, which multiplies gain by 0.25 and filters above 1,000 Hz. A mower 100 m away in the open is 0.5 × 14.1/100 = 0.0705. Behind a house it is 0.0176. An air conditioner at 10 m is 0.15 × 2.97/10 = 0.0446. That is 44 dBA, under the bylaw's 50.

### Who makes a sound

Every sound comes from a source record that has one of three bases.

1. **Activity.** The daily routine planner, or another item through `attach`, reports a person doing something. Play only while the state is `active`. Stop on `interrupted` or any terminal state. Never play a proposed, reserved or skipped activity.
2. **Authored.** Existing game code already runs the activity. These are the four mowers of `src/yard-life.ts`, Nora and the housemate at 308 Lester Street, and the ION trains in `src/transit.ts`.
3. **Inferred.** No person is simulated, but a named building, court or permit site would plausibly make the sound. The record carries `building:ID`, `court:ID` or `site:ID` in place of a person.

Rank them in that order. A building with any activity or authored source of one kind makes no inferred source of that kind that day. When the planner has a day for any member of a household, that household makes no inferred mowing, ball or porch sound.

**The hidden rule.** An inferred mower, ball, framing crew or car sound may play only while both of these hold:

- It is at least 70 m from the listener, or 90 m for framing. `YardLife` shows its people within 65 m. Both limits are chosen.
- A building blocks the straight line from the player's eye, 1.6 m above the ground, to a point 1 m above the source. Test building outlines and their heights, found with `ctx.plan.blocks.around`. Leave out an outline that contains the source, or an old house on a permit site would hide its own crew. The audio system traces its own walls, so its muffling can differ from this test.

Test at 1 Hz and test again just before a sound starts. If either condition fails, mark the source finished for that day, so it does not come back when the player walks away. A mower loop fades over 2 s, which is chosen. A ball, framing or car take is a director one-shot, which cannot be stopped or faded, so one that has started runs to its end, at most 4 s, and no other follows.

**The off-screen rule.** An inferred balcony door may sound only if its point has been outside the camera's view for the previous 5 s and is at least 25 m away. Only a closing sound plays, so a player who looks up sees a shut door. The 5 s and 25 m are chosen.

Porch talk is never inferred. A porch is in plain view, so it needs two real people.

### Draws

Use `random(seed)` from `src/geo.ts`, which returns a function. Take the listed values from it in order. `day` is the number of whole days from 1 January 1970 to the local calendar date. `id` is the building's ID in `campus.json`. Nothing needs saving.

### Mowers

**Authored.** Call `choreTime(yard,c)` from `src/yard-life.ts` for each of the four yards with `wash:false`, with the same conditions and local sample that `src/main.ts` passes. Within 65 m place the sound at `pass(yard,t)`, with t = `p.elapsed` + `home % 17`, so it moves with the machine. Further away use the yard's own point. Both models load on first need, so they can appear just after the sound. The hidden rule does not apply. The fifth yard is a car wash and stays silent here.

**Inferred.** Every `detached` or `semi` building can be mown.

- `random(id + 7919 × Monday)`, where `Monday` is the day number of that week's Monday.
- First value: the lawn is mown this week if it is below the share in the table.

| Month | April | May to July | August | September, October | Other months |
| --- | ---: | ---: | ---: | ---: | ---: |
| Share | 0.20 | 0.28 | 0.20 | 0.14 | 0 |

The shares are chosen. They follow the mowing advice above and leave out quiet electric mowers.

- Second value: the weekday. Monday to Friday have 0.1 each, Saturday 0.3 and Sunday 0.2, added in that order. These are chosen.
- Third value: the start. On weekends it is minute 570 + floor(value × 510), which is 09:30 to 17:59. On weekdays it is minute 900 + floor(value × 210), which is 15:00 to 18:29. `YardLife` uses the same ranges, and the bylaw allows them.
- Fourth value: the length, 20 + floor(value × 21) minutes, which is 20 to 40.

The place is behind the house. Take the mean of the outline points, find the nearest `streets` line of type `road`, and move directly away from it to 4 m past the last point where that path crosses the outline. If that point is inside another building, use 3 m, then 2 m, and otherwise leave the house out.

Use the weather limits of `choreTime`: at least 10 °C, no rain, snow, storm or fog, and the sun at least 10° up.

Play at most three mowers, with activity and authored ones first and then the nearest. From (−750.42, 696.33) in Beechwood, 140 houses can supply an inferred mower. On the four July Saturdays of 2026 from 10:00 to 18:00, my script finds 0.54 running on average and none 61% of the time.

Play a start recording of about 3 s, a loop, and a stop recording of about 2 s. If the source has already been running for over 3 s when it comes into range, fade the loop in over 2 s and leave out the start.

### Air conditioners

For each `detached`, `semi` or `row` building, `random(id + 31)` gives two values.

- First value: the home has a unit if it is below 0.83 for family streets, 0.97 for newer, 0.70 for older brick and 0.63 for student houses. These are the Ontario share of 83% scaled by the national ratios, such as 58/68.3 × 83 = 70% for homes from before 1960.
- Second value: the phase of its cycle.

The share of time it runs is D = clamp((T − 22)/12, 0, 1), with T the outdoor temperature in °C. From 18:00 to 24:00 use T + 2, because a house stays warm in the evening. D is 0 at 22 °C, 0.5 at 28 °C and 1 at 34 °C or more. The unit runs while the fraction of (epoch seconds/1200 + phase) is below D, which gives a 20-minute cycle. It never runs from October to April. These values are chosen.

Place it beside the outline point that is furthest from the road, 0.6 m outward along the line from the building's mean point. `house-exterior-services` will supply real units, and its positions replace these. Until then no unit is drawn, so fade the sound over 2 s while the player is within 12 m with a clear line to it. The 12 m is chosen.

Play at most four, nearest first. Start and stop recordings last about 1.5 s each. Towers belong to `home-utilities-and-hvac`.

### Basketball

**Activity.** `driveway-hoops-and-street-hockey-nets`, `childrens-play` and `public-courts-and-greens` attach real games.

**Inferred at a court.** Use every outdoor `pitch` in `campus.json` whose sport includes `basketball`, and each Kitchener court whose status is `ACTIVE`. Leave out a court whose centre is inside a building. Two of the map's courts are inside the Columbia Icefield building.

- Divide the day into blocks of 30 minutes from 10:00 on weekends and holidays or 15:30 on weekdays, to 20:30.
- `random(round(10x) × 7919 + round(10z) + day × 104729 + block × 15485863)`, with x and z the mean of the outline points to 0.1 m and the first block of the day numbered 0.
- The court is in use when the first value is below 0.45 on weekends or 0.35 on weekdays. These are chosen.

**Inferred at a house.** On family and newer streets, a `detached` house has a hoop when `random(id + 52361)` gives a first value below 0.08. It is used in a block when `random(id + day × 104729 + block × 15485863)` gives a first value below 0.15 on weekends or 0.10 on weekdays. The point is 5 m from the outline towards the nearest road. These are chosen and end when real hoops are installed.

Play needs a dry sky, no lying snow and at least 8 °C. The hidden rule applies. Play at most two games, nearest first.

Trigger one take, then wait 0.8 to 6 s, evenly drawn, before the next. Takes are dribbles of 2 to 4 s, a rim hit, and a net or backboard. Never include a child's voice.

### Framing crews

A site is a group of open new-house permits within 60 m of each other. A permit is framing from day 35 up to but not including day 75 after its issue date. Both limits are chosen, with the first 35 days for the foundation.

- Crews work Monday to Friday from 07:00 to 12:00 and 12:30 to 17:00, on days when `random(round(10x) × 7919 + round(10z) + day × 104729)` gives a first value below 0.85.
- On Saturdays they work from 08:00 to 14:00 when it is below 0.30.
- They never work on Sundays or public holidays. One rule for both cities is chosen.
- They stop in a storm, at 2 mm/h of rain or more, and below −15 °C. These are chosen.

Trigger one take, then wait 3 to 20 s, evenly drawn. Of the eight takes in the set, 4 are bursts of 3 to 9 nail shots, 2 are hammering and 2 are a circular saw. Play at most one site, the nearest. The hidden rule applies with 90 m. `construction-site-sounds` and `trades-and-construction-crews` replace the inferred crews.

The current playable map has one such site. Permits issued on 2 November 2026 for four row houses share the point (593.5, −588.5) in Northdale. The map still shows the old house at 273 Sunview Street there, and the point is inside it, so the hidden rule matters here.

### Porch talk

Two or more people who are awake, on the same porch or within 2 m of each other beside a house door, may talk. The planner supplies them. Until it does, use the authored pair Nora (`p0003`) and the housemate (`p0004`) from `ctx.city`'s `homes` link, at (462.8, −689.15) and (462.06, −690.17), 1.26 m apart. Both must be visible, which the game allows only within 58 m of the player, and still within 2 m of each other. The housemate works from 14:00 to 21:00 and is then visible at (508.17, −601.53). Stay silent while either one speaks a real line.

- Talk is allowed from 08:00 to 23:00, and to 02:00 on the nights that begin on Friday and Saturday. The bylaw's 23:00 limit is for shouting.
- It needs at least 8 °C and no snow. Rain is allowed on a covered porch.
- They alternate 40 to 90 s of talk with 30 to 120 s of silence, evenly drawn. During talk, each murmur of 3 to 4 s is followed by a gap of 0.5 to 2.5 s.

These numbers are chosen. The words cannot be made out, which only suits a distance. Fade from full at 12 m to silent at 9 m from the nearer speaker. A director one-shot has a fixed gain, so register one source for each speaker with `AudioService` and set its gain every frame. `ambient-resident-conversations` owns real words, and takes over at any distance when it has a line for the pair.

### Open windows

An open window exists on student blocks only, on `detached`, `semi`, `row`, `apartment` and `student-residence` buildings.

- A house gives one possible window. An apartment or residence gives ceil(units/12), from 1 to 4. Use units = round(outline area × levels × 0.8/85), where 85 m² is a chosen average home and 20% of the floor goes to halls. A missing level count is round(height/3.2). Do not use the classification's unit counts, because it gives the 11-storey tower 25 units.
- For window k, counted from 0, use `random(id + 104729 × night + 15485863 × k)`, where `night` is the day number of the evening the night began.
- First value: the window is lively while the value is below p, given by the table below.
- Second value: how far around the outline the window is, from the first point in map order. Third value: the storey, 1 + floor(value × min(levels, 6)). The height is 3.2 × (storey − 1) + 1.5 m.

| Night | 20:00 | 22:00 | 23:00 | 24:00 | 01:00 | 01:30 | 02:30 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Begins Friday or Saturday | 0.10 | 0.25 | 0.25 | 0.25 | 0.18 | 0.12 | 0 |
| Any other night | 0.08 | 0.08 | 0.04 | 0 | 0 | 0 | 0 |

Join the points with straight lines. Multiply p by a season factor of 1 in autumn and winter classes, 0.65 in spring classes, 0.6 in exams and 0.4 at other times. Multiply again by clamp((T − 12)/6, 0, 1), because windows are shut when it is cold. It is 0 at 12 °C and 1 at 18 °C. Each window keeps one value all night, so windows fall silent one by one. All these numbers are chosen.

Each lively window plays a murmur of 3 to 4 s and then waits 2 to 8 s. Play at most four windows, nearest first. If the player can walk into the building and its real occupants are loaded, those occupants decide and this rule stops for that building.

### ION bells

When a train approaches a road crossing, play a bell at the crossing. Read `transit.lights[i].alarm`, which joins all trains, for each entry of `crossings` in `src/rail-line.ts` that has `road` and no `signals`. These are Columbia Street, Transit Plaza, University Avenue and Seagram Drive. Caroline Street and Father David Bauer Drive have `signals:true` and no gates, so they get no bell. When the alarm changes to true, trigger one 4 s take, and repeat at 4 s intervals while it stays true, up to three takes. The three is chosen.

No train means no bell. The hidden rule does not apply, since the event is real. The game already plays a two-tone chime when a nearby train stops or shuts its doors. Keep it.

This bell is a stand-in. If `rail-crossing-signals-and-gates` or `transit-onboard-and-stop-audio` is installed, play nothing here and leave it to them. Their outer range must be at least 320 m, to reach the older streets.

In Mill-Courtland, 476 of 1,372 dwellings are within 150 m of the track and 668 within 300 m. In Cherry Park it is 42 and 212 of 810, and in Victoria Park 16 and 96 of 531.

### Apartment courts

**Balcony doors.** Each unit closes a balcony door four times between 07:00 and 23:00 on a dry day of 15 °C or more, and once a day from 5 to 15 °C. There are none below 5 °C. With U units from the Open windows formula, the hourly rate is U × 4/16 on a warm day, limited to 36 per hour. 144 units or more give 36. Draw a random facade point on storeys 3 and up, or 2 in a three-storey building, and apply the off-screen rule. These rates are chosen.

**Parking lots.** The number of cars that leave or arrive each hour is S × t, with S the stalls and t from this chosen table.

| Hours | 01–06 | 07–09 | 16–19 | 19–23 | 23–01 | Other |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| t per hour | 0.01 | 0.25 | 0.30 | 0.12 | 0.04 | 0.10 |

Each range leaves out its last hour. Each event is a car door, and half of them are followed by an engine start and a slow pull away. Draw the bank in proportion to its stalls and drop the event if that bank fails the hidden rule, so the sound comes from behind the building. Real cars that arrive or leave belong to `vehicle-audio` and `parking-manoeuvres`. When those report real arrivals for a lot, the inferred events stop.

For both kinds, draw the time to the next event as −ln(1 − u) × 60/rate seconds with the rate in events per minute, limited to 0.25 to 4 times the mean, as the director does.

### Limits on what plays

- Mowers and air conditioners are loops. Play at most six together, or four when the audio policy allows 32 voices. Mowers come first.
- Porch talk uses two sources of its own, one for each speaker.
- All other sounds go through the director's `trigger`, so its limit of six one-shots at a time, one start per evaluation and lateness rule apply.
- Drop a refused or late event.

## States and edge cases

A source is `idle`, `waiting`, `sounding`, `finishing`, `finished` or `refused`. `idle` becomes `waiting` when its time window opens. It becomes `sounding` when all rules pass, `finishing` when it ends or a rule fails, and then `finished` for the day. A framing site, a parking lot and an air conditioner return to `waiting` when their next work period, event or cycle begins. `refused` keeps the reason for the audit and is tried again after 1 s.

- **Pause, mute or hidden page:** clocks for gaps and phrases stop. Sources that depend on the date read the date again on return.
- **Clock jump over 60 s or fast travel:** stop loops and porch talk with a 0.3 s fade, drop phrase timers and work out every source for the new instant. A mower already running at the new instant fades in without a start.
- **Indoors:** point sounds use the audio system's own path through walls, glass and doors. Beds use X. Do not lower either twice.
- **In a car or bus:** keep the same sources.
- **Rain, snow or storm begins:** mowers, balls and balcony doors finish. Framing pauses at its limit and resumes. Air conditioners and bells continue.
- **Cell unloads:** remove its zones, buildings, courts and pending events within one evaluation, and release its loops and porch talk with a 0.3 s fade. A one-shot that has started ends by itself. A late asset result for a removed cell is released and never starts.
- **Cell arrives late:** its points have no tag until it is ready, so the street has only the director's own beds.
- **A building or person is removed:** its source finishes at once.
- **Two owners claim one sound:** the higher basis wins. Within one basis, the owner that attached last wins, and the audit lists the other.
- **A provider throws or returns a value that is not finite:** detach it, record its ID and continue with the others.
- **The director or planner stops:** if the director's `update` throws, the feature host also releases this Thing, because it requires the director. The cleanup must dispose every handle and lease. Without the planner, use authored and inferred sources.
- **Rights not approved or a file fails:** that sound stays silent and `audit()` names the asset. No other sound replaces it.
- **Setup fails:** a `setup` that throws stops every feature and the map. Catch errors from this item's own data and files inside `setup`, remove what was registered and return a silent service.
- **Daylight saving:** schedules use the local minute. In the repeated hour, a window keeps its night value, so nothing restarts.
- **Reload:** nothing is saved. The date and IDs give the same sources again. A source that finished early may sound again, which is accepted.

## Interfaces

Code goes in `src/things/ambience-residential-streets/`, build and check tools in `tools/things/ambience-residential-streets/`, and recordings and data in `public/assets/things/ambience-residential-streets/`. The Thing's ID is `ambience-residential-streets`. It requires `ambience-director`, `audio-system`, `sound-asset-pipeline`, `game-clock`, `environment-state`, `building-classification` and `world-streaming`. It must not list `daily-routine-planner` until that module exists, because an unknown ID stops the feature host. The build finds `thing.ts` through `tools/things/feature-modules/catalog.mjs`, so no list needs an edit.

```ts
type StreetType='family'|'student'|'brick'|'new'|'apartment'
type Kind='mower'|'ac'|'ball'|'framing'|'porch'|'window'|'bell'|'balcony'|'lot'
type Basis='activity'|'authored'|'inferred'
type Source=Readonly<{id:string,kind:Kind,basis:Basis,owner:string,
  people?:string[],subject:string,x:number,y:number,z:number,start:number,end:number}>
interface ResidentialAmbience{
  typeAt(x:number,z:number):{type:StreetType,basis:'measured'|'inferred',place?:string}|undefined
  attach(owner:string,provider:{kinds:Kind[],covers(x:number,z:number):boolean,
    sources(at:{x:number,y:number,z:number},instant:number,radius:number):Source[]}):()=>void
  sources():{source:Source,state:string,distance:number,gain:number,reason?:string}[]
  audit():object
}
```

`subject` is a person, `building:ID`, `court:ID`, `site:ID` or `crossing:INDEX`. Times are epoch milliseconds. `covers` says where a provider replaces inferred sources of its kinds, even when it returns none.

**What this item uses**

- **Ambience director:** `zone`, `register`, `trigger`, `placeAt`, `context` and `audit`. Register beds with `when:{tags:[tag],hours}` and one-shot emitters with no `rate`, so that they play only through `trigger`. Emitters give no tag condition, because a player in a park may hear a mower in the next street. The director has a written spec but no module today. It is a required item, so it is built first.
- **Audio system:** `AudioService.register` for the mower and air conditioner loops and for porch talk, on the `ambience` bus with role `ordinary`. The director's emitters are one-shots with a fixed gain. `setGain` ramps over 20 ms, so write a longer fade every frame inside `batchLevels`.
- **Sound asset pipeline:** `prepare`, `lookup`, `set`, `select`, `cancel`, `loader` and `programme`. Loops are 4 s, because `loader` refuses a recording of more than one 4 s part. `select` returns nothing while the next take in order is not loaded, so lease a whole set before using it. The director's spec does not say who does this for `trigger`. Milestone 2 must find out and call `prepare` here if the director does not. The pipeline approves a recording only when the whole manifest is `reviewed`, and it is `pending` today because five older files wait for review. Until that changes, new recordings stay silent in the game, so the checks use generated buffers.
- **Daily routine planner:** `subscribe`, `current` and `occupancy`, for confirmed activity only. It has no module yet.
- **`links.get(ctx.city)`:** `homes.actors` for the pair at 308 Lester and `transit` for the trains.
- **`src/yard-life.ts`:** `yards`, `choreTime` and `pass`, which are already exported. Only the shared asset manifest, which the pack tool writes, needs a change.

**What this item gives to others.** No wishlist item depends on this one. These owners replace a part of it through `attach`, or by being present:

| Owner | What it takes over |
| --- | --- |
| `seasonal-machine-sounds`, `yard-and-driveway-work` | Mower recordings and all real yard work |
| `house-exterior-services` | Positions of condensers |
| `home-utilities-and-hvac` | When a home's cooling runs |
| `driveway-hoops-and-street-hockey-nets`, `childrens-play`, `public-courts-and-greens` | Games at hoops and courts |
| `construction-site-sounds`, `trades-and-construction-crews`, `renovation-and-construction-states` | Framing sites and crews |
| `student-house-life`, `household-home-routines` | People on porches and in student rooms |
| `ambient-resident-conversations` | Talk that can be understood |
| `rail-crossing-signals-and-gates`, `transit-onboard-and-stop-audio` | Bells |
| `balconies-and-balcony-life`, `doors-and-openings-foley` | Balcony doors |
| `vehicle-audio`, `parking-manoeuvres` | Cars in lots |
| `neighbourhood-demographic-profiles` | The neighbourhood polygons, read through `NeighbourhoodProfiles.locate` |
| `night-soundscape` | Sirens, parties, animals and streets after midnight. It calls `typeAt` and does not repeat open windows or porch talk. |

## Coverage

Build two small files with `node tools/things/ambience-residential-streets/build.mjs`. `types.json` holds the type and evidence of each cell and polygon. `sites.json` holds permit points, issue dates and unit counts, and court points. Record each edit date. If a query fails or returns under 90% of the last count, which is chosen, keep the old files.

**Both cities.** Every polygon gets a type.

| | Student | Older brick | Newer | Family | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Waterloo polygons | 1 | 3 | 1 | 40 | 45 |
| Kitchener communities, before cells | 0 | 11 | 6 | 38 | 55 |

Kitchener has 1,454 cells of 256 m with dwellings. 122 are older brick, 241 are newer, 797 are family and 294 have too few dated dwellings and use their community. The 65,740 dwellings divide into 6,327 brick, 15,039 newer and 44,374 family. The cell rule changes the type of 7,916 of them.

Among Kitchener's 2,202 `MULTIPLE` and `APARTMENT` outlines, 356 have 12 or more units and are the candidates for courts.

**Framing.** On 24 December 2026 Kitchener had 391 open new-house permits issued in the last 365 days, at 67 sites. Of these, 250 are in the Williamsburg association and 59 in Doon South. Waterloo had 98 at 36 sites. On 15 December 2026 the 35 to 75 day rule gives 129 permits at 16 sites in Kitchener and 18 at 9 sites in Waterloo.

**The current map.** Only Waterloo tiles ship today, and the playable circle holds no Kitchener street, no Laurelwood or Clair Hills street and no newer subdivision. Until their tiles ship, check those types in a detached test world. My script finds:

- 1,090 detached and semi-detached houses, 762 of them inside the playable edge, `insideWorld`.
- 90 apartment courts, 89 inside.
- 12 mapped basketball courts, of which 8 are outdoors and inside.
- About 11,111 residential grid points within 1,300 m of the map centre, without the bulge of up to 220 m in the south-east: 7,855 family, 1,681 student, 938 apartment and 637 older brick. My script did not apply the campus registry, so replace this with the director's result.

## Art direction

This item draws nothing. It adds 0 triangles, 0 draw calls and 0 MB of textures. Compare beds at equal loudness with the recordings above.

Family streets sound open and soft, student blocks close at night with voices above, older brick streets narrow with voices at porch height, newer subdivisions bare and bright, and apartment courts hard, with doors echoing off a tall wall.

Record in stereo for beds and mono for points.

| Asset | Count | Format | Largest size |
| --- | ---: | --- | ---: |
| Beds | 10, each in 15 files of 4 s | 60 s stereo Opus, 112 kbit/s | 10 × 0.84 = 8.40 MB |
| Takes | 44, in seven sets | at most 16 s in a set, mono Opus, 64 kbit/s | 7 × 0.128 = 0.90 MB |
| Mower, two machines, and air conditioner | 3 loops, 3 starts, 3 stops | 4 s, 3 s and 2 s mono | 3 × 0.072 = 0.22 MB |

The sets of eight takes are ball, framing, balcony and car. The sets of four are window voices, porch voices and bell. In the car set every second take adds an engine start. The total is 9.52 MB, against a chosen budget of 12 MB. Only leased files download.

Decoded sound is limited to 16,000,000 bytes at rest and 21,000,000 during a bed change, both chosen. The pipeline's pool for all items is 32,000,000. These sums are not measured:

- One bed streams in 4 s parts of 48,000 × 4 × 2 × 4 = 1,536,000 bytes and holds two, or 3,072,000 bytes. A fade of three beds holds 9,216,000.
- The three machines take 3 × (4 + 3 + 2) × 48,000 × 4 = 5,184,000 bytes, shared by all their sources.
- A set takes at most 16 × 48,000 × 4 = 3,072,000 bytes. Lease at most two sets, for activity and authored sources first and then the nearest, and refuse the rest.
- The totals are 3,072,000 + 5,184,000 + 6,144,000 = 14,400,000 at rest and 20,544,000 with three beds.

Compute at most 0.30 ms per evaluation at the median and 0.6 ms at the 95th percentile on Ralph, once per second, with at most two line tests in each frame. Building one cell's sources and zones may take 4 ms in total, spread over at least four frames. These limits are chosen and nothing has been timed.

## Milestones

```json
[
  {"title":"Street types, zones and ten beds","goal":"Build the type data for both cities, tag residential ground without changing its fabric and play a day and night bed for each street type through the director."},
  {"title":"Mowers and air conditioners from real homes","goal":"Run the source engine with its three bases and the hidden rule, give the existing mowers their sound and add inferred mowing and cooling by date and temperature."},
  {"title":"Courts, framing crews and ION bells","goal":"Add basketball at real courts and houses, framing crews at real permit sites in legal hours and a crossing bell from each real train."},
  {"title":"Student nights and porch talk","goal":"Add open windows that fall silent one by one after 01:00 on weekends and talk between two real people beside a door or on a porch."},
  {"title":"Apartment courts","goal":"Add balcony doors and parking lot sounds with rates set by the units and stalls of each court."},
  {"title":"Both cities, real recordings and owners","goal":"Complete coverage of every neighbourhood, pack the recordings with their rights, connect planner activity and other owners, and pass the performance and listening checks."}
]
```

## Acceptance checks

Supply `node tools/things/ambience-residential-streets/check.mjs --through N --out DIR`. Run it on Ralph in Chrome with Metal at 960 × 540 and pixel ratio 1, using fresh storage. For one fixed moment, use the capture harness with `seed:12345`, `sky:'Clear'` and the moment as its `when` value. The harness holds the clock still and never moves the household on. Checks that change the time use a plain `?qa` page instead: call `walk.clockQA.live()` and then `walk.clockQA.pin(epochMs,'Clear')`. A pin also holds the clock, so pin again to move it. Move by 60 s or less where a check expects a normal start or stop, because a larger step is a clock jump. `Clear` is 19 °C in every month, so set other temperatures and rain with `walk.environmentQA.replacePins`.

Wait for `body.ready`, a hidden loading screen, a running audio engine and a `ready` cell. Then call `walk.audioQA.fixture(true)` except where a check says otherwise.

Provide a loopback-only `walk.residentialAmbienceQA`. Neither it nor `walk.ambienceQA` exists today. Milestone 1 delivers `type(x,z)`, `zones()`, `buffer(assetId,data)`, which supplies a generated buffer here and to `walk.ambienceQA`, and `unit(data)`, which opens a detached world from supplied map data. Milestone 2 adds `sources()`, `pin({celsius,rain,phase})`, `advance(seconds)`, `force(kind,draws)`, `only(kinds)`, `attach(fixture)`, `sight(from,to)` and `bench()`.

All recordings are generated tones in checks 1 to 23. Compare gains within 0.0005 and positions within 0.1 m unless stated. I worked out all distances, draws and blocked lines from `campus.json` with a script that tests outlines in plan only, with the ear at the pose. Gains for a blocked line assume that the audio system also finds it fully blocked. Nothing here was run in the game. If terrain, height or the ear's offset changes a value, record the measured one and explain it.

Poses are metres east and south, with yaw and downward pitch in radians. Yaw 0 looks north.

| Name | Normal player camera | Wide camera, 56° field of view |
| --- | --- | --- |
| G, Shakespeare Drive, Beechwood | (−750.42, 696.33), 0, 0.17 | Eye 10 m above the ground at the player and 12 m south, yaw 0, pitch 0.695 |
| L, 308 Lester Street | (461.62, −688.55), −0.32, 0.17 | Eye (461.62, 21.429, −676.55), yaw 0, pitch 0.695 |
| N, Lester Street south of 308 | (470.5, −664.7), 0.3, 0.12 | As G |
| C, sidewalk near Hemlock Street | (684.5, −937.2), −2.6, 0.12 | As G |
| S, path near Seagram Drive | (531.6, −50.9), −2.85, 0.12 | As G |
| T, sidewalk by Westmount Road North, behind an 11-storey tower | (−32.36, 626.82), 2.52, 0.1 | As G |
| B, MacGregor Albert | (1016.3, −239.13), 0, 0.17 | As G |

For every wide view, move only the camera. All sources and gains must stay the same, and the render must add 0 draw calls and 0 triangles against a run with this Thing disabled. Save a frame and a `sources()` record for each.

1. **Milestone 1, normal view.** Set Tuesday 6 October 2026, 10:00, dry. At G expect type family, residential weight 1 and a detail bed of 0.020. At L expect student and 0.030. At B expect older brick and 0.026. At T expect apartment and 0.030. The hour value is 1 at all four. No more than one detail bed plays after 6 s.
2. **Milestone 1, wide view.** Repeat check 1 at G and L with the wide cameras. Gains must match.
3. **Milestone 1, hours.** At L pin Saturday 24 October 2026, 01:15. Expect 0.030 × (1 − 0.1 × 1.25/2) = 0.0281. Pin Tuesday 20 October at 01:15. The hour value is 0.70 − 0.35 × 1.25/3 = 0.554, so expect 0.0166. At G on Tuesday 14 July at 02:00 expect 0.020 × 0.2833 = 0.0057. Pin 20:59:30 and then 21:00:00 at G and expect one 3 s change from the day bed to the night bed.
4. **Milestone 1, zone edge case.** Record `placeAt` for every point of the cells holding G, L and T before and after registration. Fabric weights must be identical. Tags may differ only on points with residential weight 1. A point in Waterloo Park at (729.8, 443.5) must have no residential tag. Unload the cell of G and expect all its zones to be gone.
5. **Milestone 1, indoors.** Enter an accessible building with a pinned ground-room base of 0.088 and tag student. At noon expect 0.030 × 0.088 = 0.00264. A result of 0.00023 (X twice) or 0.030 fails.
6. **Milestone 1, both cities.** Run `build.mjs --offline` on the saved query files. Expect the counts in Coverage: 45 polygons as 1, 3, 1 and 40, 55 communities as 0, 11, 6 and 38, and 1,454 cells as 122, 241, 797 and 294. In `unit` worlds from Kitchener outlines, expect Victoria Park brick, Forest Heights family and Rosenberg newer.
7. **Milestone 2, real mower, normal and wide.** Use `only(['mower'])` at G on Sunday 12 July 2026, 12:10. `choreTime` runs home 220675430 from 11:43 for 40 minutes. Its mower stays 31.1 to 33.7 m away and passes in and out of sight behind the house at 274. Wait until both models have loaded. Expect one source, basis `authored`, at the drawn mower, and see person and mower with the camera at (−750.42, 680). Expect gain 0.5 × 14.1/d, from 0.227 to 0.209, with a clear line and a quarter of it, 0.057 to 0.052, when blocked. Which one applies must follow `walk.audioQA.geometry`. Pin 12:22:30 and then 12:23:00, and expect the stop recording and no source.
8. **Milestone 2, inferred mowers.** At G on Saturday 11 July 2026, 16:20, five inferred mowers are within 300 m. House 220675442 at 291.8 m is refused because its line is clear. The nearest three of the other four play: 1180362791 at 77.6 m, 220675439 at 130.9 m and 225744942 at 213.0 m. 225744945 at 239.1 m is over the limit of three. Expect 0.5 × 14.1 × 0.25/77.6 = 0.0227, then 0.0135 and 0.0083. Pin 16:45. Only 220675439, which ends at 16:54, and 225744945, which ends at 16:48, still play.
9. **Milestone 2, approaching an inferred mower.** At 16:20 on the same day, walk from G directly towards (−687.15, 741.18), the point of house 1180362791. Use `sight` each step. Within one evaluation of reaching 70 m or a clear line, the sound fades over 2 s and becomes `finished`. That is after about 8 m. Outside that fade and one evaluation, no inferred mower may sound with a clear line or under 70 m. Walk back to G and expect that it stays finished.
10. **Milestone 2, season and weather edge case.** On 11 July at 16:20 pin rain and expect no mower. Pin 9 °C and expect none. On Saturday 16 January 2027 at 12:00 expect no mower and no air conditioner. At 22:00 on 11 July expect no mower.
11. **Milestone 2, air conditioners.** At G on Saturday 18 July 2026, 22:00:00, pin 26 °C. D is (26 + 2 − 22)/12 = 0.5. Seconds divided by 1,200 is a whole number at that instant, so a unit runs when its phase is below 0.5. Houses 220675430, 220675432, 220675433 and 220675436 have phases 0.381, 0.323, 0.303 and 0.179 and run. 220675435 and 220675438, at 0.508 and 0.631, do not. The four units are 31.9, 43.3, 30.3 and 54.7 m away. The third has a clear line and plays at 0.15 × 2.97/30.3 = 0.0147. At 22 °C or below at noon expect none, and at 34 °C at noon expect D = 1.
12. **Milestone 2, distance rule.** In a unit world place a mower at 50, 100, 200, 260 and 300 m with no walls. Expect 0.141, 0.0705, 0.0353, 0.0271 × 0.533 = 0.0145 and 0.
13. **Milestone 3, court, normal and wide.** At C on Saturday 11 July 2026, 17:10, use `only(['ball'])`. The court at (747.2, −833.5) is in use in the blocks at 17:00, 17:30, 18:00 and 18:30 and not at 19:00. It is 121 m away and blocked. Expect a source with gain 0.4 × 7.89 × 0.25/121 = 0.0065. Pin 19:05 and expect none. Move the player to (826.6, −849.8), 81 m from the court with a clear line, at 17:10 and expect a refusal.
14. **Milestone 3, framing, normal and wide.** At L on Tuesday 15 December 2026, 10:00, use `only(['framing'])`. The Sunview permits are 43 days old and the day's draw is 0.703, below 0.85. The site is 165.5 m away and blocked. Expect gain 0.45 × 24.87 × 0.25/165.5 = 0.0169. Expect silence at 06:59, 12:15, 17:00 and all of Sunday 20 December. On Monday 18 January 2027 the permits are 77 days old, so expect none at 10:00.
15. **Milestone 3, framing in newer streets.** In a unit world with supplied Doon South outlines and one permit 50 days old, 150 m away behind a house, expect type newer and a crew on a Wednesday at 10:00 with the draw forced to 0.5. Force 0.86 and expect none. With the view clear or at 89 m, expect none.
16. **Milestone 3, bell.** On a plain page at S call `walk.audioQA.fixture(false)`, use `only(['bell'])` and pin Tuesday 6 October 2026, 09:00:50. The pin places the train that left the university station at 09:00:00, and it then rolls on while the clock stands still. By the timetable code, `walk.transit.lights[7].alarm`, the Seagram Drive crossing, turns true about 8 s later and stays true for about 24 s. Within 0.5 s of the change expect a bell at (575.858, 96.261), 154 m away and blocked, at 0.45 × 24.87 × 0.25/154 = 0.0182. Exactly three takes play. Crossings 11 and 12 give none. Attach a fixture named `rail-crossing-signals-and-gates` that covers the point, pin 09:00:50 again and expect no bell from this item. Repeat with the wide camera.
17. **Milestone 4, windows, normal and wide.** At L on Saturday 24 October 2026, 01:15, pin 18 °C and phase `classes`, and use `only(['window'])`. The night began on Friday, so p = 0.15. Expect four windows: building 565144326 at 35.1 m with draw 0.100, 461743254 at 48.9 m with 0.057, 461743254 again at 61.6 m with 0.056, and 461743253 at 62.3 m with 0.047. A fifth, 219955602 at 89.0 m, is over the limit of four. At 01:45 p = 0.09, so the first is silent and three remain. At 02:30 none remain. The number of lively windows may never rise after 01:00.
18. **Milestone 4, quiet nights edge case.** Repeat check 17 on Tuesday 20 October at 01:15 and expect no window. On 24 October pin 12 °C and expect none. At 15 °C expect p = 0.075, which leaves three windows. At G at 01:15 expect none, because it is a family street.
19. **Milestone 4, porch talk.** At N on Saturday 24 October 2026, 01:15, pin 12 °C and use `only(['porch'])`. Nora and the housemate stand 25.6 and 26.8 m away with clear lines. Expect murmurs at 0.21 × 3/25.6 = 0.0246 and 0.0235, in turns from both positions, with a silence of 30 to 120 s after each 40 to 90 s of talk. Set `walk.homes.s.time=960`, which is 16:00 for the household. The housemate moves to work and stays visible there, so expect silence. A clock pin cannot do this, because household time never runs back. Repeat in a unit world with a pair on a porch, remove one person and expect silence. On Tuesday 20 October at 23:01 expect silence. Walk in to 9 m and expect the murmur to fade to 0. Repeat the first part with the wide camera.
20. **Milestone 5, court rates.** The tower with ID 67691550 has an outline of 1,112.29 m² and 11 levels, so U = round(1,112.29 × 11 × 0.8/85) = 115. Expect 115 × 4/16 = 28.75 doors per hour at 18:00 on a dry day of 20 °C, and 7.19 at 10 °C. Its lot has 72 stalls, so expect 18 car events per hour at 08:00, 21.6 at 17:00 and 0.72 at 03:00.
21. **Milestone 5, court, normal and wide.** At T at 08:00 on Tuesday 6 October 2026, 20 °C, force the next event of each kind. Of the six banks, only the three behind the tower at 77.4, 85.6 and 91.3 m may sound. The banks at 64.6 and 69.6 m are too near, and the one at (−29.45, 680.5) is 53.8 m away with a clear line. Force one event for each bank and expect three refusals. At 77.4 m expect 0.35 × 8.03 × 0.25/77.4 = 0.0091. The balcony point is on storey 3 or higher and at least 25 m away. Turn the camera so the chosen point is on screen and expect a refusal. Turn away, wait 5 s and expect one closing sound.
22. **Milestone 5, edge case.** At 03:00 expect no balcony door. At 08:00 attach a parking fixture that covers the lot and reports no arrival, and expect no inferred car sound.
23. **Milestone 6, owners and people.** Attach a fixture with one confirmed mowing activity for a person at house 1180362791 at 16:20 on 11 July. The inferred source for that house disappears and the activity source plays. Send `interrupted` and expect the stop recording. Send a `proposed` activity and expect no sound. Send a source with a position that is not finite and expect the fixture to be detached. Run each kind for a pinned day at G, L and T and list every source with its basis and subject. Each must have a subject, and no inferred mower, ball, crew or car may have started with a clear line, or gone on after losing cover for longer than its 2 s fade or its started take.
24. **Milestone 6, recordings.** The present `tools/things/sound-asset-pipeline/pack.mjs --generate` knows only five inherited files. This milestone delivers `tools/things/ambience-residential-streets/pack.mjs`, which passes the old and new records to that module's `audit` as `catalogue` and `proof`. Run it and expect every new file under 1,000,000 bytes, the total under 12 MB and a source page, author, licence and date for each. Unless the whole manifest is `reviewed`, the game must keep them silent and the report must list them as awaiting review. Then use the pipeline's synthetic reviewed fixture to prove that approved files would play.
25. **Milestone 6, map audit, normal and wide.** Type every residential grid point in every shipped tile and every polygon in both cities. Expect zero points without a type. View G, L, B and T by day and night in both cameras. In a unit world view one supplied street each for Laurelwood, Clair Hills, Country Hills, Forest Heights, Williamsburg, Doon South, Victoria Park, Cherry Park and Mill-Courtland, and expect the type in the first table. For Williamsburg supply a cell of each half and expect newer and family.
26. **Milestone 6, performance.** On a plain `?qa` page run `bench()` at G on 11 July at 16:20 and at L on 24 October at 01:15, with 10,000 evaluations six times, leaving out the first run. Expect a median of at most 0.30 ms and a 95th percentile of at most 0.6 ms. Then travel between G, L and T for 60 s each. Decoded sound from this item stays at or below 16,000,000 bytes at rest and 21,000,000 in a bed change, its loops at or below six and total voices at or below 48. After the Thing stops, no zone, handle or lease remains after 4 s.
27. **Milestone 6, listening.** On Ralph with sound on, a reviewer hears 60 s each of G at 16:20 on 11 July, G at 02:00, L at 01:15 on 24 October, L at 01:15 on a Tuesday, B at 19:00 and T at 08:00, in random order and without the picture. They name the street type and time of day, and note any word they understand, any loop seam and any sound without a direction. Send back every wrong answer. Until the rights review ends, render the files through the same mix outside the game.

## Out of scope

- Birds, insects and wildlife: `seasonal-wildlife-sounds`. Barking: `animal-vocal-sounds`.
- Parties and pregames: `party-system`, `social-house-party` and `student-house-life`. Bars, sirens and freight at night: `night-soundscape`.
- Words that can be understood: `ambient-resident-conversations`.
- Snowblowers, shovels, leaf blowers and trimmers: `seasonal-machine-sounds`.
- Music and television through walls: `home-interior-sounds`.
- Engines and tyres on the road: `vehicle-audio`. Garbage trucks: `municipal-service-sounds`.
- Shopping streets and farmland: `ambience-uptown-and-commercial`, `ambience-downtown-kitchener` and `ambience-rural-edge`.
