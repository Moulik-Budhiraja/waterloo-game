# Campus operations, food and admin staff

## Summary

This item puts the people who run the University of Waterloo campus to work: custodians, grounds crews, trades and Central Plant operators, food services staff, residence dons, special constables, librarians, advisors and office administrators. Each is a resident with a dated shift, a route and duties the player can watch from start to finish. A custodian who mops a hallway at 23:00 leaves it wet and later dry, and a grounds worker empties a waste station on a daily round. The item decides who should be where and what they do, and adds the props. The daily routine planner moves them; other items own jobs, locks, police work, food orders and uniforms. All 203 open campus buildings in the registry get an owner, a crew and a route, or a stated reason why no visible route exists.

## References

All pages were retrieved on 24 December 2026. The basis is the real place, not game footage.

- [UW Custodial Services](https://uwaterloo.ca/facilities/services/campus-services/custodial-services): work is "primarily Monday to Friday, from 6:00 p.m. to 6:00 a.m." with a small day team, urgent flood and spill work and a base in the General Services Complex.
- [Custodial service list](https://uwaterloo.ca/plant-operations/services/campus-services/custodial-services/custodial-service-list): room types, restock items and bags of black for garbage, clear for recycling and compostable for organics. Its frequencies are under review, so those below are chosen.
- [Plant Operations, our people](https://uwaterloo.ca/plant-operations/about/our-people): 6.3 million square feet cleaned, 400 acres of grounds, and a Central Plant staffed at all hours.
- [CUPE Local 793 agreement, 1 May 2024 to 30 April 2027](https://uwaterloo.ca/human-resources/sites/default/files/uploads/documents/fp2283_cupe-reprt-2024_accessible.pdf): an 8-hour, five-day week, at least half of a shift running into Saturday falling on Friday, seven 12-hour Central Plant shifts per two weeks turning at 06:30, a 4 by 10 hour workshop week from 06:30, and the Article 31 breaks.
- [Grounds yearly tasks, April 2026](https://uwaterloo.ca/facilities/sites/default/files/uploads/documents/grounds-schedule-april-2026.pdf): the month chart behind the season table.
- [Seasonal weather information](https://uwaterloo.ca/facilities/services/campus-services/grounds-services/seasonal-weather-information): the snow order and the 03:00 to 06:00 ban on parking in lots.
- [Central Plant](https://uwaterloo.ca/facilities/services/central-plant): watches building systems and fire alarms from the General Services Complex.
- [Special Constable Service](https://uwaterloo.ca/special-constable-service/about), its [2021 annual report](https://uwaterloo.ca/special-constable-service/sites/default/files/uploads/documents/2021_annual_report_final.pdf) and the [OPSEU Local 231 agreement](https://uwaterloo.ca/human-resources/sites/default/files/uploads/documents/opseu_231_01may2024-30apr2027.pdf): foot, bicycle and vehicle patrol, 24 special constables, 12-hour shifts in blocks of two or three, and platoons of four constables, a communications operator and a supervisor, with a minimum of one of each. The [home page](https://uwaterloo.ca/special-constable-service/) places the office in the Commissary.
- [UW don job description, Fall 2026](https://uwaterloo.ca/campus-housing/sites/default/files/uploads/documents/residence-life-don-undergraduate-communities-uwaterloo_0.docx), [St. Jerome's don description](https://uwaterloo.ca/st-jeromes/sites/default/files/uploads/documents/residence-life-don-job-description_2026-2027_access.pdf) and [Renison don description](https://uwaterloo.ca/renison-student-experience/sites/default/files/uploads/documents/don-job-description-fall-2026-winter-2027_0.pdf): live-in students, an on-call phone, two rounds per duty shift, a five-minute response and seven Renison dons.
- [Student Wellness in residence](https://uwaterloo.ca/campus-housing/student-wellness), [housing contact hours](https://uwaterloo.ca/campus-housing/about/contact-hours) and the [housing guarantee booklet](https://uwaterloo.ca/campus-housing/sites/default/files/uploads/documents/fp3554-housing_lr-final-ua.pdf): duty staff from 20:00 to 08:00, front desk hours, first-year bed counts and college don ratios.
- [Library hours](https://libcal.uwaterloo.ca/hours), [Food Services hours](https://uwaterloo.ca/food-services-information/locations-and-hours/hours-of-operation), [The Centre](https://uwaterloo.ca/the-centre) and the [Science Undergraduate Office](https://uwaterloo.ca/science-undergraduate-office/home): opening and help desk hours, 27 operating outlets and advisor times.
- [Grebel custodian description](https://uwaterloo.ca/grebel/custodian-job-description): a 06:30 college start, daily washrooms and event set-ups.
- [ISSA cleaning times](https://www.issa.com/articles/how-to-calculate-cleaning-times/): 5,355 square feet per hour with a 14-inch flat mop, 3.62 minutes per 1,000 square feet of light spot cleaning, and three minutes per washroom fixture.
- [APPA levels as printed by Boise State](https://www.boisestate.edu/operations/facilities/fom-departments/custodial-services/appa-custodial-standards/): 26,500 square feet of hard-floor classroom per custodian at level 3 and 39,500 at level 4.

Project sources are five dependency specs and the wishlist entry of `smart-object-actions`. Existing code was traced, not run.

## Player experience

At 10:00 on a Tuesday in October the player sees a grounds worker empty the station outside the Tatham Centre, two staff at the Dana Porter desk and six at The Centre, a tradesperson crossing Ring Road with a tool case, and a constable testing a door. At 23:00, in a dim lecture building, the player finds a yellow sign, a cart and a custodian mopping backward along the hall. Twelve minutes after the strip is finished, the floor is dry and the sign is gone.

From the player camera, about 3 m from a worker indoors, the hands touch the tool, the mop head meets the floor within 10 mm, and the cleaned or emptied thing changes at contact. No icons, labels or job prompts appear.

"What are you up to?" returns the actual task, where the person goes next and when the shift ends. If the employer has an opening, the person may mention it.

A custodian stops at the end of a stroke when the player steps onto the wet strip, looks at them, waits, then mops that strip again. A worker who is punched stops, follows the existing fight or run reaction and leaves the task undone until a relief worker reaches it.

A bad result is a custodian sweeping one spot forever, a cart passing through a wall, a constable circling one block, dons at desks at noon, crews mowing in rain or January, a worker who vanishes after a fight, or two people at one post because a static figure was not replaced.

## Behaviour and numbers

### Who works, and how many

"Full roster" is the staffing that `employers-and-workplaces` should hold. "First fill" is the number to assign before release, because the city has only 2,493 residents. A position without a holder is `unfilled` and shows nobody.

| Family | Full roster | First fill | Basis |
|---|---:|---:|---|
| Plant Operations custodians | 160 | 24 | 6,300,000 sq ft / 39,500 = 159.5, rounded up |
| Housing custodians | 18 | 4 | Derived below |
| College custodians | 8 | 4 | Chosen: two for each of four colleges |
| Grounds | 36 | 8 | Chosen: six crews of five and six specialists; no head count is published |
| Workshop trades | 60 | 8 | Chosen: eight shops of seven or eight people |
| Central Plant operators | 12 | 4 | Three posts × 336 h / 84 h per person = 12 |
| Special constable service | 29 | 29 | 24 constables, 4 communications operators, 1 administrator |
| Food Services | 175 | 54 | 109 peak posts × 1.6 (chosen, seven-day week) = 174.4, rounded up |
| Residence dons | 190 | 32 | Derived below |
| Residence front desks | 32 | 24 | 112 shift posts a week; 24 people at five shifts cover 120 |
| Library staff | 24 | 12 | Eight posts, three holders each (chosen) |
| Academic advisors | 28 | 10 | Chosen: four in each of six faculty offices and one in each college |
| Office administrators | 82 | 20 | Six at The Centre, two at the housing office, 74 across department offices (chosen) |
| Total | 854 | 233 | |

APPA level 4 is chosen because level 3 would need 238 people. APPA counts cleanable classroom area and the university gross area, so 160 stays labelled `inferred`.

Housing custodians use the registry's residence footprint times floors, 210,184 m². Thirty percent, 63,055 m², is treated as shared space (chosen). At 3,669.7 m² per person this gives 17.2, rounded up to 18.

UW Housing dons use one don to 27 students, a college ratio from the housing booklet, because the UW ratio is not published. The bed counts give 50 for Village 1 (1,340 beds), 36 for Ron Eydt Village (960), 50 for UW Place (1,325), 17 for Claudette Millar Hall (455) and 12 for Mackenzie King Village (320): 165 in total. Renison publishes seven. The other colleges get one per residence floor above ground (chosen): St. Jerome's nine, United six and Grebel three. The total is 190.

First-fill people come from `public/assets/population.json`, in ascending resident ID (`p0123`): first the 1,050 adults whose work is `offsite`, then adults marked `between jobs`. The scripted cast p0001–p0004, p0018, p0021, p0026 and p0054 is never used; 9000000001 is also already the shift lead. Dons must have the duty `student` and be 19 or older (chosen); 162 residents qualify. `employers-and-workplaces` makes the final assignment. Until then, this item reads its own roster and never rewrites a resident's stored job.

### How a worker gets a body

`Crowd.guidance`, conversation and punching accept only a numeric city ID, which town residents lack. Each worker therefore gets 9,000,000,000 plus the resident number, as `Crowd.cashier` already does, registered with `Residents.alias` at every setup because such aliases are not saved.

A **post figure** takes over a figure the room already draws, in the same place and pose. A **route worker** is a `Crowd.guidance` entry. Navigation deletes that entry when a trip arrives, is cancelled or meets a fight, so this item must write its own entry in the same frame while a worker stands, works or recovers; otherwise the worker disappears. Guidance plays only the walk or idle pose, so tool poses are applied in this feature's `update`, after `crowd.tick`. `crowd.hold` does not stop a guided worker, so this item pauses and turns the worker during a talk.

Guided bodies are drawn within 29 m of the player indoors, and 107 m on desktop or 78 m on mobile outdoors.

### Shifts

All times are Toronto wall time. An overnight shift belongs to the date it starts.

| Family and pattern | Time | Days | Breaks |
|---|---|---|---|
| Custodian, early | 06:30–15:00 | Mon–Fri | 08:30 and 13:00 for 10 min, unpaid 11:00–11:30 |
| Custodian, evening | 18:00–02:30 | Mon–Fri | 21:30–21:50, unpaid 02:00–02:30 |
| Custodian, night | 21:30–06:00 | Mon–Thu | 01:00–01:20, unpaid 05:30–06:00 |
| Custodian, night on Friday | 19:30–04:00 | Fri | 23:00–23:20, unpaid 03:30–04:00 |
| Housing custodian | 07:30–16:00 | Mon–Fri, two on weekends | As early |
| College custodian | 06:30–15:00 | Mon–Fri | As early |
| Grounds | 07:00–15:30 | Mon–Fri | 09:00 and 13:30 for 10 min, unpaid 11:30–12:00 |
| Trades, five-day | 06:30–15:00 | Mon–Fri | As early |
| Trades, four-day | 06:30–17:00 | Mon–Thu or Tue–Fri | 09:00 and 14:00 for 10 min, unpaid 12:00–12:30 |
| Central Plant | 06:30–18:30, 18:30–06:30 | Every day | Relieved at the panel for 30 min in total |
| Special constables | 07:00–19:00, 19:00–07:00 | Every day | 45 min in the Commissary, one person at a time |
| Food Services | Opening −15 min to close +15 min, split into 8-hour shifts | Outlet days | Two of 10 min in shifts of 7 h or more |
| Don on duty | 20:00–08:00 | Every day | On call, not continuously walking |
| Front desk | 00:00–08:00, 08:00–16:00, 16:00–24:00 | By building | 10 min per 4 h |
| Library, advisors, offices | Posted hours below | Posted days | Lunch in two halves so a post stays covered |

The custodial starts are chosen inside the published window. A 21:30 Friday start would put only 2.5 of eight paid hours on Friday, so that pattern starts at 19:30, which gives 4.5. First fill is 3 early, 12 evening and 9 night; the full roster is 12, 84 and 64.

Central Plant and the constables use a 14-day pattern of two and three day blocks. Day 0 is Sunday 6 September 2026 (chosen). With `k` as days since then modulo 14, crews A and C work when `k` is 0, 1, 4, 5, 6, 9 or 10, and B and D on the other seven days. A and B take days and C and D nights when `floor(days/14)` is even; they swap when it is odd. Each crew works 7 × 12 = 84 hours in 14 days. The constables' agreement averages 40 hours a week and this pattern 42, so each member gets one shift off in every six weeks, exactly 12 of 252 hours.

On statutory holidays, and from 24 December 2026 to 3 January 2027, only Central Plant, constables, residence front desks, duty dons and called-in crews work, unless a posted outlet or library calendar says otherwise. `events-calendar` has no holidays, closures or Reading Week, so this folder keeps its own `dates.ts`. A year without published dates closes from 25 December to 1 January, labelled `inferred`.

### How a day's route is built

The input is the date and the registry, roster and timetable revisions, or `unavailable`. The same inputs always give the same dated duties.

1. List stops for each building from known rooms, corridors, bins, boards, doors and desks.
2. Drop stops not due on this date, out of season, or in a closed building.
3. Sort by priority, building, floor from top to bottom, then nearest next stop. Ties use the stop ID.
4. Fill one person's shift until the next stop would exceed the working time, then start the next person.
5. Return unassigned stops as `uncovered`. No task is shortened to fit.

An eight-hour custodial shift has 480 paid minutes. Breaks take 20 and collecting and returning the cart 15 each (chosen), which leaves 430. A person walks at 1.35 m/s alone and 1.20 m/s with a cart (both chosen; passed as `profile.pace`, whose default is 1.33).

The J.R. Coutts Engineering Lecture Hall (RCH) entrance floor shows the scale. Its seven classrooms cover 1,091.87 m², which at 3.62 minutes per 92.903 m² takes 42.55 minutes. The walk from the west entrance through rooms 308, 307, 306, 305, 302, 301 and 309 and back is 195.09 m, or 162.6 s with a cart. One 40.6 m corridor lane, 1.2 m wide, takes 352.6 s to mop. The total is 51.1 minutes: eight similar floors a shift.

### Custodial duties

| Stop | Chosen frequency | Work and time |
|---|---|---|
| Classroom or lecture hall | Each weekday, after the day's last class | Spot clean at 0.03897 min/m²; bins, board, litter |
| Washroom | Each weekday, plus a midday check by the early crew | 3 min per fixture; restock paper, soap and toilet roll |
| Main lobby and corridor | Each weekday | Flat mop at 497.5 m²/h |
| Elevator | Each weekday | 4 min for buttons, rails and floor (chosen) |
| Kitchenette and lounge | Each weekday | 6 min (chosen) |
| Office | Weekly, spread by room number modulo five | 3 min for bin and floor (chosen, light work) |
| Laboratory floor and bin | Weekly, only when no one is working | 5 min (chosen); benches are never touched |

RCH 301 is 215.288 m², so its pass takes 503.3 s. The visible order is: check the room is empty, empty the bins, clear litter, wipe the board, spot mop, go to the next room. A room in use is tried again at the end of the route, then passes to the night crew.

Today that check would always fail: the RCH entrance floor draws 93 fixed students and lecturers at every hour, and `uw-course-timetable` ships with `ready: false`. Until it is ready, figures in classrooms on a route are present only from 08:00 to 18:00 on weekdays (chosen). Then its bookings decide.

| Action | Timeline from the start of contact work |
|---|---|
| Set a wet floor sign | Lift 0.6 s, carry 0.8 s, legs open at 1.6 s, feet on floor at 2.0 s, hand off at 2.4 s |
| Empty an indoor bin | Liner grasped at 0.6 s, clear of the bin at 2.0 s, tied at 5.0 s, bag on cart at 6.4 s, new liner seated at 10.4 s, hands off at 12.0 s |
| Wipe a board | 4.0 s for each 1.2 m of width; marks vanish under the cloth |
| Mop | One side stroke every 1.5 s, 20 strokes, then rinse and wring |

The mop head is 14 inches, 0.3556 m. A 1.2 m side stroke covers 0.42672 m², and 20 strokes cover 8.5344 m² in 30 s. At 497.5 m²/h that area should take 61.76 s, so 31.76 s is rinsing, wringing and moving the cart. A 10 m strip of 12 m² takes 86.83 s: 28.12 strokes finish at 73.94 s and the rest is the final rinse. The person walks backward and never treads on the wet strip.

The floor stays wet for 600 s, then dries evenly over the next 120 s (chosen, long enough for a player to see). The sign goes down before the first stroke and is collected after 600 s. Wetness is 1 until 600 s, 0.5 at 660 s and 0 at 720 s. Guided residents take the side path where 0.6 m is free and otherwise walk through slowly; fixed room figures do not move. The strip never makes anyone fall. This item draws the strip, because `surface-weather-layer` allows one wetness owner.

For a spill or flood call the nearest custodian on shift finishes the stroke, parks the cart and leaves within 5 s, aiming to arrive within 10 minutes (chosen). Outside custodial shifts one Central Plant operator goes. A sign stands beside the mess before any mopping starts.

### Grounds duties

| Work | Months | Rule |
|---|---|---|
| Litter and exterior bins | Jan–Nov on the chart; December urgent only | Daily litter loop, each station once per weekday; the game does not measure how full a bin is |
| Grass cutting | Apr–Nov | Every 7 days Apr–Jun, 10 days Jul–Aug, 14 days Sep–Nov (chosen from growth) |
| Line trimming | Apr–Nov | With the cut |
| Rough cutting | May–Oct | Monthly (chosen) |
| Flower beds, watering, weeding | May–Oct | Twice weekly in Jun–Aug, weekly otherwise (chosen) |
| Mulch May–Jul; tree and shrub planting May–Sep | As stated | One bed per crew day (chosen) |
| Sod repair Apr–May; bench work May–Sep; interlock Apr–Nov | As stated | From open damage reports |
| Field lining Apr–Nov; aeration and fertilizing May–Oct | As stated | Weekly lining, monthly others (chosen) |
| Tables, chairs and umbrellas | Out in May, in during November | One building per crew day (chosen) |
| Convocation set-up | June and October | Two days before the event |
| Salt boxes, snow fence, snow work | Nov–Apr, fence Oct–May | See below |
| Tree work, railings, signs, catch basins, dumpsters | All year | Fill uncommitted time |

Mowing copies the weather tests of `choreTime` in `src/yard-life.ts`: at least 10 °C, no rain, snow, storm or fog, and the sun at least 10° up. That function itself also draws random days and stops after October. The push mower keeps the 0.81 m/s pace and `mower.glb`; its hand positions are private there and must be copied. Until `tools-and-yard-equipment` has a ride-on mower, strips over 60 m from a path report `equipment-unavailable`.

Emptying one stream of an outdoor station takes 16.0 s: door open at 1.2 s, bag out at 4.7 s, tied at 8.7 s, set down at 10.0 s, new liner seated at 15.0 s and door shut at 16.0 s. Three streams take 48.0 s. Picking up litter takes 2.0 s: jaw closes at 0.9 s, lifted at 1.6 s, in the bag at 2.0 s.

For snow, a callout starts when 2.0 cm of new snow has fallen since the last clearing or ice is forecast (chosen; the university publishes no trigger). Until `snow-cover-accumulation` exists, new snow is the summed `rateMmH` of `environment-state` while `precipitation` is `snow`, at 1 cm per millimetre of water (chosen). The existing `snowDepthM` settles towards an appearance value and is not used. Crews arrive at 03:00, when lots must be empty. The published order is main roads for transit and emergency vehicles, then primary and barrier-free entrances, ramps and main sidewalks, then secondary paths and lots. While snow falls faster than 1.0 cm/h (chosen) the crew repeats the first two groups. Secondary routes are due within 24 hours of the storm's end, and may be late. Below −12 °C (chosen; the page says only that salt fails when too cold) sand replaces salt.

### Trades and Central Plant

The eight shops (chosen) are electrical, mechanical, plumbing, carpentry, paint, locksmith, building automation and general building service. A five-day shift holds 480 − 20 start − 20 breaks − 20 return = 420 working minutes. Orders come through `report`; with none, a tradesperson inspects one mechanical room, light run or door set every 45 min (chosen).

An inspection takes 40 s at the panel: case down at 1.5 s, cover open at 4.0 s, reading and note until 34.0 s, cover closed at 37.0 s and case lifted at 40.0 s. `damage-repair-crews` or the object's owner decides when a repair is fixed.

One of three Central Plant operators stays at the monitoring panel; the others round the boilers and chillers every two hours (chosen). First fill has one operator per crew, who stays at the panel, so rounds are `unfilled`. Relief arrives 5 min before the turn and the outgoing operator leaves 5 min after it. Without relief the operator stays up to 4 h, then an available operator is called. The panel is never empty.

### Food services

This item staffs, opens and closes the 27 operating outlets. The Davis Centre bytes outlet is closed for construction and has no staff.

| Outlet group | Outlets | Peak posts each | Other times |
|---|---:|---:|---:|
| Residence halls: Mudie's, REVelation, The Market | 3 | 10 | 5 |
| Coffee: five Tim Hortons, two Starbucks | 7 | 4 | 2 |
| Other counters and cafés | 17 | 3 | 1 |

Counts are chosen. Peak is 11:30 to 13:30, and also 17:00 to 19:00 in residence halls. On a regular Tuesday at 12:00 the need is 30 + 28 + 48 = 106, because Warriors Fuel closes from 12:00 to 15:00; otherwise it is 109. First fill gives each outlet two people: one per shift if it opens longer than nine hours, otherwise one at the front and one behind. Coverage reports the missing posts and days.

Mudie's opens at 07:30 and closes at 22:30 on weekdays. Its shifts are 07:15–15:15 and 14:45–22:45. The first 15 min cover lights, warmers, tills and trays. At closing, no customer joins, the last order is served, and 15 min of wiping, waste and shutters follow. In Reading Week, staff move from closed to open outlets.

### Residence dons and front desks

Duty teams are two dons each at Village 1, Ron Eydt Village, UW Place and every college, and one each at Claudette Millar Hall and Mackenzie King Village. First fill lets UW Housing dons have duty no more often than every third night. The college pairs alternate nights, one on duty at a time, until the full roster is filled.

A don on duty walks rounds at 21:30 and 00:30 (chosen; the colleges describe two rounds a shift). In Village 1, each don covers 13 of the 26 houses: at three floors, 1.5 min per floor and 1 min between houses, that takes 13 × 5.5 = 71.5 min. On each floor the don walks the corridor and listens for 4 s at the lounge and washroom door. Between rounds the don is off-screen in the residence with the duty phone. First-fill dons keep their street address until the housing owner gives them a room. A call gets a response within five minutes, the St. Jerome's rule; one that needs a constable is passed on after arrival.

Off duty, a don is a student. Each holds a monthly floor meeting of 45 min on a Tuesday at 21:00 and three office hours a week (hours from St. Jerome's, meeting day and length chosen). St. Jerome's duty runs 16:30–08:30 on weekdays, and Renison's 16:00–09:00, with full-day weekend cover; those times replace the 20:00 start.

Front desks at Village 1, Ron Eydt Village, UW Place and Claudette Millar Hall always have one person. Mackenzie King Village and Columbia Lake Village desks open 08:00–24:00 on weekdays and 12:00–24:00 on weekends.

### Special constables

Each of four platoons has four constables, a patrol sergeant and one communications operator. The other four of the 24 are an investigative sergeant, the director and two day specialists (chosen to reach 24). They and the administrator work 08:30–16:30 on weekdays, so eleven of the 29 are on duty at 10:00 on a weekday.

Normally two constables patrol by vehicle, one on foot and one by bicycle. Bicycles run April to November when dry and at least 5 °C (chosen); otherwise that constable walks. The communications operator stays in the Commissary; the sergeant alternates one hour in and one hour out.

The 47 open main-campus buildings outside residences are split into eight rounds of up to six. A foot round lasts 60–90 min with 10 min at the office after it. A door check lasts 3.0 s: hand on the pull at 0.6 s, tested by 1.4 s, look through the window until 3.0 s. Exterior doors are checked once between 23:00 and 02:00 and again between 04:00 and 06:00 (chosen). A seed from date and platoon shuffles the round order. No building waits more than six hours: eight rounds of 75 + 10 min need 680 person-minutes, and two constables supply 720. The sergeant or vehicle pair takes any late round. Vehicle rounds cover north and east campus and residence roads. Until `campus-service-vehicles` provides a car, that pair is off-screen on a timed road route and appears only at a stop, on foot.

This item ends at noticing. On screen, a constable notices only what `Perception.probe` returns: an action within 10 m in full light, less in dim light, and in some rooms the light reads zero. Off screen, only reported door and alarm states count. Either one publishes an `observed` event. `campus-special-constables` decides the response and can take the person off this route.

### Libraries, advisors and offices

Dana Porter is open 08:00–21:00 on weekdays, with a help desk from 09:00, and 11:00–21:00 on weekends. Davis closes at 24:00 with the same starts. Published term and exam calendars override these. Each help desk has two people and one roving worker, plus one person at the Witer library and one in Special Collections from 09:00 to 16:00 on weekdays. The rover shelves returned books at 8.0 s each: read the label until 2.0 s, find the gap by 4.5 s, insert by 6.5 s and square the row by 8.0 s. A librarian also has one-hour consultations between 10:00 and 16:00.

An advising appointment lasts 25 min with a 5 min note (chosen). The Science office is open 09:30–12:00 and 13:00–16:00 on Monday and Wednesday, and 09:00–12:00 and 13:00–16:00 on Tuesday, Thursday and Friday. That is 11 and 12 appointments. Wednesday 10:00–12:00 and 13:00–15:00 is walk-in time with no booked slots. Other faculties use the Tuesday pattern, labelled `inferred`.

Office administrators work 08:30–16:30, the published hours of The Centre and the housing office. They make a mail or supply trip of up to 12 min at 10:15 and 14:15, with 30 min lunch from 12:00 or 12:30. One person always stays at a two-person desk. A free worker acknowledges a visitor within 2 s.

## States and edge cases

A stop moves through `planned`, `travelling`, `setting-up`, `working`, `finished`. Other states are `paused`, `blocked`, `handed-over` and `missed`. Only the worker or named relief can finish it, once, keyed by stop ID and shift date.

- **Player in the way.** The worker waits 4 s, tries a side pass, then does the next stop. A cart needs 0.80 m of clear width and never pushes the player.
- **Player crosses a wet strip.** Work pauses at the stroke end. The strip is mopped again once, however often crossed.
- **Attack or fright.** The existing strike contact, 0.133–0.320 s after the press, interrupts the work. The tool leaves the hand on the next frame and the crowd's reaction runs. Indoors that reaction turns and poses the worker but cannot move them, because `Encounters.step` refuses steps inside a building. When it ends, this item writes the guidance entry back and the worker walks out, not returning to that stop in this shift. Relief is requested after 60 s and takes at least the walking time.
- **Dropped equipment.** A dropped tool stays where it lands and trips no one. The worker or relief collects it.
- **Locked door.** The item asks for the building permission of the role. If denied, the stop is `blocked: access`, the worker tries the door once and continues. RCH classroom doorways are open gaps with no door or gate, so today only the fixture can deny one. A job title never opens a door by itself.
- **Elevator out of service.** A cart cannot use stairs. The worker cleans the current floor and reports the others as `blocked: lift`; others use the stairs.
- **Room in use.** The room is tried again at the end of the route, then once by the next shift, then `missed` for that date.
- **Fire alarm.** Everyone but constables and one plant operator waits outside. Strips and carts stay. Work resumes from the same point 2 min after the all clear (chosen).
- **Absence.** Urgent stops and washrooms go to others with spare minutes; other stops become uncovered. Front desks, the plant panel and the communications post must be relieved; the outgoing person stays for up to 4 h.
- **Shift end during a task.** No stop starts that cannot finish 15 min before shift end. A delayed worker completes the current action, then hands over.
- **Two callouts at once.** Order is danger, water, spill, damage, litter, then report time, then ID.
- **Clock change.** An eight-hour overnight duty lasts nine elapsed paid hours on 1 November 2026 and seven on 14 March 2027. Stops use UTC instants, so none repeats or vanishes. A round due in the missing hour starts at 03:00.
- **Late building data.** A route starts only when its floor is known. Later data adds stops at the end and reopens none.
- **Off-screen work.** Progress is calculated from start time and the same durations. `Navigation` only plans through loaded rooms and map pages, so travel elsewhere is timed from registry distances. On entry the room shows the state for that instant: bins emptied or half a strip mopped. The person appears there or enters by a door, with no change in the player's view.
- **Save and reload.** The save holds the plan inputs, finished stop bits, current action and its start instant, reports, wet strips, cart positions and relief records. A save at 40 s into mopping resumes from 40 s; if the clock caught up with real time while the game was closed, work is calculated to the new instant. If a plan input changed, finished work is kept and only future stops are rebuilt.
- **Death or arrest of a worker.** The stop is handed over and later shifts are uncovered until `employers-and-workplaces` assigns a replacement.
- **The player holds the job.** No resident takes that shift. The job item supplies the controls.
- **Player holds or skips the clock.** Action timelines follow frame time; shifts, drying and rounds follow the game clock. With the clock held, a worker finishes the current action and waits. A skip is calculated like off-screen work.
- **Failure of this feature.** An error during setup stops every feature and the game does not start. Setup must therefore catch missing or bad data, leave all hooks unset and report `state: 'disabled'`, so static staff stay. After an error in `update` the host releases this feature and its dependents; cleanup removes workers, props, strips and hooks, and static staff return.

## Interfaces

In `src/things/campus-operations-staff/`, `thing.ts` exports the feature and `index.ts` this service:

```ts
interface CampusOperations {
  duties(filter: {family?: Family; place?: string}, from: number, until: number): readonly Duty[]
  on(person: string, instant: number): Duty | null
  coverage(place: string, instant: number): readonly {post: string; need: number; present: number; reason: string | null}[]
  stop(id: string): Stop | null
  report(issue: {id: string; kind: IssueKind; place: string; at: [number, number, number]; instant: number}): Receipt
  dispatch(request: {id: string; family: Family; place: string; count: number; by: number}): Receipt
  take(person: string, owner: string, instant: number): Hold | null
  release(hold: Hold, instant: number, result: 'resume'|'end-shift'): Receipt
  patrols(instant: number): readonly {person: string; mode: 'foot'|'bicycle'|'vehicle'|'office'; place: string; next: string}[]
  subscribe(filter: object, listener: (event: StaffEvent) => void): () => void
  stats(): {state: 'ready'|'disabled'; duties: number; stops: number; bodies: number; wet: number; bytes: number; updateMs: number}
}
type IssueKind = 'spill'|'litter'|'water'|'damage'|'light'|'mess'
type Receipt = {status: 'accepted'|'duplicate'|'unsupported'|'invalid'; id: string}
type StaffEvent = {kind: 'started'|'arrived'|'work-finished'|'not-covered'|'open-ready'|'closing'|'observed'; duty: string; person: string | null; place: string; instant: number}
```

A repeated `id` returns `duplicate` with the first receipt. An unknown kind returns `invalid`, and a kind whose milestone has not shipped returns `unsupported`. `take` returns null when another owner holds the person. Events are queued and delivered in the next `update`, each listener in its own `try`, so a slow or broken listener cannot delay another feature's change.

| Dependency | Used for | Fallback until it exists |
|---|---|---|
| `daily-routine-planner` | Register duty occurrences, stations and rounds; receive arrival, interruption and relief | A private planner uses `Navigation` and `Crowd.guidance` for first-fill workers only. It is deleted in the change that adds the real provider to `requires` |
| `smart-object-actions` | Requested actions: `empty-bin`, `clean-board`, `mop-strip`, `restock`, `serve-counter`, `inspect-panel`, `shelve-book`, `front-desk`. Each needs entry and exit points, capacity, permitted role and duration | Only a wishlist entry exists. A station table in this folder holds the same fields; no other feature's objects are changed |
| `campus-building-registry` | Place IDs, floors, entrances and status through `CampusRegistry` | Present, but `local`, `entrances` and `inArea` answer only for loaded map areas, so the all-building table is built offline with `readFamily`. A missing portal is never guessed |
| `campus-room-registry` | Rooms by use through `CampusRooms` | Its shipped data reports `unavailable`. Stops then come from existing room zones, props and patrons, labelled `inferred` |
| `job-catalogue` | Role tasks and `forRoutine` schedules | The shift and task tables above, with the same role keys |
| `employers-and-workplaces` | Positions, holders, roster, absence and relief | A development roster of the 233 first-fill positions, held only by this feature and removed on migration |

`requires` lists only features that ship today: `navigation`, `resident-model`, `game-clock`, `environment-state`, `save-state`, `perception`, `campus-building-registry`, `campus-room-registry` and `uw-course-timetable`. Naming an unbuilt feature there would stop the game from starting, and `ctx.get` refuses one that is not named, so each later provider is a code change.

Current duty, next place and shift end are published with `Residents.project`, which reads live. Never commit per stop: each commit saves the whole resident model, and its event list is never trimmed. `held-props-and-grips` has no mop, picker or cart grip, so tools need new profiles in its existing two-hand `shovel` and one-hand `bag` modes. A strip is a start point, direction, width and finished length until `work-task-kit` owns wet cells. `work-uniforms` supplies clothing; until it exists workers keep their own clothes, with no imitation badges. `Crowd.outfit` picks only a body model.

The service gives consumers these promises:

- `campus-special-constables` can read every patrol, take a constable and release them to the remaining route. It owns enforcement.
- `uw-food-services-outlets` gets the people and station for each outlet, `open-ready` and `closing` events, and coverage. It owns service speed and sales.
- `library-services`, `job-library-assistant`, `job-campus-food-services`, `job-residence-don` and `job-snow-clearing` can claim a duty for the player.
- Damage, snow, mess and lamp owners can file `report`, receive `arrived`, `work-finished` or `not-covered`, and apply the result themselves.
- Conversations read current duty, next place and shift end, never personal records, access codes or patrol schedules. Nothing here becomes gossip; `reputation-and-gossip` carries only one station story.
- Night lighting owners can read which rooms have a worker. This item switches no lights.

These existing files need an owner change:

- `src/crowd.ts` and `src/things/perception/population.ts`, which use the same patron ID formula: one optional hook `postHolder(building, level, slot)`. `undefined` keeps today's figure, `null` hides it and a number draws that resident in its place and pose. Slots are never removed, because later figures take their ID from their order.
- `src/connections.ts`: `ask` picks a fixed line from the action or route today. It must first ask an optional `duty(id)` hook, with new lines in the text catalogue.
- `src/city-state.ts`: `firstName` must return the resident's stored name for worker IDs.
- `src/main.ts`: a `?qa` getter `walk.campusOperations`.

This folder's `posts.ts` lists building, level, slot, expected action and position. A mismatch over 0.10 m leaves that figure static and is reported. The Dana Porter desk is slots 0 and 1 on level 2; The Centre staff are slots 2–7 on level 1, its visitors 8 and 9. The campus layouts hold 88 `counter` figures, among them Mudie's (slot 17) and the Village 1 front desk (slot 50). Each stays static until its family's milestone, and no route worker is sent to a post that has a figure. `src/waste-stations.ts` is used through `set` and `anchors`; it does not save its state, so this item reapplies it.

The save is version 1, with an expected limit of 24 KiB: 9,000 stops at two bits (2,250 bytes), 233 people at 32 bytes (7,456), 64 reports at 64 bytes (4,096) and 64 wet strips at 24 bytes (1,536) total 15,338 before JSON overhead. Finished stops older than two dates are removed. Capture cases use `registerCapture('campus-operations-staff', …)` with `{case, instant, person, stop, elapsed, absent, blocked, report}`, only during a recording. The `environment-state` fixture supplies weather and is prepared later, in ID order, so this one reads it in `ready('staged')`.

## Coverage

The building registry lists 207 buildings, 203 open and four under construction. Every open building has one group:

| Group | Open buildings | Staff |
|---|---:|---|
| University buildings outside housing | 83 | Plant Operations custodians, trades, Central Plant, constables |
| Housing sites | 98 | Housing custodians, dons and front desks, constables; includes four sheds or service buildings without cleaning |
| Affiliated colleges | 12 | College custodians and dons; constables for patrol only |
| Research and Technology Park | 10 | No university custodians; constables pass outside |

The first group includes the student-owned Student Life Centre. Its two Research Institute for Aging buildings are `operator-managed`, with no Plant Operations route (chosen). The other main, east and north campus buildings total 610,413 m² by footprint times floors, 4.3% above the university's 6.3 million square feet (585,289 m²). The three Kitchener health sciences buildings add 28,591 m², with their own evening crew.

The game's 196 indoor levels in 65 modelled registry buildings provide visible routes; its other 23 non-shop interiors are Laurier or city buildings. Other buildings have timed work with entrance and exterior stops. Seventeen of the 207 have no known floor count, four of them under construction; the open 13 receive one ground-floor stop and the status `floors-unknown`. The construction places get no staff.

Of 149 outdoor registry places, grounds crews get the university's, in six areas: south and Arts, central, engineering and east, Ring Road north, north campus and fields, and west residences. College grounds stay with the colleges. The two modelled three-stream stations, at the Tatham Centre and Physics, have full emptying; generic bins get a bag exchange beside them.

The Commissary is the constables' base and the General Services Complex that of custodians, trades, grounds and Central Plant. Neither has an interior or a modelled door, only unconfirmed registry entrances: (−45.30, −388.64) for the complex, (−56.80, −486.34) and (−50.42, −473.47) for the Commissary. Milestones 6 and 9 put a steel service door with a small window on a dark recess at each, labelled `inferred`, until `plant-and-service-buildings` replaces them. A worker passes the wall plane, the door shuts, and only then is the body released.

No route claims complete room coverage while `campus-room-registry` is unavailable. The build prints total, sourced, inferred and blocked stops and unresolved posts per building. An advisor's room that is not modelled, such as Science office STC 2031, stays `room-unresolved`; the schedule still runs and no figure is placed in another room.

## Art direction

Props are plain and used. The cart is 1.25 m long, 0.55 m wide and 1.02 m high, in grey moulded plastic, with a yellow vinyl bag, two shelves, a wringer bucket and four swivelling wheels. Prop sizes are chosen. The mop is 1.50 m with a 0.3556 m head. The sign is a yellow folding board 0.62 m high with a slipping-person symbol. The litter picker is 0.90 m, the book truck 0.92 × 0.45 × 1.05 m and the tool case 0.48 × 0.24 × 0.26 m. Garbage bags are black and recycling bags clear, like the current stations.

Wear is grey scuffs on the cart's lower 0.20 m, dulled grips, a damp mop head and dusty wheels. References are `public/assets/mower.glb` for hand contact and the current waste station for labels and door action. Blender 5.3 scripts in `tools/things/campus-operations-staff/` export GLB files to `public/assets/things/campus-operations-staff/`.

| Prop | Full/middle/far triangles | Most in view at once |
|---|---|---:|
| Custodial cart with bucket | 9,000/3,000/600 | 4 |
| Flat mop | 1,200/400/80 | 4 |
| Wet floor sign | 500/200/60 | 8 |
| Litter picker | 900/300/80 | 2 |
| Tied bag | 600/240/80 | 8 |
| Book truck | 4,500/1,500/300 | 1 |
| Tool case | 1,500/500/100 | 2 |
| Service door leaf | 600/200/40 | 2 |

The worst indoor case at full detail is 58,900 triangles. Middle detail starts at 12 m and far at 30 m, with 1 m of hysteresis; props disappear beyond 68 m, the crowd's range for room figures. Seven instanced prop types, one wet-floor layer and seven shadow draws give at most 15 draw calls. The door leaves are never in view with that indoor set and add 1,200 triangles and two calls outside. Props share one atlas: 2048 pixels on desktop and 1024 on mobile, with compressed maps of about 16.8 MiB and 4.2 MiB including mipmaps.

People use existing crowd slots. At most eight extra workers on desktop and five on mobile may be present beyond adopted desk figures, inside the crowd limits of 43 and 26, less any `crowd.reserved`. The 95th percentile update stays below 0.35 ms on desktop and 0.70 ms on mobile, planning runs in slices of 1 ms or less, and retained data stays below 4 MiB. All limits are chosen; none is measured. Milestone 1 records the baseline.

Sound comes from contact: mop slap, wringer, liner rustle, cart wheels, picker click, door pull. A cart is audible to 12 m indoors. An action without its own sample is silent.

## Milestones

```json
[
  {"title":"Staff positions, shifts and the two existing service desks","goal":"Build the dated roster, holidays, coverage and saved duties, add the post, name and talk hooks, and adopt the Dana Porter and Centre desk staff without duplicates."},
  {"title":"A custodian cleans one RCH floor","goal":"Deliver the cart, mop, sign and wet strip, the evening route through seven RCH classrooms, class hours for their fixed figures, and crossing and attack behaviour."},
  {"title":"Early, evening and night custodians with urgent calls","goal":"Add all custodial patterns, washrooms, restocking, relief and spill calls across the visitable university, housing and college interiors."},
  {"title":"Grounds crews through the seasons","goal":"Add litter, bin, mowing, planting, field and event work by month and weather in six areas, using the existing mower and waste stations."},
  {"title":"Snow callouts","goal":"Call crews at the snow limit, clear the route groups in order, repeat priority routes in heavy snow and report late secondary routes."},
  {"title":"Trades and Central Plant","goal":"Add inspections, work orders, tool cases, the plant service door, plant rounds and a monitoring post that stays covered through every handover."},
  {"title":"Food services staff","goal":"Staff all 27 operating outlets by group and hour, with opening and closing work and a stable interface for the outlet feature."},
  {"title":"Dons and residence front desks","goal":"Run dons' nightly rounds, calls, meetings, college hours and residence front desks alongside each don's student life."},
  {"title":"Special constable patrols","goal":"Run four platoons with foot, bicycle and vehicle patrols, door checks and a clean handover to the special constable system."},
  {"title":"Library, advising and office work","goal":"Add help desks, shelving, consultations, advising slots, office errands and lunch cover using posted hours and honest unresolved rooms."},
  {"title":"Whole-campus coverage and performance","goal":"Finish every open building and outdoor area, off-screen agreement, prop detail levels, removal, mobile limits and the coverage report."}
]
```

## Acceptance checks

None of these checks has been run. Poses and cameras were tested only in code against today's collision data.

**Captures.** Use `capture-harness` on the Apple silicon Mac mini, Metal Chrome, 960 × 540, scale 1, 1/60 s ticks, seed 12345 and clear sky unless stated; the date is Tuesday 13 October 2026 unless given. `wait` lists `game`, `fonts`, `terrain`, `pose` and `campus-operations-staff/staged`. The harness accepts whole minutes only and holds the game clock at `when`, so the fixture's `instant` sets a private staff clock, with seconds, that advances one second per 60 ticks. Wide views are `fixed` cameras with a fixed 56° vertical field. Convert each aim point to angles: yaw = atan2(−Δeast, −Δsouth), pitch = atan2(−Δup, horizontal distance). A pose is east, south, yaw, pitch; a camera or aim point is east, up, south.

**Node** checks run the planner with a fixed clock, roster and weather, without the game. **Live** checks use a `?qa` page, because a capture cannot reload or stop features: `walk.clockQA`, `walk.things.flush()`, `restart()` and the new `walk.campusOperations`. "Without this feature" means a build with this folder left out.

1. Milestone 1, desk view. Capture at 10:00 on Dana Porter level 2 at pose (−22.71, 39.35, 1.54, 0.14). Exactly two staff stand at the desk posts, (−30.825, 45.004) and (−29.063, 44.123), posed as today. Wide camera (−19.7, 9.2, 37.9), aimed at (−24.45, 8.15, 38.69). Outside the two people's masks, no pixel channel differs from the build without this feature by more than one level of 255. At 08:30 the posts are empty, before the 09:00 opening. Live, talk to one: the name matches the stored name and "What are you up to?" gives the duty, next place and shift end.
2. Milestone 1, roster (node). The date is day 37, so `k` = 9, `floor(37/14)` = 2, and `patrols` names platoon A from 07:00 and C from 19:00. At 10:00 constable coverage is 6 + 5 day staff = 11. At 06:59:59 platoon D is on duty; at 07:00:00 ownership changes once. On Thanksgiving, Monday 12 October, no custodian, advisor or administrator duty starts, and one Central Plant operator from each posted crew does. An unknown `report` kind returns `invalid`; `spill` returns `unsupported` until milestone 3.
3. Milestone 1, save and removal (live). At The Centre, pose (−122.747, 30.805, −0.322, 0.10), flush, reload and return at 10:00. The six staff IDs and two visitor IDs match and positions differ by no more than 0.02 m. Then force a setup data error: `stats().state` is `disabled`, the game still starts and the eight original figures return, with no body within 0.5 m of another. Wide camera (−127.5, 4.6, 35.0), aimed at (−121.2, 3.0, 28.0).
4. Milestone 2, mopping. Capture at 23:00 on the RCH entrance floor at (87.219, −31.002), yaw −1.1116, pitch 0.10, elevation 5.036 m. The strip runs from (92.597, −33.661) to (101.561, −38.093), which is 10.00 m long and 1.20 m wide. Record 90 s. At 20.0 s after the first stroke, 13.33 strokes have covered 5.69 m², so the wet edge is 4.74 m from the start, within 0.15 m. The strip ends at 86.83 s, within one tick of plan. The mop stays within 10 mm of the floor on each contact stroke, both hands stay on it, and the worker never steps on the wet area.
5. Milestone 2, wide view and drying. Use a fixed camera at (78.254, 7.236, −26.570), aimed at (112.319, 6.2, −43.411), in separate takes with `elapsed` 599, 600, 660 and 720 s after the strip is finished. Wetness is 1, 1, 0.5 and 0, each within 0.01. The sign is present at 599 s and is removed only by the worker's hand after 600 s. A guided test resident uses the clear side path.
6. Milestone 2, player crossing and attack. From check 4, hold KeyW from tick 1200 to tick 1500. At 1.93 m/s the player covers 9.65 m and ends on the strip, which starts 6.0 m away. The worker stops at the end of the current 1.5 s stroke, faces the player, and later repeats that strip exactly once. In a second take, set the pose 1.0 m from the worker on the dry side, facing them, and press the left mouse button at tick 600. At the first valid contact, 0.133–0.320 s later, the action stops and the tool leaves the hand within one tick. The worker reacts without passing a wall and is still visible after the reaction ends. That worker never finishes the stop; relief is requested 60 s after contact. Use both cameras.
7. Milestone 2, route arithmetic (node). The RCH plan lists rooms 308, 307, 306, 305, 302, 301 and 309 once. Area, work time, route length and walking time match the RCH figures above within 1%. Without a timetable no room starts before 18:00. Mark room 301 occupied: it moves to the end, is tried again, then passes to the night crew and is not reported cleaned. In a capture at 23:00 the seven rooms show no fixed students; at 10:00 all 93 figures are back with their old IDs.
8. Milestone 3, urgent spill. Capture at 10:40 with a 1.0 m wide spill centred at (−119.0, 32.0) in Needles Hall, which is clear floor for 1.35 m around, from (−122.747, 30.805), yaw −1.880, pitch 0.25. An early custodian receives it once, leaves their stroke within 5 s and arrives after the planned route time; use `elapsed` for the arrival and the work. The sign stands before cleaning starts. The wide camera from check 3, aimed at (−119.0, 2.1, 32.0), shows staff continuing at the desk and a guided test resident walking around the spill. Sending the report twice makes one task.
9. Milestone 3, shift limits (node). The Friday 16 October night pattern starts at 19:30 and ends at 04:00; 4.5 of its eight paid hours are on Friday. Thursday's is 21:30 to 06:00, with breaks at 01:00 and 05:30. On 1 November 2026 and 14 March 2027, a forced overnight duty crossing the clock change has nine and seven paid elapsed hours. No stop ID appears twice.
10. Milestone 3, blocked work. In the RCH pose from check 4, use the fixture's `blocked` list to deny room 309, then the `Coutts` lift. The worker stops at the doorway once, records `blocked: access` and continues; the cart stays on its floor and others report `blocked: lift`. Remove one evening custodian: washrooms and urgent calls go to people with spare minutes, and other work is `uncovered`. Use both cameras of checks 4 and 5.
11. Milestone 4, emptying a station. Capture at 10:00 outside the Tatham Centre at (88.868, 128.524), yaw 0.008, pitch 0.12, elevation 5.144 m. Record all three streams for 50 s. Doors, bags and liners change at the listed times in each stream; the task takes 48.0 s within three ticks. The garbage bag is black and the recycling bag clear. Wide camera (98, 12, 139), aimed at (88.84, 5.8, 125.17).
12. Milestone 4, seasons. At Arts Quad pose (57.8, 58.1, 1.438, 0.084), capture a due mowing duty at 10:00 on 14 October 2026 with the `environment-state` fixture at `celsius: 14` and dry ground. The mower moves at 0.81 ± 0.02 m/s and the hands stay on the bar. Wide camera (36, 67, 79), aimed at (−20, 18, 29). Repeat with sky Rain, with 9.9 °C, and on 14 January 2027: no mowing starts. At exactly 10 °C and dry it can start.
13. Milestone 5, snow order. In node, on Tuesday 19 January 2027 give 1.9 mm and then 2.0 mm of water falling as snow by 02:00. Only the second, 2.0 cm, starts a callout, with arrival at 03:00. At `rateMmH` 1.1, which is 1.1 cm/h, the first two groups repeat and secondary paths are not begun. At −12.0 °C the job calls for salt and at −12.1 °C sand. Capture 03:10 with sky Snow at PSE pose (161.7463, −362.6071, −2.645226, −0.04): both entrance groups are cleared before the secondary path. Wide camera (151, 24, −383), aimed at (178, 14, −340). Until `snow-cover-accumulation` exists, check only the order and the workers; ground pixels must match the build without this feature.
14. Milestone 6, a trade inspection. At 09:15 use the RCH player and wide poses from checks 4 and 5 with the fixture's inspection point beside room 309. Record 42 s. The case and cover move at the listed times within one tick and the hand lifts the case by 40.0 s. A damaged fixture stays damaged until its owner reports the repair.
15. Milestone 6, plant handover. Stand outside the General Services Complex door at (−38.592, −388.647, 1.572, 0.05), elevation 5.587 m. In takes from 06:24:30 and 06:34:30, the relief enters by 06:25 and the outgoing operator leaves after 06:35, each through the door leaf and never through bare wall. Wide camera (−24.7, 13.0, −387.8), aimed at (−45.3, 6.6, −388.6). In node, make relief absent: panel coverage remains one through 10:30, and a named call-in is requested. It never reports zero.
16. Milestone 7, Mudie's. At 12:00 stand in Village 1 at (−650.997, −166.723, 2.046, 0.10), elevation 9.895 m. The staff member at (−653.665, −165.350), slot 17, is a real rostered resident and no second body stands there. The plan needs ten peak posts at Mudie's and 106 across all outlets; first fill reports the difference. Wide camera (−646.5, 12.0, −169.5), aimed at (−654.5, 11.0, −164.5).
17. Milestone 7, closing. Repeat check 16 from 22:29:50, with one customer already being served. At 22:30 no new customer is admitted, the current order finishes, and closing work ends at 22:45. No till, stock or price value changes through this feature. On 30 December the closed outlet has no staff.
18. Milestone 8, the front desk and duty phone. From 21:29:50 stand at Village 1 front desk at (−656.933, −168.737, 0.126, 0.10), elevation 9.895 m. The desk figure, slot 50, is one rostered person. Wide camera (−650.735, 12.2, −174.176), aimed at (−657.7, 10.9, −174.5). In node, two duty dons start at 21:30, cover separate sets of 13 houses, and finish after 71.5 min when no one stops them. At 21:35 place one emergency call. The nearer don arrives within five minutes or reports that the route is too long; the other continues.
19. Milestone 8, student life (node). For seven dates from 12 October, print one don's day. It includes sleep, meals and classes, which read `unknown` until the timetable is ready. No duty overlaps a known class, and a UW Housing don has duty on at most one night in three. At noon no don sits at a desk as a don. St. Jerome's starts duty at 16:30 on Tuesday and Renison at 16:00.
20. Milestone 9, a door check. At 23:20 stand near the Commissary at (−44.134, −489.066, 2.356, 0.05), elevation 5.512 m, in view of both new door leaves. A constable leaves by one, walks and tests the other. The contact, pull and look end at the listed 0.6, 1.4 and 3.0 s. Wide camera (−32, 18, −503), aimed at (−65, 6, −465). No locked door opens.
21. Milestone 9, patrol coverage and takeover (node). Simulate 24 h from 00:00. Each of the 47 open main-campus buildings outside residences is passed at least once in each six hours. Exterior doors have checks in both the 23:00–02:00 and 04:00–06:00 windows. At 23:30 call `take` twice for one constable: the first succeeds and the second returns null. Release after 12 min; the route continues at a reachable stop. At 4.9 °C the bicycle constable walks; at 5.0 °C and dry the bicycle is allowed.
22. Milestone 10, desks and shelving. At 10:05 use the Dana Porter cameras in check 1. The desk remains staffed while the rover shelves two books in 16.0 s, with contacts within one tick of the listed times. With one desk worker absent, the rover covers the post and shelving is left undone.
23. Milestone 10, advising and offices. Print the Science schedule: Tuesday has 12 slots of 30 min, Monday 11, and Wednesday has no booked slot from 10:00 to 12:00 or 13:00 to 15:00. STC 2031 stays `room-unresolved` and shows no replacement figure in STC 2022. At 12:15 at The Centre, view from both cameras in check 3; lunch never reduces an open two-person desk below one. At 16:30 no new visitor is accepted.
24. Milestone 11, complete coverage. Run the coverage report over the offline registry. Group totals are 83 + 98 + 12 + 10 = 203 open buildings. It lists four construction places, two operator-managed buildings, 17 unknown floor counts, all inferred stops, unresolved posts and `counter` figures not yet adopted. No building is missing or counted twice. Capture a player and a wide view in each of the six grounds areas, using checks 11, 12, 13 and 15 and, for the rest, poses that milestone 4 records.
25. Milestone 11, leaving and returning (live). Start check 4 with the clock running, leave the building at 40 s, and return at 80 s of game time. The strip length matches an uninterrupted run within 0.15 m. Nothing changes inside the view during the handover. In another run flush at 40 s and reload; the length matches the plan at the clock's new instant. Repeat with the building data delayed by 5 s: no work finishes twice.
26. Milestone 11, prop detail. Stage a still cart, sign and mop in the RCH wide view at 11.9 and 12.1 m, then at 29.9 and 30.1 m, with the subject at the same screen position. Within the prop mask the mean channel difference across each switch is at most 6 of 255 levels and the outline moves at most 1 pixel. Outside the prop and shadow masks the difference is at most one level. Repeat with device `phone`.
27. Milestone 11, performance and cleanup (live). At the Dana Porter pose, record the build without this feature, then four carts, four mops, eight signs, two pickers, eight bags, one book truck and two tool cases visible. After `walk.render()`, use `walk.info()`. The increase is at most 15 calls and 58,900 triangles before people, with at most eight extra workers inside the 43-person limit; use five and 26 on mobile. Over 60 s of live play the 95th percentile of `stats().updateMs` is at most 0.35 ms desktop and 0.70 ms mobile. Prop textures stay below 17 MiB and 4.3 MiB, saved data below 24 KiB and retained data below 4 MiB. `walk.things.restart()` restarts every feature, so run it 20 times in both builds: this feature adds no growth in bodies, listeners, meshes or textures.

## Out of scope

- Police powers, crime response, arrests, alarm decisions and Laurier's service: `campus-special-constables` and the police and crime items.
- Food counters, menus, queues, WatCard payment and sales: `uw-food-services-outlets`.
- Player jobs, controls and pay: each `job-*` item. Hiring, wages, sick leave and rosters: `job-catalogue` and `employers-and-workplaces`.
- Uniform models: `work-uniforms`. Vehicles: `campus-service-vehicles`. Ride-on mowers, blowers, trimmers and snow tools: `tools-and-yard-equipment`. Snowploughs: `snow-clearing-fleet`.
- Locks and credentials: building access items. Room discovery: `campus-room-registry`. New interiors for the General Services Complex, Commissary and Central Services: `plant-and-service-buildings`.
- Snow depth, damage and litter: their own systems.
- Counselling, advising outcomes, library loans, research labs, teaching staff, city cleaners, municipal crews and private guards: other items.
