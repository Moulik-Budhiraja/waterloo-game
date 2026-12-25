# Retirement residences and long-term care homes

## Summary

This item builds the retirement residences and long-term care homes of Waterloo and Kitchener as working places. It supplies an exterior family with a covered drop-off, an interior kit with a dining room, a lounge with a fireplace, an activity room, nursing stations and small suites with grab bars, and the daily timetable of residents, visitors and staff. Twenty-one sites with 33 mapped footprints belong to this item. Homes that another item builds as landmarks reuse the interiors and timetable.

## References

No video is cited, since no timing comes from footage. Pages were read on 24 December 2026.

**Rooms and fittings.** Ontario's [Long-Term Care Home Design Manual, 2026](https://www.ontario.ca/files/2026-10/mltc-long-term-care-home-design-manual-en.pdf) and its [standardized designs](https://www.ontario.ca/files/2026-10/mltc-long-term-care-home-catalogue-of-standardized-design-en.pdf), both October 2026, set the care floor. A home area has at most 32 residents on one floor with its own dining, lounge, activity and staff space. A one-bed room has at least 12.08 m² besides washroom and closet, and a two-bed room 10.68 m² per resident. Dining has 2.80 m² per resident at tables for at most four. Lounge and activity space has 2.50 m² per resident, at least 70% of it in the home area and 14 m² per room. The door, bed, turning, corridor, window stop, fireplace and garden values below also come from it.

**Daily service.** [O. Reg. 246/22](https://www.ontario.ca/laws/regulation/220246), last saved 6 January 2026, requires care homes to give three meals, three drinks and two snacks a day, serve by courses, bathe residents at least twice a week, lock up drugs and keep a visitor log. It sets 322.92 lux in newer homes and 215.28 lux in older corridors. [O. Reg. 166/11](https://www.ontario.ca/laws/regulation/110166) sets a menu that changes at least every 21 days in retirement homes. The care home association reported [four hours of direct care a day](https://www.oltca.com/news/increased-annual-funding-to-a-record-1-92-billion-to-support-the-significant-increase-in-staffing-in-ltc/) per resident in 2025.

**Times of day.** [Bruce County's care homes](https://brucecounty.on.ca/long-term-care/dietary-food-services), 2025, serve breakfast from 8:00, lunch at 12:00 and dinner at 17:00 and take guests with an hour's notice. [Wellington Terrace's calendar](https://www.wellington.ca/media/file/november-homewide-2025pdf), November 2025, shows films at 13:45, services at 14:00 and a hymn sing at 10:15. [Sunnyside's visitor policy](https://www.regionofwaterloo.ca/media/oa4nrws3/sunnyside-public_policy_for_visitors.pdf), 13 April 2023, has visitors sign in at the front.

**Visits.** The British Columbia Seniors Advocate's [survey tables](https://www.seniorsadvocatebc.ca/stayingaparttostaysafe-surveyresults/), 2020, page 30, give visits before the pandemic. In long-term care 20% said daily, 36% several times a week, 22% weekly, 5% every other week, 6% monthly and 11% other. In assisted living it was 8, 39, 27, 10, 6 and 11%.

**Suites.** The [Chartwell Westmount suite plan](https://dam.chartwell.com/m/84bae7c44479f283/original/chartwell-westmount-retirement-residence-suite-plan-1-bdrm-den.pdf), Kitchener, modified 26 July 2023, shows one bedroom and den in 59.0 to 65.6 m². Unopened search listings give Chartwell Clair Hills studios of 28.7 to 35.4 m².

**Walking pace.** A 2014 [meta-analysis](https://pubmed.ncbi.nlm.nih.gov/24388775/), of which I read only the search summary, puts the usual pace of walking care home residents at 0.475 m/s. A [review of people over 80 living at home](https://pmc.ncbi.nlm.nih.gov/articles/PMC9407834) gives 0.83 m/s with a standard deviation of 0.27.

**Drop-off.** The 2012 Ontario Building Code text, [clause 3.8.2.2(3)](https://www.buildingcode.online/511.html), asks for an access aisle 2.44 by 7.40 m and 3.60 m of clear height. [Its grab bar load](https://www.buildingcode.online/488.html) is 1.3 kN. The 2024 edition may differ.

**Sites.** Kitchener's [building outlines](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Building_Outlines/FeatureServer/0), Waterloo's [building layer](https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3) and OpenStreetMap (© OpenStreetMap contributors) were queried that day. The [retirement home directory](https://www.wwhealthline.ca/listServices.aspx?id=10158) and [long-term care list](https://ontariohealthathome.ca/wp-content/uploads/2022/09/WW-Long-Term-Care-Home-Listing-EN.pdf) of 28 June 2024 give names, addresses and capacities.

## Player experience

Two brick columns hold a flat roof over the lane, where a minibus idles while a woman with a rollator waits for the ramp. The doors slide apart. Someone at the desk turns a binder toward me and I write my name.

At ten to twelve the corridor fills slowly. The dining room gets loud, and the last table is still talking at one. In the afternoon a dozen people play bingo, and two sit by the fire. A daughter arrives after work and sits on the edge of her mother's bed.

On the care floor a light comes on above a door, a chime repeats, and an aide goes in. If I pull the cord in a washroom myself, someone comes to check on me, and they are not amused the third time. At night the lobby is locked and only the person at the desk is left downstairs.

If I sit in the dining room at noon I am in somebody's usual chair, and they tell me so.

## Behaviour and numbers

All lengths are metres, heights are above finished ground floor and times are Toronto local. A value called chosen has no source and its reason follows it. Compare dimensions as integer millimetres and include equality in every limit.

### Two kinds of floor

A **suite floor** belongs to a retirement residence, whose residents hold a lease, carry a key and leave when they like. A **care floor** belongs to a long-term care home. It is a home area of at most 32 beds with a nursing station and secured exits. University Gates has both.

For B beds on a care site, use ceil(B/32) home areas, so 32 beds give 1 and 33 give 2. Spread the beds evenly, with the larger areas on the lower floors.

### The module

Build every wing from one repeated bay. It is 4.60 wide between walls and 6.60 deep between the outside and corridor walls, chosen because 4.60×6.60 = 30.36 m² falls inside the local studio range. Party and corridor walls are 0.20 thick, exterior walls 0.24 and slabs 0.18, as in the [shell generator](building-shell-generator.md). The bay pitch is 4.80.

- A wing of n bays is 2×0.24+4.60n+0.20(n − 1) long. Ten bays give 48.28.
- The corridor clears 2.00 between walls. Each handrail projects 0.09, chosen for a 0.04 bar and a 0.05 hand gap, so 2.00 − 2×0.09 = 1.82 remains, equal to the manual's minimum. Rail tops are at 0.90, chosen near hip height.
- A wing with rooms on both sides is 0.24+6.60+0.20+2.00+0.20+6.60+0.24 = 16.08 deep. With rooms on one side it is 0.24+6.60+0.20+2.00+0.24 = 9.28 deep.

Fit the module to a real footprint in this order. Split the outline into straight wings at its reflex corners. For a wing of length L use n = floor((L − 0.28)/4.80), then widen all bays equally to consume the remainder. Above a width of 6.40, chosen because one window no longer lights the room, make the spare width storage at the wing's inner end. Room depth may vary from 5.40 to 7.80. A two-sided wing therefore accepts depths from 13.68 to 18.48 and a one-sided wing from 8.08 to 10.48. Between 10.48 and 13.68, use one side and give the surplus to linen, tub and storage rooms. Above 18.48, put a central strip of service rooms between two corridors if it is at least 2.40 wide, and otherwise deepen the common rooms. A wing under 8.08 deep holds common or service rooms only.

A known suite or bed count is a hard target. If the module holds more, enlarge pairs into one-bedroom suites, starting at wing ends. If it holds fewer, build what fits and report the site as short with both numbers.

### Storeys and outside form

The ground floor storey is 3.60 high and upper storeys 3.00, the generator's upper commercial and apartment defaults. Always use the surveyed count, usually three to six. A four-storey building has its roof deck at 3.60+3×3.00 = 12.60 and a 0.60 parapet, chosen to hide roof gravel.

Use three outside families, chosen to separate the cities' periods. A documented roof or cladding wins.

|Built|Walls and roof|Windows and extras|
|---|---|---|
|Before 1990|Red or buff brick, flat roof, exposed slab edges|Single windows, one per bay, no balconies|
|1990 to 2009|Brick ground floor with siding above, hip or gable roof up to four storeys|Paired windows, bay window at the lounge|
|2010 and later|Brick base, fibre cement panels, flat roof|Wide windows, balconies on one-bedroom suites|

If the year is missing, use the middle family for up to four storeys and the last for five or more, chosen because the hip roof stops at four. Mark it inferred.

Each bedroom or suite bay has one window 2.00 wide, with its sill at 0.60 and its head at 2.10 above that floor. The sash stops at 0.15 open. The front door bay is fully glazed, with two sliding leaves that clear 1.80 and a second pair 2.40 behind them, chosen to hold a wheelchair and attendant. A rear service door takes deliveries.

### The covered drop-off

The porte-cochere is centred on the front doors. Measured out from the wall it has a 1.50 standing strip, the 2.44 access aisle and a 3.60 lane, which end at 7.54. Two columns 0.45 square stand beyond the lane and the roof projects 8.00, all chosen to fit a bus beside a waiting wheelchair. The roof is 10.00 long, leaving 10.00 − 0.90 = 9.10 between the columns. The soffit is 3.65 high, 0.05 above the code minimum, and the roof top is 0.40 higher at 4.05.

The aisle is level with the door, hatched with paint and joined to the lane by a depressed curb with tactile plates. Vehicles go one way at 10 km/h at most, chosen for people on foot. One up to 7.40 long stops under the roof and others wait behind, clear of the sidewalk. A vehicle taller than 3.55 goes to the service door, leaving 0.10 under the soffit. An ambulance has priority and stops alongside if a vehicle does not move.

The roof meets the wall below the second-floor windows. In the standard building the sill is at 3.60+0.60 = 4.20, which is 0.15 above the roof. Where the sill is lower than that, or a one-storey building has eaves below 4.05, stand the canopy 0.60 free of the wall and join it with a link roof whose soffit is at 2.40. Choose the first form that fits between the wall and the property line or public road, at the actual driveway:

1. The full roof, when at least 8.00 is free.
2. A walking canopy 2.40 deep and 3.00 wide, when 2.40 to 7.99 is free. Vehicles stop at the curb.
3. A 1.20 door hood, when less than 2.40 is free.

Survey evidence overrides this order, even evidence of no canopy. Otherwise mark the canopy inferred.

### Rooms

Give the [layout generator](interior-layout-generator.md) these zones and clear sizes. Set its circulation strip to 0.90, its turning space to 1.524 and its mobility profile to wheelchair on every floor.

**Studio suite.** One bay. It has a front passage 2.20 wide, a washroom of 2.30×2.60, a closet of at least 1.20×0.60, a kitchenette run of 1.80 with a sink, small fridge and kettle, a bed space and two chairs at the window. It has no stove, chosen because meals come from the dining room.

**One-bedroom suite.** Two bays, 9.40×6.60 = 62.04 m², within the Westmount range. The bedroom bay holds the washroom and its own door. Couples live here.

**Care bedroom.** One bay. The same washroom footprint without a shower, a closet of 1.20×0.60 = 0.72 m² and a bed space of 4.60 × (6.60 − 2.60 − 0.10) = 17.94 m², above 12.08. A bed 0.99×2.03 with 0.90 around it needs 2.79 by 2.93. A two-bed room uses two bays.

**Doors.** A care bedroom has a rough opening 1.25 wide. Less two 0.05 jambs and a 0.045 leaf it clears 1.105. A suite uses the generator's 1.10 rough opening and clears 0.955. Washroom doors clear at least 0.914 and swing outward or slide on the face of the wall.

**Washrooms.** The toilet stands on the back wall with 0.90 clear in front and 0.90×1.50 beside it. Its far-side bar and a folding bar on the open side are 0.76 long with centres at 0.84, chosen as a forearm height for a seated 1.74 m person. A shower has a level floor, a fold-down seat, a 0.90 vertical bar on the tap wall and a 0.90 horizontal bar on the adjacent wall. Bars are 0.035 in diameter and 0.04 clear of the wall, both chosen for a full grip. Each bar holds 1.3 kN without damage, or 1,300/9.81 = 132.5 kg hanging still.

**Nursing station.** One per home area, in an open bay with sight along the corridor. Its counter is 1.10 high for visitors and 0.76 for seated staff, both chosen. It has a call panel, a screen, locked records and a room board. A locked medication room with a sink opens only from inside the station.

**Dining room.** Seats equal the smaller of floor(area/2.80) and four per table, rounded down to a whole table. Three merged bays give (3×4.60+2×0.20)×6.60 = 14.20×6.60 = 93.72 m². That fits 33 residents, so 8 tables and 32 seats. Tables are 0.90 square and 0.74 high, set on a 3.55 by 3.30 grid. With 0.70 for an occupied chair on each side a table uses 2.30, leaving 1.25 and 1.00 between neighbours. A wheelchair takes a place whose chair is removed. The wall toward the lobby is a glazed screen with an open 1.80 passage, chosen so I can see in from the desk. On the other side a servery opens from the kitchen, and a gate closes its hot section while food is out.

**Lounge.** At least 14 m² with an outside window, armchairs with firm seats 0.46 high, a television and a low-heat fireplace. The height is chosen for easy standing. The fireplace opening is 1.20×0.60, with its lower edge at 0.40 and corners of 0.02 radius. The glass never burns a hand. It runs from 16:00 to 21:00 between 1 October and 30 April, chosen for dark evenings in the heating season. Otherwise a wall switch lights it for 120 minutes.

**Activity room.** Tables, stacking chairs, a sink and cupboards of games and craft supplies. Two bays seat floor(62.04/2.50) = 24.

**Other rooms.** Every building has a reception desk with a visitor log, a public washroom, two exit stairs and laundry. One of 40 or more suites adds a hair salon, a library corner and a quiet room for services, chosen by size. A care floor adds a tub room, linen storage, a soiled utility room and a secured terrace or garden with shade, seating and a barrier 1.524 high, at most 61 from the farthest bedroom. A building of two or more storeys has at least one elevator, and one of 40 or more suites has two. The unbuilt [elevator item](../wishlist/buildings-generic.json) owns the cars. Today's elevators in `src/interiors.ts` move a rider at once, and only in campus rooms.

Number plates, name cards, the menu and the activity calendar are wall parts with text from the timetable.

### How a resident's day is drawn

A resident's day must be the same whenever it is computed. Join a label, a date and a permanent resident key as `label|YYYY-MM-DD|key`, take the 32-bit FNV-1a hash of the UTF-8 bytes, which `seed` in `src/things/resident-model/index.ts` already exports, apply the MurmurHash3 32-bit finaliser and divide by 2³². Call the result u. `wake|2026-10-06|S01` gives 0.499044 and `wake|2026-10-06|C01` gives 0.870112. A permanent trait has an empty date. The labels are `wake`, `outing`, `join-am`, `join-pm`, `visit-class`, `visit-day`, `visit-time`, `visit-length`, `walk`, `bed` and, for each meal, `skip-`, `arrive-` and `eat-` followed by its name. Test shares cumulatively in the order written. Round to the nearest minute, with halves upward.

The [retirees' routines](../wishlist/people-animals.json) and [routine planner](daily-routine-planner.md) will own a person's whole week, but neither is built. This item runs the home's own day until the planner is attached. Then the planner accepts, moves or refuses each occurrence, and a resident's own appointment wins over an optional one.

**Suite residents.**

- They wake at 06:00+120u.
- Breakfast is open from 07:30 to 09:00. They arrive 45 minutes after waking, held between 07:30 and 08:40. A 35% share eats in the suite.
- Lunch starts at 12:00 and dinner at 17:00. They arrive between 10 minutes early and 10 minutes late, at −10+20u. A 10% share skips lunch and a 5% share skips dinner in the dining room.
- They stay 40+20u minutes. Bedtime is 20:30+120u.

The shares, spread and bedtimes are chosen so the room fills in a wave.

**Care residents.**

- An aide helps them up from 06:30+60u. Breakfast is at 08:00, lunch at 12:00 and dinner at 17:00, all in their own home area.
- They stay 45+15u minutes, and aides seat those who need help first.
- Bedtime is 19:45+75u. The times are chosen to spread help across the staff.

**Courses.** At each seat a drink comes 5 minutes after sitting, soup at 10, the main course at 20 and dessert at 35. The offsets are chosen to fit a stay of 40. The menu rotates through 21 days.

**Sittings.** With P expected diners and S seats, use ceil(P / S) sittings that start 90 minutes apart. The longest stay ends at 10+60 = 70 minutes and the next arrivals begin at 80. With 32 seats, 32 diners give 1 and 33 give 2. A layout that needs more than three is rejected. A resident keeps one usual seat, first with a friend from the [relationships](relationships.md) record and otherwise by key order. If it is taken they ask once, wait 20 seconds, chosen as polite, then take the nearest free seat.

**Drinks and snacks.** A cart leaves each floor's servery at 10:00, 14:30 and 19:30, all chosen, and stops one minute at each occupied room.

**Activities.** Each day has one at 10:15 and one at 14:00, each 60 minutes. Saturday's film starts at 13:45 and lasts 100 minutes.

|Day|Morning|Afternoon|
|---|---|---|
|Monday|Chair exercise|Euchre|
|Tuesday|Hymns and songs|Bus outing or cards|
|Wednesday|Painting|Bingo|
|Thursday|Chair exercise|Bus outing or crafts|
|Friday|Baking|Live music|
|Saturday|Puzzles|Film|
|Sunday|Coffee and papers|Service|

The order is chosen for variety. A resident joins when u is under 0.35, chosen to fill about half the 24 seats. A known interest raises that to 0.70 and a dislike makes it 0. When the room is full, late arrivals sit in the lounge.

**Baths.** Each care resident gets two baths a week. Resident i in bed order, from zero, has days (i mod 3) and (i mod 3)+3, counted from Monday as 0. Slots are 30 minutes from 09:00, chosen to follow breakfast. Eleven residents make 4, 4 and 3 baths, ending at 11:00. Areas above 16 residents get a second tub room, chosen to finish 11 baths by 12:00.

**Moving about.** Care residents who walk have a pace drawn from a normal distribution with mean 0.475 m/s and a chosen spread of 0.10, limited to 0.25 to 0.67. Suite residents use 0.83 and 0.27, limited to 0.40 to 1.30. The limits are chosen. The unbuilt [older bodies and mobility aids](../wishlist/people-animals.json) items own gait and equipment. Until they publish shares, use these, chosen to show every aid: 55% wheelchair, 30% rollator and 15% unaided on care floors, and 10, 45 and 45% on suite floors. Assign whole people by largest remainder in that order. Eleven care residents give 6, 3 and 2, and 30 suite residents 3, 14 and 13. A person with an aid never takes stairs. A walker rests 30 to 90 seconds after each 40 m, chosen as about one corridor.

### Visitors

A visit needs a real person. Take visitors only from people the relationships record links to the resident, in the order spouse, child, grandchild, friend. Today's labels are `partners`, `parentOf`, its reverse `childOf`, and `friend`. A grandchild is two `parentOf` steps away. `Residents.register` accepts links only between people in one batch, so a home's source must register its residents and their relatives together. A resident without a link gets no visits.

For a resident with at least one link, draw a permanent frequency from the survey: daily, several times a week, weekly, every other week, monthly or none. Read several as three days a week, a chosen low reading. Any other answer means none.

With a permanent draw v, visits several times a week fall on weekdays k, k+2 and k+4 modulo 7, where k = floor(7v). A weekly visit falls on k, an every-other-week visit on k in even ISO weeks and a monthly one on the first k of the month. Start times are 10:30, 14:00 or 18:15, each with an equal share, moved to the next slot if the visitor is at work. Durations follow the survey bands as 30, 45, 90, 180 and 240 minutes, with 60 for no answer, chosen near each band's middle. Care shares are 10, 30, 35, 13, 5 and 7%, and suite shares 8, 30, 40, 12, 3 and 7%.

The front door is open from 08:00 to 20:00, chosen to cover every start. At other hours a visitor rings and gives the resident's name. Every visitor signs the log with both names and the times in and out. With an hour's notice a guest can buy a meal. At most four visitors, chosen for floor space, sit in one suite, and a larger group uses the lounge.

### Outings

**The bus.** On Tuesday and Thursday the home runs an outing. Twelve places, including two wheelchair positions, are chosen for a small accessible bus. Suite residents ask to go when u is under 0.30, unless they expect a visitor before the bus returns. Places go in order of request with the wheelchair positions kept separate. Boarding starts at 13:30 under the canopy, the bus leaves at 13:45 and returns by 15:45. Retirees' routines supplies an open destination. The leader counts people out and in. If someone is missing at the return time the bus waits 15 minutes, chosen as a short search. Then it leaves, one staff member stays to search and the home records a police call. Nobody answers it until a dispatch owner is attached. Today's officer in `src/response.ts` handles only two station cases.

The game has no weather warnings. Cancel the outing when the [weather](weather-system.md) kind at 13:15 is `freezing rain`, when `totals` gives at least 15 cm of new snow in the 12 hours before, chosen as enough to block the ramp, or when `windChill` from [temperature and comfort](temperature-and-comfort.md) is at or below −20 °C, chosen because waiting outdoors is unsafe. At −19.9 it goes. `windChill` is null above 0 °C or in still air, which also means go. With fewer than three people it becomes a card game. Without a bus provider, walk to a bench or park within 400 m instead.

**On their own.** Suite residents come and go through the front door. Each day a 40% share takes a walk of 20 to 40 minutes, within 400 m of the door, when the temperature is from −10 to 30 °C and `ice` in the [environment](environment-state.md) is under 0.2. These values are chosen for comfort. The planner also sends them out, some with [the accessible minibus](../wishlist/vehicles-transport.json). A care resident leaves with a visitor or staff member who signs them out.

### Staff and calls

**Care staff.** For n residents in a home area the direct-care need is H = max(0, 4n − 4) aide hours a day, since the nurse supplies the other four. Aides work 07:00 to 15:00, 15:00 to 23:00 and 23:00 to 07:00, with max(1, ceil(0.4H/8)) on each of the first two shifts and max(1, ceil(0.2H/8)) at night. The hours and split are chosen around meals. For n of 1, 2, 11, 31 and 32 this gives 1/1/1, 1/1/1, 2/2/1, 6/6/3 and 7/7/4 by day, evening and night. One registered nurse is on duty in a care home at all hours. Night rounds pass every room at 23:00, 01:00, 03:00 and 05:00.

**Other staff.** A receptionist covers 08:00 to 20:00. One wellness aide is on duty at all hours for suite floors and covers the desk at night. Each meal has a cook and one server for each 16 seats, rounded up. An activity leader works 09:30 to 17:30. One cleaner per 40 suites, rounded up, works 07:00 to 15:00. These counts are chosen. [Employers](employers-and-workplaces.md) will hire them and [business hours](business-hours-and-staffing.md) will confirm who arrived. Until then a fixed roster fills each post with a named resident. A vacant shift stays vacant and its work is late.

**The call bell.** A pulled cord or pressed button lights the lamp over the room's door, adds the room to the station panel and starts a soft two-note chime every 10 seconds at the station. The nearest free aide by walking time answers and cancels it at the room. After 5 minutes unanswered it goes to the nurse and the chime repeats every 5 seconds. The intervals are chosen. When all aides are busy, calls wait in time order but a washroom goes first.

**A fall.** Physics decides whether someone falls. An aide comes and then the nurse, who records a 911 call if the injury owner reports more than bruises.

### What I can do

- **Sign in.** I write a resident's name at the desk. The receptionist gives me the room or says the resident is out. An unknown name is refused.
- **Walk past the desk.** The receptionist asks who I am visiting. Ignoring them for 20 seconds or 10 m of walking, chosen to allow a second request, makes staff ask me to leave. Staying is trespass under the unbuilt [property access](property-access-and-keys.md).
- **Go into a suite.** I need its resident's welcome or a key, as in any home.
- **Leave a care floor.** The exit opens with a four-digit code told to staff and signed visitors. If I hold it open, a resident who should not leave alone may walk out. An alarm sounds after 30 seconds, chosen to exceed a normal passage, and staff search.
- **Pull a cord.** An aide comes. The third needless call within 60 minutes makes staff ask me to leave.
- **Sit and eat.** Any free chair works. Staff serve residents and paying guests. Taking a plate is theft.
- **Join in.** I can take a free place at cards, bingo or the piano.
- **Help.** I can push a wheelchair whose user agrees, hold a door or carry a tray. The [aide job](../wishlist/activities-and-quests.json) pays for the same.
- **Use fittings.** The fireplace, blinds, taps and lamps respond through [furniture interactions](furniture-interactions.md).

Bumping a walker makes them grab a rail within 0.60 m, chosen as arm's reach, and otherwise they may fall. They remember it.

### Sound and light

Common rooms are at 322.92 lux by day. Care corridors stay at or above 215.28 lux at all hours. Suite corridors drop to half from 22:00 to 06:00, chosen to look like night. Suite windows light when their resident is awake and in, and dining room sound comes from the diners present. Sounds are recordings.

## States and edge cases

**Fire alarm.** Fire doors in mid-corridor close and elevators return to the ground. Suite residents who can take stairs leave by the nearest one. Care residents and anyone with a wheelchair or rollator move past the fire door on the same floor and wait with staff. The front doors unlock. The timetable then resumes.

**Power cut.** After 10 seconds, chosen for a generator to start, the care floors, corridors, call bells, exit signs, kitchen fridges and one elevator return. Suites stay dark. The fireplace and television stop, and sliding doors open by hand.

**Cold.** Terraces close below 5 °C or when `ice` reaches 0.2, chosen for people sitting.

**An outbreak.** While a health owner declares one, meals go to rooms, group activities stop on that floor and each resident may have one visitor at a time.

**Illness, hospital and death.** A sick resident gets trays in bed. A hospital stay holds the room. After a death the [aftermath item](../wishlist/city-systems.json) tells families and staff. The name plate comes down and the chair stays empty for 7 days, chosen for a visible absence, before the housing owner offers the room.

**Couples.** Two people in one suite have separate days and adjoining seats. If one moves to a care floor in the same building, the other visits daily.

**No resident data.** This is every home today. The town file has 2,493 people, 346 of them 65 or older, but only two households have a home building and neither is a residence. Invented adults are 18 to 65. A home without registered residents opens its common rooms with staff, keeps its suites unlit and reports the missing people.

**No elevator owner yet.** People with aids stay on their own floor, and meals come by cart to its lounge or suite.

**Blocked routes.** If I block a doorway, residents wait, ask for help and take another route. A missed meal within 60 minutes of its start gets a tray.

**Damage.** Every wall, rail, bar, counter, window, column and fixture has its own part, material and collision through the shell and [damage](damage-model.md) owners. A bar torn from its blocking leaves the brackets or the holes. A cracked canopy column closes the lane, and removing one drops its half of the roof. A broken window closes its suite until repaired and moves its resident to a free suite or the lounge.

**Night and time skips.** On a sleep, travel or reload the day is recomputed from the date and keys, and only accepted changes are replayed, in time order. A resident already on a bus stays on it. On clock-change dates no item runs twice.

**Leaving the area.** When the building unloads, positions become timetable states. On return, bodies appear there, out of view.

**Conflicts.** A bed held by two people, more than 32 beds in a home area, a care room below its minimum size or a missing exit rejects that home's batch with its IDs and leaves the previous home running, without throwing in `setup`. A closed or moved home is retired by date. Pinehaven is retired, since Hygate now fills its outline.

## Interfaces

Put `thing.ts`, `index.ts` and all code in `src/things/seniors-residences/`, Blender scripts and checks in `tools/things/seniors-residences/` and exports in `public/assets/things/seniors-residences/`. Follow [feature modules](feature-modules.md).

One missing `requires` ID, or one error in `setup`, stops every feature and the map, and `ctx.get` throws for anything not required. So require only installed features: building-shell-generator, interior-layout-generator, building-occupancy-registry, save-state, game-clock, resident-model, relationships, navigation, perception, weather-system, environment-state, temperature-and-comfort, food-and-drink-items and inventory-and-ownership. The first three have specs and no code, and must land first. Later owners arrive through `Seniors.attach(owner, adapter)`, which returns a remover and refuses an unknown or repeated owner. They are housing, runtime, furnishing, furniture, access, routines, employers, hours, elevators, bodies, buses, health and dispatch. A small bridge thing that requires both calls it. Until then the stated fallback runs.

`update` runs every frame, so return at once unless a timetable boundary has passed.

### Services I read

- **Shell.** Submit each building to `planShell(record, terrain, kit)`. Use `stageShell`, `shell`, `applyShellState` and `onShell` at run time.
- **Layout.** Describe zones, sizes and constraints for the [interior runtime](enterable-interior-runtime.md), which alone calls `prepare`, `validate`, `publish` and `release`. The layout service then binds rooms, windows, doors and beds in Occupancy itself. Read `current`, `roomAt`, `windowRoom` and `routeBatch`. Until the runtime is built, the test fixture makes those calls.
- **Occupancy.** Add only building use, bed capacity, common spaces and lease or bed intervals, with `register(source, revision, batch)`. Bind each bed to one named person. Moves go through `preview` and `commit` under the [housing registry](housing-registry.md) policy. Leased suites count as private dwellings and care beds as collective places.
- **Furnishing.** Register programmes and fitted pieces with the [room furnishing generator](room-furnishing-generator.md) through `registerProgramme` and `registerFamily`, under the [furniture contract](furniture-asset-contract.md). Furniture belongs to the operator, and a quilt, photos and radio to the resident.
- **Entering.** Give the interior runtime one source through `register`.
- **People and time.** Register the home's occurrences with `Routines.register(owner, revision, provider)`. Read the [clock](game-clock.md) with `now`, `at`, `resolve` and `between`. One game second is one real second. Ask Navigation for paths with a profile of radius, pace, height and `stepFree`. It has no field for an aid, so use `stepFree` with radius 0.35 for a wheelchair and 0.32 for a rollator, both chosen as half a width. `Navigation.guide` assumes a 1.62 m stride, which the older bodies item must correct.
- **Doors and staff.** Bind doors to [building access](building-access-and-locks.md) with `bind`. Send staffing needs to Employers and read confirmed shifts from BusinessHours `roster` and `duties`. Food comes from [food and drink](food-and-drink-items.md).

**Bodies and talk.** Today I can talk only to a person in `crowd.selected`, who needs a numeric city ID. It holds the nearest 43 on a computer and 26 on a phone, less `crowd.reserved`. `Navigation.guide` can add a walker, but nothing adds a seated or standing resident. Milestone 4 supplies them through `crowd.guests`, a list of providers planned in [personal records](personal-records.md). It is not built, and whichever item comes first adds it. Number each person from 8×10¹² up, chosen above today's room patrons, which reach 2³²×149 = 6.4×10¹¹, and link the number with `Residents.alias(number, id)`. Offer only people on my floor or in view. The test building's lunch then has 29 diners and seven staff. A phone selects the nearest 26. `src/things/level-of-detail/residents.ts` draws the other 10 without talk, but only in two campus areas, so milestone 4 makes it accept homes too.

**Seeing.** Staff notice me through `perception.probe`, which needs a clear line and light. Indoors it reads the room's baked light image and returns 0 without one, so nobody would see me. The runtime must publish that image with each room. Until then the desk notices me within 6.00, chosen as the lobby's depth, when a physics ray between our heads is clear.

**Memory.** Record what I did with `Residents.commit(producer, serial, expected, changes)`. The serial is the last plus 1, and `expected` holds each changed person's current revision. After `stale`, read again and retry. An observation has a subject, actor, source, channel, event, place, outcome and `objects`, which must be registered items or `books`. Each person keeps 32 ordinary memories. Send help and insults to `relationships.apply` as `help` and `insult`. [Gossip](reputation-and-gossip.md) carries only the station shove, so these stories stay with witnesses.

### The service I export

Export `Seniors` from `index.ts`. Results are immutable and sorted. An unknown key gives `undefined`.

- `kit()` lists the families with sizes, anchors and budgets. `fit(shell, programme)` returns bays, rooms, beds, seats, the canopy form and every shortfall, and changes nothing.
- `register(source, revision, homes)` takes named homes with licence, programme, capacity, floors, evidence and dates. Revisions start at 1 and rise by 1. An equal repeat does nothing, and any other repeat or gap is refused.
- `home(id)`, `rooms(id, use)`, `timetable(id, from, through)`, `menu(id, date)` and `day(person, date)` read the current plan. An unknown room use throws.
- `visit(request)`, `call(request)` and `join(request)` take an actor, home, person, time, serial and expected revision. Each returns accepted, queued or refused with a reason, and a repeated serial returns its first result. `outing(id, date)` reads the destination, riders and status.
- `log(observer, id)` returns only the entries that the observer may read. `view(observer, id)` returns public hours, the menu, the calendar and rooms open to that person.
- `on(filter, listener)` reports ready, opened, meal, activity, visit, call, outing, missing, damaged and retired once each, after the state is stored. An unknown kind throws. It returns a remover. Catch each listener's error, and leave work beyond 1 ms for the next update.
- `audit(city)` lists each site, its evidence, target, built and missing counts. `stats()` counts live readers, jobs, listeners and bytes.

### Consumers

- [Retirement-and-care-homes](../wishlist/city-landmarks.json) owns the outside and identity of Luther Village, Chartwell Terrace on the Square, Parkwood Mennonite Home, The Westhill, Hospice Waterloo Region, Sunnyside, Trinity Village, Winston Park, Lanark Heights, A.R. Goudie and Forest Heights. It passes its shells, heights and floor plans to `fit` and `register`. Its evidence wins.
- Job-retirement-home-aide reads `timetable`, `call` and `day` and runs Wednesday's bingo. Health-care-workers fills the aide and nurse shifts.
- Social-volunteering, which does not list this item yet, can take helper places. Paramedics read the drop-off lane and the clear route from any bed.

### Existing game

Two buildings for older residents are on today's map, without rooms in the indoor plan.

- Luther Village on the Park is block 156065044, number 141, 18.17 m high with five levels. `src/west-luther-plan.ts` and its partner files draw it, and `src/west-lawn-*.ts` runs its lawn games. Keep all of it until the landmark item replaces it.
- Waterloo Heights is block 43325843, nine levels, with its garage deck 155037254. `src/west-heights-*.ts` draw it, and its sign says RETIREMENT APARTMENTS. It has a walk-in foyer, stays an ordinary apartment building and gets nothing from this item.

Change no block, shop, room, neighbour, save key or test, and delete nothing. `tests/west-luther.test.mjs`, `west-heights.test.mjs` and `west-lawn.test.mjs` must still pass. Only `src/crowd.ts` and `src/things/level-of-detail/residents.ts` change. Every site in Coverage lies outside the 1,300 m play circle and appears when [world streaming](world-streaming.md) delivers its ground.

### Saves

Save world version 1 through the host. Keep source revisions, accepted changes to a day, live visits, open calls, outings away from home, log entries of the last 30 days, usual seats that changed, needless calls and serial cursors. Thirty is chosen for monthly visits. Keep no positions or unchanged days. When `accepts(data)` returns false the host protects the whole record and silently skips every later write, so refuse only a wrong shape or version. Keep a row with an unknown person or bed or a backward time in a `held` list that is written back unchanged, start that home from the computed day and report it.

## Coverage

This item owns every retirement residence and long-term care home in both cities that the landmark list does not name. Positions are metres east and south in the game's frame. Storeys come from the city layers unless marked, and capacities from those layers or the directories. R means suites and C care beds.

|Site|City building, position|Storeys|Programme and capacity|
|---|---|---|---|
|Beechwood Manor, 305 Erb W|W 7443 (−8, 1571)|2, OpenStreetMap|R, 82 beds|
|Hygate, 215 Lexington|W 31217 (2382, −2474)|7|R, 216 units|
|University Gates, 250 Laurelwood|W 739 (−2312, −770)|3|R 229 suites, C 192 beds|
|Court at Laurelwood, 605 Laurelwood|W 9160 (−4030, −80)|unknown|R, count unknown|
|Amica Clair Hills, 530 Columbia W|W 28065 (−3212, 733)|4|R, 120 suites|
|Columbia Forest, 650 Mountain Maple|W 15238 (−3976, 554)|unknown|C, 153 beds|
|Parkwood Suites, 720 New Hampshire|W 31214 (3246, −5087)|6|R, 78 units|
|Bankside Terrace, 71 Bankside|K 2031680 (1085, 4277), 2145180 (1072, 4333)|4, 6|R, 99 and 58 units|
|Chartwell Westmount, 190 David Bergey|K 2088384 (1953, 7018)|4|R, 105 units|
|AgeCare West Williams, 200 David Bergey|K 2057177 (1955, 7096)|3|C, 160 beds|
|Highland Place, 20 Fieldgate|K 2028941 (1849, 3925)|1|R, 83 suites|
|Conestoga Lodge, 55 Hugo|K 2032639 (4163, 4396)|3|R, 80 suites|
|Cobble Creek, 210 Woolwich|K 2007696 (5009, −2323)|2|R, count unknown|
|Millwood Manor, 409 Mill|K 2029333 (5017, 3944)|5|R, count unknown|
|Victoria Place, 290 Queen S|K 2011562 (3983, 2576)|7|R, 87 units|
|Fergus Place, 164 Fergus|K 2027438 (8268, 3798)|1|R, 50 units|
|Briarfield Gardens, 1250 Weber E|K 2054661 (7979, 4015) and ten cottages|4, 1|R, count unknown|
|Doon Village, 868 Doon Village|K 2053867 (8324, 8681)|3|R, 97 beds|
|Lanark Village, 44 Lanark|K 2053507 (592, 5040)|1|R, 120 beds|
|Highview, 20 Reichert|K 2145190 (9618, 10824), 2145192 (9759, 10766)|1, 1|R with secured wings, 54 beds|
|Doon Valley Senior Manor, 86 Doon Valley|K 2051385 (10346, 8857)|2|R, count unknown|

The ten Briarfield cottages are 2022054, 2026483, 2027906, 2028158, 2028318, 2028577, 2028699, 2028945, 2029028 and 2029311. The city names all eleven outlines Emmanuel Village without an address. I inferred 1250 Weber East, since the directory puts that home beside 164 Fergus, and Amica's outline. Treat each cottage as two suites.

Waterloo has 7 footprints and Kitchener 2+11+2+11 = 26, or 33. The active Kitchener category has 47 outlines, and the other 21 belong to the landmark item. Three approved, unbuilt sites stay out: 2158794 on Frederick, 2187375 on Queen South and 2145194 on Reichert.

Before release survey the unknown storeys and counts, the two inferred matches, and front doors, drives, canopies and facades at every site. Until then use the rules above and mark results inferred. For an unknown storey count use two, chosen because both outlines are wide, and for an unknown capacity what the module holds.

Completion means every footprint has a form, every known capacity is met or reported short, and no licensed home in either directory is missing from both items.

## Art direction

Model the exterior and room fittings in Blender through the [asset pipeline](asset-pipeline.md). Judge brick, trim and window depth beside the `bay` in the [art reference set](art-reference-set.md). While it is unapproved, use its bench calibration.

The place should feel cared for and a little dated, never like a hospital. Floors are wood-look vinyl and low carpet. Rails are warm wood. One accent colour per floor marks door frames and rail ends. Wear belongs on rail tops, chair arms and door edges at footrest height.

|Part|Triangles L0 / L1 / L2|Colour draws L0 / L1 / L2|
|---|---|---|
|Porte-cochere|12,000/3,000/800|6/3/2|
|Table with four armchairs|5,200/1,400/240|4/2/1, instanced|
|Servery|5,000/1,500/250|3/2/1|
|Reception desk or nursing station|4,000/1,200/200|3/2/1|
|Fireplace|4,000/1,200/200|3/1/1|
|Lounge chair|1,500/500/150|3/2/1, instanced|
|Handrail, per metre|64/16/4|2/1/1, instanced|
|Care bed with call station|5,000/1,300/220|3/2/1, instanced|
|Washroom bar set|480/160/40|1/1/1, instanced|

The heaviest view stands in the test building's lobby at (28.24, 1.60, −6.24) and looks through the glazed screen into the dining room, with the canopy outside. On the laptop count the whole ground floor as an upper bound. The L0 canopy is 12,000 triangles, eight L0 tables 41,600, a servery 5,000, a desk 4,000, a fireplace 4,000, eight lounge chairs 12,000, four L1 activity tables 5,600 and 95.6 m of rail 6,118. That is 90,318 in 6+4+3+3+3+3+2+2 = 26 colour draws. Shadows of the L1 canopy, L2 tables and L2 chairs add 3,000+1,920+1,200 = 6,120 in 4 draws. The total is 96,438 triangles and 30 draws, inside the [performance budget](performance-budget.md)'s chosen opening caps of 100,000 and 32 for a new item.

On the phone the same view uses L1 throughout. That is 3,000+11,200+1,500+1,200+1,200+4,000+5,600+1,530 = 29,230 triangles in 3+2+2+2+1+2+1 = 13 draws, since both table groups share one batch. One shadow draw adds 800+1,920 = 2,720, for 31,950 triangles and 14 draws against 50,000 and 16. The shell, people and food are charged to their owners. None of this is measured, nor is the cost of 36 people in one room. Measure both first, in the empty test building on both device classes, and lower a part's count if the frame fails.

Structure bays keep the shell generator's limits of 32,000, 8,000 and 2,000 triangles. A four-storey front seen from the drive has 4×10 = 40 bays at L2, or 80,000 triangles. Merge equal materials to stay within 24 draws. The phone may use 40,000 triangles there, with 10 draws.

Materials come from the [material library](material-library.md). This item adds one colour and one surface atlas of 1,024×1,024 for carpet, quilts, curtains and tile. With mips each is 1.398 MB as KTX2 to BC7 or ASTC 4×4, so both are 2.796 MB once for all homes. The RGBA8 fallback is 11.185 MB. Load at most one full interior at a time.

Reduce detail only at sizes that the [detail policy](level-of-detail.md) has proven. Bars, rails, columns and lamps never vanish.

## Milestones

```json
[
  {"title":"Shell and covered drop-off for one test residence","goal":"Fit the bay module to an outline, build a four-storey test residence through the shell generator with all three canopy forms, and deliver the fixture adapter and check command."},
  {"title":"Suites, care bedrooms, washrooms and nursing station","goal":"Furnish studio, one-bedroom and care rooms, rails, call stations, a nursing station and a medication room that a wheelchair can reach and turn in."},
  {"title":"Dining room, lounge with fireplace, activity room and lobby","goal":"Build the shared ground floor with seats from area, a servery, a working fireplace, boards, a desk and a visitor log."},
  {"title":"Residents' daily timetable of meals and activities","goal":"Give every resident a repeatable day of meals, activities and bed, walked at their own pace, and add the crowd.guests hook so I can talk to seated people."},
  {"title":"Care staff, call bells, baths and night rounds","goal":"Derive shifts from resident count, fill them from a fixed roster, answer calls by nearest free staff with escalation, run baths and rounds and record what I did."},
  {"title":"Visitors, the log, solo walks and bus outings","goal":"Bring linked family and friends at surveyed frequencies, sign them in and out, and run weather-aware outings and walks."},
  {"title":"Damage, emergencies, saves and performance","goal":"Handle broken fittings, fire alarm, power cut, unload, time skips and reload with exact results, and hold the frame limits on both device classes."},
  {"title":"All 33 footprints and reuse by the named homes","goal":"Fit and register every footprint in the site table, report every gap, and prove that a landmark shell gets the same interiors and timetable."}
]
```

## Acceptance checks

### Common setup

**What exists today.** No check here has been run and no place was seen, only traced in code. The capture harness, clock, weather, resident, relationship, navigation, perception, crowd and save features are built. The shell, layout and occupancy items must be built before milestone 1. Anything else is a named double in the fixture adapter, delivered by the check's milestone.

**Running a case.** Milestone 1 supplies `node tools/things/seniors-residences/check.mjs --case N --out DIR`, with DIR outside the source. It writes one [capture harness](capture-harness.md) case per watched span and passes each to `tools/things/capture-harness/run.mjs`. The common case has version 1, device desktop, viewport 1440×900, sky Clear, seed 421, `when` 2026-10-06T13:00:00-04:00, a Tuesday, and `wait` of game, fonts, terrain, pose and `seniors-residences/ready`. Phone cases use device phone and 390×844.

**Time.** The harness saves a chosen minute, which pins the game clock, so ticks alone never move the timetable. Set `when` to one minute before a watched span. The adapter then calls `clockQA(ctx.city).live().skip({owner:'seniors-check',id,reason:'watch',untilMs})`, which reaches the span and lets the clock run in real seconds. A case holds at most 216,000 ticks, one hour, so longer checks use more cases or skips.

**City view.** Record pose (−46, 1285, 1.98, 0.21), from the interior layout specification, with this item in the catalogue and without it. The frames must match exactly.

**Fixture F** is private and never published to the city. Its `registerCapture` adapter hides the city, swaps in F's ground, collision and people, and raises the player to F. F's origin is world point (−21.24, 200, 30.51), the map's centre raised 200 m, chosen because the harness accepts only poses inside the play circle and checks only east and south. Add it to every local coordinate below. Harness cameras have a fixed 56 degree vertical lens and take yaw and pitch, not aims.

F's local origin is the outside front left corner at ground floor level. X runs east along the front, Y up and Z south toward the drive. The ground is flat at Y = −0.02. F is one two-sided wing of ten bays and four storeys, 48.28×16.08 = 776.34 m². Bay i starts at X = 0.24+4.80(i − 1). Front rooms have Z from −0.24 to −6.84, the corridor −7.04 to −9.04 and rear rooms −9.24 to −15.84.

- **Ground floor.** Front bay 1 is kitchen, 2 to 4 dining, 5 and 6 lobby, 7 and 8 lounge, 9 and 10 activity. The dining room runs from X 5.04 to 19.24. Rear bays 1 and 10 are stairs and 5 elevators on every floor, and the rest here are service rooms.
- **Second floor.** One care floor with 11 bedrooms, in front bays 4 to 10 and rear bays 4, 7, 8 and 9. Front bays 1 and 2 are dining, 3 lounge. Rear bay 2 is the tub room, 3 activity with a terrace and 6 the nursing station.
- **Third and fourth floors.** Each has 14 suites. The front has one-bedroom suites in bays 1–2 and 9–10 and six studios. The rear has studios in bays 2, 3, 4, 7, 8 and 9 and a small lounge in bay 6.

F has 28 suites with residents S01 to S30, including two couples, and care residents C01 to C11. The adapter registers them and their retired relatives in one `Residents.register` batch, since none of them exists today, and F's routes with `Navigation.registerNetwork`. An elevator double carries people between floors in 45 seconds, and bus and staff doubles arrive with their milestones. Room doors are centred 3.40 from their bay start.

Every check saves three views: **N**, the ordinary chase camera with the player at (24.14, 0, 12.00), yaw 0, facing the doors or at the pose the check gives, **W**, a camera at (−14, 9, 30) aimed at (24.14, 5, 0), which is yaw −0.904 and pitch 0.082, and an edge view named in the check. A tick is 1/60 s. Compare positions within 0.001 m and times within one tick. Fail on console errors.

### Checks

1. Milestone 1 builds F twice, once with the outline's point order reversed. Require equal output, 10 bays, a roof deck at 12.60 and a parapet top at 13.20. Lengths of 5.07, 5.08, 48.27 and 48.28 must give 0, 1, 9 and 10 bays. N shows the entry under the canopy, W four rows of windows and the edge view the rear corner at the stair.

2. Milestone 1 measures the canopy, with an edge view from (24.14, 1.60, 20), yaw 0. Require 3.65 clear height, strip, aisle and lane widths of 1.50, 2.44 and 3.60, 9.10 between columns and a roof top at 4.05, which is 0.15 below the second-floor sills. Sweep a box 2.30 wide, 3.55 high and 7.40 long along the lane with no hit, then 3.66 high with a soffit hit. Walk the player into the lobby with forward input only.

3. Milestone 1 gives the canopy 8.00, 7.99, 2.40 and 2.39 of free frontage. Require full, walking, walking and hood. A one-storey copy with eaves at 3.60, in the edge view, needs a free roof 0.60 from the wall and a link soffit at 2.40. A source without a canopy must give none.

4. Milestone 2 puts the player in the second-floor corridor at (46.84, 3.60, −8.04) yaw 1.571, facing west. N shows both rails and the station. Require 1.82 between rails and rail tops at 0.90. Move a Navigation profile of radius 0.35 with `stepFree` true from the corridor into each of the 11 bedrooms, through a 1.524 turning circle, to both sides of the bed, to the toilet and back. Require zero contacts, 17.94 m² per bed space and 1.105 clear at each entry.

5. Milestone 2 uses the washroom of a rear studio as its edge view. Require two toilet bars and two shower bars at the stated sizes, 0.04 from the wall. Hang a 132 kg physics body from a bar centre for 5 seconds and require no movement, since 132×9.81 = 1,294.9 N is under 1,300. Require the window to stop at 0.15 and the medication room to refuse a person without a staff key.

6. Milestone 2 counts F. Require 2 × (2+12) = 28 suites, of which 4 have 62.04 m² and 24 have 30.36 m², and 11 care beds. Raise the home area to 32 beds and accept, then to 33 and reject with the area named and the previous home still open.

7. Milestone 3 puts the player at the dining room door (18.04, 0, −7.60), yaw 3.142, facing south. The chase camera has only the 2.00 corridor behind it, so judge the room in the edge view, at (5.34, 2.40, −6.54) aimed at (14.00, 0.74, −2.00). Require eight tables, 93.72 m², 32 chairs, and 1.25 and 1.00 clear between occupied tables. Areas of 11.19 and 11.20 m² must give 0 and 4 seats. The activity room must have 24 seats, and the care dining room 20 at five tables, from floor(62.04/2.80) = 22.

8. Milestone 3 uses the fireplace switch at 0 seconds. Require light in the first frame after contact and no harm to a hand on the glass for 10 seconds. Skip to 7,199 seconds and require it lit, then off at 7,200. At 16:00 on 30 April and 1 May 2027 it must be on and off. The edge view is from a chair.

9. Milestone 3 reads the menu and calendar boards from 1.50 m in N. Require Tuesday's hymns and bus outing, then Wednesday's painting and bingo with a new menu. Sign the log for S01 and require one entry at 13:00. Sign for a name that is not there and require a refusal and no entry.

10. Milestone 4 watches 6 October from 05:55 to 23:00 with the edge camera of check 7. By the hash above, breakfast has 19 dining-room guests with a peak of 12 at 07:58, lunch has 29, all seated by 12:09, and dinner has 27, all seated by 17:10. Require those counts, each in their own seat. Take W at 12:00, N from the dining door at 12:20 and the empty room at 13:20, after the last guest leaves at 13:03. At 12:20 talk to the nearest diner and require an answer in that person's name. On the phone require 26 selected people and the rest drawn.

11. Milestone 4 follows one diner. Require courses at 5, 10, 20 and 35 minutes after sitting and departure between 40 and 60. Expect 32 and then 33 diners and require one and two sittings, the second lunch at 13:30. Sit the player in a resident's usual chair at 11:45. Require one request, then the nearest free chair after 20 seconds.

12. Milestone 4 walks a care resident at 0.475 m/s from the door of front bay 10 to the dining door in front bay 2. The distance is 8×4.80 = 38.40 m and Navigation must quote 80.84 seconds. At 0.83 it must quote 46.27. Require arrival within a second of each. Without the elevator double, require nobody with an aid downstairs, trays on their own floors and nobody inside a slab. Block the dining door at 11:50, shown in the edge view, and require waiting and trays by 13:00.

13. Milestone 5 calculates shifts for 1, 2, 11, 31 and 32 residents. Require the values under Care staff. F has two aides and one nurse on the care floor at 13:00. Its baths fall 4, 4 and 3 on the three pairs of days, all between 09:00 and 11:00.

14. Milestone 5 has the player pull a care washroom cord at 0 seconds with an aide 20 m away. Require the door lamp and panel within one tick, the chime every 10 seconds and the nearest free aide at the door after the walking time. With every aide busy require escalation at 300 seconds. A washroom call must pass an earlier bedside one. The third needless pull within 60 minutes must bring a request to leave. Each pull must leave one memory in the aide who came, and a reused serial none. The edge view shows the lit lamp.

15. Milestone 6 links every fixture resident to one relative by `parentOf`. On Tuesday 6 October require care visits for C01, C03, C05, C06, C07, C09 and C10 and visits for nine suite residents. Every visitor signs in, reaches the right room and signs out. Remove C09's relative and require no visit and no substitute. N watches the desk at 14:00, when six people arrive.

16. Milestone 6 runs that Tuesday's outing. Six residents want to go, but S15 has a visitor at 14:00, so five ride. Require boarding from 13:30, departure at 13:45, five counted out and five in by 15:45. Give the rule readings, not real weather: wind chills of null, −19.9 and −20 °C must give go, go and cancel, new snow of 14.9 and 15 cm go and cancel, and `freezing rain` cancel. With one person away require a 15 minute wait and one recorded police call that stays unanswered. Give S07 a wheelchair and show it boarding in the edge view.

17. Milestone 6 lets a care resident follow the player through the secured door, held open for 31 seconds. Require the alarm at 30, a search and a safe return. The adapter lights F through `perception.registerScene`, because a room without a baked light image reads as dark. Pass the desk without signing and require a question, then a request to leave after 20 seconds or 10 m.

18. Milestone 7 removes one grab bar, one dining window and one canopy column in separate resets. Require only the named parts to change, rays that match each hole, half the canopy down and the lane closed. Sound the fire alarm at 12:20. Require closed fire doors, wheelchair users beyond them and nobody with an aid on the stairs. Cut the power and require care floor lights and one elevator back at 10 seconds.

19. Milestone 7 saves at 12:20 and reloads. The harness aborts on a reload, so `check.mjs` runs this in its own Playwright page, primed with `prime` from `src/things/capture-harness/browser.mjs`. Require the same seats, courses, visits and log. Skip to 14:30 and require only what is due then. Unload and reload the building while the bus is away and require its riders to stay aboard. Load a save with an unknown bed and require that row in `held`, one report, a computed day and the row unchanged after the next save. Load version 2 and require its bytes untouched. After 20 loads and unloads, listeners, jobs and bytes must match the first idle count. Give `on` a listener that throws and require every other one to be called. Detach every adapter and require each fallback, with the city still running.

20. Milestone 7 renders the lobby from (28.24, 1.60, −6.24) aimed at (16.00, 0.90, 0), W and a care bedroom at full and selected detail on both device classes with state frozen. No pixel may differ by more than 1 of 255 in any sRGB channel, and W must use a real reduction. First record empty F, then walk from (24.14, 0, 20) to the dining door with 29 diners. Beyond the empty recording, this item must stay within 100,000 triangles, 32 draws, 1 ms and 32 MiB on the laptop and 50,000, 16, 2 ms and 16 MiB on the phone, and the whole frame must meet the performance budget. The harness clock is artificial, so take milliseconds from `tools/things/performance-budget/`.

21. Milestone 8 runs `audit` for both cities. Require 7+26 = 33 footprints at 21 sites, with no landmark, unbuilt site or Pinehaven. Compare names with dated copies of both directories saved in `tools/things/seniors-residences/`. Every licensed name must be in this item or the landmark item. University Gates must report six care areas, West Williams five and Columbia Forest five.

22. Milestone 8 stages Beechwood Manor, Bankside's six-storey building and one Highview house at F's origin. It first saves their real outlines, ground heights, drives, roads and property lines. Take N at each front door, W from the road and the edge view at the sharpest corner. Require doors at grade, nothing over a property line or through terrain and a canopy form that matches the free frontage.

23. Milestone 8 passes a copy of Luther Village's outline and five levels to `fit` and `register` as the landmark item would. Require rooms, boards and a timetable without this item's outside parts. The live block 156065044 must keep its 18.17 m height, number 141, facade and collision. `npm run check`, `npm run build` and `npm test` must give the same results with this item in and out of the catalogue.

## Out of scope

- The outsides of the eleven landmark homes belong to retirement-and-care-homes.
- Older bodies, gait, wheelchairs and rollators belong to elderly-bodies-and-gait and mobility-aids, and weekly life outside the home to retirees-routines.
- Elevator cars belong to building-elevators, and drives and curb ramps to their road items.
- Pay and tasks for a shift belong to the aide job and health-care-workers, and illness and injury to their health owners.
- Card, bingo and craft rules belong to their game items, and food models to food-and-drink-items.
- Ordinary apartments where older people live stay with their apartment families, and hospitals with the hospital items.
