# Objects that offer actions to residents

## Summary

Any placed object can tell residents what they can do with it. A bench offers sitting, reading and lunch, a sink offers washing dishes, a lawn offers mowing and a bus shelter offers waiting. This item provides the registry of actions, the search for a suitable object, the claim on one place at it, and one timeline from arrival through entry, loop and exit. A new action is added from its own item folder with a data record and, if necessary, a small handler, without changes to shared code. The system draws nothing itself.

## References

Values marked **chosen** in later sections are design choices and not measurements.

- [GTA V scenario list](https://pastebin.com/wSXf3B6b), 9 July 2015, read 23 December 2026. The page returned 151 names, about 68 of them for people in the open world. Take the split between actions at an object, free-standing actions and actions started by a system, and the variants on one support, such as sitting alone, with food or with a tablet.
- [GTA IV Scenarios.dat](https://www.grandtheftwiki.com/Scenarios.dat), page last modified 23 January 2010, read 23 December 2026. Each row carries hours, a probability, a task type, a maximum count within a radius, an offset, whether passing people are attracted, seconds until the person leaves and allowed or blocked character models. Take these as evidence for the fields of an action record.
- [Unreal Engine Smart Objects overview](https://dev.epicgames.com/documentation/unreal-engine/smart-objects-in-unreal-engine---overview), current documentation, consulted 23 December 2026. Only its search summary was available. Take the shared definition apart from the placed instance, slots with transforms, a claim that returns a handle, and notice when a claimed slot becomes invalid.
- [IEEE Spectrum, Mind Games](https://spectrum.ieee.org/mind-games), consulted 23 December 2026 through a search summary. In The Sims, objects announce the needs they satisfy. Take the rule that knowledge of an action lives with the object.
- [Animal Crossing bench exchange](https://media1.tenor.com/m/-k4qPEPgxV4AAAAC/acnh-apollo.gif), 3 February 2023, 20 frames per second. [furniture-interactions](furniture-interactions.md) counted a turn at frame 14 (0.70 s), cushion contact at frame 19 (0.95 s) and a settled body by frame 23 (1.15 s). It was not counted again here. Take the order of turn, contact and settle, and the neighbour's small response.
- [GTA V sofa](https://media1.tenor.com/m/sXYWWNPgv64AAAAC/gta-couch.gif), 19 March 2023, 20 frames per second. Two relaxed people share one support during frames 0 to 90, by the same count. Take different poses side by side.

No counted footage was found for leaning, smoking, a cash machine, a barbecue, mowing or waiting. Their entry and exit times are therefore **chosen** until a person compares them with dated footage.

Local evidence comes from [crowd.ts](../../src/crowd.ts), [arts-furniture.ts](../../src/arts-furniture.ts), [yard-life.ts](../../src/yard-life.ts), [home-life.ts](../../src/home-life.ts), [study-terrace.ts](../../src/study-terrace.ts), [streets.ts](../../src/streets.ts), [the feature host](../../src/things/feature-modules/index.ts) and [resident-model](../../src/things/resident-model/index.ts).

## Player experience

Stand beside the silver bench in the Arts court at lunch. A passing student slows, leaves the path, turns with their back to the free place, sits, shifts and starts to eat. Someone else reads two places away. After a while the first person packs up, stands, takes one step clear and walks on along the same path. The player can then take the free place.

In rain, people wait inside the shelter first and leave room for the knees of those already seated. On a dry Saturday, a neighbour takes the handle of a mower and cuts the lawn. If rain starts, they stop and finish another day.

The good version has these qualities from the player camera:

- Every session has a start and an end.
- Hands, hips and feet meet the real object at its own height, slope and facing.
- Neighbours are at different points of their loops and stay for different times.
- A shove, a car, fire, or a broken bench ends the action at once in a believable way.
- The mix fits the place and hour: lunches near noon, few people on wet benches, no mowing at night.

The bad version has people who sit forever, snap onto a seat, share one body space, all stand together, leave an ATM halfway through a transaction for no reason, or float where a bench was destroyed. It also has a prompt for each resident action, or forces the player to use an object in one way.

## Behaviour and numbers

### Three records

**Action definition.** A definition is shared data contributed by any item. Its fields are:

| Field | Meaning and limit |
|---|---|
| `id`, `revision` | `owner/action`, unique, with a positive integer revision |
| `match` | Object family, variant, room fixture type or tag. All given keys must match |
| `tags` | Purposes such as `rest`, `eat`, `wait`, `chore`, `work`, `leisure`. Planners search by these |
| `slots` | Slot tags the action can use, and tags it blocks while running |
| `who` | Age range, duty, employer, household or ownership, skill, trait, required held item |
| `when` | Half-open day-minute ranges for starting, weekdays, months, weather and light conditions |
| `length` | Minimum, preferred and maximum game minutes, or a named ending event with a maximum |
| `weight` | 0.1 to 4 inclusive, default 1 |
| `density` | Optional maximum number of the same action within a radius in metres |
| `motion` | Entry, one or more loops, exit, their markers and a fallback `Person.pose` action |
| `relief` | Optional need and whole-number amount for the preferred length |
| `progress` | Optional persistent key and work rate |
| `interrupt` | `any`, `between-loops` or `after-marker` for ordinary requests |
| `handler` | Optional functions for eligibility, contact, progress and result |

**Advertisement.** An advertisement joins a definition to one physical object. Its key is the persistent placement ID, room fixture key or Furniture instance ID. It holds the object revision, the slot frames, their support heights, and an owner. A slot frame has a stance, a contact frame, up to four ordered exit stances and tags such as `covered` or `knees`. Positions are in metres and angles in radians. An object's front is `+(sin yaw, cos yaw)`. A person or camera with yaw `h` faces `−(sin h, cos h)`, so a sitter's heading is the seat yaw plus π.

**Session.** A session is one resident using one slot. It has an ID, actor, object, action, slot, planned end, state, writer, revisions and the cause of its end.

The fallback must be one of the poses that `Person.pose` really has: `walk` (standing when still), `seated`, `dining`, `study`, `counter`, `talk` or `browse`. Any other name silently stands. A definition with a missing or unknown fallback is refused at registration.

A `match`, tag, condition, need or ending event with a name that no registered owner supplies is not ignored. The definition is kept but its offers are refused with `unsupported` and the unknown name is listed in `stats()`.

### Finding an action

`offers(request, signal)` takes an actor, instant, window, wanted tags, place, search radius and limit, and returns a promise. The default radius is 120 m and the default limit is 8 offers. Both are **chosen**. At most 64 nearest advertised objects are examined. Ties are ordered by distance, then object key, then action ID.

Routes cannot be part of the first pass. `navigation.quote` is asynchronous, runs in a worker and throws `Navigation pending` until its data is ready. The search has two passes:

1. Test and score every examined object with its straight-line distance. The straight line is never longer than the route, so this score is an upper bound.
2. Quote routes for the best 8 only, score them again with the route length, and return them in that order. Discard an object with no route as `blocked`. If navigation is pending, retry once per second for at most 10 s, then return an empty list with the reason `pending`.

Tests happen in this order, and the first failure is the reported reason: `unsupported`, `missing`, `broken`, `access`, `person`, `hours`, `weather`, `density`, `occupied`, `blocked`, `short`. `access` includes a locked door, a private home and a closed workplace. Walls, floors and glass are handled by the route in the second pass. Seeing an object through glass does not provide a route to it.

The suitability of an eligible offer is

`S = W × C × (0.25 + 0.75 N) × 1 / (1 + m / 60)`

`W` is the weight. `C` is 2 for a covered slot during rain or snow and otherwise 1. `N` is the resident's current need value divided by its limit, clamped from 0 to 1, or 0 if the action relieves no need or the person has no resident record. `m` is the route length in metres. The constants are **chosen**. A 60 m walk halves the interest.

| Case | Calculation | S |
|---|---|---:|
| Smallest at the default radius | 0.1 × 1 × 0.25 × 1/(1+120/60) | 0.00833 |
| No need, at the object | 1 × 1 × 0.25 × 1 | 0.25 |
| Full need, at the object | 1 × 1 × 1 × 1 | 1 |
| Full need, 60 m away | 1 × 1 × 1 × 1/2 | 0.5 |
| Largest | 4 × 2 × 1 × 1 | 8 |
The planner receives all scores and decides. Where no planner is responsible, this item picks one offer in proportion to `S`. The draw is the first value of `geo.random` seeded with FNV-1a over the UTF-8 text `actor|occurrence|smart-object`. Multiply it by the total and take the first offer whose cumulative score is greater. For scores 0.5, 0.3 and 0.2, a draw of 0.1 takes the first, exactly 0.5 takes the second and 0.8 takes the third. The same seed gives the same result after a reload.

### Length of stay

A second draw `r` from the same generator sets the length:

- For `r < 0.5`, length is `minimum + (preferred − minimum) × 2r`.
- Otherwise, length is `preferred + (maximum − preferred) × (2r − 1)`.

For a lunch of 10, 25 and 40 minutes, `r = 0` gives 10, `r = 0.5` gives 25 and `r = 0.999` gives 39.97. Round to a whole millisecond. End earlier if the planner's window or a closing place requires it. The exit is included inside that boundary. The definition's `when` hours limit only the start. If the remaining time is less than the minimum, refuse with `short` before the resident moves.

Lengths use game calendar time from `ctx.clock.current()`. Entries, exits, contacts and walking use simulation time from the frame's `dt`. Accelerating the calendar never accelerates a gesture. If an accelerated calendar passes the planned end during entry, finish the entry, then exit at once.

### First action set

This item supplies the following definitions as working examples. Hours are Waterloo local time. The meal length and its 10-minute minimum follow the daily-routine-planner spec, and the dish and mowing hours preserve existing code. All other values are **chosen**.

| Action | Length min / preferred / max, minutes | Slots and density | Conditions | Relief |
|---|---|---|---|---|
| `bench/sit` | 3 / 12 / 40 | One per sitting place | Dry or covered, at least 5 °C | None |
| `bench/read` | 5 / 20 / 60 | One per place | As sit, daylight or a lit place | None |
| `bench/lunch` | 10 / 25 / 40 | One per place | As sit, 11:00 to 14:00 | Hunger 360 |
| `shelter/wait` | Until boarding, maximum 30 | Seats and standing slots | An expected service | None |
| `sink/dishes` | 10 / 15 / 30 | One per basin | Household or residence access, dishes present | None |
| `lawn/mow` | Until done, 40 of work | One per lawn | Existing `choreTime` rule | None |
| `wall/lean` | 1 / 4 / 15 | 2 within 12 m | Solid wall at least 1.4 m high, dry or covered | None |
| `outside/smoke` | 4 / 6 / 9 | 3 within 25 m | Smoker trait, adult, clear of doors | None |
| `atm/use` | 1 / 2 / 4 | One per machine | Machine in service, own card | None |
| `barbecue/tend` | 10 / 25 / 60 | One per grill | Dry, April to October, own or public grill | None |

Several conditions have no owner in the game today: the smoker trait (`personality-traits` is built, but has none about smoking), a resident's own bank card (`banking-and-cards` issues one when a resident first uses the bank, but offers no such condition), an expected bus for one resident and grill ownership. Those actions stay `unsupported` in the live game until an owner registers the condition with `provide`. Test fixtures supply it for the checks. For `sink/dishes` at RSH, the existing dish assets satisfy the condition.

For smoking, cash machines, yard tools and cooking, this item supplies only the record, the slot and a plain fallback. Never create an invisible ATM or grill to satisfy a count.

A person inside the density radius at exactly 12 m or 25 m counts. The new person is refused if the count has already reached the maximum.

### Slots

A slot has one occupant. An action can claim several slots at one object, for example to lie across a three-place bench, but it receives all or none. Actions on the same object share slots, so reading cannot use a place occupied for lunch.

This item owns the claim for every slot today, because `furniture-asset-contract` is not built. When that service exists, `Furniture.reserve` becomes the only capacity authority for its points. This item then keeps the returned token and no second count.

A claim must also respect people who hold no session. Treat a slot as occupied when any of these is within 0.76 m of its height:

- the player, within 0.494 m of the seat point;
- a selected resident without a route, within 0.494 m of the seat point. Existing seeded sitters are placed at a random offset along a bench, so one of them can occupy two adjacent slots.

These are the distances `life.ts` already uses to stop the player sitting on a resident. That test also covers session residents, because guided residents have no route.

The shelter example derives standing slots from the constructed size. Let `h` be the half width from `shelterSize`. The number is `floor((2h − 0.60) / 0.75)`. The 0.75 m pitch is **chosen**. With the game's 0.27 m body radius it leaves 0.21 m between neighbours.

| Shelter | 2h, m | Calculation | Standing slots |
|---|---:|---|---:|
| Standard | 3.810 | floor(4.28) | 4 |
| Long | 5.714 | floor(6.82) | 6 |
| Davis | 6.836 | floor(8.31) | 8 |
| Double | 9.862 | floor(12.35) | 12 |

Centre the row along the width and put it 0.25 m toward the open side from the shelter centre. A standing slot is unavailable while someone sits within 0.60 m of it along the bench, because their knees occupy that floor. In reverse, a free seat behind a standing person is unavailable until the person moves. Each bench keeps the three existing seat positions at −0.69, 0 and 0.69 m from its own centre. In the shelter's frame, bench centres are at 0.475 m for standard and long shelters, ±1.851 m for `davis`, and −3.4, 0 and 3.4 m for `double`. The `club` and `standing` kinds have no bench, so they offer standing slots only.

### The timeline

All times below are simulation milliseconds. `A` is confirmed arrival at the stance.

| State | Starts | Work and end |
|---|---|---|
| `claimed` | The claim commits | Slot is held. Route and motion are prepared |
| `approaching` | The resident starts walking | Ends at the confirmed endpoint |
| `aligning` | A | Turn and small step, 300 ms |
| `entering` | A + 300 | Entry track. The body is loaded at its contact marker |
| `looping` | Entry end | Loop until the planned end or an interruption |
| `exiting` | A safe exit is confirmed | Exit track, then the body is clear |
| `finished` | Exit end | Slot is released, receipt is committed, route resumes |

**Last part of the walk.** Navigation follows its own path network and projects the goal onto it, so its route ends beside a bench and not at the stance. This item walks the final part itself in a straight line of at most 12 m at up to 1.28 m/s. Test the swept body with `physics.blocked` (radius 0.29 m, height 1.74 m) every 0.1 m before the claim and again while walking. If it is blocked, refuse or end with `blocked`. The 12 m is **chosen** to equal the ambient notice distance. When a navigation handle finishes, navigation deletes the resident's `Crowd.guidance` in a later step. This Thing updates after `navigation` and must write its own guidance in that same frame. Otherwise the walker jumps back to its stored path.

For a claim, the arrival lease is `1.5 × quoted route seconds + 10 s`. At 0 m it is 10 s. At 60 m and 1.33 m/s it is 1.5 × 45.11 + 10 = 77.67 s. Do not claim a live slot from a route longer than 60 m (**chosen**). Keep the preference and claim after reaching 60 m, so benches do not stay empty while claimants cross the city. The [furniture queue's](furniture-interactions.md) own 10-second grant takes precedence when that owner granted a waiting resident the point.

Alignment must end within 0.05 m and 0.0873 rad of the stance. If alignment is not reached by 1,000 ms, cancel with `misaligned`. Never slide or teleport the resident into place. The alignment values are **chosen**.

**Sitting down.** No standing-to-sitting blend exists today. `Person.pose` folds the legs and lowers the hips in one frame, and animation layers turn joints but cannot move the hips or the root. Milestone 1 must add it:

- `Guidance` and the pose input get an optional `settle` from 0 (standing) to 1 (seated). `evaluate` in `character-animation/base.ts` evaluates both base poses and mixes hip position and joint rotations by it. Omitting it gives exactly the present pose.
- The root moves from the stance to the seat point as `settle` rises, and back during the exit. The standing hip height is 0.948 m in the rig. The seated hip height comes from the existing seated pose and the seat's support height.
- The stance is in front of the seat point, so that the feet stay almost planted while the hips move back. Measured on four resident models at scale 1, the ankles are 0.427 m in front of the root when seated and 0.008 m behind it when standing. A stance at 0.435 m would keep the feet still, but would leave a 0.29 m body only 0.005 m from a Backed bench: 0.165 + 0.435 − 0.305 − 0.29. Use 0.45 m (**chosen**), which leaves 0.02 m, and let the feet slide the last 0.015 m during the entry.
- Use `u²(3 − 2u)` for the blend, with `u = 1` at the contact marker. The time from contact to settled is a small spine and head movement.

Hands use the existing contact fit of 0.005 m and 0.05236 rad, which covers hands only. For hips on a seat, the **chosen** limit is 0.02 m, measured between the rig's lowest thigh vertex and the seat surface. The stricter 0.005 m in furniture-interactions applies when that item delivers a seat contact fit.

Seated furniture uses the furniture-interactions times. Measured from the start of entry, contact is at 250 ms and the settled pose is at 450 ms. Its exit is 150 ms to unload and 200 ms to straighten, 350 ms in total. Other examples use an entry of 600 ms with contact at 350 ms, and an exit of 500 ms with release at 150 ms. These generic values are **chosen**, and supplied clips replace them through their markers. A supplied entry or exit can last from 200 ms to 6,000 ms. An out-of-range clip is refused at registration.

**Reading and eating.** The existing `reading` and `typing` poses draw a terrace desk and are not usable on a bench. Milestone 1 authors two looping arm-and-head layers over `seated`, one for reading and one for eating, and plays them with `playLayer` and the `gesture` priority. No book or lunch model was found in the held-prop and food folders. The layers must therefore look credible with empty hands at 3 m, or the action uses plain sitting. A prop is attached only when its owner registers one.

Start each loop with phase `fraction × loop length`, with the fraction from the third seeded draw. Blend into this phase from the settled pose during the first 200 ms, so neighbours do not move together. An action with several loops chooses the next one only at a loop boundary and never repeats the same optional variation twice in succession.

`lawn/mow` has a moving slot. Its body follows the existing `pass` curve: two straight lengths of 3 m and two semicircles of radius 1.25 m. One circuit is `2 × (3 + 1.25π) = 13.854 m`. At the existing 0.81 m/s it takes 17.104 s. In entry the resident takes the handle at the nearest straight length. In exit the mower stops first and the hands release afterwards.

### Results

The action reaches `complete` if its minimum length passed, or if its named ending event arrived. Relief is `floor(amount × min(1, elapsed / preferred))` and is committed once, when the exit ends. Lunch relief with a 360-point amount is 0 at 9.99 minutes, `floor(360 × 0.4) = 144` at 10 minutes and 360 at 25 minutes or more. Sitting does not relieve fatigue, because that need represents sleep.

Mowing stores completed work. The fraction gains `game minutes in loop / 40`. Ten minutes gives 0.25 and leaves 30 minutes. The lawn's owner changes the grass. This item reports the fraction and its event key.

Exactly one writer commits each session. If the daily-routine-planner supplied the occurrence, return the receipt to it. Otherwise this item calls `Residents.commit(producer, serial, expected, changes, initiator)` with producer `smart-object-actions`, the next consecutive serial and the expected resident revision. The change is `{kind:'relief', id, need, amount}`. On `stale`, read the revision and retry the same receipt once. On `duplicate`, treat the result as already applied. On `invalid` or `disposed`, keep the receipt unsent and report it in `stats()`. Never write through both paths.

`commit` stamps every change with the current minute and cannot accept an earlier one. A receipt therefore has its own `endedAt` field with the original UTC end. Order results by that field.

Every commit adds a permanent event and saves the whole resident record. Commit only when there is relief above 0. Sitting, reading, leaning and waiting commit nothing. Never commit inside a resident-model listener, because that call returns `invalid`.

### Passing residents before the planner

The existing city has walkers and seated people, but no arrivals. Until a routine owner controls a walker, use a small ambient provider:

- Check a visible walker at most once per 2 s and only on passing within 12 m of a suitable free slot.
- Start a stop with probability `0.06 × min(1, S)`. At `S = 0` it is 0. At `S = 1` and above it is 0.06.
- Allow the same person one such stop in 30 game minutes.
- Allow at most 6 simultaneous ambient sessions on desktop and 3 on mobile.
- Make one draw per walker, object and pass, not one draw per check.
- Exclude a walker who leads a dog in `crowd.dogs.routes`, because the dog is drawn only on its route and would vanish. Exclude walker IDs 0 to 7, because `outfit` changes their clothes when they lose their route.

These rates are **chosen**. With 40 passes in an hour and `S = 1`, expect 40 × 0.06 = 2.4 stops. At an average of 12 minutes, they fill 28.8 person-minutes, or 0.48 people at a time on a three-place bench.

The walker keeps the same body, clothes, belongings and ID. Save its path `tag` and stored position when it leaves. Never keep the path object: map streaming can replace or remove it during a stop. Find it again by tag in `crowd.walks`. On return, set the path time from the stored position using the [off-screen-resident-simulation](off-screen-resident-simulation.md) offset rule. For stored position 4 s, live time 10 s and round trip 20 s, the offset is 4 − 10 + 20 = 14 s. The walker rejoins where it left. If the path has left the map, end the session without a body, and set its time when the page returns.

Existing seated people remain exactly as they are, and occupy their slot, until a routine owner claims their record.

### Work budget

Dispatch no more than 4 offer searches per rendered frame and continue the rest in stable request order. The CPU targets are 0.15 ms mean and 0.50 ms at the 99th percentile per frame on the main thread, with 43 desktop residents of whom 24 have sessions. Route worker time is reported separately. Retained advertisement data is at most 4 MiB. The furniture-interactions census of 19 December 2026 counted 3,281 exterior action points and 32,145 indoor seats, or 35,426 compact entries. At 64 bytes each they need 2,267,264 bytes, or 2.16 MiB. Doors in that count need no entry. Lawns, walls and shelter floors add entries that nobody has counted.

The time and memory targets are **chosen** and not timed. Before building the search, measure and record this scene's frame time without the feature, one 64-object first pass, one `quote` call and the size of 1,000 real entries. If the 64-object pass alone takes over 0.10 ms, lower the 4 searches per frame before anything else.

## States and edge cases

### Interruption by phase

| Moment | Ordinary request | Urgent event |
|---|---|---|
| Claimed or approaching | Release the slot and stop or reroute the walk | Same tick release |
| Aligning, or entry before contact | Return to standing in 100 ms, then release | Physics or flight takes the body at once |
| Entry after contact | Finish entry, then exit | Physics or flight takes the body at once |
| Looping | Wait for the allowed marker, at most 2 s, then exit | Drop or stop held objects, then fast exit or physics |
| Exiting | Finish the exit | Physics takes the body from its current pose |

The 2 s limit is **chosen**. An ordinary interruption before the minimum gives no relief. One after the minimum follows the partial result rule. Committed mowing progress remains in either case. A session that started and was interrupted is never reported as missed. A slot that was never reached is `missed`, with its reason.

Detect an urgent event from existing state in each update: the resident's ID in `crowd.encounters.active`, in `crowd.flee`, accepted by `encounters.unavailable`, or `physics.bodies.falls.owns(id)`. These owners then control the body. Keep the crowd guidance at the last position until none of them holds the ID, and only then walk the person back to the stored path.

### Conversation

A session resident who is in `crowd.selected` with a numeric city ID can be talked to like any other person. `crowd.hold` pauses only people with a route, so this item must read it. While it equals the session's resident, postpone an ordinary exit, for at most 60 s (**chosen**). A resident who is still approaching stops until it clears, and the arrival lease is extended by the same time. The mowing operator and the RSH dish washer are private bodies of `YardLife` and `HomeLife`, outside `crowd.selected`. The player cannot talk to them today, and this item does not change that.

### Contact and damage

- A player who walks slowly into a user does not end the action. The existing contact step moves the player out and leaves the seated resident in place. A strong impact goes to character-animation and the physical response. The session ends as `struck`.
- The physics service currently refuses any resident whose action is `seated`. A car passes such a person and `residentDown` returns false. Milestone 2 adds an optional `loose` value to `Guidance`, set by this item, and `falls.ts` stops treating a resident with it as fixed. Unconverted sitters keep the old rule.
- After an impact, keep the slot reserved until the user's body is at least 0.60 m from it or has been returned to standing.
- If the object breaks after contact, remove its offers and call `physics.bodies.falls.residentDown(resident)` in the same tick. Do not play a calm stand. Before contact, stop the approach. If the physics call returns false, use the fast exit from the current pose and report `no-physics`.
- Arts court benches already have a broken state: `site.furniture.set(id, {present, timber})` removes a piece or its boards, moves its seats to y = −10,000 and removes its barriers. Read this state.
- If the object moves more than 0.05 m or turns more than 0.0873 rad, its revision changes and affected claims end. Smaller movement updates contact targets. A seat inside a vehicle uses the vehicle's local frame, so ordinary driving is not a change.
- Smoke, fire, a weapon threat and evacuation are urgent. Their owners decide who flees.

### Blocked and missing things

- Before each entry and exit, test the body at the target against walls, fixed glass, doors, vehicles, props and people.
- If the stance is occupied, wait 2 s, then try the next offer. After three failed objects, return `none` to the planner. Do not start another search for this occurrence for 60 s.
- If every exit is blocked, remain in the loop and test again every second. Never teleport. Report `exit-blocked` after 10 s. A push or an emergency still works.
- If a clip or model fails to load before contact, use the declared fallback pose. If the fallback also fails, cancel and exclude this definition until its owner registers a new revision.
- If the character rig itself is unavailable, `person.body` is missing. Use the base poses without layers. Do not call `ctx.get('character-animation')`: it throws in this case.
- If a callback finishes after its session ended, compare the session ID and generation and ignore it.
- If a handler throws, suspend only that definition. Let current users exit through the fallback. Other actions on the object remain available. Catch the error here, because an error that leaves `update` stops this feature and every dependant.

### Competition

- Process claims made in one simulation tick by planner priority class, then actor ID, then request serial. The first valid claim commits. Others receive `occupied` and search again.
- The player never enters a queue, is not subject to resident eligibility and can take any free slot by their own natural action. A resident who has not reached contact gives way and looks elsewhere. Code never evicts a resident already using it, although the player can move them physically.
- At equal times, release the ending session before considering the next claim. Two half-open intervals `[12:00, 12:25)` and `[12:25, 12:50)` can use the same place.
- This item has no waiting line. If a definition names a line, ask `queues-and-waiting`. Until that service exists, refuse with `occupied`.

### Weather and time

- Rain that starts on an uncovered lunch or read requests an ordinary exit within a seeded 5 to 45 s, so a court does not empty in one frame. Mowing stops at the next loop position in at most 2 s.
- A shelter wait ends when its passenger is accepted for boarding, the plan changes, or 30 minutes pass. A departed bus alone does not mean this resident boarded.
- At an hour boundary, 14:00 is outside `[11:00, 14:00)`. A lunch in progress may finish its planned time, but no lunch starts.
- For daylight-saving changes, use UTC milliseconds for lengths and local day minutes only for eligibility.

### Streaming, skips, stop and reload

- A session can run without a visible body. It has the same claim, planned end, completion rule and random draws. When its body appears during a loop, use the loop position from elapsed calendar time and omit the past entry. When a body disappears, keep the session.
- A calendar skip processes ends and claims in time order. Each result commits once, including several sessions at one bench.
- If the frame clock stops, no session advances. The host does not call `update` while paused. If this Thing stops, release its unentered claims, delete its guidance so that each body returns to its previous crowd action, dispose all registrations and suppress late events. Its own Furniture tokens are released with cause `owner-stopped`.
- Reload drops approaches and entries before contact, without a result. A loop resumes only if the object, resident and definition still match and its end lies ahead. If the end passed while the game was closed, complete it once, with `endedAt` set to its original end.
- Save visible sessions, partial work, the serial, unsent receipts and short cooldowns through the Thing's `version`, `accepts` and `save()`. A distant session is recreated from its occurrence and seed. Limit visible sessions to 64 records and target at most 256 bytes for each, 16,384 bytes in total.
- Objects and definitions register after the saved record is read. Hold each saved session as `waiting` until both arrive, or for 10 s of simulation time, then mark it interrupted.
- If a definition was removed, load the session as interrupted. Keep unknown progress by its key, because the item may return in a later build. If `accepts` rejects the record, the host protects it. Start empty and do not overwrite it.

## Interfaces

Put code in `src/things/smart-object-actions/`, tools in `tools/things/smart-object-actions/` and any later index in `public/assets/things/smart-object-actions/`. `thing.ts` exports the default Thing. Its `requires` are `feature-modules`, `resident-model`, `character-animation`, `placement-data`, `navigation` and `physics-and-ragdoll`. All six exist. This Thing updates after them.

Do not list an unbuilt item in `requires`. A missing ID stops the whole host, and the game does not open. `ctx.get` also throws for a service that is not listed. Furniture, furniture-interactions, the planner and off-screen simulation must therefore each list `smart-object-actions` in its own `requires` and register itself with `provide`.

### Service

```ts
type Token={id:string,generation:number}
type Registration={status:'ready',remove:()=>void}|{status:'refused',field:string,reason:string}
interface SmartObjects{
  define(owner:string,definition:Action):Registration
  advertise(owner:string,object:ObjectSlots):Registration
  provide(owner:string,provider:Provider):Registration
  offers(request:OfferRequest,signal:AbortSignal):Promise<Offers>
  claim(request:ClaimRequest):{status:'claimed',token:Token}|{status:'refused',reason:Refusal}
  start(token:Token):void
  end(token:Token,cause:Cause,urgent?:boolean):void
  current(actor:string):Session|undefined
  occupants(object:string):Session[]
  invalidate(object:string,revision:number,cause:Cause):void
  subscribe(filter:Filter,listener:(event:SessionEvent)=>void):()=>void
  stats():Stats
}
```

`Offers` holds the ordered offers and the count of each refusal reason. `Provider` has a `kind`: `condition`, `furniture`, `planner`, `line`, `motion` or `simulation`. Another kind is refused with the field `kind`. An offer can be old when it is claimed, so `claim` repeats all tests except the route.

Events are `claimed`, `started`, `contact`, `progress`, `interrupted`, `completed`, `missed`, `released` and `invalidated`. Each has session, actor, object, action, revision, UTC instant, cause and a stable event key. Put them in a queue at commit, and deliver them at the start of the next update in instant, session and event order. Deliver at most 64 events per frame (**chosen**) and keep the rest in order. A listener that throws is removed and named in `stats()`. A listener cannot change the committed event. A command it requests runs in the next tick.

An item adds an action as follows:

```ts
export default {
  id:'yard-and-driveway-work',requires:['smart-object-actions'],
  setup(ctx){
    const actions=ctx.get<SmartObjects>('smart-object-actions')
    const rake=actions.define('yard-and-driveway-work',rakeLeaves)
    if(rake.status==='ready')ctx.onCleanup(rake.remove)
  }
}
```

A duplicate ID or invalid record returns `refused` with the field name, writes one console warning and does not replace the earlier definition. It must never throw, because an error in any item's `setup` stops all features. A unit test in the contributing item checks for `ready`. Object data and action data can arrive in either order.

### Uses and authority

| Decision or data | Owner | Use here |
|---|---|---|
| Who, why, when and appointment | `daily-routine-planner`, not built | It calls `provide` here. In its spec, `register(owner, revision, provider)` takes occurrences, candidates, eligibility, places, reserve, release, start, interrupt, resume, finish, recover and changes |
| Person, needs and receipts | `resident-model`, built | `resolve('city', n)`, `get`, `needs`, `current`, `bind`, `forBody`, `commit`, `subscribe`. It has no access rights or traits |
| Object ID, position and support | `placement-data`, built, or room owner | `query(layer, rect, signal)` returns a handle, with `get` on the handle, then `supportY` and `layers`. An unregistered layer throws, so check `layers()` first |
| Furniture point and reservation | `furniture-asset-contract`, not built | `points`, `reserve`, `contact`, `release`, `subscribe` |
| Sit, lie, cook, wash and toilet tracks | `furniture-interactions`, not built | Its request, end and event functions. No duplicate track after it exists |
| Route and arrival | `navigation`, built | `project`, asynchronous `quote`, `plan`, `next`, `advance`, `cancel`, `on` |
| Body, clip, contact and physics handover | `character-animation`, built | Import the module functions `playLayer`, `setTargets`, `stopLayer`, `fitContact` and `subscribeBody`, and pass `person.body` |
| Falls | `physics-and-ragdoll`, built | `ctx.physics.bodies?.falls?.residentDown` and `owns` |
| Held objects and possessions | `held-props-and-grips` and `inventory-and-ownership`, built | Check and request. Never create ownership |
| Calendar, weather and saved data | `game-clock`, `environment-state`, `save-state`, built | One instant, one local condition, one versioned record |

If two owners disagree, the loaded physical object wins for position, Furniture for reservation of its points, physics for motion after a serious impact and the planner for appointments. A finished physical action is not undone by a later plan revision.

Before Furniture exists, wrap the existing `site.seat` positions as this item's slots and use the seated pose. When Furniture registers the same persistent object, transfer only after current users leave, then dispose the wrapper. Never offer both.

### Shared code edits

Each new field is optional, so callers that omit it behave as now.

| File | Edit | Milestone |
|---|---|---|
| `src/crowd.ts` | Optional `settle` and `loose` on `Guidance`. `action` and `gesture` are already there, added for `sports-rules`. `action` sets only the resident's role: `tick` still poses every guided body as `walk`. When `settle` is present, pose with `action` instead, so players in a match keep their legs. For sessions set `usualAction:'walk'`, so `outfit` does not change clothes. Skip a guided ID in the seats loop, or that person appears twice | 1 |
| `src/people.ts`, `character-animation/base.ts` | Optional `settle` in the pose input | 1 |
| `src/main.ts` | The Thing context has no `site`. Connect `site` with a WeakMap keyed by Crowd, as `navigationTraffic` does. Add a `walk.smartObjectsQA` getter in the same way as `navigationQA` | 1 |
| `src/things/physics-and-ragdoll/falls.ts` | `seated` ignores the action when `loose` is set | 2 |
| `src/yard-life.ts` | A hook that gives a yard's operator, mower and progress to a session | 3 |
| `src/home-life.ts` | A hook that keeps resident 0 until its session ends | 3 |

Guidance written in a Thing's update is drawn in the next frame, because `crowd.tick` runs before the host. Take bodies from Crowd. Do not construct a `Person` here: `resident-model.test.mjs` has an exact list of files that do.

### Existing code to preserve

- `Crowd`: retain `seats`, IDs from 100000, 190000 and 191000 upward, seed 67345, probability 0.214, ordering, selection ranges, body pool and the 43 desktop and 26 mobile limits less `reserved`. Do not replace the current path for unconverted people.
- `terraceActivity`: retain its hours, seeds and reading or typing choice. Adopt it as eligibility for those nine places.
- `HomeLife`: retain identity 0, dish assets and the minute windows `[480,510)`, `[765,795)` and `[1110,1170)`. Today the washer vanishes when a window ends. With a session, the window limits the start and the washer finishes. Party guests do not change.
- `YardLife`: retain the five yards, `choreTime`, seeded day and start, `pass`, tools and identities. Today the operator and mower vanish when the 40-minute window ends or rain starts, and no progress is saved. The four mowing yards adopt `lawn/mow`. The car-wash case remains with its present owner until `yard-and-driveway-work` contributes it.
- `connections.ts`, `encounters.ts`, `recovery.ts`, `device-services.ts`: these select residents using `action`, `route` and seats. Bag theft needs `walk`, so a seated session resident correctly drops out. `connections.ts` chooses the spoken line from the action: `dining` gives the eating line, and a person without a route is "waiting". Publish `dining` for lunch and `seated` for sitting and reading.
- Other readers of `crowd.guidance` are `door-handling/residents.ts`, `messaging-backend/travel.ts`, `level-of-detail/residents.ts`, `moods-and-emotions/bodies.ts` and `personality-traits/bodies.ts`. Messaging skips guided people, so a session resident does not start a message journey. Moods let go of a guided body, so a session resident shows no mood posture. `sports-rules/court.ts` writes guidance for its players. Never claim for an ID whose guidance another owner holds.
- Keep these files in `tests/` passing without changing their expected values: `arts-furniture`, `camera-stem`, `campus-lamp`, `city-life`, `city-retail`, `dog-walk`, `encounters`, `environment-state`, `feature-modules`, `home-life`, `park-transit`, `picnic`, `resident-model`, `south-campus-tables`, `stations`, `streets`, `study-terrace` and `yard-life`, all with the ending `.test.mjs`, and the browser script `conditions.mjs`. Also keep the tests inside the `character-animation`, `navigation` and `physics-and-ragdoll` folders passing.

### Dependants

The wishlist has 19 direct dependants:

| Dependants | Hook |
|---|---|
| `sitting-leaning-lying-poses`, `exercise-and-fitness-actions`, `personal-care-actions`, `household-chore-actions`, `yard-and-driveway-work` | `motion` with entry, loops, exit, markers, held props, moving slots and result handler |
| `queues-and-waiting` | Slot tags, occupancy, released events and a line provider that supplies the next actor |
| `uw-undergraduate-routines`, `household-home-routines`, `office-workers-routines` | Search by purpose, place and window. Study, meal, break and chore definitions |
| `retail-workers`, `food-service-workers`, `health-care-workers`, `personal-service-workers` | Employer and duty rules, exclusive workstation, linked customer slot and interruption reason |
| `trades-and-construction-crews`, `municipal-and-parks-workers`, `campus-operations-staff`, `manufacturing-and-warehouse-workers` | Skill, tool, crew slots claimed together, persistent work and progress events |
| `childrens-play` | Age rules, group claim, moving slot and guardian eligibility provided by its owner |
| `shopping-behaviour` | Shelf or display slot, hand target, product result and queue transition |

A group claim lists all actors and slots and commits all or none. It starts entry only after every required member arrives, or cancels at the earliest lease. This service does not decide wages, sales, bus boarding, crop state or grass length. A handler reports those results to their owner.

### Test controls

Test controls do not exist today. Provide them only through the existing local `?qa` gate as `walk.smartObjectsQA`. Milestone 1 supplies `load(case)`, `place`, `duration`, `draws`, `walker`, `trace`, `events`, `end`, `clear` and an independent `camera`. Milestone 2 adds `break`, `move`, `block`, `rain`, `reload` and `stop`. Milestone 3 adds `board`, `chore` and definition fixtures with conditions. Milestone 4 adds `audit`, `stress` and planner fixtures.

Rules for the controls:

- `load` uses real residents from `resident-model` role IDs. An invented ID such as `test-a` has no record, and a commit for it is refused.
- `camera` is placed after `walk.update` and before `walk.render`, so the player camera does not overwrite it.
- A loaded case normally disappears on reload. `reload` writes the case name to a separate QA storage key, saves, reloads the page and loads the same case in `setup` before any saved session resumes. `clear` deletes the key.
- `break` calls `site.furniture.set(id, {present:false})` for the piece from `site.furniture.nearest(x, z, 0.5)`. `clear` restores it.

## Coverage

First use the silver backed bench in the Arts court, then the bus shelters at 150 University Avenue West, a real mowing yard and the RSH kitchen.

For the full map, both cities, compile advertisements lazily with each loaded placement page or room. The audit walks all registered layers without rendering and lists, by city and definition:

1. Objects matched, slots created and slots withheld with a reason.
2. Duplicated physical objects, including a surveyed bench that replaces a legacy campus bench.
3. Slots without a reachable stance or any clear exit.
4. Actions with no objects, and object families with no actions.
5. Unknown indoor levels, missing support and missing exact yaw.

Do not infer the facing of a bench merely to increase coverage. For example, surveyed records in placement cell `0_0` have a null yaw. Use the installed asset's fitted yaw when it exists. Otherwise withhold sitting and list the row. A bench whose row and asset disagree by more than 1 m or 0.35 rad is also listed for its placement owner.

A new object of a matched family needs no registration. New families use one `define` or `advertise` call in their own item.

## Art direction

This system adds no models, materials, lights or interface: zero triangles, zero draw calls and zero MB of textures. Borrow residents, tools and objects from their owners and preserve their variation, colour and wear. The visual standard comes from motion: planted feet, credible contact, different durations and no synchronised loops. Diagnostic slot lines never appear in acceptance pictures.

## Milestones

```json
[
  {"title":"One bench from offer to exit","goal":"Provide the registry, search, claim, session timeline, crowd adapter, standing-to-sitting blend and test controls, and make residents arrive, sit, read or eat, stand and continue at the Arts court bench."},
  {"title":"Interruption, competition and recovery","goal":"Handle competing residents, the player, blocked exits, impact, broken objects, rain, late callbacks, stop and reload without overlapping bodies, teleports or duplicate results."},
  {"title":"Different object families and folder contributions","goal":"Support shelter waiting, sink dishes, moving lawn work and the remaining example definitions, and prove that a separate Thing can add another action without editing shared code."},
  {"title":"Routines and coverage across both cities","goal":"Connect planned and bodiless sessions through provider hooks, process time skips, audit every loaded object in Waterloo and Kitchener, and meet the frame and memory targets."}
]
```

The ambient provider stays off until milestone 2 is complete, so no released build has sitters who cannot be interrupted. Until then, sessions start only from the test controls. Afterwards the live game uses it for the bench actions.

## Acceptance checks

These checks need the new code, so none has been run. Their starting places, seats, standing slots and cameras were opened in the running game at revision `d59661e5` with stand-in bodies at the court and shelter: all are grounded and clear.

Unless stated otherwise, use the desktop build on Ralph with Chrome and Metal at 1440 × 900 through the capture harness. Replacing `Date.now` alone does not set the game's date. Set the case fields `when: "2026-10-06T13:00:00-04:00"` (17:00 UTC, minute 780), `seed: 37` and `sky: "Clear"`. Without a weather report the game gives 19 °C for a clear sky and 9 °C for rain, so both are above the 5 °C bench limit. Register the case with `registerCapture('smart-object-actions', …)`. Its `ready` waits for the resident, object and motion. Then freeze and advance with the harness's fixed 1/60 s step. An event may appear up to one step, 16.67 ms, after its exact time, and its picture one further step later. The recording camera is independent of the player camera. Reset sessions and cooldowns before each check.

**Court pose.** The bench centre is (23.850, 73.772) with yaw 1.73092. The middle seat is 0.165 m forward at (24.013, 73.746), which agrees with `camera-stem.test.mjs`. The other seats are calculated at (24.109, 74.338) and (23.917, 73.154). The bench starts empty, because `Crowd` skips seeded sitters on these replaced benches. Start the player with `walk.go(26.818, 72.077, 2.4575, 0.20)`, which leaves all three seats visible beside the player. The wide camera is at (32, 75), 4 m above its local ground, aimed at the middle seat and 0.7 m above the ground.

1. Milestone 1, player camera. At the court pose, load `bench-sit` with a free middle seat, a resident 6.400 m of route from its stance at 1.28 m/s and a forced settled stay of 20 s. Start the walk at 0. Expect arrival at 6.4 / 1.28 = 5.000 s, entry at 5.300 s, contact at 5.550 s, settled at 5.750 s, exit at 25.750 s and release at 26.100 s. Capture just before arrival, at contact, during the loop and after release. The thighs are within 0.02 m of the slats, the feet stay on the ground, hip height never changes by more than 0.05 m between steps, and the person walks clear without a snap.
2. Milestone 1, wide camera. Load three residents for sit, read and lunch, with loop fractions 0.10, 0.45 and 0.80 and starts 2 s apart. Record until all are settled. Three people use the three different seat centres, 0.6 m apart, with no intersection of torso or thigh. They differ visibly in arm and head action and in phase. Nobody has a desk. A fourth claim returns `occupied` and that person never steps into the bench.
3. Milestone 1, edge case. Test the pure functions with length draws 0, 0.5 and 0.999 and the lunch lengths 10, 25 and 40. Expect 10, 25 and 39.97 minutes. Test relief at 9.99, 10, 25 and 40 minutes. Expect 0, 144, 360 and 360. Test all rows of the suitability table to 0.00001, then draw values 0.1, 0.5 and 0.8 for scores 0.5, 0.3 and 0.2. Expect offers one, two and three. Define one valid action twice, one with an unknown fallback pose and one with an unknown condition. The second and third calls return `refused` with `id` and `motion`. The fourth is accepted, and its offers report `unsupported`. All other features are still running.
4. Milestone 1, path return. At the court pose, `walker` selects a real path walker with tag 8 or higher and no dog, and records its tag. If no path passes within 12 m of the bench, it uses the nearest path in `crowd.walks` and navigation brings the person to the bench. Force one stop and save its path position. After exit it rejoins within 0.05 m of that position, facing its original direction, with the same body, clothes and ID. It does not appear at the place it would have reached without the stop. In a second run, replace the path object with a copy that has the same tag during the stop. The result is the same. With no session loaded, the selected residents and their positions over 30 s match the build before this item.
5. Milestone 2, player camera. Repeat check 1. At 15.000 s use the test control to break the bench. Offers disappear and `falls.owns` becomes true for the resident in the same or next step. The person falls from the current pose and is not shown calmly standing or sitting in air. The result is `interrupted`, relief is zero and no new claim succeeds. Then repeat with a break at 3.000 s. The resident stops the approach and does not fall. Restore the bench afterwards.
6. Milestone 2, wide camera. Seat three residents outside and use `rain` at 10 s with forced leave delays of 5, 20 and 45 s. They request exits at 15, 30 and 55 s and leave separately. During the first exit, block its normal stance with another body. The resident uses a clear alternative. Block all exits in a second run. The resident remains seated for 12 s, reports `exit-blocked` at 10 s and leaves only after an exit opens. No position moves more than walking speed allows.
7. Milestone 2, competition. Take two real role IDs from `resident-model` and call them L and H, where L sorts first as text. In one tick, submit equal-priority claims, H first. L receives the place. Let the player take that seat with the ordinary Sit action while L is still more than 0.494 m from it. L gives way before contact and searches again. Repeat after contact. The player is not offered the seat, and no code evicts L. There is never more than one owned claim for the slot. This check uses this item's claims. Repeat it with Furniture tokens when that service exists.
8. Milestone 2, reload. Run this check in an ordinary `?qa` page, because each harness case starts with new storage. Use lunch in the check 1 timeline. Use `reload` once at 3 s, once at 12 s and once with an option that moves the saved planned end to 60 s before the reload. The first removes the approach. The second resumes one loop without a second entry. The third commits one result whose `endedAt` equals the saved planned end, while the resident event carries the current minute. Deliver the original clip callbacks after each reload. They change nothing. Stop and restart all features ten times with `walk.things.stop` and `walk.things.restart`. This Thing's registrations, listeners and claims return to their initial counts.
9. Milestone 3, player camera. Use the shelter within 0.393 m of calculated point (502.906, −259.765). Read its actual `x`, `z`, yaw `a` and kind from `walk.plan.data.streetPlan.posts`. Place the player at `(x − 2.316 sin a, z − 2.316 cos a)` with yaw `a + π + 0.35` and pitch 0.186. The player faces the open side and hides part of one standing resident only. In rain, load two seated and two standing residents. For a standard or long shelter, use the seats at 0.475 and 1.165 m and the standing slots at −0.375 and −1.125 m along the shelter's width. A claim for the slot at 0.375 or 1.125 m, or for the seat at −0.215 m, is refused. For another kind, choose seats and slots at least 0.60 m apart. All four are under the roof. Standing feet are on the floor and do not overlap seated knees. Send the fixture `board` event to one standing resident at 20 s. Only that person leaves.
10. Milestone 3, wide camera. Set `when: "2026-07-18T14:00:00-04:00"`, a Saturday, 18:00 UTC, minute 840, with a clear sky. The game then gives 19 °C, above the 10 °C mowing limit. Use the yard at (630.84, −543.13). The `chore` control forces the day's chance to pass and its start to 840. The player starts at `walk.go(630.84, −534.13, 0, 0.20)`. Put the wide camera at (640.84, −535.13), 5 m above local ground, aimed at the yard centre. Record two circuits. Each takes 13.854 / 0.81 = 17.104 s. The operator takes the handle, both hands remain on it through turns and the mower stops before release.
11. Milestone 3, edge case. In check 10, put the start of the loop at minute 840 and begin rain at minute 850. The mower stops within 2 s. The committed work is 10 / 40 = 0.25, with at most 0.001 added by the stop, and 30 minutes remain. Resume on a dry permitted day. Complete the remaining minutes and report one lawn result. Repeat across a `reload` in an ordinary `?qa` page.
12. Milestone 3, sink. Set `when: "2026-10-06T12:50:00-04:00"`, minute 770, inside the `[765,795)` window. Load and enter RSH level 1 by the setup in furniture-interactions: `walk.go(−392, 73, 0, 0.3)`, `walk.rooms.load(layout, 1)`, await `ready`, then `walk.rooms.enter`. Put the player at (−393.228741, 73.720187), yaw 0.734633 and pitch 0.52, at floor 3.099 m. This is the waiting place, about 0.98 m from the washer. The sink pose itself is only 0.38 m from the washer's body. Record from (−390.671480, 5.459, 72.137909) toward (−393.152005, 4.099, 72.465010). The existing resident 0 washes at the basin with a forced length of 30 minutes. A second eligible resident receives `occupied`. At minute 795 no new session starts, and the first finishes at minute 800 and leaves without disappearing at 795.
13. Milestone 3, contribution. Add a fixture item folder that defines a stretch beside a bench. Add no import, list entry or edit elsewhere. After the ordinary build it appears in offers and completes its entry, loop and exit. Make its handler throw on the second run. Only that definition is suspended, sitting remains usable, and the other features keep running. Save during a third run, remove the folder and rebuild. The saved session loads as interrupted.
14. Milestone 3, player camera. Load one fixture object each for leaning, smoking, a cash machine and a barbecue in a clear test court, with fixture conditions for the trait, the card and the grill. Review entry, one loop and exit at normal speed from 3 m. A reviewer compares pace and posture with dated footage and records the source frames. Test the density radius with two people leaning at exactly 12 m from the new slot. A third is refused with `density`. Remove the fixture conditions. Smoking, the cash machine and the barbecue then report `unsupported`.
15. Milestone 4, player camera. The planner is not built, so this check uses the planner fixture that milestone 4 delivers. At the court pose, let it request lunch for one named resident in `[13:00, 13:30)`. The resident arrives, eats, leaves by 13:30 and continues to the next planned place. The fixture receives one completion and is the only writer to the resident record. An occurrence with only 9 minutes available is refused as `short` before movement.
16. Milestone 4, wide camera. At the same court, run the same ten seeded sessions once with bodies and once without, using this item's own bodiless mode. The claims, session order, calendar ends and relief must be identical. Bring the body into view halfway through a loop. It is already settled, at the correct phase, and does not replay its entry.
17. Milestone 4, edge case. With the planner fixture, put two lunches on one place, `[13:00, 13:25)` and `[13:25, 13:50)`, and skip from 12:59 to 14:00 through the game clock. Expect two completions in that order by `endedAt`, one result for each and no overlap. Run the skip again from the saved result. Nothing is committed twice.
18. Milestone 4, coverage. Run the unrendered audit twice in Node over every placement page and room in both cities. Both ordered reports are identical. Every matching object is offered or withheld with a reason, no physical slot appears twice, and every offered slot has a supported stance and a clear exit. Inspect the first five offered objects of each family in each city from the player camera in the game.
19. Milestone 4, performance. Run in an ordinary `?qa` page and not in the harness, because the harness replaces `performance.now`. At the court pose, `stress` fills the selection to 43 residents and starts 24 sessions, ignoring the ambient limit of 6. Warm for 10 s and then record 60 s. Compare with a control run of the same build and the same 43 bodies, with 24 fixed in place and this Thing's update skipped. Report CPU mean, 99th percentile, draws, triangles and retained memory. This item's CPU is at most 0.15 ms mean and 0.50 ms at the 99th percentile. Added draws, triangles and textures are zero apart from separately owned props. Its indexed data is at most 4 MiB. Repeat with 500 registered definitions. No frame performs more than 4 searches, examines more than 64 objects per search or quotes more than 8 routes per search.

## Out of scope

- Daily goals, appointments and priorities: `daily-routine-planner`.
- Cooking, washing, lying and other furniture movement: `furniture-interactions` and `sitting-leaning-lying-poses`. This item delivers only the plain sitting blend that its first milestone needs.
- General motion clips: `everyday-motion-library`. Smoking objects and clouds: `smoking-and-vaping`.
- Furniture models, usable points and damage: `furniture-asset-contract`, `benches` and `damage-model`.
- Shelter construction: `bus-shelters-and-stop-amenities`. Vehicle dispatch and boarding belong to their transit owners.
- Grass appearance and growth: `lawn-grass-system` and `residential-lawns`. Yard tools and other yard work: `yard-and-driveway-work`.
- Cash machine screens and accounts: `in-world-atm-and-bank-screens` and `banking-and-cards`.
- Lines and turn-taking: `queues-and-waiting`.
- Workplace duties, schedules and task results: the routine and worker items under **Dependants**.
- Resident traits, bank cards and access rights: `personality-traits` and other condition owners.
- Player actions and controls: `interaction-arbitration`. This item adds no prompt or score.
