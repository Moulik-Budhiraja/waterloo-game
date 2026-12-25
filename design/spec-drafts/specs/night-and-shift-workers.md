# Night shifts and shift workers

## Summary

At 02:00 a guard's flashlight moves along a dark office wall, three storeys are lit because cleaners are at work in them, and one clerk sweeps under white store light. At 04:00 a baker's back room comes on. This item gives those people their work: rounds, cleaning runs, counter tasks, baking and care rounds, on the 7–3, 3–11 and 11–7 crews that keep a site running. It also runs the change of crew at 07:00, 15:00 and 23:00. It reads employers, jobs and hours from the systems that own them, and it never adds people to make a street look busy.

## References

Values marked **chosen** are design choices, not measurements. No timing comes from footage, because this computer could not play video. Someone with the running game must compare the motions with dated footage.

- [GTA V scenario list](https://pastebin.com/wSXf3B6b), 9 July 2015, read 24 December 2026. It contains `WORLD_HUMAN_GUARD_PATROL`, `WORLD_HUMAN_GUARD_STAND`, `WORLD_HUMAN_SECURITY_SHINE_TORCH`, `WORLD_HUMAN_JANITOR` and `WORLD_HUMAN_MAID_CLEAN`. Take the separate roles, and give each one a real shift and place.
- [A day in the life of a Red Dead Redemption 2 NPC](https://rockstarintel.com/a-day-in-the-life-of-a-red-dead-redemption-2-npc/), undated, read as a search summary. Take the rule that a worker can be followed from home to work and back.
- [Commissionaires, security guard, Kitchener region](https://commissionaires.ca/en/jobs/ft-pt-security-guard-kitchener-region-kitchener-waterloo-guelph-cambridge-2025-10/), October 2025 by its address, read as a search summary because the posting is gone. Shifts of 0700–1500, 1500–2300 and 2300–0700 are the local evidence for the three crews.
- [NFPA 601, 2000 edition](https://previewnorm.com/nfpa/NFPA%20601-2000%20PDF.pdf), read as a search summary. Rounds are hourly or as assigned while a site is closed, and the first round starts within 30 minutes after work ends. Take both. It is a United States standard, not an Ontario rule.
- [Guard tour patrol system](https://en.wikipedia.org/wiki/Guard_tour_patrol_system), undated. Take the tag that records each checkpoint.
- [Ontario requirements for security guards](https://www.ontario.ca/page/requirements-security-guards-and-private-investigators), read as a search summary. The back of the outer garment says SECURITY in letters at least 10 cm high, and the chest in letters at least 1.5 cm high. Navy or black collared shirts and striped trousers are not allowed. Take these for the guard's look.
- [UW Custodial Services](https://uwaterloo.ca/plant-operations/services/campus-services/custodial-services), read 24 December 2026. It works "primarily Monday to Friday, from 6:00 p.m. to 6:00 a.m."
- [ISSA 612 cleaning rates](https://os.xiri.ai/blog/issa-612-cleaning-rates-explained), a secondary page. About 4,200 square feet an hour is 390 m². [window-light-at-night](window-light-at-night.md) uses the same rate.
- [COBS bakers' day](https://www.cobsbread.com/blogs/blogs/the-cobs-difference), 1 October 2024. Bakers start between midnight and 04:00.
- [Ontario Long-Term Care Staffing Study](https://www.ontario.ca/page/long-term-care-staffing-study), 2020 publication, read as a search summary. Night cover can be as thin as one support worker to 32 residents. A registered nurse must be on duty at all times. Take both.
- [Statistics Canada, Evening work, 2022](https://www150.statcan.gc.ca/n1/pub/14-28-0001/2023001/article/00006-eng.htm), read as a search summary. In April 2022, 1.7% of workers aged 15 to 69 usually worked a regular night shift and 4.8% a regular evening shift. Compare the city audit with it.
- Local hours come from search listings read on 24 December 2026. They show round-the-clock service at Petro-Canada, 360 Phillip Street, and at Shell, 55 Northfield Drive West and 366 Victoria Street North, Kitchener. [business-hours-and-staffing](business-hours-and-staffing.md) must confirm them.

Local evidence comes from [crowd.ts](../../src/crowd.ts), [city-retail-plan.ts](../../src/city-retail-plan.ts), [night-light-rendering](../../src/things/night-light-rendering/) and [resident-model](../../src/things/resident-model/index.ts).

## Player experience

I walk up Phillip Street at 02:00. Most of the office on Columbia Street is dark, but three of its four floors are lit. Someone is cleaning there. A small white light comes around the corner, dips to the ground, climbs a door, rests on the handle and moves on. The guard behind it has SECURITY across the back.

If I stand in the open, the light finds me. The guard lowers it from my face and asks if everything is all right. If I wait behind the corner, the light passes. Tonight's 01:29 round is not at 01:29 tomorrow, so I have to watch.

Across the road the station clerk is sweeping. I open the door and the clerk looks up and walks to the till. At 04:00 a back room lights up behind a dark bakery front, and by 07:00 the shelves are full. At 06:57 a day guard walks up. I can follow the night guard home and later see the blinds stay shut until the afternoon.

In the good version:

- Every moving light has a hand, a body and a route behind it.
- Two guards are never in step.
- Lit storeys change through the night as the cleaning moves.
- Quiet streets stay quiet.
- Disturbing one person has a consequence that others can notice.

The bad version has guards who never look, a beam through walls, full bakery shelves at 04:05, a clerk frozen at the till, crews who vanish at 07:00 or extra walkers added to fill a street.

## Behaviour and numbers

### Shifts

The employer decides each person's shift. This item only turns it into work. These patterns follow [job-catalogue](job-catalogue.md).

| Work | Crew hours | Source |
|---|---|---|
| Guard, overnight cleaner, overnight clerk, station attendant | 07:00–15:00, 15:00–23:00, 23:00–07:00 | job-catalogue |
| Care home support workers and care home cleaners | The same three crews | Chosen from the wishlist request, sent as a template override |
| Hospital clinical staff and care home nurses | 07:00–19:00 and 19:00–07:00 | job-catalogue |
| Baker | Opening minus 180 minutes, for 8 hours. This is 04:00–12:00 for a 07:00 opening | [cafe-and-bakery-interiors](cafe-and-bakery-interiors.md) |

Time below is elapsed time from the start of the shift, so clock changes need no special rule. The 23:00–07:00 shift lasts 480 minutes on most nights, 420 on the night of 7 March 2026 and 540 on the night of 31 October 2026. A shift keeps the date on which it starts.

**Arrival.** A worker reaches the site `n(11)` minutes early, 0 to 10, chosen. The post changes hands exactly at the shift start. The outgoing worker leaves 5 minutes later, chosen, after a short talk at the post. The planner adds the journey before and after.

**No relief.** If nobody has arrived, the outgoing worker stays for at most 60 more minutes, chosen, and Employers receives one relief request. After that the worker leaves and the post is uncovered. BusinessHours then closes a store that has nobody. Cleaners and bakers hold no post: they leave at the shift end and take their break without relief. A care home nurse never leaves an uncovered post, because a nurse must always be there. That worker stays until relief is confirmed.

**Break.** An 8-hour shift has one 30-minute break from 240 minutes. For a guard, clerk, attendant or care worker it needs confirmed relief. A lone clerk or attendant with no relief takes no break, and all 480 minutes are paid. Where several care workers share a home, number them from 0 in key order. Worker `i` starts the break at 240 + 30 × (i mod 6) minutes, so breaks run from 03:00 to 06:00 and never empty a floor. This moves the catalogue's start later but never earlier. Twelve-hour breaks stay as the catalogue gives them, at 4 and 9 hours.

### Draws

A draw is the first value of `geo.random` seeded with `seed(JSON.stringify([worldSeed, key, date, 'night', slot, purpose]))`. `seed` is exported by `src/things/resident-model/index.ts` and the default world seed is the number 1. `key` is the resident ID, or `block-` and the block number for a site. `slot` is a number: the round, the clerk's block, or 0. The purposes are `arrive`, `start`, `turn`, `task`, `length` and `crew`. The word `'habit'` replaces the date for a stable property. `n(k)` means `floor(draw × k)`. The same shift gives the same night in every order of loading.

### Guard rounds

One guard covers one site. A site proposes a guard post when its gross floor area is at least 5,000 m², chosen as the size where one person can no longer watch the building from its entrance. Employers accepts or replaces the proposal, and evidence about a real site always wins.

**When.** A shift of L minutes has `floor(L ÷ 60)` rounds, which is 8, 7 or 9 for 480, 420 and 540 minutes. Round `k` counts from 0 and starts at `20 + 60k + j` minutes. Here `j` is `n(21)`, purpose `start`, but `n(11)` for the first and last round. The first round starts from 23:20 to 23:30, within the 30 minutes of the reference. A round that would start from 240 up to but not including 275 minutes starts at 275, which leaves 5 minutes after the break. The 20-minute spread is chosen so that a player must watch.

**Length.** A planned round lasts at most 20 minutes, chosen. With four checkpoints and 20 s of stops, that allows (1,200 − 20) × 1.10 = 1,298 m, counting the detours to doors. A longer route is divided into parts of nearly equal length and the parts take turns. The latest round before the break starts at 220 minutes and ends by 240. The last round starts by 450 and ends by 470.

**Where.** Checkpoints are, in order of value, public doors, staff doors, loading doors and the middle of any side without a door. A site has 3 to 12, chosen. The guard walks the outer path 2.0 m from the wall. `door-handling` accepts a handle within 1.2 m and prefers to stand 0.42 m out from it, so a door check leaves the path for 1.58 m each way. The direction is clockwise seen from above if the draw with purpose `turn` is below 0.5, and otherwise it is reversed. Every round starts and ends at the main door.

**How.** The guard walks at 1.10 m/s, chosen to be slower than the normal 1.28 m/s because the person is looking around. Navigation walks at 1.33 m/s unless its request gives a `pace`, so always give one. All values in this table are chosen.

| Door check, 4.0 s | Time | Look only, 6.0 s | Time |
|---|---|---|---|
| Stop, light on the handle | 0.4 s | Stop, light on the wall | 0.4 s |
| Free hand touches the handle | 0.9 s | Sweep left by 25° complete | 1.9 s |
| Pull ends, tag read | 1.3 s | Sweep right by 25° complete | 4.4 s |
| Hand is back | 1.9 s | Light forward, tag read | 5.4 s |
| Short look left and right ends | 3.8 s | Turn complete | 5.9 s |
| Walk on | 4.0 s | Walk on | 6.0 s |

The visit is recorded when the tag is read. An interruption before that restarts the check afterwards. After that, the visit counts. A door that opens when pulled is an `unlocked` finding. The guard shines the light in for 5 s, closes the door, and reports it. The door owner decides whether it is locked again.

**Real doors today.** `DoorWorld.request` answers only for doors bound to it, and ordinary building doors are not bound. They are drawn by `src/buildings.ts` and swing for the player, never for a resident. Until `building-access-hours` or another owner binds a site's doors, a real site uses look-only checks at its doors and `audit` lists the missing binding. Door checks run on fixture doors. A locked door answers `refused` with the reason `unavailable`, which counts as a good check.

**Between rounds** the guard is at the site's desk or office. If the building has no such room, the guard stands beside the main door, 0.6 m to one side and facing out.

### The flashlight

Use the light values of [electronics-bench](electronics-bench.md): 700 cd, full strength inside 8° and nothing outside 14°, range 30 m, 5,000 K. The [held-item-use](held-item-use.md) switch times apply. The beam appears 0.20 s after the arm starts and is settled at 0.40 s. Going off, it is dark at 0.10 s and the arm is back at 0.30 s.

- The lamp is 1.25 m above the ground and 0.35 m ahead of the body's centre, both chosen. The night lights treat each drawn person as a cylinder of 0.21 m radius that blocks light, so a lamp inside that radius would be dark. While walking it aims at the ground 6 m ahead, so it points down by atan(1.25 ÷ 6) = 0.205 rad.
- The night lights use A = (1 − (d/30)⁴) ÷ d². At that point d = √(36 + 1.5625) = 6.129 m. Light square to the beam is 700 × 0.99826 ÷ 37.5625 = 18.60 lux. On flat ground it is 18.60 × 1.25 ÷ 6.129 = 3.79 lux.
- On a wall straight ahead at 6 m it is 700 × 0.9984 ÷ 36 = 19.41 lux.
- While walking the light swings 12° each way with a period of 3.2 s, plus the motion of the hand. The phase comes from the person's draw, so two guards differ. Both values are chosen.
- **How it moves.** `patch` from `register(owner)` repacks every fixed light, so it must not run each frame. Moving lights use the batch that `collect().refresh()` in `src/things/night-light-rendering/live.ts` sends to `host.motion`. That batch is replaced whole each time and has no outside entry today. Milestone 1 adds `beams(owner, read)` there, which appends this item's rows. A row is a spot with `inferred: true`, angles in degrees, a `key`, `level`, `world: 'waterloo'` and `evidence`. Check each row first, because one invalid row stops every moving light for that pass.
- It goes on when the existing light 4 m ahead, without its own beam, is below 5 lux, and off when that light is above 15 lux for 2 s. `at().lux` adds all lights, so subtract the beam's own part, found with `resolve` in `photometry.ts`. These values are chosen. Indoors, a lit corridor leaves it off.
- The guard's body, walls, floors and closed solid doors stop the beam. Clear glass passes 0.8.
- The night's use is 8 rounds of 184.8 s at Columbia Place. At 300 mA that is 8 × 184.8 ÷ 3,600 × 300 = 123 mAh from 2,000 mAh. The longest case is 9 × 20 = 180 minutes and 900 mAh. A battery is replaced on arrival when it holds less than 1,000 mAh, so it never runs out in one shift. A stolen or broken light does end its use.

A beam exists only while its holder has a drawn body. If the body budget refuses the guard, both are absent.

### Bodies

A body is drawn, and can be talked to, only when it is in `crowd.selected`, which needs a numeric city ID. Most residents have none. Before a worker's body first appears:

1. Take an unused number and call `residents.alias(number, person)`. Then `resolve('city', number)` finds the person. One person has one body.
2. Outdoors, use Navigation's `plan` and `guide`, which write `crowd.guidance`. Never write the same number there yourself. Release it on arrival.
3. Expect the crowd to refuse it. Entries within 107 m, 78 m on a phone or 29 m from indoors compete for 43 bodies, or 26 on a phone, less those reserved.

`guidance` holds only a position, facing, phase and moving state, and the body gets the action `walk`. It has no arm pose, prop or clothing. Milestone 1 adds a `duty(number, pose)` hook in `src/crowd.ts` for these. `crowd.hold` does not pause a guided body, so the guard's own steps must stop while `hold` is that number. An encounter or a fall takes the body from Navigation, which cancels the route.

Bodies in rooms are drawn only for loaded rooms, near the player's own height and within 39 m for a shop. From the street, light is therefore the only sign of cleaners on upper floors.

### Overnight cleaners

**Who cleans at night.** `window-light-at-night` already infers evening cleaning from 18:00 for offices. That stays the default. Its spec has no way to switch the evening team off for one building, so milestone 2 adds an `except(owner, building)` hook there. A site of at least 5,000 m² is proposed for overnight cleaning when its habit draw, purpose `crew`, is below 0.25, chosen. Marsland Centre, that spec's worked example, stays on the evening rule. No site has both. Campus belongs to `campus-operations-staff`.

**How many.** One person cleans 390 m² an hour. From 480 minutes subtract 30 for the break and 15 at each end for the cart, both chosen. That leaves 420 minutes, 7 hours and 2,730 m². The crew is `ceil(gross area ÷ 2,730)`. Areas of 0, 2,730 and 2,731 m² give 0, 1 and 2 people.

**Order.** Each storey is split across its long side into two zones, west before east, or north before south when the long side runs north to south. List the zones from the top storey down and divide them into contiguous runs, one per cleaner, with longer runs first. Each cleaner starts the first zone at 15 minutes.

**Light.** Work zones and light zones differ. `window-light-at-night` gives an office storey ceil(storey area ÷ 1,500) light zones, so one light zone can hold several work zones. Claim the light zone at level 100 while any work zone in it is being cleaned. It goes dark 20 minutes after the last cleaner leaves, the same as in the evening rule. Leaving for a break does not end a zone.

Call `claim(owner)` once and keep its handle. Change one light zone per `patch`, because a conflict or an unknown storey throws a `RangeError` that refuses the whole change. Catch it, leave that light alone, and continue the work. If the answer is `stale`, take the revision it returns, work the row out again and send it. Its storeys count from 0 at the ground, while the table below counts from 1.

**Worked example, Columbia Place** (block 170098021, 140 Columbia Street West, 4 storeys). The outline is 1,399.13 m², so the gross area is 5,596.5 m². That needs ceil(2.05) = 3 cleaners. A zone is 699.56 m² and takes 107.6 minutes. There are 8 zones in runs of 3, 3 and 2.

| Cleaner | 23:15–01:03 | 01:03–02:50 | 02:50–05:08, with the break 03:00–03:30 |
|---|---|---|---|
| A | 4 west | 4 east | 3 west |
| B | 3 east | 2 west | 2 east |
| C | 1 west | 1 east | Lobby and washrooms, no window claim |

A storey of 1,399 m² is one light zone, so each storey is lit as a whole:

| Storey | Lit |
|---|---|
| 4 | 23:15–03:10 |
| 3 | 23:15–01:23 and 02:50–05:28 |
| 2 | 01:03–05:28 |
| 1 | 23:15–03:10 |

At 02:00 storeys 4, 2 and 1 are lit and storey 3 is dark. The last claimed light goes out at 05:28.

**What the cleaner does.** In each zone, 35% of the time is bins and wiping, 50% vacuuming and 15% mopping, in that order, chosen. For 107.6 minutes that is 37.7, 53.8 and 16.1. The clips are `wipe-surface`, `vacuum-floor` and `mop-floor` from [everyday-motion-library](everyday-motion-library.md). The cart stays within 6 m. A wet floor sign stands at each mopped area until 15 minutes after mopping, chosen.

### Store clerks and station attendants

A store or station that BusinessHours calls open past 23:00 has one overnight clerk unless its roster says otherwise. From 15 minutes after the start until 15 minutes before the end the clerk works in blocks. Each block has a task draw and a length of 6 + `n(9)` minutes, 6 to 14. The shares are restocking 35%, sweeping 20%, wiping 20% and waiting at the till 25%. All are chosen. The same task twice in a row reads as one longer block.

**A customer.** [convenience-store-interiors](convenience-store-interiors.md) sets the rule and this item keeps it. The clerk looks at the door 0.40 s after the bell, or the chime in a chain store such as Shell Select, and then walks to the till at 1.33 m/s. Quiet tasks stay within 6 m of route from the till, so the clerk is there by 0.40 + 6 ÷ 1.33 = 4.91 s, inside that spec's 5 s. When the last customer has gone, the clerk returns after 5 s, chosen, to whichever block the clock is now in. A missed block is not made up.

**Station attendant.** This is the same work plus a forecourt check at 45, 225 and 405 minutes, which is 23:45, 02:45 and 05:45. It lasts 4 minutes, chosen: look at each pump, fill one squeegee bucket and take out one bag. It starts only when no customer is inside or at a pump, and it is skipped after waiting 20 minutes. The store door stays in sight. If a customer goes in, the attendant returns at 1.33 m/s. The forecourt is farther than 6 m, so the 5 s rule does not apply during this check.

### Bakers

Times are minutes after arrival. The clock column is for a 07:00 opening. The steps are chosen inside the café item's fixed 180 minutes.

| Minutes | Clock | Work | What a person outside sees |
|---|---|---|---|
| 0–10 | 04:00 | Back room light on, apron, hands washed | One lit room at the back, a dark front |
| 10–30 | 04:10 | Mixing | A body moving at the bench |
| 30–100 | 04:30 | Dividing and shaping | The same person with trays |
| 100–150 | 05:40 | Loading and emptying the oven | Oven light as its door opens |
| 150–180 | 06:30 | Loaves to the front racks | A person walks out with trays |
| 180 | 07:00 | Opens | A full rack |

One bread rack has 30 places. The baker makes 5 trips, one every 6 minutes from 06:30, with 6 loaves each. One loaf is placed per minute, so the rack shows 0 at 06:30, 15 at 06:45 and 30 at 07:00. The café item owns the count, and each placement here is its event. If the baker is stopped, placing stops, and the shop opens with what is on the rack. If the baker is late by `m` minutes, the oven and rack steps move by `m` and the opening does not.

**Which shops.** This applies to a branch whose café plan has a bread rack. O.Hime Bakery is known for cakes: its plan has no bread rack, and its room today has no back room. It gets neither from this item. Checks 11 to 13 use its shell with fixtures only. Shop ceiling lights are part of the room mesh and I found no switch for one shop, so a dark front needs the lighting that `cafe-and-bakery-interiors` builds, or the stage's own lights.

A bakery that opens at 11:00 starts at 08:00 and shows nothing at 04:00. Do not move real hours to make the scene appear.

### Hospitals and care homes

**Care homes.** The night crew is `ceil(residents ÷ 32)` support workers and at least one registered nurse. For 1, 32, 33, 128 and 256 residents that is 1, 1, 2, 4 and 8 support workers. A home with a real staffing plan uses that instead. Rounds start at 00:00, 02:00, 04:00 and 06:00, chosen. Each room takes 45 s: the door opens a third of the way, the worker looks and listens, goes in if there is a call, and closes the door quietly. For 32 rooms at 4 m apart one round takes 32 × 45 + 31 × 4 ÷ 1.28 = 1,537 s, or 25.6 minutes. A worker on break is replaced by the others, whose runs grow. Corridor lights are at 35% from 22:00 to 06:00, chosen. A small light is used in bedrooms, never the guard's beam.

**Hospitals.** Midtown, Queen's Boulevard and Chicopee never close. This item supplies the crew frame: clinical handover at 07:00 and 19:00, and cleaning, portering and security crews at 07:00, 15:00 and 23:00. `hospital-staff-routines` supplies the ward tasks.

**A handover** needs both people at the post. It lasts 5 minutes. For nursing, a list of rooms passes to the new worker and the old one can answer about them until leaving.

### When the player gets involved

- **Seen by a guard.** [perception](perception.md) decides, and this item adds no rule of its own. Call `probe` with the guard's eye pose and a sample of the person. Sight reaches 55° to each side and 45° up or down. A moving person is noticed within `4 + 36q` metres and a still one, by appearance, within `20q`. Here `q` is light × visibility × weather × glass, and light is lux ÷ 20, at most 1. With only the beam, square on the person in clear air, a moving person is noticed up to 12.2 m, at 4.56 lux, and a still one up to 8.9 m. Movement within 4 m is noticed even in the dark. Street lamps extend all of these. When perception reports sound, the guard turns the light toward it first. A walking step carries 6 m and a run 12 m.
- **The meeting.** The guard stops 0.6 s later, holds the light on the person for 1.0 s, lowers it by 0.3 rad out of the eyes, and says one line such as "Evening. Everything all right?" The guard waits 5 s and continues if nothing happens. The same guard does not repeat this with the same person for 10 minutes. All are chosen. The player keeps control all the time.
- **After that**, trespass, orders, detention and calls to police belong to `private-security-and-bouncers`. This item supplies the guard's position, what was noticed, and when the next visit was due.
- **Missed visits.** A round has a planned end. If it is still not complete 15 minutes later, chosen, `overdue` is sent once with the last tag and its time.- **Talk.** `topic` returns only true facts, for example the current task, when the shift ends or that the cleaners are on the second floor. Fear and trust can keep a guard from telling a stranger. `talk` in `src/connections.ts` has fixed choices and no hook, and works only with a person in `crowd.selected`. Milestone 6 adds one: "What are you up to?" asks `topic` first when the person is on duty. Do not send these facts through gossip, which today records only a shove at the university station.
- **At home.** The planner starts sleep 30 minutes after the worker gets home. This item adds nothing except `asleepByDay`, which lets window-life and neighbours keep blinds closed.

## States and edge cases

| State | Starts | Ends |
|---|---|---|
| `due` | The planner accepts the shift | Departure, or an absence |
| `arriving` | Departure from home | Confirmed arrival |
| `handover` | Both people at the post | 5 minutes, or the incoming person begins alone |
| `working` | A task has its place and body | The next task, a customer or an interruption |
| `break` | Relief is confirmed | Exactly 30 minutes, or an emergency |
| `held` | Shift end without relief | Relief, or 60 minutes |
| `disrupted` | Injury, threat, fire, power cut | The owner of that event releases the person |
| `leaving` | Handover complete | Home, or the next planned place |

- **Appearing.** A body may appear only out of the player's sight or at least 60 m away, and always at least 40 m away. If it cannot, move the start back along the route.
- **Blocked path.** The guard goes around an obstacle by at most 6 m. If that fails for 10 s, the checkpoint is recorded as `blocked` and the round continues. A blocked wall never lets the hand or light through.
- **Player in the way.** Wait 1 m away for 5 s, then go around. Bodies never overlap.
- **Hit, shoved or threatened.** The physics and reaction owners take the body at once. The flashlight drops through the flights of `held-props-and-grips`, which follow and save a dropped unit. This item keeps its beam on at that unit's real position, and it can be picked up. The task stops on that frame. After release within 10 minutes the person resumes at the last finished step. Later than that, or when injured, the person leaves the shift and one relief request is sent.
- **Death.** The person is never replaced by the same body. The post is vacant until Employers fills it.
- **Break-in while the guard is away.** Nothing is known until the guard sees or hears it or tries the door.
- **Power cut.** The game has no power signal today. A later owner sends one with `connect(owner, {power})`, and the test control `power(on)` stands in for it. Window claims end, vacuums stop and the store follows BusinessHours. Guards continue with flashlights. Care rounds continue. The oven stops, and its load is lost if the outage lasts more than 10 minutes, chosen.
- **Weather.** At a wind chill of −27 or below, or while the environment's `storm` value is true, rounds stop only at doors. Both limits are chosen. Work out the wind chill from the environment's `celsius` and `wind`, because it gives no felt temperature and no distance to lightning. The walk stays the same. In rain the guard wears the hood up, if the uniform has one.
- **Closed early or a holiday.** The dated BusinessHours answer wins. A closed office still has its guard, a closed store has no clerk, and cleaners come only if the roster says so.
- **Skipping time.** Jumping from 22:00 to 08:00 creates each round, zone and handover once, without bodies or sounds. The result equals playing through the night without disturbance.
- **Unloading.** A guard who goes out of the loaded area continues by the clock. On return the position follows from the time in the round.
- **Late results.** Each async answer carries the shift revision. An old one is dropped and releases only what it had claimed.
- **Stop and restart.** Stopping the feature disposes its light, window and place claims, and returns people to the planner. Stopping twice is harmless. The feature host cannot stop one feature by itself, so checks use this item's own `stop()` and `start()`.
- **Failure at startup.** An error in any feature's `setup` stops every feature and the map. `setup` must catch its own errors in optional parts, log them once and run without those parts. An error in `update` removes this item and everything that depends on it.
- **Saving.** Keep one version 1 record with only exceptions: interrupted tasks, blocked or missed visits, held shifts, meetings and dropped lights. Use the host's `version`, `accepts` and `save`, and call `ctx.checkpoint()` after a change. Keep it for 14 days. Everything else is calculated again.

## Interfaces

### Provided

The service is `ShiftWork`. The code goes in `src/things/night-and-shift-workers/`, and the feature is listed in `src/things/feature-modules/catalog.ts`.

```ts
type Work='guard'|'clean'|'clerk'|'station'|'bake'|'care'|'nurse'|`${string}:${string}`
type Step={id:string;kind:string;start:number;end:number;place:string;zone?:string}
type Shift={person:string;date:string;site:string;work:Work;start:number;end:number;
 steps:Step[];revision:number}
interface ShiftWork{
 shift(person:string,date:string):Shift|{unavailable:string}
 state(person:string,instant:number):{state:string;step?:Step;confirmed:boolean}
 rounds(site:string,date:string):{person:string;start:number;end:number;turn:'cw'|'ccw';
  visits:{place:string;at:number;result?:'read'|'blocked'|'missed'|'unlocked'}[]}[]
 onDuty(site:string,instant:number):{person:string;work:Work;state:string;confirmed:boolean}[]
 handover(site:string,after:number):{at:number;out:string[];in:string[]}|undefined
 topic(person:string,instant:number):{now:string;until?:number;place?:string}
 asleepByDay(person:string,date:string):{start:number;end:number}|undefined
 register(owner:string,work:Work,provider:{steps(shift:Shift):Step[]}):()=>void
 connect(owner:string,adapter:{takes?(shift:Shift):boolean;power?(site:string):boolean}):()=>void
 on(event:'arrived'|'visited'|'noticed'|'overdue'|'zone'|'handover'|'held'|'left',f:(e:object)=>void):()=>void
 audit(city?:string):object
 stats():{shifts:number;beams:number;claims:number;updateMs:number;frames:number;
  slowest?:{owner:string;ms:number}}
}
```

`start`, `end` and `at` are UTC milliseconds. An event has a stable key of person, shift date, step and revision and is sent once. Listeners run after the update that caused the event, at most 1 ms a frame, chosen. An error in one is logged and does not stop the others, and `stats` names the slowest. `register` adds a kind of work with its own steps, named `owner:kind`, such as `hospital-staff-routines:porter`. An unknown work, event or adapter key throws a `RangeError`. `connect` lets a more specific owner take over people, and it returns a function that gives them back. A second owner for the same work at the same site throws a `RangeError`.

| Later item | Hook |
|---|---|
| `hospital-staff-routines` | `register` for ward, porter, kitchen, cleaning and security steps. `handover`, `onDuty` and the staggered break rule at all three hospitals |
| `health-care-workers`, `retirement-and-care-homes` | `connect` for care homes with real staffing. The room round stays as the fallback |
| `private-security-and-bouncers`, `job-security-guard` | `rounds`, `noticed`, `overdue` and `visited`. A player guard uses the same tags and the same record |
| `campus-operations-staff` | `register` for campus cleaning and rounds, with its own 18:00–06:00 hours |
| `retail-workers`, `job-gas-station-attendant`, `job-bakery`, `job-house-cleaner` | `connect`, or the steps of `clerk`, `station`, `bake` and `clean` |
| `manufacturing-and-warehouse-workers` | `register` with the three crews, `handover` and `held` |
| `crime-store-robbery` and the break-in items | `onDuty` and `rounds`. The player learns them only by watching or from a person |
| `night-soundscape`, `security-cameras` | `on` for vacuum, footsteps and visits, and `state` |

### Used

Only the rows marked built exist in code today. The others are specs, and `handheld-light` and `work-uniforms` have no spec yet. Each milestone's test stage supplies fixtures for what is missing.

| Dependency | Use | If it is missing |
|---|---|---|
| [daily-routine-planner](daily-routine-planner.md) | `Routines.register` for duty steps, `depart`, `progress`, `interrupt`, `completion`, relief receipts | Declared dependency, needed first |
| [job-catalogue](job-catalogue.md) | `forRoutine`, `at`, `templates` and breaks | Declared dependency, needed first |
| [employers-and-workplaces](employers-and-workplaces.md) | `roster`, `assignments`, `nextChange`, and arrival, break, relief, absence and departure operations | Declared dependency, needed first |
| `night-light-rendering`, built | The new `beams` hook, `at`, and `resolve` from `photometry.ts` | Always present |
| `resident-model`, built | `alias`, `resolve`, `seed` | Always present |
| `navigation`, built | `plan` and `guide` for walks | Always present |
| `game-clock`, built | `now`, `subscribe` and the skip events | Always present |
| `environment-state`, built | `celsius`, `wind`, `storm` | Always present |
| `held-props-and-grips`, built | Grips, and flights for a dropped light | Always present |
| `door-handling`, built | `DoorWorld.request` for bound doors | Always present. An unbound door gets a look |
| `window-light-at-night` | `claim`, then `patch` for zones, and the new `except` | The facade keeps its existing windows and `audit` lists the site |
| `business-hours-and-staffing` | `roster`, `status`, `windows`, `subscribe`, stations | Only test stages open at night |
| `everyday-motion-library` | `wipe-surface`, `vacuum-floor`, `mop-floor`, `sweep-floor` | The built `study` pose with different phases at a work surface. No floor cleaning is shown |
| `handheld-light` | The shared flashlight item and its switch | The small flashlight model below and the switch times above |
| `cafe-and-bakery-interiors` | `station(branch, 'bake')`, `station(branch, 'bread')` and the stock event | The baker is abstract and the back light stays off |
| `convenience-store-interiors` | `staff.go`, `staff.look` and the bell or chime. Both calls return false for a clerk who is not drawn | The clerk stays at the till as today |
| `office-interiors-generator`, `retirement-and-care-homes`, `hospital-wards-and-visiting` | Rooms, doors and posts | Abstract people. Office windows still show the work |
| `work-uniforms` | Guard, cleaner, baker and care clothes | Existing outfits with the lettering below, and no navy collared shirt for guards |
| `perception`, built | `probe` for sight, and sound facts | Always present |
| `smart-object-actions` | Claims on carts, desks and sinks | One claim list held by this item |

List only features that are really registered in `requires`. An unknown ID there stops the whole game. Later owners join through `connect`.

**Who decides.** Employers decides who works, where and when. BusinessHours decides if a business is open. The planner decides if a duty happens and what comes before it. This item decides the steps inside the shift. A reaction or safety event beats all of them.

This item claims by kind of work and not by hour, so a night office worker stays with [office-workers-routines](office-workers-routines.md).

### Existing code

- **Keep** `public/assets/population.json` and `src/neighbours.ts`. Read shifts and never write them.
- **Keep** the fixed campus people in `src/crowd.ts` and the counter clerks as they are until a real roster exists for that shop. Today the clerk in Shell Select stands at the till at every hour. When a roster takes over, use that same body and number and never add a second clerk.
- **Keep** `src/things/door-handling/`. Use its reach for the door check and its lock for the answer. Do not make a second door state.
- **Change** `src/crowd.ts` by the `duty` hook for arm pose, held item and clothing. Movement goes through Navigation. `convenience-store-interiors` adds `staff.go`. If this item is built first, it adds the same call there.
- **Change** `src/things/night-light-rendering/live.ts` by the `beams` hook, and `src/connections.ts` by the `topic` hook in `talk`.
- **Change** `src/things/feature-modules/catalog.ts` by one entry, and `src/main.ts` by one getter for the test controls.
- **Replace and delete** nothing. With no worker on duty the hooks must change nothing, so existing saves, tests and replays stay valid.

## Coverage

The item covers every rostered night post in Waterloo and Kitchener. The counts here come from scripts that I ran on 24 December 2026 over the current data.

- `population.json` has 2,493 people, and 1,200 have shifts. Of these, 307 work 22:00–06:00: 61 shop, 48 driver, 29 remote support, 82 kitchen and 87 office. That is 25.6% of shifts, compared with 1.7% of real workers, so add no more night residents. New night posts go to residents who already have a suitable shift.
- No resident has a guard, cleaner, baker, nurse or attendant duty today. Only the 61 shop workers match a kind of work here, and none has a mapped shop. They count as `waiting` until Employers gives them one.
- `campus.json` has 48 office, commercial, industrial, clinic, civic, government and public blocks. Using area times mapped storeys, with 1 for a missing storey count, 24 reach 5,000 m². These propose 24 guard posts.
- The habit draw, with keys such as `block-170098021`, is below 0.25 for 9 of the 24. Without Marsland Centre there are 8 overnight cleaning sites with 44 cleaners: Equitable Life, 50 Westmount Road North, SAP, Ford, FleetComplete, Prica, Sandvine and Columbia Place. These are proposals from a rule and not facts about those companies.
- OpenStreetMap counts reported by [convenience-store-interiors](convenience-store-interiors.md) are 35 convenience stores in Waterloo and 107 in Kitchener, 142 in total, with 13 tagged open day and night. The wishlist counts 76 fuel stations in Waterloo and 41 in Kitchener, 117 in total, with no known share open at night. The wishlist also gives 27 bakeries. Dated hours decide each one.
- Kitchener has no blocks in the current map. Its sites appear as its buildings arrive. The rules contain no city names.

`audit` lists each site by city, work, crew, evidence, state and missing provider. It also samples one street point every 100 m in commercial areas at 03:00 and reports the share with a sign of work within 150 m in clear sight: a worker, a moving light or an occupied lit room. This item never adds a person to raise it.

**Variety.** Eight rounds have 21 or 11 start minutes and 2 directions each. A clerk's block has 4 tasks × 9 lengths = 36 forms. Walk phase, light swing, age, body and clothes come from the resident. No two workers at one site start the same clip within 0.2 s.

## Art direction

**Silhouette.** A guard has one low forearm, a light and a broad pale word on the back. A cleaner stands beside a tall cart. A baker is a pale apron against a warm room. Each must be clear at 20 m in the dark.

**Light.** The beam is a cool 5,000 K edge against warm street lamps. Show the lit surface and a small lens glow. Show no cone in dry air and at most a faint one in fog or snow. Cast no new shadow maps. The record's own blocking test stops the light at walls.

**Clothes.** Guard outerwear is charcoal, #3A3D40, and never navy. SECURITY is 100 mm high across the back and 15 mm high on the chest, in off-white, #E9E9E2. There is no real company name. Cleaners wear a mid-blue tunic, #4B6E8C, and bakers a cream apron, #E8DFCC. Print all words through the localized text system.

**Wear.** The cart has scuffed corners, a grey wheel line and a bag that is fuller later in the shift, in 4 steps. The flashlight is matte black with worn edges at the ring. The tags are clean metal with a dull ring.

**Objects.** Build these from Blender scripts in `tools/things/night-and-shift-workers/` and export GLB files to `public/assets/things/night-and-shift-workers/`.

| Object | Size, mm | Triangles full / simple | Most in view |
|---|---|---|---|
| Flashlight, used until `handheld-light` exists | 160 × 34 × 34 | 600 / 60 | 4 |
| Cleaning cart with bag and bucket | 1,150 × 1,050 × 500 | 5,000 / 700 | 4 |
| Upright vacuum | 1,120 × 330 × 300 | 2,500 / 300 | 4 |
| Mop | 1,400 × 400 × 120 | 500 / 80 | 4 |
| Wet floor sign | 620 × 300 × 300 | 200 / 40 | 4 |
| Checkpoint tag | 40 across × 12 | 100 / 12 | 12 |
| Lettering, back and chest | 620 × 100 and 95 × 15 | 60 / 4 | 4 |

The full-detail worst case is 4 × (600 + 5,000 + 2,500 + 500 + 200 + 60) + 12 × 100 = 4 × 8,860 + 1,200 = 36,640 triangles. All share one material and are drawn as instances, one call per object, so 7 calls and at most 7 more in the existing sun or lamp shadow pass.

**Textures.** One 1,024 × 1,024 atlas has colour, normal and roughness-metal maps. As a 4 × 4 grid it has 16 cells of 256 × 256. The cart uses 6, the vacuum 3, the mop 1, the sign 2, the flashlight 1, the tag 1 and the lettering 2, for a total of 16. Ship it as KTX2 and use BC7 or ASTC 4 × 4 on the graphics card, 1 byte per pixel. Each map is 1,048,576 × 4 ÷ 3 = 1.40 MB with its smaller sizes, so three take 4.19 MB. The download is at most 3 MB.

**Distance.** One pixel at 540 lines and a 56° lens covers size × 540 ÷ (2 × tan 28°) = size × 507.8. A 40 mm tag is one pixel at 20.3 m and is dropped beyond that. The simple model is used when its largest shape error is below 0.25 pixel. The lens glow uses the night-light system's own halo, so the light does not disappear when the flashlight model does.

**Reference asset.** Finish the cleaning cart first, and match the others to it.

## Milestones

```json
[
  {
    "title": "A guard on rounds with a flashlight",
    "goal": "Build shifts from the roster, seeded rounds with door checks and tags, the body and beam hooks, the moving beam that walls stop, and the test controls and check driver."
  },
  {
    "title": "Overnight cleaners behind lit windows",
    "goal": "Size crews from floor area, move them through zones from the top down, claim and release window light, and show cart, vacuum and mop work indoors."
  },
  {
    "title": "Night clerks and station attendants",
    "goal": "Run a lone clerk's changing tasks, the return to the till for each customer and the attendant's forecourt checks in stores that are open."
  },
  {
    "title": "Bakers at four in the morning",
    "goal": "Run the 180 minutes before opening from the back room light to a rack filled loaf by loaf, including late and interrupted bakers."
  },
  {
    "title": "Care homes and hospital crews at night",
    "goal": "Staff care homes by residents, walk quiet room rounds, stagger breaks and provide crew and handover hooks for the three hospitals."
  },
  {
    "title": "Shift changes and disturbed nights",
    "goal": "Add handover, missing relief, meetings with the player, overdue rounds, dropped lights, power cuts, time skips, saving and restart."
  },
  {
    "title": "Both cities through the night",
    "goal": "Connect every rostered night post in Waterloo and Kitchener, audit them all, and meet the time, drawing and reduced-detail limits."
  }
]
```

**Between milestones.** A shift whose work is not built stays abstract. Until milestone 6 the outgoing worker leaves at the shift end and the incoming one starts then, and a guard ignores the player except to walk around. The planner, job catalogue and employers must be built before a real post can work. Until then only the test stages have shift workers, through `staff`, and every real site stays as it is today.

## Acceptance checks

I ran none of these checks. Values come from the rules above, the dependency specs and scripts. Milestone 1 delivers `node tools/things/night-and-shift-workers/check.mjs N OUT` for milestone N and output folder OUT. It also delivers `walk.shiftWorkQA`, only on localhost with `?qa`: `stage(name)`, `staff(rows)`, `force(draw, value)`, `clock(instant)`, `advanceTo(instant)`, `lights(on)`, `power(on)`, `customer(action)`, `shift(person, date)`, `trace()`, `events()`, `camera(pose)`, `cost(on)`, `reload()`, `start()`, `stop()`, `snapshot()` and `dispose()`. An unknown name throws. None of these exist today.

**Test time.** The capture harness sets the date and light with its case fields `when` and `seed`, and pins the game clock, which then stands still. Replacing `Date.now` does not set it. `clock(instant)` calls the existing `walk.clockQA.pin(instant, 'Clear')` and gives this item the same instant, because `now()` keeps the unpinned time. `advanceTo` runs steps of 1/60 s, pins each one and moves the bodies. Skip checks use an isolated clock from `clockQA.create`. Fixtures vanish when the page reloads, so `reload()` saves, reloads, and sets up the same stage and staff again before it reads the save.

**Common setup.** Positions are metres east and south, so a negative south value is north of the origin. Yaw 0 faces north, positive yaw turns west and positive pitch looks down. Unless a check says otherwise, the shift date is Thursday, 17 September 2026, the sky is Clear, the harness seed is 421, the world seed is 1 and the image is 960 × 540. Player views use the normal chase camera with its own changing lens, which starts from 55°. Wide views use an independent camera with a 56° lens. `staff` gives each test worker an unused number, an alias and a body. Wait for the events `ready` and `arrived` before each check. Freeze all other residents and traffic. Times are within 0.034 s for motions and 1 s for blocks.

- Stage `columbia` is the real outside of Columbia Place. Its base is 9.14 m. The four checkpoints are T1, the main door side (251.11, −835.82), T2 west (218.74, −837.06), T3 north (237.89, −863.09) and T4 east (270.26, −861.85). These points are on the path, 2.0 m from the wall. T1 and T3 are door checks with fixture doors bound to `DoorWorld`, because the real ones are only drawn. The guard stands 1.58 m closer to the wall for them. T2 and T4 are looks. `staff` adds guard `nsw-g1`. If the surveyed ground blocks the path, the stage reports the point and the check fails.
- Stage `shell` is Shell Select, block 133938883, with a test schedule that is open all night, the shop's own till, a fixture chime and clerk `nsw-c1`, who takes the place of today's fixed clerk. `customer` sends the door event, because the real door is not bound.
- Stage `hime` is O.Hime Bakery, block 2100330009, with a test opening at 07:00 and baker `nsw-b1`. The stage adds a partition with an open doorway and a lit back room behind it, one 30-place rack just inside the front glass, and its own switched lights in place of the shop's ceiling lights. All of these and the hours are fixtures and not the real shop's.
- Stage `floor` is the 24 × 24 m Stage O of [office-interiors-generator](office-interiors-generator.md), centred at (17.65, 66.70), top at 65.6905 m. The wide camera is at (17.65, 82.70), height 16.0 above the floor, yaw 0, pitch 0.760, with the ceiling hidden. Office rooms are not built, so milestone 2 makes a plain fixture floor of this size if Stage O does not exist yet.
- Stage `care` is the same floor with a wall and 8 closed doors, 2.6 m apart from (8.55, 66.70) to (26.75, 66.70).

1. **Milestone 1, player camera, door check.** Stage `columbia`. Put the player at (256.35, −825.02), yaw 0.451, pitch 0.03, which is 12.00 m from T1 and 13.58 m from the guard's place at the door. Start at 23:26:50. The round starts at 23:27:00. Expect the light on the handle at 0.4 s, hand contact at 0.9 s, the tag read at 1.3 s and walking at 4.0 s. The hand touches the handle within 10 mm. SECURITY can be read on the back when the guard faces the door.
2. **Milestone 1, wide camera, one round.** Same stage, camera at (267.69, −801.62), height 9.0 above the base, yaw 0.451, pitch 0.221. The offset path is 2 × (57.17 + 30.31) = 174.97 m and each leg between checkpoints is 43.74 m. Every leg has a door check at one end, which adds 1.58 m, so it takes 45.32 ÷ 1.10 = 41.20 s. The round is clockwise and starts at the door of T1. Expect arrivals at T1, T2, T3, T4 and T1 at 0, 45.2, 92.4, 137.6 and 184.8 s, each within 1.0 s. The guard is hidden by the building at T3 and no light shows through it.
3. **Milestone 1, edge cases, the plan.** Without the stage, expect `nsw-g1` to start rounds at 23:27, 00:34, 01:29, 02:23, 03:38, 04:26, 05:26 and 06:26. The directions are cw, cw, cw, ccw, cw, ccw, cw, ccw. On 18 September the starts are 23:26, 00:24, 01:31, 02:22, 03:35, 04:34, 05:40 and 06:21. Forced lengths of 420, 480 and 540 minutes give 7, 8 and 9 rounds. A forced fifth draw of 0 gives 03:35 and not 03:20. Plan 100 guards forward and in reverse and expect identical bytes.
4. **Milestone 1, player camera, the beam.** Stage `columbia`, player at (243.91, −832.33), yaw −1.119, pitch 0.05. This is 8.00 m from T1 along the wall. Hold the guard on level fixture ground with the walking aim. Pass only the beam's record to `resolve`, so no other light counts. At 6 m ahead of the lamp expect 3.79 lux on the ground, within 1%. Put a flat wall square to the lamp at 6 m and expect 19.41 lux in front and 0 behind it. Raise fixture light ahead from 4.9 to 15.1 lux. The lamp goes off after 2 s. Lower it to 5.1 and it stays off. At 4.9 it goes on and is settled 0.40 s later.
5. **Milestone 2, wide camera, windows.** Stage `columbia` with cleaners A, B and C, and the wide camera of check 2. If `window-light-at-night` is not built, a fixture with the same `claim` rules records the rows and the image shows nothing. At 02:00 expect claims for storeys 4, 2 and 1 only. At 01:10 expect all four, because storey 3 is still in its 20-minute tail. At 05:10 expect storeys 3 and 2, which go dark at 05:28. The evening team adds no light here. Repeat with storey 2 claimed by a test owner first. Expect one logged refusal, no change to that light and the other work on time.
6. **Milestone 2, player camera, cleaning.** Stage `floor` with cleaner `nsw-k1` in a zone of 576 m². It takes 576 ÷ 390 × 60 = 88.6 minutes. Put the player at (17.65, 75.05), yaw 0, pitch 0.10. From 23:15 expect wiping until 23:46, vacuuming until 00:30 and mopping until 00:44, each within 1 minute. The feet do not slide by more than 20 mm. The cart is always within 6 m and one sign stands by the wet floor.
7. **Milestone 2, edge cases, crew size.** Areas of 0, 2,730, 2,731 and 5,596.5 m² give 0, 1, 2 and 3 people. Marsland Centre gives no overnight crew. On stage `columbia` call `stop()` at 02:00 and expect no remaining window claim. Call `start()` and expect the three claims of check 5.
8. **Milestone 3, player camera, a customer.** Stage `shell`, player at (185.81, −808.85), yaw 2.043, pitch 0. This is 6.00 m outside the entry at (180.47, −806.12). At 02:05 the clerk is sweeping. Send a customer in. Expect a look 0.40 s after the chime, then a walk at 1.33 m/s and the clerk at the till within 5.0 s. The sweeping never goes beyond 6 m of route from the till. The customer leaves at 02:12:00. At 02:12:05 the clerk returns to sweeping, because that block runs until 02:20.
9. **Milestone 3, wide camera, a slow hour.** Stage `shell`, camera at (209.90, −814.43), height 7.0 above the shop base, yaw 1.846, pitch 0.225. From here the canopy over the pumps does not hide the till. Expect sweeping 02:00–02:20, till 02:20–02:39, sweeping 02:39–02:47, restocking 02:47–03:13, wiping 03:13–03:19 and till from 03:19. The lone clerk takes no break at 03:00.
10. **Milestone 3, edge cases.** On stage `shell` make `nsw-c1` a station attendant. With no customer the forecourt checks start at 23:45, 02:45 and 05:45. Keep a customer inside from 02:40 to 03:04 and expect the start at 03:04. Keep one until 03:06 and expect the check to be skipped, because 20 minutes have passed. Close the store in the test schedule at 01:00 and expect the clerk to leave and no body inside.
11. **Milestone 4, player camera, the back room.** Stage `hime`, player at (218.97, −702.32), yaw −1.070, pitch 0. This is 6.00 m from the entry at (224.23, −705.20). `nsw-b1` arrives 5 minutes early, at 03:55, and waits. At 03:59:59 all is dark. At 04:00:00 only the back room is lit. The rack is empty and the front stays dark.
12. **Milestone 4, wide camera, filling the rack.** Stage `hime`, camera at (204.94, −694.63), height 7.0 above the shop base, yaw −1.070, pitch 0.308. Expect trips at 06:30, 06:36, 06:42, 06:48 and 06:54 and 0, 15 and 30 loaves at 06:30, 06:45 and 07:00.
13. **Milestone 4, edge cases.** Make the baker 20 minutes late. The first trip starts at 06:50 and 10 loaves are on the rack at 07:00. Interrupt the baker for good at 06:45 and expect 15 at opening. Set the opening to 11:00 and expect arrival at 08:00 and no light at 04:00.
14. **Milestone 5, player camera, a quiet round.** Stage `care` with support worker `nsw-p1`. Put the player at (17.65, 73.00), yaw 0, pitch 0.10. The 02:00 round takes 8 × 45 + 7 × 2.6 ÷ 1.28 = 374.2 s. Expect eight doors opened a third of the way and closed, one at a time, and no guard beam.
15. **Milestone 5, wide camera, breaks.** Stage `care`, wide camera, with 8 support workers and one nurse. At 03:00 workers 0 and 6 are on break and six work. At 03:30 it is 1 and 7. At 05:30 it is only 5. At 06:00 all eight work. The nurse is present throughout.
16. **Milestone 5, edge cases.** Residents of 1, 32, 33, 128 and 256 give 1, 1, 2, 4 and 8 support workers. Remove the nurse's relief at 07:00. The nurse is still there at 08:30, and a support worker in the same position leaves at 08:00. A test ward provider registers portering at the three hospitals and receives crews at 07:00, 15:00 and 23:00 and clinical handovers at 07:00 and 19:00.
17. **Milestone 6, wide camera, handover.** Stage `columbia` with the wide camera of check 2 and day guard `nsw-d1` forced to arrive 3 minutes early. Expect arrival at 06:57, the post passing at 07:00 and `nsw-g1` leaving at 07:05. Repeat without the day guard. Expect one relief request, `held` until 08:00 and then an uncovered post.
18. **Milestone 6, player camera, noticed.** Stage `columbia` on level fixture ground, with the beam square on the player, no other light and the guard facing the player. The player moves from side to side without changing the distance by more than 0.1 m. At 12.5 m expect 4.35 lux and nothing, because the limit is 11.8 m. At 12.0 m expect 4.74 lux and `noticed`, because the limit is 12.5 m. After `noticed` expect a stop at 0.6 s, the light lowered from 1.6 s, one line and walking again 5 s after it. The player can move throughout. A second pass 9 minutes later is silent, and one at 10 minutes is not.
19. **Milestone 6, edge cases, a bad night.** Stage `columbia`, with a second guard `nsw-g2` added through `staff`. Knock `nsw-g1` down on reaching T2 during the 23:27 round, before that tag is read. The light falls and still shines from where it lies. The planned end is 23:30:05, so `overdue` comes once at 23:45:05 with T1 as the last tag. Call `reload()` and expect no second event. Add the cleaners of check 5, call `power(false)` at 02:00 and expect no window claims while the light of `nsw-g2` works. Skip from 22:00 to 08:00 on a fresh stage and expect the same `rounds` and zones as playing through.
20. **Milestone 7, whole cities.** Run `audit('Waterloo')` and `audit('Kitchener')`. The states add up to the rostered posts, no person has two owners and nobody was created. With today's files expect 24 proposed guard posts, 8 cleaning sites, 44 proposed cleaners and 61 waiting shop workers. The Kitchener list is empty until its buildings exist, and says why.
21. **Milestone 7, player and wide cameras, a real site.** Ask `audit` for the first active site in address order at 03:00. Put the player 12 m outside its main entry and the wide camera 40 m back and 9 m up. Record from 02:55 to 03:45. Every body and lit zone matches `onDuty`. If no site is active, use stage `columbia` with guard and cleaners, and list each site's missing provider. The first real site is recorded when it connects.
22. **Milestone 7, performance.** Stage `columbia` with 4 guards, 4 carts and all objects of the art table in view, 1,280 × 720, on Ralph. Record 600 frames with `cost(true)`. Expect at most 120 ms of update time in total, a mean of 0.2 ms, at most 36,640 added triangles and 14 calls. Planning 500 shifts takes at most 150 ms, spread over frames of at most 1 ms. These limits are chosen and nothing has been timed. First record the same view on Ralph without this item, and the cost of 4 extra rows in the moving light batch. If the frame has no room for these limits, change them before building the rest.
23. **Milestone 7, reduced detail.** Stage `columbia` with frozen guards and carts at 5, 15, 20, 21, 40 and 80 m from an independent camera. Capture once with the distance rule and once with full detail forced. Expect at most 0.1% of pixels to differ and none by more than 8 of 255 in any channel. The tag is drawn at 20 m and not at 21 m.

## Out of scope

- Who is employed, wages, hours, absence and hiring: `employers-and-workplaces`, `job-catalogue` and `work-shifts-and-pay`.
- Which businesses open at night: `business-hours-and-staffing` and `building-access-hours`.
- Trespass, detention, bouncers, patrol cars and guard dogs: `private-security-and-bouncers`.
- Campus custodians and special constables: `campus-operations-staff`. Factory crews: `manufacturing-and-warehouse-workers`.
- Ward care, emergency patients, porters and hospital kitchens: `hospital-staff-routines` and `health-care-workers`.
- The player's own jobs: `job-security-guard`, `job-gas-station-attendant`, `job-bakery`, `job-house-cleaner` and `job-hospital-support-staff`.
- Store, bakery, station, care home and office rooms: their own building and interior items.
- The player's flashlight and batteries: `handheld-light`. Office window rules in the evening: `window-light-at-night`.
- Police, taxi drivers, road crews, snow plows and night buses, which their own items schedule.
- Robberies and break-ins themselves: `crime-store-robbery` and the other crime items.
