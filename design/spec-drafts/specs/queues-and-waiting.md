# Lines, waiting and taking turns

## Summary

People form lines at coffee counters, food trucks, ATMs, washrooms, club doors and bus doors, and those lines bend around obstacles. They also wait in loose groups at crosswalks, elevators, bus shelters and pickup counters. They look at phones, check watches and shift their weight. The player joins a line by standing at its end, with no prompt, and can cut in by standing in the middle or by going straight to the counter. People who see a cut, by the player or a resident, react with looks, words or a hand on the shoulder at rates taken from a field study of 129 real lines. Other items open lines through one service, and this item runs a modest filler demand until `customer-demand` supplies the real one.

## References

No gameplay footage was timed, because the computer this was written on cannot play video. Nothing was found on line cutting in GTA V or Red Dead Redemption 2. Every gesture and movement time below is chosen.

1. [Response to Intrusion into Waiting Lines](https://dimnaut.info/milgram/FILES/Response%20to%20intrusion%20into%20waiting%20lines.pdf), Milgram, Liberty, Toledo and Wackenhut, Journal of Personality and Social Psychology 51(4), 1986, pages 683 to 689. The full text was read. It covers 129 lines in New York averaging six people, with an intruder stepping in between the third and fourth person. One intruder drew an objection in 54.0% of lines and two in 91.3%. Among all lines, 10.1% saw a physical reaction, 21.7% a verbal one and 14.7% a nonverbal one, and 73.3% of objections came from behind the intruder. Intruders always left when challenged, so the study says nothing about someone who refuses.
2. [Most people use their cell phones to pass time waiting](https://record.umich.edu/articles/most-people-use-their-cell-phones-pass-time-waiting-study-shows/), University of Michigan, with the [paper record](https://www.researchgate.net/publication/313417877_Cell_Phone_Use_Latency_in_a_Midwestern_USA_University_Population). The date was not confirmed, and only a search summary was read. 62% of people waiting used a phone. About half of those used it on arrival, and the others began within 10 seconds.
3. [TCRP Web Document 6, part 4](https://onlinepubs.trb.org/onlinepubs/tcrp/tcrp_webdoc_6-d.pdf), Transportation Research Board, undated in the material read, and read through a search summary. It gives 0.48 to 0.50 m between people in disciplined lines and 0.9 to 1.1 m for a comfortable level of service. Take the comfortable range.
4. [Crowd dynamics, chapter 3](https://www.gkstill.com/CV/PhD/Chapter3.html), G. Keith Still, thesis published in 2000. It gives Fruin's body ellipse of 57.9 by 33 cm. Take the shoulder width for clearance.
5. [GTA V scenario names](https://pastebin.com/wSXf3B6b), 9 July 2015. It lists standing impatiently, standing with a phone and sitting at a bus stop separately, without timing.
6. [Waterloo nightlife in the spotlight](https://thecord.ca/waterloo-nightlife-in-the-spotlight/), The Cord, date not confirmed. One local club regularly has a lineup outside.
7. [Food trucks in Waterloo](https://roaminghunger.com/food-trucks/waterloo-on-canada/), Roaming Hunger, seen December 2026. Food trucks operate locally.
8. Project data, read in December 2026: the food directory, `src/connections.ts`, `src/student-rooms.ts`, `src/city-linden.ts`, and the shelter, bus post and signal records.
## Player experience

The player walks into a coffee shop at half past eight in the morning. Four people stand in a line that leaves the door clear. Two look at phones, one shifts weight, and one touches a cuff to check a watch. The person at the till steps aside, the next walks forward, and the movement passes down the line one person at a time.

The player stops behind the last person. Nothing appears on the screen. The next customer stands behind the player, which shows that the line has accepted them. When the line moves and the player does not, the person behind says something short, and later walks around. The player can leave at any moment by walking away.

If the player instead steps into the middle, heads turn. The person directly behind is the most likely to object, with a stare, a few words or a hand on the shoulder. Sometimes nobody says anything. If the player stays, a second round follows. Going straight to the counter while others wait is noticed in the same way, but the counter still serves the player, except where the owner of the line refuses.

At a crosswalk people stand back from the curb in loose rows, and the front row goes first. At an elevator they leave a gap for people coming out. At a bus shelter they look down the road.

A bad version has identical people in a ruler-straight row, a line through a wall or doorway, everyone stepping in the same frame, a player browsing a shelf treated as a cutter, or a repeated complaint. The player must never be pushed, frozen, added to a line against their wish or told by a prompt to join one.

## Behaviour and numbers

### Three ways of waiting

| Mode | Used for | Order | Shape |
|---|---|---|---|
| `line` | Counters, food trucks, ATMs, washrooms, club doors, event doors, bus doors | First come, first served | Places along a path |
| `cluster` | Elevators, bus shelters and stops, pickup counters | Arrival order is remembered but not visible | Loose places or an owner's slots |
| `kerb` | Crosswalks | None | Rows behind the curb |

### Line geometry

- Places are 0.90 m apart, centre to centre. This matches the bank, clinic and checkout specs and lies in the comfortable range of reference 3.
- Each person stands off the exact place by up to 0.06 m along the path and 0.08 m sideways, and turns by up to 6 degrees. These chosen offsets come from a stable draw of resident ID and line ID. The smallest possible spacing is 0.90 − 0.12 = 0.78 m, which is more than the 0.33 m body depth.
- The first place is 0.90 m from the service position at counters and trucks, 1.50 m at ATMs for privacy, 1.20 m from a washroom door and 0.90 m from a club or bus door. All are chosen.
- The default capacity is ten places and the maximum is sixteen (chosen). An owner may set a lower number or supply its own list of places.
- A line never passes through a doorway. An indoor line that fills the room is full, and a line at an outside door stands wholly outside.

### Finding the path

An owner supplies a service position, the direction in which the line should leave it, and any keep-clear zones. The path is found once and cached.

1. Start at the service position and look for the next place at the required distance. Try 13 headings in 15 degree steps, from 90 degrees left to 90 degrees right of the previous heading.
2. Reject a candidate if a standing body 0.30 m in radius and 1.74 m high cannot pass from the previous place to it. Test the sweep every 0.05 m. Outdoors use `navigation.clear(a,b,profile,false)`, which knows only the ground. Indoors use `navigation.clearSection(edge,a,b,profile,false)` with a `floor` edge whose `support` and `room` are `room:<building>:<level>`. The room must be loaded. The `false` leaves out traffic. Neither call ever sees people.
3. Reject a candidate closer than 0.85 m to any earlier place that is not its neighbour, so a folded line does not touch itself.
4. Reject a candidate inside a keep-clear zone. Every doorway has one that is 1.5 m deep and 0.6 m wider than the door. The staff side of a counter, an elevator's exit aisle and marked crossings are also keep-clear zones.
5. Rank the rest by 0.5 × turn ÷ 15° + deviation from the owner's direction ÷ 15°, lowest first. Break ties by candidate order from left to right. A straight continuation in the owner's direction costs 0.6. Search depth first and step back when stuck. Stop at the wanted capacity or after 2,000 tries, and keep the longest path found. Spend at most 0.5 ms in one frame and continue in the next.

The rule was prototyped in node against the game's authored physics, without running the game. It found eight places at the Petro-Canada counter in 104 tries, and it bent round a 0.60 m obstacle on open ground in 130. The time it takes was not measured.

Search again when a wall, fixture or keep-clear zone within 2 m of the path changes. People already in line keep their order and walk to the new places. For a temporary obstacle, such as a dropped crate, do not search. The affected person stands up to 0.35 m to the side, or leaves that place empty.

### Joining

A resident makes a normal navigation trip to the last open place. `navigation.plan` moves nobody, so follow `src/things/messaging-backend/travel.ts`: await `handle.result`, check that `status` is `ready` and the body has not moved, then call `guide(id,handle,heading)` with the numeric city ID. Within 2.5 m of the place, this item reserves the place. If somebody else takes the last place first, the arriving person goes to the next one. Two arrivals in one simulation tick are ordered by distance and then by resident ID.

Before joining, a resident estimates the wait as people ahead, including those being served, × mean service time ÷ open servers. They join when the estimate is no more than their patience.

| Kind | Patience | Mean service, when the owner gives none | Largest number ahead accepted with one server |
|---|---|---|---|
| Coffee and fast food | 10 min | 35 s | 16, limited by capacity |
| Food truck | 15 min | 60 s | 15 |
| Washroom | 8 min | 120 s | 4 |
| ATM | 6 min | 120 s | 3 |
| Club or event door | 30 min | 20 s | 16, limited by capacity |

All these values are chosen. Outdoors without cover, rain or falling snow multiplies patience by 0.5, and an air temperature below −10 °C multiplies it by 0.7. Together they give 0.35, so a food truck's 15 minutes becomes 5.25 minutes. A person in line gives up after actually waiting for patience × a stable draw from 1.0 to 1.5. They step out sideways to the clearer side, and the line closes up. A person who is already the head never gives up.

A party takes consecutive places in its own order. If it does not fit, the whole party is refused. One member may hold a table if the venue asks for that.

### Moving up

The timeline starts when the owner reports that service is free.

| Time | Event |
|---|---|
| 0.0 s | The owner calls `next`. The head is chosen and can no longer be changed by a new arrival. |
| 0.3 s | The head looks up. A phone drops to waist height. |
| 0.6 s | The head starts walking to the service position. |
| 0.6 s + reaction | The second person starts, and so on down the line. |
| Head arrives | `called` becomes `served`, and the owner may begin its transaction. |
| 6.0 s without movement | The head is skipped, moves to second place and `next` is called again. After a second skip they leave the line. |

Each follower starts 0.35 to 0.70 s after the person ahead, from a stable draw per person. Tests force 0.45 s. People walk at 1.0 m/s and accelerate and brake at 2.5 m/s², so one place takes 0.4 + 0.5 + 0.4 = 1.3 s. While two people walk 0.45 s apart, the gap between them reaches 0.90 + 0.45 × 1.0 = 1.35 m. At 0.70 s it reaches 1.60 m. These values are chosen. The 0.6 s head start and the 6 s skip match the bank spec.

### Several servers

One line can feed several servers, as at a bank, and each `next` names the server. Separate lanes can also stand side by side, and a joiner chooses the lane with the shortest estimated wait and then the nearer one. When an owner opens a new lane beside a line of four or more, the back half moves over in order (chosen). From eight people, places five to eight become one to four of the new lane. When a lane closes, the person being served finishes and the others join the shortest open lane in their old order.

### What people do while they wait

- Of all people waiting, 62% use a phone. Half of those hold it on arrival, and the other half take it out after 1 to 10 s. A session lasts 12 to 40 s and is followed by a break of 6 to 20 s. The session lengths are chosen.
- The phone is the existing model `ctx.city.devices.mobile` with the `phone` grip from `held-props-and-grips`. People holding something in both hands, children under 10 and people wearing mittens do not use one. The game has no child bodies or mittens yet, so the last two rules only read age and outfit data. The phone is a `held` layer, which outranks a `gesture` on the same arm, so every gesture uses the free arm. If `playLayer` still refuses, the gesture is skipped.
- Of the people without a phone, 30% check a watch every 40 to 110 s (chosen). The look lasts 1.8 s: 0.5 s to raise the arm, 0.8 s to look and 0.5 s to lower it. The game has no wristwatch model, so only people in long sleeves do this. The runner, server and barista models have short sleeves (`tools/models.py`) and the other street models have long ones. Sleeves cannot slide, so the free hand only touches the cuff.
- Everyone shifts weight every 8 to 20 s (chosen). After half of their patience has passed, the interval becomes 5 to 12 s, and a sigh, a look at the counter or folded arms may replace the shift.
- People look at what they are waiting for. At a counter it is the menu or the person being served. At a crossing it is the signal. At an elevator it is the floor display or the doors. At a bus stop they look down the road toward the bus every 15 to 40 s. At a club door it is the door staff. Each look lasts 0.8 to 2.0 s (chosen).
- No two neighbours may start the same gesture within 0.7 s of each other. The later one is delayed.
- A person looks up 0.3 s before walking. A phone stays in the hand at waist height for a one-place move and is not used while walking.
- Nobody in a line leans or sits. People in a shelter use its seats through `smart-object-actions` when that item exists.

### The player's place

There is no prompt and no key. The player takes the open place at the end by standing within 0.60 m of it, slower than 0.30 m/s, for 1.0 s. From then on the next arrival goes to the place behind the player. These limits are chosen. The place never holds, turns or moves the player.

- When the place ahead becomes free, the player walks forward or does not. If the player has not moved 4.0 s after the person ahead has stopped at their new place, the person behind says one short line. At 8.0 s that person walks round if there is 0.80 m of free width, and the player's place moves back by one. If there is no room, the person repeats a gesture every 12 s and waits.
- The place is lost after the player has been more than 1.35 m from it for 3.0 s. The line then closes. Returning means joining at the end.
- When the player is at the head and service is free, using the counter in the ordinary way serves them. `Activity.serve` keeps its reach of 2.47 m, so the use succeeds slightly before the player reaches the counter.
- Residents who find the player in their way stop 0.70 m short. This item must do that itself, because guided residents do not avoid the player. `separateContacts` in `src/crowd.ts` keeps 0.69 m only by moving the player back when the player walks into somebody. So a player cannot stand on the path between two people 0.90 m apart, and an insert happens at least 0.53 m to the side.
- Washroom lines keep the player out of the order, as the bathrooms spec requires. People there wait behind the player, but the player is never called.

### What counts as cutting

An **insert** is confirmed when all of the following hold for 2.0 s without a break. The person stands within 0.80 m of the path between the head and the last person, moves slower than 0.30 m/s, faces within 60 degrees of the line's forward direction and does not hold a place there. There must be at least one person behind them. Someone crossing a line, facing a shelf or talking to a person in line is not cutting. A player speaking to a person in the line, which is when `crowd.hold` is that person's ID, is exempt until 2.0 s after the conversation ends. A held person does not move up until then.

A **jump** is confirmed at once when a person takes service while someone else is waiting for it and they are not the head. For the player at a food counter this is the committed purchase, not the opening of the menu.

At an elevator or a bus door, boarding early is a cut only if somebody who arrived earlier is left behind because the car or bus is full. At a crosswalk nothing is a cut.

A resident cuts in on one join in 200 (chosen), and only into a line of at least four. Children, staff and people in a party never do. When someone objects, a resident who cut leaves for the end of the line with probability 0.80 and otherwise stays.

### Who reacts

Position +1 is the person directly behind the cutter, +2 the next one back, and −1 the person directly ahead. The draw has two steps, so that it reproduces both the rate for each person and the rate for the whole line in reference 1.

| Case | +1 objects | If +1 objects, others also object | If +1 does not object |
|---|---|---|---|
| One cutter, first time | 0.364 | −2 0.124, −1 0.405, +2 0.102 | −1 0.125, +2 0.167 |
| Two cutters, or the same cutter again within 10 min | 0.869 | −2 0.049, −1 0.235, +2 0.470, +3 0.105 | −1 0.10, +2 0.20 |

For one cutter, the chance that anyone objects is 0.364 + 0.636 × (1 − 0.875 × 0.833) = 0.536. The study found 0.540. For two it is 0.869 + 0.131 × (1 − 0.90 × 0.80) = 0.906, against 0.913. Treating a repeat like two cutters is chosen, since the study did not test it.

For a jump the person waiting at the head counts as +1 and nobody is ahead. The chances become 0.364 + 0.636 × 0.167 = 0.470 and 0.869 + 0.131 × 0.20 = 0.895. In a line of one, only the +1 draw applies, giving 0.364 and 0.869.

Only a person on the same floor with a clear line to the cutter can react. Use `perception.probe` with an explicit pose at the person's eye, turned toward the cutter, and one `motion` point at the cutter's chest. A probe by ID would use the way the body faces and see only 55 degrees to each side, so the people ahead at −1 and −2 could never react. Turning the pose stands in for hearing a shuffle behind (chosen). `motion` works to 4 m even where indoor light reads 0, and after an insert everyone from −2 to +3 is within 2.5 m. Walls, fixtures and shop glass block the line, because the live scene has no clear layer. People never block it. A person who cannot see is skipped, and nobody else takes over their draw.

The kind of objection comes from the study's shares of 10.1, 21.7 and 14.7, which sum to 46.5. A physical reaction has a chance of 0.217, a spoken one 0.467 and a nonverbal one 0.316. People under 16, people holding something in both hands and anyone more than 0.9 m from the cutter replace the physical reaction with a spoken one.

- **Nonverbal:** a stare of 1.5 to 3.0 s, sometimes with an open hand or thumb toward the end of the line.
- **Spoken:** a short original line with a look. Examples are "The line starts back there", "We're all waiting here" and "Sorry, there's a line". The set has at least 12 lines for objections, 6 for a player who has not moved up and 4 for thanks.
- **Physical:** a hand on the shoulder or a tug at the sleeve for 0.6 s with a spoken line. It moves neither the player nor the camera, does no damage and does not start a fight. If the hand cannot reach within 0.15 m of the shoulder, it becomes a gesture.

### Timeline of a cut

Time starts at confirmation, which for an insert is 2.0 s after the player has stopped.

| Time | Event |
|---|---|
| 0.0 s | `cut` is sent. All draws are made and fixed. |
| 0.10 to 0.35 s | Everyone within +3 to −2 who can see turns their head, including people who will not object. |
| 1.0 s | The nearest person who drew an objection acts. |
| 2.2 s | A second objector acts, and then one more every 1.2 s. |
| 6.0 s | If the cutter is still there and someone has objected, a second round is drawn with the repeat rates. |
| 12.0 s | Staff at a staffed counter point to the end once. Staff are the nearest room patron of type `counter` within 4 m of the service position. Without one, nobody points. A line marked `refuse`, such as a bank, now declines service. |
| After 12.0 s | No more words. People glance at the cutter every 8 to 14 s. |

One episode has at most three spoken lines, and no person speaks twice. An objection whose time has not yet come is cancelled if the cutter leaves. A line that has started is finished.

The episode ends when the cutter has been more than 1.35 m from the path for 1.0 s, or has joined the end. With probability 0.25 (chosen) the last person who objected gives a nod or a short thanks. If the cutter is still there at 12.0 s, or if nobody objected by 6.0 s, the line gives in. The cutter gets the place where they stand, and people behind leave room at the next move. A `refuse` line never gives in.

A jump cannot be undone, so it has only the head turns, the first round and one glance as the player leaves.

### Crosswalks

Waiting places lie in rows of five across the end of the crosswalk, 0.75 m apart, with up to three rows 0.80 m apart. The first row uses the wait point supplied by the crossing. People fill the nearest free place, starting in the centre of the front row. A sixteenth person waits at the back edge of the group if navigation finds room, and otherwise 2 m along the sidewalk.

Each group belongs to one crossing row and is named by its navigation gate, such as `cross:1356`, because two crossings can start about a metre apart. Where places of two groups are closer than 0.75 m, the later arrival takes the next free place.

`junction-control-and-signal-timing` controls 25 junctions today, and its `aspect(id,'walk')` gives the walk state of their crossings. Other crossings use navigation's older timing through the same gate. These two decide whether people may walk, and navigation decides whether a particular person's path is safe. This item never releases anyone against them. After the release, each person starts 0.3 to 0.9 s later, plus 0.5 s for each row behind the first. If the walk period ends before somebody starts, they stay. When `street-crossing-behaviour` exists, it takes over the decision to cross and this item supplies only places and waiting behaviour.

### Elevators

Waiting places lie on the landing in rows, starting 1.0 m from the doors, with columns 0.75 m apart and rows 0.80 m apart. The centre column stays empty. In each row the columns next to the centre fill first. The open aisle is 1.5 m between body centres, or 0.90 m between bodies of 0.30 m radius. A place that the body test rejects is skipped and the next one is used. The group is limited to 14 people, as `building-elevators` requires. Residents do not ride lifts today, so until that item exists the landings get their places but no filler.

People leaving the car go first. Then one person boards every 1.2 s in arrival order, with ties settled by resident ID. The car's own capacity decides who stays behind. Those people keep their arrival order.

### Bus stops

People first take the standing slots of a shelter: 4 at a standard one, 6 at a long one, 8 at a Davis one and 12 at a double one. The shelters labelled `standing`, `south` and `club` and the five with no label use the standard 4 (chosen). A slot that the body test rejects is skipped. When those are full, or at a bare post, they stand in a loose group from 0.8 to 4 m along the sidewalk from the post, at least 0.8 m apart and 0.6 m back from the curb.

The present code has no scheduled buses, bus doors or boarding. Until `bus-stop-boarding-behaviour` exists, people at stops only wait.

When the owner of a bus calls `board` with its open door, the riders for that route form a line at the door in arrival order while others stay put. Passengers get off first. The line has the ordinary 0.90 m pitch and starts beside the door, so it does not block the people getting off. The transit item decides how many may board and when the doors close. People left behind return to waiting with their old arrival order.

## States and edge cases

A person has one of these states: `approaching`, `waiting`, `called`, `served`, `leaving`. A line is `open`, `full`, `closing` or `closed`.

- **Service ends early.** If a server disappears during `called`, the person returns to first place. If the owner closes the line, everyone leaves one by one, 0.4 to 1.2 s apart, and their planners receive `closed`.
- **Fight, fear or injury.** A person who flees, fights, falls or dies releases their place at once. The line closes the gap after 3.0 s. A gunshot, a fire alarm or an explosion that makes over half the line flee closes it. The owner may reopen after 60 s. Fights after a cut belong to `src/encounters.ts`. This item never starts one.
- **Someone is hit in the line.** The body system decides the movement. The place is released when the body is more than 1.35 m from it.
- **A blocked approach.** If navigation cannot reach the place within 20 s, the person gives up with `blocked` and the reservation is removed.
- **No path.** With fewer places than wanted, the line runs with what it has. With none, the line sends `closed` with cause `unavailable`, `join` refuses with the same word, and the owner serves people directly.
- **A dead end.** When a narrow corridor is full, the next arrival is refused `full`.
- **Late results.** Each line has a generation number. Restarting increases it. A path or navigation result from an older generation is ignored and its reservation is freed.
- **An error in one line.** That line closes, releases its people and records the reason in `stats()`. Other lines continue. This needs a `try` around each line inside the update, because an error that escapes an update releases the whole feature and everything that depends on it. An error in `setup` stops every feature and the map, so `setup` only registers things and never searches for paths.
- **Losing the body.** When a waiting person's body is removed for distance or budget, they keep their place as data. They return at the same place, with the same gesture phase computed from the clock. If the budget is full, new joiners are refused, so the number of people shown is always the number waiting.
- **Doors and glass.** People on two sides of a glass wall or an open door are never in the same line.
- **Weather.** Outside lines without cover shorten as patience falls. Umbrellas and hoods belong to `weather-reactions`. No resident carries an umbrella today. When one does, an open umbrella increases the pitch at that place from 0.90 to 1.10 m.
- **Closing time.** The game has no opening hours yet. Until `business-hours-and-staffing` supplies them, filler counters open from 07:00 to 23:00 (chosen). At closing the line refuses new people and serves those waiting, unless the owner says otherwise.
- **Time skip.** The game clock's `subscribe` reports skips. A skip of over 60 s closes all lines and starts them again from the target for the new time.
- **Reload.** Nothing is saved. Owners define their lines again and unseen filler people are placed directly. The player's place and an unfinished cut are forgotten.
- **Leaving the area.** Lines beyond the update range of 60 m advance by whole service events, without gestures. Beyond the body range they are only counts.
- **The player in a vehicle or crouched.** A player in a vehicle or on a bicycle never takes a place or cuts. A crouched player counts as standing.

## Interfaces

All code goes in `src/things/queues-and-waiting/` and test tools in `tools/things/queues-and-waiting/`. There are no exported assets.

### What this item provides

The service is named `queues-and-waiting`. Positions are metres east and south, and angles use the game's yaw.

```ts
type Kind='counter'|'truck'|'atm'|'washroom'|'door'|'bus'|'custom'
type Refusal='full'|'closed'|'patience'|'blocked'|'budget'|'unavailable'
type Spot={x:number,y:number,z:number,yaw:number}
interface Queues{
  define(owner:string,line:{id:string,kind:Kind,mode:'line'|'cluster',level:string,
    services:(Spot&{id:string})[],out:number,capacity?:number,places?:Spot[],keepClear?:Zone[],
    covered:boolean,serviceSeconds?:number,onCut:'serve'|'refuse',acceptsPlayer:boolean,
    filler?:boolean,staff?:string}):{status:'ready',remove():void}|{status:'refused',reason:string}
  open(id:string):void
  close(id:string,now?:boolean):void
  addLane(id:string,beside:string):void
  join(id:string,actors:string[]):{status:'joined',ticket:string,ahead:number,seconds:number}|{status:'refused',reason:Refusal}
  leave(ticket:string,cause:string):void
  next(id:string,service:string):{actor:string,ticket:string}|undefined
  served(ticket:string):void
  tookService(id:string,actor:string):void
  reportCut(id:string,actor:string,waiting:string[]):void
  board(id:string,count:number,door:Spot):string[]
  kerb(anchor:string,actor:string):{x:number,z:number,row:number}|undefined
  order(id:string):readonly {actor:string,state:string,place:number}[]
  subscribe(id:string|undefined,listener:(event:QueueEvent)=>void):()=>void
  stats():{lines:number,waiting:number,drawn:number,reserved:number,guided:number,pathTries:number,errors:string[]}
}
```

`out` is the yaw in which the line leaves the service position. A `Zone` is a centre, a yaw, a width and a depth. The actor ID of the player is `player`. `define` answers at once, refuses an unknown kind or mode or an ID in use, and the line opens when its path has been found.

The events are `joined`, `advanced`, `called`, `served`, `left`, `refused`, `cut`, `objected`, `cut-ended`, `opened` and `closed`. Each has the line, the actor, the place, the UTC instant and a cause. `objected` also has the kind and the position relative to the cutter. Events are delivered in order at the start of the next update. A listener that throws is removed and named in `stats()`.

`tookService` is called where a purchase commits. In the present code that is `buy(type,steal,collect,point)` in `src/connections.ts`, just after `this.state.purchase` returns true. Add an optional callback there, `onCounterSale?:(point)=>void`, which this feature sets in `setup` and clears on cleanup. Call it only when `steal` is false and `point` is present, because shoplifting uses the same function. Each counter line records the food points joined into it. The feature matches `point` to them by x, y and z within 0.05 m and ignores a point with no line. Free water refills never pass through `buy`. The callback must not prevent a purchase or let an error escape.

### What it uses

| Item or file | What is used | State and fallback |
|---|---|---|
| `navigation` | `plan`, `guide`, `cancel`, `on`, `clear`, `clearSection`, and the gates for doors, lifts and crossings | Built and required |
| `src/crowd.ts` | `crowd.guidance` for the last 2.5 m, for standing and for moves within a line. `crowd.hold` is the ID of the resident the player is talking to | Built |
| `character-animation` | `playLayer` for arms, gaze and gestures | Built and required |
| `held-props-and-grips`, `resident-model` | Phone, grip, sleeves and age | Built and required |
| `perception` | `probe` with an explicit pose, as described under Who reacts | Built and required |
| `localized-text-system`, `subtitles-and-captions` | Text of spoken lines and `Captions.attach` | Built and required |
| `voice-pipeline` | `connect` throws `Unknown voice consumer` for a name missing from `routes` in `consumers.ts`. Milestone 4 adds `'queues-and-waiting':['direct']` there first | Built and required. Without a recorded take, show the caption and move the mouth for 1.2 to 2.0 s |
| `junction-control-and-signal-timing` | `aspect(id,'walk')` for its 25 junctions | Built and required |
| `smart-object-actions` | Register a provider of kind `line`, which returns the next actor for a definition that names a line. Also use shelter slots and seats | Not built when this was written. Use this item's own places and movement, and add it to `requires` only if it is registered at build time |
| `everyday-motion-library` | `text-standing` and other idle clips | Not built. This item supplies its own arm layers |
| `resident-voice-barks` | Recorded takes of the spoken lines | Not built. Captions as above |
| `customer-demand` | Arrivals at each business | Not built. The filler demand under Coverage |
| `building-elevators`, `street-crossing-behaviour`, `bus-stop-boarding-behaviour` | Later owners of cars, crossing decisions and boarding | Not built. Use navigation's crossing gate. Today's lift is a floor menu for the player (`src/lift.ts`), so cars and bus doors come from the test controls |

`requires` lists only features that are registered at the time of the build, because one unknown ID stops the whole host.

**Holding a body.** Navigation deletes a person's guidance on its next step after `arrived`. This item requires `navigation`, so it updates later in the same frame. It must write `crowd.guidance` for every waiting person in every update, with `moving` 0 while they stand. Guidance has no action field, so gestures are layers over the walk pose. When a person leaves, keep writing until their new plan is ready, then stop and call `guide` in that update.

A pedestrian taken from a street route would jump when released, because their place on the route keeps moving with the clock. Subtract the frame time from `route.time` in each update, as `src/connections.ts` does during a talk, and walk them back to that point before deleting guidance. A seated or standing room patron is walked back to their spot in the same way.

**IDs.** `join` takes the string IDs of `resident-model`. Bodies and guidance use the numeric city ID, matched through `resolve('city',id)`. An actor with no city ID can hold a place only as data.

### Who decides

- The server decides when service is free, and this item decides who is next and where they stand.
- Navigation decides whether a person can walk somewhere, and the crossing gate when they cross.
- A person held by `src/encounters.ts` is released from the line.

### Hooks for other items

| Item | Hook |
|---|---|
| `bank-branch-interiors` | Its own places through `places`, up to its limit, with `onCut:'refuse'` |
| `bathrooms-generator` | Kind `washroom`, two places and `acceptsPlayer:false`. Its `cut` event calls `reportCut` |
| `clinic-and-dental-office-interiors`, `pharmacy-interiors` | Their own three places. The pharmacy pickup line is a second line with its own list |
| `checkout-counters-and-tills` | One line per lane with capacity 2, and `addLane` |
| `building-elevators` | A `cluster` with the landing places, and `order` for boarding |
| `tickets-and-venue-entry`, `kitchener-rangers-fans` | Kind `door`, several services and `addLane` |
| `nightlife-behaviour`, `private-security-and-bouncers` | Kind `door` with `staff`. They choose when to call `next` and whom to turn away, using `leave` with cause `refused-entry` |
| `courthouse-staff-and-visitors` | One `door` line at the security check |
| `food-and-ice-cream-trucks`, `kitchener-market-crowd` | Kind `truck` with an outdoor service position and direction |
| `in-world-atm-and-bank-screens` | Kind `atm`, with `tookService` when a card goes in |
| `hospital-staff-routines`, `shopping-behaviour`, `shop-service-flow` | `join`, `order` and events |
| `food-service-orders` | The order line, and a pickup `cluster` served in the order the kitchen finishes |
| `moods-and-emotions`, `reputation-and-gossip` | `left` with cause `patience`, and `cut` and `objected` with the witnesses |

`moods-and-emotions` decides when a person feels kept waiting. Gossip carries only the station shove story today, so a cut spreads nowhere until its owner adds a story kind.

### Test controls

None of these exists today. On localhost with `?qa`, `walk.queues` gives these controls, through one new getter beside `navigation` on the `walk` object in `src/main.ts`. They follow the pattern of `navigationQA` and are removed on teardown. Milestone 1 also calls `registerCapture('queues-and-waiting',…)`. Its `prepare` takes a fixture name and a timed list of the controls below, because a capture case cannot call page functions while it runs. Each later milestone adds the forced draws it needs.

- `clear()` closes all lines, stops the filler and removes test residents.
- `fixture(name)` creates one of the test lines named under Acceptance checks and resolves when its path is ready.
- `fill(id,count,{seed,reaction,phones,ages,models,offsets})` places residents directly under fixed numeric city IDs, with fixed looks and draws.
- `arrive(id,count,from)` sends residents to join by walking.
- `free(id,service,second)` reports that service is free at a set simulation second, counted from the call.
- `force({objections,kinds,thanks,givesUp,residentCut,gestures})` fixes named draws for the next episode.
- `player(actions)` runs a list of timed player poses and walks, measured from the same clock.
- `draws(case,count,seed)` runs the reaction draw without residents and returns totals.
- `state(id)` returns places, order, states, positions, gaps, gestures and the event list with simulation times.
- `walkSignal(on)` (milestone 5) affects only this item's release at `kerb`. `false` holds everyone. `true` places a call with that site's `request('cross:1356',…)` in `walk.junctionQA.all` and resolves with W, the second at which `aspect` next reads `walk`, which may take a signal cycle. It cannot add its own gate, because the junction already owns that ID and `registerGate` throws `Duplicate gate`.
- `car({leaving,room})` and `busDoor({count})` (milestone 5) stand in for the lift car and bus door, which do not exist.
- `cost()` (milestone 1) returns the mean and 95th percentile of this feature's own update time in milliseconds, from `performance.now` around the update.
- `demand(on)` turns the filler on or off. Temperature with snow comes from `walk.weatherQA.packet`. The harness fields `when` and `sky` set the clock and sky.

## Coverage

| Place | Count in the data | Lines |
|---|---|---|
| Food order points of the coffee, meal, burger, bowl, pizza, tea and cone types | 190 points in 113 buildings. They form 171 counters when points on one level within 3 m are joined. Two more points, a burger at (991.150, 352.820) and a cone at (993.347, 354.909), stand outdoors under building `0` and are not counted | One for each counter. The outdoor pair waits for `food-and-ice-cream-trucks` |
| ATMs | Three in the Student Life Centre (`src/student-rooms.ts`) and one in the bank lobby (`src/city-linden.ts`). None has a use point yet | One shared line for the three, and one for the lobby, for residents only until `in-world-atm-and-bank-screens` exists |
| Bus shelters and posts | 23 shelters and 62 posts | A waiting group and a boarding line for each stop |
| Crossings | 447 crossing rows. There are 71 signal records, and 25 junctions have a controller | Kerb places at each end of each crossing row |
| Elevators | Every existing lift landing | One group for each landing |
| Washrooms | Every one that its owner registers | One for each door |
| Food trucks and club doors | None in the present code | Opened by their owners through `define`. The test lines prove them until then |

The path rule was run in node on all 171 counters. It gave eight places, the number asked for, at 128 of them. It gave none at 43, because the service position was blocked or had no clear exit. Those 43, such as the coffee counters in buildings 1286020911 and 133938883, need a service position and direction written by hand in `src/things/queues-and-waiting/stances.ts`. Drink and snack points, which are mostly machines and shelves, get no line.

### Filler demand

Until `customer-demand` registers, each open counter within 60 m of the player has a target number of people waiting. The target is redrawn every 5 minutes from a Poisson distribution with the mean below and is limited to 8. All means are chosen.

| Local time | Coffee and tea | Other food |
|---|---|---|
| 07:30 to 10:00 | 4 | 0.5 |
| 10:00 to 11:30 | 2 | 1 |
| 11:30 to 13:30 | 4 | 4 |
| 13:30 to 17:00 | 1.5 | 1 |
| 17:00 to 19:30 | 1 | 3 |
| Other open hours | 0.5 | 0.5 |

When fewer people are waiting than the target, one arrives after an exponential delay with a mean of 30 s, limited to between 8 and 90 s. When at least two are missing, the drawn delay is halved. New people come first from nearby residents whose planner is free. Otherwise they appear outside the building where the player cannot see them, or at least 35 m away. If no such point is found within 20 s, that arrival is skipped. A closed business has no line. Each ATM line has a mean target of 0.3. Crossings, stops and elevators have no filler and hold only people who are travelling.

At most 20 filler people are drawn on desktop and 12 on mobile, within the existing body limits of 43 and 26. The nearest line is filled first.

## Art direction

This item adds no models, textures or materials. It adds zero draw calls, zero triangles and 0 MB of texture memory beyond the residents and phones that the game already draws inside its body limits.

From 30 m away a line should read as separate people with uneven gaps and different arm positions. Compare the posture with the existing resident idle.

The processing budget is 0.30 ms per frame on average and 0.60 ms at the 95th percentile on Ralph, for three lines with 20 drawn people in total (chosen). This excludes the ordinary cost of drawing and animating those residents.

## Milestones

```json
[
  {"title":"Lines form, bend and move up","goal":"Add the service, the path rule, joining, serving and moving up one person at a time, with the test controls and test lines, at one real counter and on open ground."},
  {"title":"People wait with phones, watches and glances","goal":"Give every waiting person the phone, watch, weight shift and gaze behaviour, with the stated shares and no matching neighbours."},
  {"title":"The player can stand in line","goal":"Let the player take, keep and lose a place by standing in it, with no prompt and no loss of control, and have people wait behind and walk round."},
  {"title":"People react to cutting in","goal":"Detect the player or a resident stepping into a line or taking service early, and play looks, spoken lines and a hand on the shoulder at the stated rates and times."},
  {"title":"Waiting at crosswalks, elevators and bus stops","goal":"Give crossings, elevator landings and shelters their waiting places, arrival order, exit space and release, including the boarding line at a bus door."},
  {"title":"Every kind of line, with lanes and failures","goal":"Support trucks, ATMs, washrooms, club doors, several servers, parties, giving up, weather, closing and all listed failures through the owner hooks."},
  {"title":"Lines across both cities","goal":"Open lines at all 171 food counters, the ATMs, crossings, landings and stops, with filler demand by time of day, a coverage audit and the performance budget met."}
]
```

## Acceptance checks

None of these checks has been run. The positions come from the project's data and authored physics, read in node. There, the Petro places, player spots and sight lines are free of solid parts, and `field` is dry and unblocked. The builder must confirm each camera's view in the running game and may move a camera by up to 1.0 m if a prop hides the subject.

**Common setup.** Open the game on localhost with `?qa`. Use the capture harness with `when:"2026-10-06T13:00:00-04:00"`, `seed:37`, `sky:"Clear"`, 1440 × 900 and steps of 1/60 s, unless a check says otherwise. Call `walk.queues.clear()` and `demand(false)`, create the fixture, and await its path, the residents' models and the phone model. Then set simulation time to 0.0 s. Reaction is forced to 0.45 s. Times below may differ by 0.05 s and positions by 0.10 m plus the stated body offsets. Checks 11 to 14 force the body offsets to zero. Positive pitch looks down. Record with a camera that does not follow the player's aim.

**Test lines.**

- `petro` is the coffee counter in building 143670689, level 1, floor 8.197 m. Load it with `walk.rooms.load` and `walk.rooms.enter`. The service position is (220.821, −767.930). The eight places, first to last, are (219.941, −767.744), (219.138, −767.336), (218.336, −766.928), (217.533, −766.521), (216.731, −766.113), (215.929, −765.706), (215.126, −765.298) and (214.324, −764.890). The line faces yaw −1.101.
- `field` is open ground between x 0 and 16 and z 90 and 100, with the service position at (15, 95) and `out` 1.571, which is west.
- `bend` is `field` with a solid cylinder of 0.60 m radius and 1.2 m height at (11.4, 95).
- `dead-end` is `field` with two walls that leave a strip 0.90 m wide for body centres around z 95, closed at x 12.
- `kerb` is the start of crossing row 1356, gate `cross:1356`, at (468.41, −244.42). Row 2923 starts only 1.24 m away and stays empty in the test. `lift` is the landing on level 2 of Dana Porter Library with floor 6.788 m, and `shelter` is the long shelter at (502.93, −259.72) with the post at (498.66, −256.70).

**Named cameras.**

| Name | Position (east, height, south) | Yaw | Pitch |
|---|---|---|---|
| Petro player | (217.474, eye height, −765.025) | 0.105 | 0.10 |
| Petro wide | (209.941, 10.597, −761.086) | −0.957 | 0.154 |
| Field player | (11, eye height, 99.5) | 0 | 0.10 |
| Field wide | (3, 8.0, 103) | −0.818 | 0.154 |

1. **Milestone 1, player camera.** Use `petro`, Petro player, and `fill` eight people. Free the service at 2.0 s. The head starts at 2.6 s. The eighth starts at 2.6 + 7 × 0.45 = 5.75 s and stops at 5.75 + 1.3 = 7.05 s. The starts are visibly one after another. No gap between neighbours exceeds 1.35 m plus 0.12 m of offset, and none is below 0.78 m.
2. **Milestone 1, wide camera.** Repeat check 1 from Petro wide. The line bends nowhere through a wall, shelf or counter, and a 1.5 m deep area inside the door at (211.227, −764.782) holds nobody.
3. **Milestone 1, edge case, bend.** Use `bend` and Field wide with ten people. The places are (14.1, 95), (13.2, 95), (12.331, 95.233), (11.881, 96.012), and then six more 0.90 m apart along z 96.012 from x 10.981 to 6.481. The nearest body centre is 0.359 m from the cylinder, which is more than the 0.30 m radius. Free the service five times, 40 s apart. Nobody touches the cylinder.
4. **Milestone 1, edge case, dead end.** Use `dead-end` and Field wide and send ten people with `arrive`. The path has four places. Four people join and six receive `full`. Nobody overlaps, and `stats().errors` is empty.
5. **Milestone 2, player camera.** Use `petro` with eight people, seed 37 and Petro player for 120 s, with no service. With `phones` forced to five, five people use a phone (0.62 × 8 = 4.96). Phones are held in the hand without passing through a face or sleeve. Free the service at 100 s. The head lowers the phone at 100.3 s and walks at 100.6 s.
6. **Milestone 2, wide camera.** Use `field` with ten people, Field wide, for 120 s. No two neighbours start the same gesture within 0.7 s. In a still taken every 10 s, no neighbours have the same pose and phase.
7. **Milestone 2, edge case.** Fill `field` with one person in short sleeves, one in long sleeves, one person whose age is forced to 8 (the body stays an adult's) and one person holding a cup in one hand and a bag in the other, with phones off for the first two. Force a watch look at 5.0 s for all. Only the person in long sleeves does it, from 5.0 to 6.8 s. The child and the person with full hands never take out a phone in 60 s. Then run the gesture draw for 10,000 people with seed 37. The share with phones is between 0.605 and 0.635, which is 0.62 plus or minus three standard deviations of 0.0049.
8. **Milestone 3, player camera.** Use `petro` with four people. Put the player at the fifth place, (216.731, −766.113), yaw −1.101, at 0.0 s. The player has the place at 1.0 s. Send one resident from the door at 2.0 s. That person stops at the sixth place, (215.929, −765.706), behind the player. No prompt or text appears, and the mouse and movement keys work throughout.
9. **Milestone 3, wide camera.** Continue check 8 from Petro wide once the resident has stopped, and set time to 0.0 s again. Free the service at 10.0 s and keep the player still. The fourth person starts at 10.6 + 3 × 0.45 = 11.95 s and stops at 13.25 s. The person behind speaks at 17.25 s and walks round at 21.25 s. The player is not moved by more than 0.01 m.
10. **Milestone 3, edge case.** Set up check 8 again. At 5.0 s walk the player to (217.565, −764.847), which is 1.52 m from the place. The place is lost 3.0 s after the distance passes 1.35 m, and the resident behind moves up. Repeat with a return after 2.0 s. The place is kept.
11. **Milestone 4, player camera.** Use `petro` with eight people and force the +1 person to give a spoken objection and nobody else to object. Walk the player from Petro player to (217.449, −765.693), yaw −1.101, and stop at 5.0 s. This is midway between the fourth and fifth places and 0.70 m to the side, so each neighbour is √(0.45² + 0.70²) = 0.832 m away, between the 0.69 m contact and 0.90 m hand limits. `cut` is sent at 7.0 s. Heads turn between 7.10 and 7.35 s. The fifth person speaks at 8.0 s with a caption. Leave at 9.0 s. No second round occurs, and the episode ends 1.0 s after the player is more than 1.35 m from the path.
12. **Milestone 4, wide camera.** Repeat check 11 from Petro wide but stay. Force one new objection in the second round. It comes at 13.0 s, and the staff member points to the end at 19.0 s. At most three spoken lines are heard. The staff member is one of the two existing room patrons of type `counter` behind this till, at (223.398, −766.805) and (222.413, −768.744). After 19.0 s people only glance, and the player holds a place in the order. Then free the service until the player is the head, walk to the counter with enough cash and empty hands, and buy a coffee. The purchase succeeds and no `cut` is sent.
13. **Milestone 4, hand on the shoulder.** Repeat check 11 with a forced physical objection, recorded from Petro player. The hand reaches within 0.15 m of the player's shoulder for 0.6 s, or becomes a gesture. The player's position changes by less than 0.01 m and the aim by 0 degrees. No damage and no encounter is recorded.
14. **Milestone 4, edge case, no false cut.** At the same position as check 11, face yaw 0.470, which is 90 degrees from the line's direction, for 10 s. No `cut` is sent. Then walk across the line in `field` between the places at x 11.4 and 10.5 at 1.4 m/s. No `cut` is sent. Then make a purchase in `petro` from the side with four people waiting. One `cut` of the jump kind is sent at the next update after the purchase, and the purchase is not blocked. Repeat by stealing the coffee. No `cut` is sent.
15. **Milestone 4, rates.** Run `draws` for 20,000 episodes with seed 37. For one cutter, the share with any objection is 0.536 ± 0.011, where 0.011 is three standard deviations of √(0.536 × 0.464 ÷ 20,000) = 0.0035. For a repeat it is 0.906 ± 0.007. For jumps the two shares are 0.470 ± 0.011 and 0.895 ± 0.007. The kinds divide 0.217, 0.467 and 0.316, each within 0.015.
16. **Milestone 5, player camera, crosswalk.** Use `kerb` with the player at (464.5, −242.5), yaw −1.114, pitch 0.10. Call `walkSignal(false)` and send seven people. Five stand in the front row and two in the second. Call `walkSignal(true)` at 40.0 s with traffic stopped, and take W from it. The front row starts between W + 0.3 and W + 0.9 s and the second between W + 0.8 and W + 1.4 s. Nobody starts earlier.
17. **Milestone 5, wide camera, crosswalk.** Record check 16 from (472.80, −235.43), 3.0 m above the local ground, yaw 0.454, pitch 0.197. The front row stands behind the curb and no two bodies overlap. Repeat with 16 people. Fifteen take the places and the sixteenth stands clear of the crossing.
18. **Milestone 5, elevator.** Use `lift` with the player at (−21.0, 32.7), yaw 1.885, pitch 0.10, and a wide camera at (−20.6, 9.188, 31.8), yaw 2.046, pitch 0.273. The lift point is (−25.070, 34.022), and people come out toward yaw −1.107. Send nine people in a fixed order. Furniture blocks two places of the second row and one of the third, so they stand four, two and three to a row and leave the centre column open. Call `car` with two people leaving and room for five. Both passengers leave first. Five people board in arrival order, 1.2 s apart, so the fifth starts 4.8 s after the first. Four remain in their old order.
19. **Milestone 5, shelter and bus.** Use `shelter` with the player at (499.4, −257.9), yaw −1.095, and a wide camera at (506.51, −252.57), 2.4 m above the local ground, yaw 0.464, pitch 0.173. Traffic is stopped. Send nine people, seven of them for the arriving route. Six use the shelter's standing slots and three stand within 4 m of the post. Call `busDoor` with a count of five, which calls `board`. Five of the seven walk to the door in arrival order and are released there, since no bus body exists. Two return to waiting and the other two never leave their places.
20. **Milestone 5, edge case, short signal.** Repeat check 16 but call `walkSignal(false)` at W + 0.6 s. Everyone who has not started by then stays. Those already crossing finish.
21. **Milestone 6, player camera, kinds.** In `field`, from Field player, create a food truck, an ATM, a washroom and a club door in turn, with three people each. The first places are at x 15 − 0.90 = 14.1, 15 − 1.50 = 13.5, 15 − 1.20 = 13.8 and 14.1. Each next place is 0.90 m farther west. At the club door, call `leave` with `refused-entry` for the head. That person walks away and the next one moves up.
22. **Milestone 6, wide camera, new lane.** In `field`, from Field wide, fill eight people and add a lane with its service position at (15, 92) at 5.0 s. People five to eight take the new lane's places at x 14.1, 13.2, 12.3 and 11.4 on z 92, in their old order. Four remain in the first lane. No bodies overlap on the way.
23. **Milestone 6, edge case, weather and patience.** In `field` as an uncovered truck line with a 60 s service, set falling snow and −12 °C with a `walk.weatherQA.packet` report, since the harness sky `Snow` does not set the temperature. Patience is 15 × 0.5 × 0.7 = 5.25 min, or 315 s. A resident with five people ahead accepts, since 300 s is within 315 s. One with six ahead is refused with `patience`, since 360 s is more. Force the giving-up factor to 1.0 and serve nobody. Each person except the head leaves 315 s after joining.
24. **Milestone 6, edge case, failures.** In `field` with eight people, make the third flee at 5.0 s, and the line closes the gap from 8.0 s. Remove the server while the head is walking, and the head returns to first place. Send a party of three to a line with two open places, and all three are refused. Close and reopen the line while a person is arriving. The old arrival is ignored. After `clear()`, `reserved` and `guided` in `stats()` are 0.
25. **Milestone 7, player camera, demand.** Use `petro` at 08:30 with `demand(true)`, seed 37 and the target forced to 4, from Petro player. Four people are waiting when the player first sees the counter. Over 10 minutes there are never more than four, the average is between 2 and 4, and nobody appears or vanishes in view.
26. **Milestone 7, wide camera.** Repeat check 25 from Petro wide at 12:15 with the target forced to 8. The line has at most eight people, the door area stays clear, and customers who have been served leave without walking through the line.
27. **Milestone 7, coverage audit.** Run `node tools/things/queues-and-waiting/audit.mjs`. It reads the food directory and room physics and prints 171 counters. Every one has at least one place, and none overlaps a wall, a fixture or a doorway zone. It lists each counter with fewer than four places and the object that limits it. It also reports both ATM groups, 23 shelters, 62 posts, and every marked crossing end and lift landing, with none missing.
28. **Milestone 7, edge case, time skip and reload.** Use an ordinary `?qa` page, because a clock pinned by the harness does not skip from its pinned time. Reach 08:30 on the next day with `walk.city.waitUntil(stamp,'test')`, where the stamp is day number × 1,440 + 510. With `demand(true)` and four people in `petro`, call `walk.city.elapse(120,'test')`. The line starts again from the 10:00 to 11:30 target with no resident in two places. Reload the page. No line state is found in the save, and the line starts again. Use `waitUntil` to reach 03:00, outside the chosen hours. No one is in line.
29. **Milestone 7, performance.** On Ralph, in an ordinary `?qa` page, make three field lines with service positions at (15, 92), (15, 95) and (15, 98), holding 8, 6 and 6 people, which is 20. Use Field wide, wait for all models, and measure 30 s with one service freed in each line every 10 s. `walk.queues.cost()` averages at most 0.30 ms per frame, and its 95th percentile is at most 0.60 ms. `walk.info().calls` matches the same 20 residents standing in the same places without lines, within 2.

## Out of scope

- Real customer numbers: `customer-demand`.
- Service, orders, prices and staff work: `food-service-orders`, `shop-service-flow`, `checkout-counters-and-tills` and `bank-branch-interiors`.
- Food trucks: `food-and-ice-cream-trucks`. Club doors and door staff: `nightlife-behaviour` and `private-security-and-bouncers`.
- Deciding when to cross: `street-crossing-behaviour`. Signals: `junction-control-and-signal-timing`.
- Elevator cars: `building-elevators`. Buses, their doors and boarding limits: `grt-network-and-timetables` and `bus-stop-boarding-behaviour`.
- Packed crowds without order: `dense-crowd-movement`. Fights after a cut: `src/encounters.ts`.
- Idle poses of the player: `lean-and-idle`. A wristwatch model: the future owner of accessories.

