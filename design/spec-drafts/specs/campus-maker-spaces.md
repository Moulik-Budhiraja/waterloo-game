# UW maker spaces and design team bays

## Summary

The nine glass-fronted bays on level 1 of Engineering 5 each belong to one type of student design team, with its half-built machine, its own welders, laser cutter or saw, a sign and a card reader. Members come in after class, weld, cut and assemble, stay past midnight in the two weeks before their competition, and then leave with their machine for a few days. The shops in Engineering 5 and 7, the clinic workshop in Douglas Wright Engineering and the service hatch in Engineering 3 each have their own machines, hours and entry rule. The player gets in with the right card, through a safety orientation, by joining a team, or because a member opens the door. This item owns the places, layouts, permissions and team schedules. The machines and the making itself come from its dependencies.

## References

All pages were retrieved on 24 December 2026. "Search summary" means only a search engine's summary was read, which is weaker evidence.

- [Sedra Student Design Centre facilities](https://uwaterloo.ca/sedra-student-design-centre/facilities), updated 11 November 2025. Eleven bays on floors 1 and 2, an electronics room, sanding and painting rooms, the student machine shop in E5 1101 and the rapid prototyping centre in E5 2002. Take the rooms and numbers.
- [Workbays](https://uwaterloo.ca/sedra-student-design-centre/about/workbays), undated. Glass doors let visitors watch the teams.
- [Team directory](https://uwaterloo.ca/sedra-student-design-centre/catalogs/directory-teams/category/all-student-design-teams), undated. Take the team types only. It gives no bay rooms or tool lists.
- [Student shop rules](https://uwaterloo.ca/engineering-student-shops/shop-rules), undated. Take the two cards shown on entry, blue tag, eye protection and covered feet.
- [Student shop hours](https://uwaterloo.ca/engineering-student-shops/hours-and-location), undated. Its Saturday dates, 17 January to 25 April, are Saturdays in 2026. Take the hours in the table below and the limit of 30 people.
- [Student shop equipment](https://uwaterloo.ca/engineering-student-shops/equipment) and [wood shop equipment](https://uwaterloo.ca/engineering-student-shops/e5-wood-shop/equipment), undated. Take the machine types. Neither page gives counts.
- [Paint shop](https://uwaterloo.ca/engineering-student-shops/e5-paint-shop), undated. Entry needs permission and an access code.
- [Rapid Prototyping Centre](https://uwaterloo.ca/rapid-prototyping-centre/), current for 2027. Open to all students, staff and faculty. It has 30 self-serve printers, five by order and two 75 W lasers. It reopens on 13 January 2027.
- [Engineering Machine Shop](https://uwaterloo.ca/engineering-machine-shop/), search summary. Room E3 2121 takes orders on weekdays, and students may not use its machines.
- [WATiMake](https://uwaterloo.ca/mechanical-mechatronics-engineering/resources-and-facilities/mme-clinic/watimake) and its [user policy](https://uwaterloo.ca/mechanical-mechatronics-engineering/resources-and-facilities/mme-clinic/watimake/user-policy), undated. Orientation comes first and materials are paid by WatCard. The hours are from a search summary.
- [A drone team's bay access page](https://uwarg-docs.atlassian.net/wiki/spaces/AD/pages/2209710099), on the bay used since August 2023. Take the escort rule.
- [A solar car team's post about finishing its car](https://uwaterloo.ca/sedra-student-design-centre/news/midnight-sun-xii-university-waterloo-solar-car-post), search summary. The team spent the last month in its bay. The late hours here are chosen.
- [Canadian student drone competition 2027](https://www.aerialevolution.ca/2027-student-competition/), search summary, 14 to 16 May. The [2027 rocketry and rover guide](https://spacejobs.now/learn/student-space-and-rocketry-competitions-2027), updated 20 December 2026, gives rockets on 14 to 19 June and rovers on 2 to 5 June. A search summary gives Formula SAE Michigan as 12 to 15 May. Take the start dates.
- Current code: `workBay`, `prototypeCar` and `garage` in `src/eng-foyer.ts`, `prototype` in `src/exhibits.ts`, `projectShop` in `src/project-shop.ts` and `machineHatch` in `src/eng-three-halls.ts`. Bay dimensions come from this code.

No gameplay footage was timed. Reader and door times are those in `src/things/door-handling`. Every other movement time is chosen or worked out from a stated speed.

makerspace-equipment, building-access-and-locks, woodworking-station, recipe-discovery, crowd-rendering, fight-or-flight-response, building-destruction-layers, employers-and-workplaces and the team items have no code yet. Text about them describes their specs.

## Player experience

You walk into the Engineering 5 hall on a Tuesday evening. Some bays are dark. In others the shutter is up and two or three people stand around a car. A welder crackles behind an amber screen. Each bay is recognisable by its work, such as a rocket in cradles or a six-wheeled rover. A black sign above the shutter gives the bay number and type of team.

You try your WatCard at the drone team's reader. It flashes red. One member looks up, walks over and either opens the door or shakes their head. If they let you in, you may use the bench while a member is there. After three visits on different days with work done, your card works too. If you walk in uninvited under a raised shutter, the nearest member tells you to leave.

In the student machine shop a person checks you, so a stolen card does not work. Without a safety card, you ask the instructor, who walks you past the mill, lathe and band saw and hands you a card. Later you show the card, clip on a blue tag and work.

The week before a competition, a team's bay is lit at 1:30 in the morning, shutter down, with people working behind the glass and pizza boxes on the bench. On the first day of the event only tape marks remain.

A good version looks used by one team at one point in its term. A bad version has nine copies of one car, people standing still, tools blocking the way, doors open to everyone, or a "join team" prompt.

No on-screen message explains a rule. Signs, reader lights, hour plates, blue tags and people do. door-handling's existing words, such as "Tap card" and "Access denied", stay.

## Behaviour and numbers

### Bay frame

All bay positions use the bay's own frame, in metres. The origin is the middle of the bay's front line at the floor, x runs to the right as seen from the hall and z is negative into the bay. Bays are 5.864 m wide. The interior runs from x −2.646 to 2.646 and back to z −6.592, with a ceiling at 3.859 m. The shutter opening is x −1.566 to 2.506, which is 4.072 m, and 3.12 m high, chosen to fit under the header at 3.167 m. The personnel door is 0.898 m wide, centred at x −2.137.

| Bay | Room x, z of the origin | Bay faces | Team type on the sign |
|---|---|---|---|
| 1 | −32.491, 49.624 | room +z | Solar Car |
| 2 | −26.625, 49.624 | room +z | Formula Car |
| 3 | −20.759, 49.624 | room +z | Rocketry |
| 4 | −14.893, 49.624 | room +z | Off-Road Buggy |
| 5 | −9.027, 49.624 | room +z | Concrete Canoe |
| 6 | −44.225, 56.421 | room −z | Drones |
| 7 | −38.357, 56.421 | room −z | Tube Pod |
| 8 | −32.491, 56.421 | room −z | Robotics |
| 9 | −26.625, 56.421 | room −z | Steel Bridge |

The university page says eleven bays. Keep the game's nine; no plan of the others is available. Team positions are chosen.

### Tools and work by team

Counts are chosen from what each machine needs: metal frames a welder and metal saw, sheet and small parts a laser, the wooden mould a mitre saw.

| Bay | Welders | Laser | Saw | Work in the bay, length × width × height |
|---|---|---|---|---|
| 1 | 1 TIG | none | band | the existing prototype car |
| 2 | 1 MIG | none | cold | the existing prototype car |
| 3 | 1 TIG | none | band | rocket airframe 3.60 m long, 0.20 m across, on three cradles 0.75 m high |
| 4 | 1 MIG | none | cold | the existing prototype car with a roll cage of 0.032 m tube |
| 5 | none | none | mitre | canoe mould section 3.90 × 0.80 × 0.75 m |
| 6 | none | 1 | none | drone 1.20 m across, 0.35 m high, on a 0.90 m stand |
| 7 | 1 MIG | 1 | none | pod 3.60 × 1.00 × 0.90 m |
| 8 | none | 1 | band | rover 1.40 × 1.10 × 0.90 m |
| 9 | 1 MIG and 1 TIG | none | cold | truss section 3.60 × 0.80 × 0.90 m |

Totals are seven welders, three lasers and seven saws.

- Work is centred at x 0.549, the position makerspace-equipment gives the car, and stays inside x −0.77 to 1.87 and z −5.04 to −1.00, because the car's nose reaches −5.035. The 3.90 m mould is centred at z −3.00 and covers −4.95 to −1.05. The other long work is also centred at z −3.00, and the long side runs along z. The rover and the drone stand are centred at x 0.30, z −2.40.
- The first welder is a cart 0.50 × 0.80 × 0.95 m at x 2.30, z −1.60. In bay 9 the second is at x 2.30, z −2.70. The saw is 0.55 × 0.80 × 1.30 m at x 2.30, z −4.60, except in bay 8, where the laser needs that space and the saw is at x 2.30, z −1.60.
- The laser is at x 1.95, z −4.30, facing −x. It covers x 1.48 to 2.42 and z −4.865 to −3.735. Its extractor is at x 2.30, z −3.30. The pod in bay 7 is centred at x 0.10 and covers x −0.40 to 0.60, which leaves 1.48 − 0.60 = 0.88 m in front of the laser.
- The bench, printer cart and soldering places stay where makerspace-equipment puts them, with a 1.15 m aisle to the car.
- A folding welding screen 1.80 m wide and 1.80 m high stands at z −0.65 between x 0.70 and 2.50 while someone welds. It is folded flat against the right wall otherwise.

Each piece of work has four stages: bare frame, main parts on, covers on, finished. The stage is 1 when more than 90 days remain until the start of its event, 2 from 90 to 31 days, 3 from 30 to 8 days and 4 from 7 days to the start. After the event it returns to stage 1 on the fifth day. These limits are chosen. For bays 1, 2 and 4 the existing prototype car is stage 4 and the earlier stages hide its panels, then its wheels. When `comp-design-teams` is built, its build progress replaces the date rule.

### Who may enter

| Place | Who is permitted | When | Checked by |
|---|---|---|---|
| Bays 1 to 9 | that team's members, or a guest while an admitting member is inside | any hour | card reader |
| Student machine shop, E5 1101 | holder of a safety card and their own WatCard | posted hours, at most 30 people | instructor |
| E5 Wood Shop | same | same hours, chosen because the page gives none | instructor |
| E5 Paint Shop | team member who also holds a safety card | 08:00 to 22:00, chosen to end before the quiet hours | keypad code |
| Rapid Prototyping Centre, E5 2002 | any student, staff or faculty WatCard | posted hours | staff at the counter |
| E7 1401 assembly area | any WatCard | 08:00 to 22:00, the hours makerspace-equipment already uses | card reader |
| E7 Project Shop | safety card and WatCard, at most 15 people | weekdays 08:30 to 16:30, chosen to match the staffed day | instructor |
| WATiMake, DWE 3508 and 3509 | safety card and WatCard | Monday 13:00 to 16:30, Tuesday to Friday 08:30 to 16:30 | staff |
| Engineering Machine Shop, E3 2121 | nobody enters, and staff serve at the hatch | weekdays 08:45 to 16:15 except 10:00 to 10:20, 12:00 to 12:30 and 15:00 to 15:20 | staff |

Student machine shop hours are Monday 08:30 to 16:30 with a break from 12:00 to 12:30. Tuesday to Friday they are 08:30 to 20:30 with breaks from 12:00 to 12:30 and 16:30 to 17:00. On Saturdays from 17 January to 25 April the shop opens 08:30 to 15:30 with a break from 12:00 to 12:30. It is closed on Sundays, on holidays and on the Saturday of a long weekend. The Saturday range applies every year.

The Rapid Prototyping Centre opens Monday to Friday 09:00 to 17:00 in fall and spring, and 09:00 to 19:00 in winter. In January 2027 it opens on the 13th. In other years it opens on the first day of winter classes. All hours include the opening minute and exclude the closing minute.

A place that is closed locks its outer face, and leaving always works. Staff call "ten minutes" at 10 minutes before a break or the close. Jobs already running continue, as makerspace-equipment requires, but no new job starts. A person still inside 2 minutes after closing is asked to leave. After 5 minutes `unauthorised-seen` is published. Both values are chosen.

### Card at a bay door, one timeline

Reader timings are door-handling's. Times are from the press of E within 1.20 m of the reader and facing it.

| Time | Permitted card | Refused card |
|---|---|---|
| 0.00 s | the hand starts to move | same |
| 0.35 s | contact, and the decision is final and published | contact, final and published |
| 0.35 to 0.85 s | green light and one chirp | red light and two pulses |
| 0.70 s | hand free again | hand free again |
| 0.35 to 5.35 s | one-use release for the holder within 2 m | no release |

Holding or releasing E changes nothing. A second press before 0.70 s is ignored. The next press on the door is a normal door grip with contact 0.30 s later. The leaf then swings inward and is open 0.48 s after contact. The door closes by itself with the closer already in door-handling: 2.0 s after the opening is clear, over 0.64 s. Turning away or walking more than 1.20 m from the reader before 0.35 s gives a `miss` at 0.35 s, with no decision.

The reader is 0.08 × 0.12 m, centred at bay x −1.627, height 1.10 m, on the hall face of the jamb between the door and the shutter. That jamb is 0.122 m wide, which leaves 0.021 m on each side. It is new hardware: today's only reader pads are the two at the athletics desk, and the card reach is written for their flat, upward faces.

### Being let in

A refused card within 6 m of a present member, or speaking to a member through the glass, asks for entry. No prompt names the request.

Conversation reaches only residents in `crowd.selected`, so members and staff need the `crowd.guests` hook under Interfaces.

1. At 0.60 s after the refusal, the nearest awake member who is not welding or cutting looks at the player. A member who is busy finishes the current bead or cut first, at most 6.0 s.
2. The member walks to the inside of the door at 1.20 m/s. The farthest reachable point is about 5.5 m away, which takes 4.6 s.
3. The answer is made on arrival. A member refuses anyone this item has recorded as refused by that team, or whom they like below 0 in `relationships.read`. A person they have `met` is admitted. A stranger is admitted when the draw is below 0.60, or below 0.30 in the last 7 days before an event, both chosen. The same member gives the same answer for the rest of that date.
4. On admission the member opens the door and a guest grant starts. It lasts while any member of the team is inside and ends at once for new jobs when the last one leaves. On refusal they shake their head and return.

If the player walks more than 4 m from the door before the answer, the member turns back and nothing is recorded. If no member is inside, only the red light answers.

An escorted visit counts when the player finishes one job or one helping task inside. A helping task is handing something to a member. Today's handoff belongs to one story errand, so milestone 2 adds this one. At most one visit counts per date per team. On the third counted date the member who admitted the player gives them membership, and their WatCard opens that bay from then on. Three is chosen. `comp-design-teams` takes over joining when built.

### Safety card

The player speaks to the instructor in the student machine shop during posted hours. If the player holds no card and fewer than 30 people are inside, the instructor begins the orientation. It has four stops of 15 s, chosen: a mill, a lathe, a band saw and the tag rack. The instructor walks from (14.6, 55.9) through (18.0, 54.6) to the mill at (20.2, 52.8), through (18.2, 52.3) and (15.8, 52.3) to the lathe at (13.9, 53.0), then to the band saw at (14.6, 44.1) and the rack at (16.0, 55.9). That is 33.8 m at 1.20 m/s, or 28.1 s, so the whole orientation takes 88.1 s. Movement is never locked. The instructor waits when the player is over 6 m away and gives up after 30 s. Completed stops are kept until the shop closes. At the end the player receives a safety card as an inventory item with their name. A lost card is replaced at the desk at once.

On each later entry, showing the card at the desk takes 1.0 s. The card and WatCard must both belong to the player. Today the WatCard is only a model, `city.life.watcard`, with no owner. Milestone 2 registers WatCards as inventory items whose `owner` is a resident ID, and milestone 4 does the same for safety cards and tags. The player then wears a blue tag 0.05 × 0.08 m on the chest. The tag returns to the rack on leaving. If the player leaves with it, it remains an item and gives no permission. Eye protection and covered shoes are given out at the desk if the player lacks them, so clothing never blocks entry.

### Shutters

A shutter rises when at least two members are inside between 08:00 and 23:00, and closes when fewer than two remain or at 23:00. The hours are chosen. It travels at 0.20 m/s, chosen, so 3.12 m takes 15.6 s. The five glazed sections follow the existing track lines. A body, vehicle or loose object heavier than 1 kg under the edge stops the shutter on contact. It then reverses fully and tries again after 10 s. The body is not hurt or moved. Collision follows the lower edge at every step.

An open shutter admits bodies but gives no permission. When the player crosses the front line without a grant, this item records one unauthorised entry in its own save. Gossip carries only the station shove story, so nobody retells it. The nearest member reacts 0.60 s later and asks the player to leave. If the player is still inside after 20 s, or takes something, the team refuses them for 7 days and `unauthorised-seen` is published for a later security item. Both values are chosen.

### Team members and attendance

The first six recipe-discovery teams keep their rosters of four. The three new teams use the last twelve ranks of the same ranking of 168 students in `population.json`, so they never take its replacements, which start at rank 24.

| Bay | Members |
|---|---|
| 1 Solar car | p1375, p0269, p0881, p1329 |
| 2 Formula car | p1374, p0279, p2251, p2293 |
| 3 Rocketry | p1317, p1524, p0947, p0854 |
| 4 Buggy | p2358, p1433, p0398, p0357 |
| 5 Concrete canoe | p1439, p1531, p1504, p2290 |
| 6 Drones | p1421, p1434, p2354, p1457 |
| 7 Tube pod | p1306, p1479, p0951, p1534 |
| 8 Robotics | p1438, p1380, p1537, p0294 |
| 9 Steel bridge | p1241, p2081, p1134, p2076 |

Attendance uses u, a number from 0 up to but not including 1. It is the 32-bit FNV-1a hash of the text `campus-maker-spaces/DATE/BAY`, then `h ^= h>>>16; h *= 0x85ebca6b; h ^= h>>>13; h *= 0xc2b2ae35; h ^= h>>>16` in 32-bit arithmetic, divided by 2^32. DATE is written `2027-05-10`. The first members in roster order attend. A member who is dead, or already shown elsewhere by another item, is skipped and the next one takes the place, so the actual number can be lower. recipe-discovery plans to show the first living member of teams 1 to 6 in E7 1401 from 17:30 to 21:00, Monday to Saturday. During those hours that member is not in the bay.

Let n be the whole number of days from DATE to the event's first day. The first matching row decides.

| Case | Number of members | Hours |
|---|---|---|
| n from 0 to −4 | none, and the work is away | none |
| n from 1 to 7 | 3 if u < 0.30, else 4 | 12:00 to 02:00, or to 03:00 when n is 1 or 2 |
| n from 8 to 14 | 2 if u < 0.50, else 3 | usual start, to 01:00 |
| clock `closed` flag or phase `between` | 0 | none |
| clock phase `reading`, `preparation` or `exams` | 0 if u < 0.65, 1 if u < 0.90, else 2 | usual hours |
| phase `classes` | 0 if u < 0.30, 1 if u < 0.60, 2 if u < 0.85, 3 if u < 0.95, else 4 | usual hours |

Usual hours are 17:00 to 22:00 on weekdays and 12:00 to 18:00 at weekends, chosen to follow classes. For n from 8 to 14 at a weekend the start is 12:00. Hours after midnight belong to the date on which they started. The averages are 1.3 members on a class day, 0.45 in exams, 2.5 for n from 8 to 14 and 3.7 for n from 1 to 7. Members arrive at the start plus 0, 10, 20 and 30 minutes in roster order and leave in the reverse order over the last 30 minutes.

### Events

| Team | Rule for the first day | 2027 | Evidence |
|---|---|---|---|
| Formula car | second Wednesday of May | 12 May | search summary |
| Drones | second Friday of May | 14 May | search summary |
| Concrete canoe | third Friday of May | 21 May | chosen |
| Steel bridge | fourth Friday of May | 28 May | chosen |
| Robotics | first Wednesday of June | 2 June | published guide |
| Buggy | first Thursday of June | 3 June | chosen |
| Rocketry | second Monday of June | 14 June | published guide |
| Solar car | first Tuesday of July | 6 July | chosen |
| Tube pod | fourth Monday of July | 26 July | chosen |

The rules repeat each year. An entry from `events-calendar` or `comp-design-teams` for the same team replaces the rule.

### What members do

Each present member takes a job for 3 to 8 minutes, then changes. The options are weld, saw, laser, bench work, fitting parts to the machine, talking, and a break in the hall. The weights are 20, 10, 10, 25, 20, 10 and 5, chosen. An option whose tool is missing or in use is removed.

- Welding is a 6.0 s bead followed by a 4.0 s pause, both chosen. The welder lowers a hood 0.5 s before the arc. The light is steady with at most 8% variation and never makes more than three flashes in one second. The screen dims it to amber. Sparks travel at most 0.80 m and set nothing alight.
- A saw cut lasts 4.0 s with 1.0 s to start and 2.0 s to stop. The laser runs a makerspace-equipment job.
- Sounds at 1 m are weld 74 dB, saw 88 dB and shutter 66 dB, all chosen and passed to audio-mix-and-priorities as physical levels. Closed glass lowers them by 26 dB, chosen.

The player as a member can use the bench, printer, soldering place and laser through their owners. The welders, metal saws, mills and lathes run only for residents until `metalworking-station` provides the player's action; until then E gives no offer.

### Room layouts

The room outlines are inferred from walls and doors in `public/assets/assembly.json`, because campus-room-registry has no production release. Each stored outline carries `inferred: true`. Coordinates are room x, z in metres. Machine types are published and positions and counts are chosen.

**Doors and glass.** Every door named below except E7's is a fixed, solid panel today, because `planWalls` returns `closed` for it. The milestone that opens the room replaces it with a hinged leaf through `swingDoors`, as `planWalls` does for E7 1401C, and removes the panel's wall. `garage` also draws three solid `screen` fronts here. In milestone 4, narrow the E5 1101 one, which covers x 12.73 to 17.09 and most of the door, to the real window at x 14.03 to 17.07. Move the Paint Shop one, which stands inside the room at x 27.39, to the real window at x 26.47, z 45.79 to 48.82. The Wood Shop one is clear of its door.

**E5 1101, level 1.** The outline is x 11.91 to 22.48, z 42.56 to 58.32. The entrance is at (12.83, 58.51). There is no west wall at z 44.52 to 47.14 or 54.19 to 58.32, so milestone 4 adds a partition there. Columns 0.61 m square stand at x 18.53 to 19.14, z 49.13 to 49.74 and 56.31 to 56.92.

- Four mills at x 21.5, z 45.0, 47.6, 50.2 and 52.8, facing −x.
- Four lathes at x 12.75, z 44.6, 47.4, 50.2 and 53.0, facing +x.
- Drill presses at (17.2, 43.2) and (18.4, 43.2), vertical band saws at (19.8, 43.1) and (14.6, 43.1), and a belt and disc sander at (15.9, 43.1), all facing +z.
- A horizontal band saw at (21.6, 55.6), a shear at (17.0, 53.5) and a pan brake at (17.0, 51.0), each of the last two 1.5 × 0.8 m.
- Two makerspace benches, 2.4 × 0.9 m, at (17.0, 46.2) and (17.0, 48.4).
- An instructor desk 1.4 × 0.7 m at (14.6, 56.6), and a free-standing rack 0.6 × 0.3 m for 30 blue tags at (16.0, 56.6), because the wall behind is glass.

**E5 Wood Shop, level 1.** The outline is x 27.53 to 34.02, z 49.74 to 58.32. The door is at (27.35, 50.64). The CNC router is at (31.0, 50.45) with its long side along x. Two benches 1.7 × 0.75 m are at (30.6, 53.0) and (30.6, 55.2) and a mitre saw station is at (33.6, 53.6). A band saw, drill press and belt sander stand at (28.6, 57.8), (29.9, 57.9) and (31.1, 57.9). Columns at x 27.33 to 27.94 and 33.29 to 33.90, z 56.31 to 56.92, stay clear, as does the second door at (34.29, 57.81).

**E5 Paint Shop, level 1.** The outline is x 26.61 to 34.02, z 43.15 to 49.54 with a door at (26.44, 44.05). It has an open-front spray booth 2.4 × 1.6 × 2.3 m at (32.6, 46.3) facing −x, a drying rack 1.5 × 0.6 m at (30.4, 48.8), a closed solvent cabinet 0.9 × 0.6 m at (28.6, 48.8), clear of the column at x 27.33 to 27.94, and a keypad beside the door. The booth is a place only.

**E5 2002, level 2.** The outline is x −52.14 to −43.64, z 42.07 to 51.87 with a double door in the east wall at z 45.74 and 46.64. Pass the outline and doors to makerspace-equipment's `layout` with its full E5 2002 set. Four columns 0.60 m wide stand at x −51.96 and −47.46 (west faces), z 42.07 and 49.13. `layout` knows only outlines and doors, so notch the outline round them. That set needs 16.1 m of wall. The perimeter is 36.6 m, and 30.94 m remains after 1.85 m of doors, a 2.0 m counter and 1.81 m beside three columns.

**DWE 3508 and 3509, level 3.** One outline, x 62.88 to 70.04, z 305.86 to 313.48 with a door at (62.79, 311.15), is used for both numbers. This is the weakest inference. Use `layout` with the WATiMake set.

**E7 level 1.** Keep every machine that `projectShop` draws and every station of makerspace-equipment. This item adds hours, permission, plates, an instructor desk 1.4 × 0.7 m at room (28.6, −0.9) and people. That spot is clear of the working double door 1401C at (24.75, −1.185) and its swing.

**E3 2121, level 2.** Keep `machineHatch`, its 2121 plate and its shop sign. Its opening is fixed glass today, so milestone 5 removes that pane and keeps the solid counter wall. A shutter blade closes the hatch from the counter at 1.00 m to the frame at 2.166 m outside hours, at 0.30 m/s, so 1.166 m takes 3.9 s. One staff member stands behind it in hours.

## States and edge cases

- **Bay.** The states are empty, attended, open (shutter up), and away. Arriving at 20:00 gives members already at work, not walking in. Near a player, members walk to and from the hall entrance. Beyond 40 m or on another level, they may be placed directly.
- **Work leaving.** At 06:00 on the first day of an event the work, its cradles and two tool carts leave and tape outlines remain. If the player is on level 1 of E5 at that time, the change waits until they leave the level. The work returns at 06:00 on the fifth day after the start, stage 1. Items left on the work move to the bay bench.
- **Player inside when the bay empties.** Existing jobs finish. New jobs are not permitted to a guest. A member may stay.
- **Card states.** Once milestone 2 has made WatCards into items, a stolen WatCard of a member opens that bay's reader until it is reported. The members inside see a stranger, and react as to an unauthorised entry. A staffed desk always refuses it. A cancelled or missing card gives red.
- **Full shop.** The person who would be number 31 in E5 1101, or number 16 in the Project Shop, waits at the door. The place opens when someone leaves.
- **Power cut.** Machines follow makerspace-equipment. Readers go dark and refuse, exits work, shutters stay where they are and members stop work. After power returns, a shutter waits 5 s and then follows its rule.
- **Fire alarm.** Everyone leaves by the nearest exit, screens stay, and a moving shutter opens fully. Guest grants end. Members return 5 minutes after the all-clear.
- **Violence.** If a weapon is seen or someone is attacked, members react through `crowd.encounters`, and by fight-or-flight-response once it is built. The bay counts as empty for the rest of that date.
- **A member dies or leaves the city.** The roster keeps the empty place until 06:00 the next Monday. The next unused rank after 24 that recipe-discovery has not taken fills it. For the three new teams the next lower unused rank from 155 down is used.
- **Closed holidays and terms.** The first three rows of the attendance table still win.
- **Date change by the player or a test.** The whole state is worked out again from the new date. A shutter in motion jumps only when nobody can see it.
- **Weather and season.** The rooms are indoors. Coats and wet footprints belong to other items.
- **Destruction.** Once it is built, bays give their glass, shutters and walls to building-destruction-layers. A broken shutter counts as open and admits bodies but gives no permission. A destroyed station is withdrawn by its row status.
- **Loading failure.** If a model fails, its solid box stays, a plain grey shape is drawn and the asset is tried again after 2 s and then 8 s. The room, doors and people keep working. An error thrown by any feature's `setup` stops every feature and the map, so `setup` awaits no model and every load catches its own error. An error in `update` releases this feature and those that require it. Release removes its rows, schedules, readers and bodies in one step, and makerspace-equipment returns to its own bay and hours fallback. One feature cannot be restarted alone. After the whole host stops and starts there is one set of everything, and a load begun before the stop is thrown away.
- **Save.** Save the player's memberships, counted visit dates per team, safety card issue, orientation stops of the current day, refusals with their end dates and work moved by the player. Do not save attendance, shutters, tags on residents, guest grants or build stages that follow the date. On load a guest inside a bay without a member is placed as an uninvited person with the 20 s timer at zero.

## Interfaces

### What this item provides

The entry is `src/things/campus-maker-spaces/index.ts`.

- `places()` returns `{id, anchor, city, room, level, outline, inferred, doors, kind}` for each place. IDs are `e5-bay-1` to `e5-bay-9`, `e5-1101`, `e5-wood`, `e5-paint`, `e5-2002`, `e7-1401`, `e7-project`, `dwe-3508` and `e3-2121`, which makes 17.
- `permission(actor, place, instant)` returns `{permitted, reason}`, with reason one of `member`, `guest`, `safety`, `public`, `closed`, `full`, `none`.
- `team(id)` returns bay, roster, stage, event and `away`. `attendance(date, bay)` returns the number and the hours.
- `registerTeams(owner, revision, rows)` lets `comp-design-teams` replace type, roster, tools, event, build progress and joining. One newer revision replaces all of its rows at once. An older revision, an unknown tool kind or an unknown bay throws an error that names it.
- `setWork(bay, owner, model, bounds)` lets `student-design-team-vehicles` replace the work. A model outside the stated work area is refused by name.
- Events: `bay-opened`, `bay-closed`, `guest-admitted`, `guest-refused`, `visit-counted`, `membership-granted`, `safety-issued`, `unauthorised-seen`, `team-left`, `team-returned`. Each carries a serial and is published once, after the state is final. Listeners run on the next update, so a slow one cannot delay a door.

### Hooks for later items

No wishlist entry lists this item as a dependency.

| Item | What it gets |
|---|---|
| `comp-design-teams` | `registerTeams`, attendance, event window |
| `student-design-team-vehicles` | `setWork`, shutter state |
| `metalworking-station` | poses, stand points and status of metal machines, E3 hatch |
| `laser-cutting-and-cnc`, `3d-printing`, `electronics-bench`, `sewing-and-textiles` | station rows with place and permission |
| `recipe-discovery` | venues, stock places, rosters |
| `engineering-5`, `engineering-3`, `douglas-wright-engineering`, `pearl-sullivan-engineering` | `places()` and outlines to keep or correct |
| `innovation-arena`, `hobby-makerspace-crafts`, `social-join-a-club` | `permission`, orientation rule, visit count |
| `job-security-guard` | `unauthorised-seen` and closing times |

### What this item uses

- **makerspace-equipment**: `layout`, `provide`, `status()` and the existing nine-bay `workBay` change with its `open` value. This item provides rows for three bay lasers and extractors, the two benches in E5 1101, the E5 2002 set, the Wood Shop router and support machines, and WATiMake. If `provide` refuses a support machine kind, this item draws that machine and reports it.
- **woodworking-station**: its `shop` kit without a table saw supplies the Wood Shop benches and mitre station, and its interim E7 bench at room (14.200, −5.227) is withdrawn when this item registers a wood bench.
- **crafting-system**: `registerStations(owner, revision, rows)` with revisions counted from 1. The spec's `updateStation` and `availability` are not in the code. Each station's `sample` function returns current `open`, `power`, `permitted` and `tip`.
- **campus-building-registry**: `resolve` for E5, E7, E3 and DWE, then `local` for coordinates and `entrances`. The fallback is `engWorld` and `earthWorld` in the current code.
- **building-access-and-locks**: `bind` for every door and shutter face, `decide`, `view`, `apply` and `subscribe`. It has no code yet. The fallback for leaves is door-handling's `world.access(read)`, where `read(key, side, actor, minute)` returns `{locked, power, reason, revision}` or nothing. It has one slot, the last caller wins, and nothing calls it today. Answer only for this item's opening keys and return nothing for all others. `world.authorize` is a different slot for the two athletics reader pads, so leave it alone. The bay reader needs its own pad kind in door-handling.
- **crowd**: milestone 2 adds the optional `crowd.guests` hook unless personal-records or recipe-discovery has already added it. `Crowd.find` adds its people before it ranks and cuts its list (43, or 26 on a phone, less reserved places). A guest's number is 9,200,000,000 plus the digits of the resident ID, bound once with `residents.alias(number, id)`, and `firstName` reads the name from `population.json`. Nobody has two bodies at once.
- **game-clock**: `ctx.clock.current()` for date and term phase, and `registerSchedule` for each place's hours. A pin changes `current()` but not `service.now()`, and a pinned clock fires no schedule events, so work out every state from `current()`.
- **relationships**: a completed orientation or counted visit is one `residents.commit` with a `fact` change, key `relationships/outcomes`, holding one `visit` outcome with `actor`, `subject`, `minute`, `receipt` and `fact`. It gives each side liking +2 and trust +1. Read each resident's revision just before the commit, and read again on `stale`.
- **uw-undergraduate-routines**: no spec or code. It needs one hook, a request for a resident to be at a place between two times. The fallback places the member while the bay is not visible.
- **employers-and-workplaces** supplies staff for the instructor, counter and hatch posts. The fallback is one fixed resident per post chosen by the same hash with `campus-maker-spaces/staff/PLACE`, from the 161 adults whose duty is `between jobs`. Everyone in `population.json` has a duty.

### Which rule decides

- This item's permission replaces makerspace-equipment's 08:00 to 22:00 fallback for bays 2 and 4, E7 and every row provided here. That item still decides whether a running job continues.
- This item decides whether a shutter should be open. building-access-and-locks, or the fallback, decides whether a face releases. No shutter exists in the physics code, so milestone 2 adds its moving collision.
- makerspace-equipment places its bay rows. This item never moves them. If a work model and a row overlap, the row wins and the model is refused.
- An event beats the term phase.

### Existing code

- `workBay` in `src/eng-foyer.ts` is called by `garage`, which `five` in `src/eng-inside.ts` calls for levels 1 and 2. Keep both calls and pass team and revision data so both draw the same state. Bay 6 is drawn on level 1 only, as now.
- Remove `prototype(m)` from bays 3 and 5 to 9 and keep it in 1, 2 and 4. Keep the two `prototypeCar` models parked in the hall and the hoist. Remove the bench robot arm and rover except in bay 8, which keeps the rover on its bench.
- Draw the personnel door on level 1 too, where it is missing today, as a real leaf. Replace the single front wall line on level 1 with separate lines for the piers, door and shutter. That line is all the collision `workBay` makes, so milestone 1 also adds side walls, rear wall, rear bench, tools and work.
- Fill the blank black sign box, 1.152 × 0.639 m at height 3.776 m.
- Take `column`, `bench`, `lathe` and `truingStand` out of `projectShop` into a shared module without changing what E7 draws. `pearl` is the only caller of `projectShop`.
- No file is deleted. Room replays keep their selectors. Keep `tests/engineering.test.mjs`, `rooms.test.mjs`, `eng-three.test.mjs`, `e3-returns.test.mjs`, `crafting-system.test.mjs` and `feature-modules.test.mjs` passing.
- The checks of makerspace-equipment, woodworking-station and crafting-system assume that everyone is permitted and bays 2 and 4 are open. They first call `grant('all')`, `shutter(2, 1)` and `shutter(4, 1)`.

## Coverage

| Place | Count | Data |
|---|---|---|
| Team bays in E5 | 9 of 9 bays in the game | `garage` |
| Student machine shop, wood shop, paint shop in E5 | 3 | `assembly.json`, inferred outlines |
| 3D print and laser room, E5 2002 | 1 | inferred outline |
| Open makerspaces: E7 1401 and WATiMake | 2 | `projectShop`, and an inferred outline |
| Project Shop in E7 | 1 | `projectShop` |
| Machine shop service hatch in E3 | 1 | `machineHatch` |

This is 17 places. E5 1101 has 16 machines: four mills, four lathes, two drill presses, two vertical band saws, a sander, a horizontal band saw, a shear and a pan brake.

Five known places have no outline in the game data and are listed in `public/assets/things/campus-maker-spaces/deferred.json`: the design centre electronics room, the two bays missing from the plan, E5 6012 and 6013, the architecture school workshop in Cambridge, and the fine arts studios in East Campus Hall. A building item's outline makes the room appear through the same `places` record. The sander in E5 1101 stands in for the Sanding Room.

## Art direction

Bays are grey painted steel, clear glass and warm bench light, with one strong team colour each on the sign edge, tool cart and tape. The chosen colours are 1 `#d9a520`, 2 `#b3262e`, 3 `#3b4a8c`, 4 `#c4622d`, 5 `#7a8a8f`, 6 `#2f8f83`, 7 `#5b3f8c`, 8 `#3c8c46`, 9 `#2c6fa6`. Signs are ivory letters `#eee8d8` on black, with the bay number 0.24 m high and the team type 0.11 m high. Use no real team names, sponsor marks or university crest.

Each machine must read by silhouette from 10 m: a mill by its tall column, a lathe by its long low bed, a cold saw by its round guard, a TIG cart by its gas bottle. Use the material library. Wear follows use: worn paint at handles and table edges, swarf 0.002 to 0.010 m long under mills and lathes, grey dust in bay 5, and scorch marks up to 0.15 m on welding tables. Late nights add up to six cups and three pizza boxes in bays with n from 1 to 7, on the bench and never in the aisle.

Room plates are 0.20 × 0.12 m at 1.50 m with number and name. Hours are on a separate 0.21 × 0.297 m sheet. There are no floating labels.

**Worst view, the bay hall.** Members are counted by crowd-rendering.

| Part | Count × triangles | Total |
|---|---|---|
| Welders | 7 × 1,800 | 12,600 |
| Screens | 7 × 200 | 1,400 |
| Saws | 7 × 1,500 | 10,500 |
| New work | 6 × 5,000 | 30,000 |
| Doors, shutters, readers, signs | 9 × 900 | 8,100 |
| This item | | 62,600 |

All counts are chosen, not measured. makerspace-equipment's spec adds 69,318 triangles in the same view and its three extra lasers with extractors 17,400, which gives 149,318 in all. E5 1101 uses at most 41,800 triangles, and the Wood and Paint Shops 15,000 together, outside the hall view.

This item uses at most 12 draw calls in any view, shadows included: opaque, painted, glass, emissive, signs, shutters, doors and screens (8), and four shadow batches. Repeated parts are instanced.

One 1,024 × 1,024 atlas with colour, normal and roughness maps takes 3 × 1.398128 = 4.194384 MB as BC7, or ASTC 4 × 4 where BC7 is missing, with mipmaps. One 1,024 × 1,024 sign map takes 1.398128 MB. The total is 5.592512 MB. The nine bay signs use 340 × 188 pixel cells, three by three. The remaining 460 rows hold 16 plates of 128 × 76 pixels in two rows and the hours sheets.

Full models are drawn to 25 m. From 25 to 60 m small bolts, cables and swarf are merged into the normal map. Beyond 60 m the bay shows its closed shape and light only. A switch must change no pixel by more than 2 levels in 255. If one does, move the distance out until it passes.

Render each new machine beside the approved Arts Quad `campus-bench` and compare edge softness, wear and texture density.

## Milestones

```json
[
  {"title": "Nine team bays with their own work and tools", "goal": "Each of the nine Engineering 5 bays shows its sign, colour, work at the right stage and its own welders, lasers and saws, solid and clear of the aisles on both levels."},
  {"title": "Readers, shutters, guests and membership", "goal": "Bay doors answer cards, members admit or refuse guests, shutters move and reverse safely, uninvited entry is noticed and three counted visits give membership."},
  {"title": "Team evenings, late nights and competitions", "goal": "Rostered members attend by date and term, weld, cut and build, work past midnight before their event and take the work away while it runs."},
  {"title": "Student machine, wood and paint shops", "goal": "The three Engineering 5 shops are furnished, staffed and open in posted hours, with the orientation, safety card, blue tag and occupancy limit working."},
  {"title": "Print rooms, open makerspaces and the machine shop hatch", "goal": "E5 2002, WATiMake, both Engineering 7 rooms and the Engineering 3 hatch run on their own hours and permissions with their machines in place."},
  {"title": "Every place audited within budget", "goal": "All 17 places and the deferred list match the data, reload and failure leave one set of everything, and budgets and reduced detail pass."}
]
```

## Acceptance checks

### Shared setup

None of these checks has been run. Poses and numbers come from the code, data and rules above, and no pose has been visited in the game. If a pose starts inside a solid object, move it by at most 0.20 m away from the object and record the change.

Milestone 1 builds `tools/things/campus-maker-spaces/probe.mjs` and `check.mjs` on the pattern of `tools/things/crafting-system`'s pair. Nothing below can be set up before its milestone. Checks run with `node tools/things/campus-maker-spaces/check.mjs N ../proofN`. The page opens local `?qa` with `window.__take` set to 138, in Chrome at 960 × 600, scale 1. The probe registers with `registerCapture('campus-maker-spaces', …)`, whose `ready` turns true when rows and models are in, loads the level, places the player and advances only with `walk.update(0.01)`. `clock(date)` pins through `clockQA(city).pin`, because replacing `Date.now` sets neither date nor phase. A pinned clock stands still, so `advance` pins again at each step. A capture-harness case instead sets `when`, with its UTC offset, and `seed`.

Milestone 1 delivers the controls `clock(date)`, `advance(seconds)`, `shutter(bay, fraction)`, `stage(bay, 1 to 4)`, `wide(position, target)`, `detail(level)` and `item(on)`. Milestone 2 adds `grant(kind)`, `card(kind)`, `member(bay, index, position)`, `draw(value)` and `body(position, size, mass)`. Milestone 3 adds `attend(bay, count)` and `job(member, name)`. Milestone 4 adds `staff(place, on)` and `crowd(place, count)`. Milestone 6 adds `fail(asset, times)`, `counts()` and `restart()`, which stops and starts the whole feature host. Unless stated, other residents are withdrawn, the weather is `Clear`, power is on, hands are empty and the player holds their own WatCard and no grant. E goes down at the stated time and up 0.10 s later.

**Normal** is the game's following camera at pitch 0.18. **Wide** is the probe's 60° camera, which does not follow the player. Positions are metres east and south.

| Name | East, south | Yaw |
|---|---|---|
| B1 to B5, in front of bays 1 to 5 | 147.587, −334.913; 150.380, −329.754; 153.174, −324.596; 155.967, −319.438; 158.761, −314.280 | −1.07443 |
| B6 to B9, in front of bays 6 to 9 | 140.416, −344.373; 143.210, −339.213; 146.004, −334.055; 148.797, −328.897 | 2.06716 |
| R2, at bay 2's reader | 151.112, −332.056 | −1.07443 |
| HW, hall west end | 144.172, −339.328 | −2.64523 |
| MS, outside E5 1101 | 162.392, −291.197 | −1.07443 |
| MI, just inside E5 1101 | 165.012, −291.820 | −1.07443 |
| WS, outside the Wood Shop | 177.047, −283.667 | −2.64523 |
| PS, at the Paint Shop window | 179.329, −286.382 | −2.64523 |
| RP, outside E5 2002, level 2 | 148.056, −346.436 | 0.49637 |
| E7, E7 1401 | 222.775, −315.143 | −2.64523 |
| WM, outside WATiMake, DWE level 3 | 175.946, −9.144 | −1.10777 |
| HM, E3 hatch, level 2 | 89.406, −191.228 | 2.03382 |

| Wide view | From, height above floor | Looking at, height |
|---|---|---|
| WH, hall | 141.885, −338.090, 2.6 m | 158.459, −312.949, 1.2 m |
| WC, hall centre | 150.693, −331.487, 2.6 m | 150.875, −312.253, 1.2 m |
| WB, bay 2 | 149.405, −326.725, 2.4 m | 154.982, −334.066, 1.1 m |
| WE, E5 1101 | 181.491, −291.419, 2.6 m | 164.942, −292.578, 0.9 m |
| WW, Wood Shop | 178.126, −282.830, 2.6 m | 176.453, −277.204, 0.9 m |
| WR, E5 2002 | 142.714, −345.589, 2.6 m | 146.840, −356.240, 0.9 m |
| W7, E7 Project Shop | 230.856, −292.453, 2.6 m | 226.530, −311.150, 0.9 m |

### Checks

1. Milestone 1, normal camera. Pin `2026-06-16T12:00:00-04:00`, set every stage to 4 and every shutter to 1, and visit B1 to B9. Each picture shows the bay's own number and team type, its work and its tools as in the tools table. No two bays show the same work except the three cars in bays 1, 2 and 4, and bay 4's car has a roll cage.
2. Milestone 1, wide view. At the same time WH shows at least four different bay colours, and WC shows the two parked cars and the hoist, which bays 7 to 9 hide from WH. No tool or work crosses a bay's front line.
3. Milestone 1, edge case. Read all solid boxes in each bay frame. All work lies in x −0.77 to 1.87, z −5.04 to −1.00, and no two boxes overlap. The clear width between the left strip and the car in bay 2 is at least 1.15 m. In bay 7 the clear width from the pod to the laser is 1.48 − 0.60 = 0.88 m. A 0.30 m radius body walks from the door to the bench in every bay. Go to the level 2 gallery at 158.033, −309.534, yaw 0.49637, the pose used by makerspace-equipment, and require the same work and stage in the bays drawn there.
4. Milestone 2, normal camera. At R2 with bay 2's shutter at 0, no member inside and `card('own')`, press E at 0.10 s. Require one refusal at 0.10 + 0.35 = 0.45 s, red until 0.45 + 0.50 = 0.95 s, two pulses and no release. Then use `grant('member', 2)` and press E at 2.00 s. Require acceptance at 2.35 s, green until 2.85 s and a release that ends at 7.35 s. Press E on the door at 3.00 s. Contact is at 3.30 s and the leaf is open at 3.78 s. In another run turn away at 0.30 s and require a `miss` at 0.45 s and no decision.
5. Milestone 2, guest. Place one member at bay 2's bench, 5.5 m from the door, not met, with liking 0. With `draw(0.59)`, press E at 0.10 s from R2. The refusal is at 0.45 s, the member looks up at 1.05 s, arrives at 1.05 + 5.5/1.20 = 5.63 s within 0.30 s, and opens the door. Repeat with `draw(0.60)` and require a refusal, because 0.60 is not below 0.60. Repeat with liking −1 and `draw(0)` and require a refusal. After admission, a bench job may start. Withdraw the member and require that a new job is not permitted while the first one finishes.
6. Milestone 2, wide view and edge case. From WB call for bay 2's shutter to open at 0 s from fraction 0. It is fully open at 3.12/0.20 = 15.6 s within 0.05 s. Close it and place a 5 kg box, 0.50 m high, under the edge. The edge touches at (3.12 − 0.50)/0.20 = 13.1 s, stops and is open again at 26.2 s. The box moves less than 0.01 m. Repeat with the player standing 1.75 m tall under it, with contact at 6.85 s, no injury and no push.
7. Milestone 2, joining and trespass. Admit the player to bay 2 and finish one job on three dates, 16, 17 and 18 June 2026. Require three `visit-counted` and one `membership-granted` event, on the third date. Two jobs on one date count once. In a separate run, walk in under the raised shutter without a grant with one member inside. Require one unauthorised entry, a reaction 0.60 s later, and after 20 s one refusal lasting 7 days. A stolen member card at the reader gives green, and the member still reacts.
8. Milestone 3, attendance. Call `attendance` and require these numbers for bays 1 to 9. The u values were calculated with the hash above.
   - `2027-05-10`: 0, 4, 0, 1, 2, 4, 4, 0, 2, total 17. Formula has n = 2 with u 0.6192, canoe n = 11 with u 0.4480, and drones n = 4 with u 0.3082.
   - `2027-05-13`: 3, away, 0, 1, 3, 4, 2, 1, 2, total 16. Formula has n = −1, canoe n = 8 with u 0.6725, and drones n = 1 with u 0.9643.
   - `2027-02-02`: 1, 2, 4, 2, 1, 0, 0, 2, 1, total 13.
   - `2027-04-20`, in exams: 0, 0, 0, 1, 0, 1, 1, 0, 0, total 3.
9. Milestone 3, normal camera at night. Pin `2027-05-11T01:30:00-04:00` and stand at B2. This is still the evening of 10 May, n = 2, which ends at 03:00. Members leave over the last 30 minutes, so all four are inside. The shutter is down because it is after 23:00, the bay is lit, and people are visible through the glass. At `03:00` the bay is dark and empty. At B8 at 01:30 the bay is dark, since its number is 0.
10. Milestone 3, wide view and edge case. From WH at `2027-05-13T20:00:00-04:00`, bay 2 has no car and shows tape marks, while bay 6 has four members. Pin 05:59 on 12 May with the player on level 1, advance 120 s and require that the car is still there. Leave the level, return and require that it is gone. At 06:00 on 17 May it is back at stage 1.
11. Milestone 3, work. Place one member in bay 2 with `job(member, 'weld')` and record WB for 30 s. Require beads of 6.0 s and pauses of 4.0 s within 0.05 s, the hood down 0.5 s before each arc, the screen standing and the light within 8% of its mean during a bead. Count changes in the light and require at most three in any one second.
12. Milestone 4, normal camera. Pin Tuesday `2027-02-02T10:00:00-05:00`, staff on, and start at MI without a safety card. Speak to the instructor and follow. Require four stops of 15 s and a card after 60 + 33.8/1.20 = 88.1 s within 2 s, provided the player stays within 6 m. Repeat, walk 7 m away at the second stop, and require that the instructor waits, gives up after 30 s and later resumes at the second stop.
13. Milestone 4, wide view. Capture WE and WW. E5 1101 shows 16 machines and two benches, and the Wood Shop shows a router, two benches, a mitre station and three support machines. From PS the paint booth can be seen through the moved glass. The player walks through all three shop doors. Every machine has at least 0.90 m clear in front of it, measured from the solid boxes.
14. Milestone 4, edge cases. For E5 1101 on Tuesday 2 February 2027, `permission` for a safety card holder is closed at 08:29, open at 08:30, closed at 12:00, open at 12:30, closed at 16:30, open at 17:00 and closed at 20:30. On Monday 1 February it is closed at 16:30 and at 17:00. On Saturday 6 February it is open at 15:29 and closed at 15:30. With `crowd('e5-1101', 30)` the player gets `full`, and after one person leaves the player enters. A stolen WatCard with a safety card is refused at the desk. Leaving works at every one of these times.
15. Milestone 5, normal camera. At RP, E7, WM and HM, pin Tuesday `2027-02-02T10:30:00-05:00`. Each place shows its plate, hours sheet and staff where the table has them. At RP the player's WatCard is enough. At WM the reason is `none` without a safety card and `safety` with one. At HM the hatch is open, and at 10:00 to 10:19 it is closed, with the blade taking 1.166/0.30 = 3.9 s.
16. Milestone 5, wide view and edge case. Capture WR and W7. E5 2002 shows 33 small and two large printers and two lasers, one marked out of service, with no overlap. On 2 February 2027 it is open at 18:59 and closed at 19:00. On 12 January 2027 it is closed all day and on 13 January it opens at 09:00. On Tuesday 11 May 2027 it closes at 17:00. Start a print at 18:55 on 2 February, advance past 19:00 and require that it continues while a new one is not permitted.
17. Milestone 6, audit. `counts()` returns 17 places as 9 bays, 3 shops, 5 others, with 7 welders, 3 bay lasers, 7 bay saws and 16 machines in E5 1101. It also prints the five deferred places. Every resident ID in the roster table exists in `population.json`, is a student and appears once (9 × 4 = 36). Pass `grant('all')` and open shutters 2 and 4, then rerun the checks of crafting-system, makerspace-equipment and, if it is built, woodworking-station, and require the same results as before this item.
18. Milestone 6, failure. Fail the welder model twice and require solid grey shapes, tries after 2 s and 8 s, and then the real model. Call `restart()` twice during loading and require one set of stations, readers, schedules and bodies, and that the late first load changes nothing. Save with one membership, one safety card and one refusal, reload and require all three. Throw inside this feature's `update` and require it alone to be released, with makerspace-equipment's bays and hours still working.
19. Milestone 6, performance. At HW on `2027-05-10T20:00:00-04:00`, all shutters open and all work at stage 4, capture `walk.info` with `item(true)` and with `item(false)` in the same view. `item(false)` hides only what this item draws and leaves the makerspace-equipment rows visible. The difference is at most 62,600 triangles and 12 draw calls. `walk.info` has a texture count but no bytes, so add up the mipmap sizes of this item's loaded textures and require at most 5.592512 MB. These limits are chosen. Nothing was measured, so the builder first records today's hall at HW. On Ralph render 600 frames each way after 120 warm-up frames, with members withdrawn. The median frame time rises by at most 2.0 ms, chosen as about one eighth of a 16.7 ms frame.
20. Milestone 6, normal camera and reduced detail. Stand at HW and look along the hall. For each switching distance, 25 m and 60 m, use `wide` at exactly that distance from a mill, a welder and bay 9 in a clear test room with fixed light, and capture `detail('full')` and `detail('reduced')`. No pixel differs by more than 2 levels in 255 in any colour channel.

## Out of scope

- `comp-design-teams`: recruiting, competitions, results and team money.
- `student-design-team-vehicles`: finished vehicles that drive or fly.
- `metalworking-station`: the player's welding, milling, turning and metal sawing, and E3 orders.
- The machine and craft items: how machines work and what they make. Guns and gun parts cannot be made anywhere.
- `building-access-and-locks` and `door-handling`: lock and door mechanics.
- The four building items: the rest of those buildings, and corrected outlines.
- `innovation-arena`: 280 Joseph Street. `teaching-lab-kit`: course laboratories.
- `job-security-guard`: patrols and what follows a report.
- The five deferred places, until their building items supply outlines.
