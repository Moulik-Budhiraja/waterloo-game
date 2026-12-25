# Crowds at big events

## Summary

Big events in Waterloo and Kitchener fill with real residents who stand in groups, wander, press toward what they came to see, chant, climb on things and go home. A crowd is dense at the event and thin at its edge. When a pavement is full, people step into the road and traffic stops. At an unsanctioned street party police form a line, give three warnings and walk the crowd out through real exits. The same system serves every named event under Coverage, each with its own density, mood and exits. The player can walk through any of them without losing control.

## References

No footage was timed, so every motion timing without a source is marked chosen. "Opened" means the page itself was read on 24 December 2026. "Search summary" means that only a search engine's summary was read, so the figure is weaker.

- [Global News on St. Patrick's Day 2019](https://globalnews.ca/news/5076626/), March 2019, opened. The crowd peaked at 33,000, up from 22,000 in 2018.
- [Global News on St. Patrick's Day 2022](https://globalnews.ca/news/8690500/st-patricks-day-2022-waterloo-ont), March 2022, opened. Closures were announced at about 13:15 as about 15 house parties spilled onto the street.
- [Global News on St. Patrick's Day 2023](https://globalnews.ca/news/9630141/crowd-2023-st-patricks-day-street-party-waterloo), March 2023, opened. The crowd peaked at 8,000 in the early afternoon near Marshall and Regina and was dispersed in the early evening. Fencing had moved it away from Ezra Avenue.
- [Waterloo Regional Police release](https://wrps.ca/news/st-patricks-day-festivities-leads-charges-waterloo), 20 March 2026, opened. About 7,500 people were present at the 14 March peak.
- [Helbing, Johansson and Al-Abideen on crowd disasters](https://arxiv.org/html/physics/0701203v2), 2007, opened. Flow becomes stop-and-go when outflow falls below 0.8 persons per metre per second, and the critical density is about 6 people per square metre.
- [G. Keith Still on crowd density](https://www.gkstill.com/Support/crowd-density/CrowdDensity-1.html), undated, opened. It gives 5 people per square metre as the upper limit for a standing crowd, 4.7 in the UK Green Guide and 4 for moving queues.
- Weidmann's 1993 walking speed relation, search summary. It has a free speed of 1.34 m/s, a maximum of 5.4 people per square metre and a constant of 1.913 per square metre.
- [Ontario public order unit policies](https://homepages.web.net/~bthomson/geocities/CitizensPanel/Ontario_POU_Policies_2.htm), undated copy, opened. A unit has a supervisor and at least four squads of seven, which is 29 people.
- UN police training material, search summary. It puts at least 10 m between a cordon and a crowd.
- [Rangers Memorial Cup watch party](https://www.oursportscentral.com/services/releases/fans-rock-the-aud-as-rangers-capture-third-memorial-cup-from-afar/n-6369840), June 2026, opened. Hundreds of fans at the Aud erupted at the opening goal, and chanted after a disallowed goal and near the win.
- [2025–26 OHL season](https://en.wikipedia.org/wiki/2025%E2%80%9326_OHL_season), opened. It lists Rangers home playoff games on 27 and 29 March 2026. A search summary of the club's own pages agrees, at 19:00, but disagrees on later rounds, so only those two are treated as confirmed.
- [Kitchener Canada Day](https://www.kitchener.ca/arts-culture-and-events/events/canada-day/), 2026, opened. The event ran from noon to 23:00 around Carl Zehr Square, draws over 20,000 people a year and closed with pyrotechnics. A search summary puts the display at 22:30.
- [Christkindl Market visit page](https://www.kitchener.ca/arts-culture-and-events/events/christkindl-market/visit-christkindl-market/), 2026, opened. The market ran from 3 to 13 December at 200 King Street West.
- [Oktoberfest 2026 guide by WRX Property Group](https://wrxpropertygroup.com/kw-oktoberfest-2026-guide/), 8 October 2026, opened. It gives the Alpine Club as Habsburg Haus at 464 Maple Avenue, the Concordia Club at 429 Ottawa Street South, and the parade from Weber and Frederick at 09:30 to Bridgeport Road at about noon. The Transylvania Club's location was to be announced. A search summary of the festival's material says it and the Alpine Club present Habsburg Haus together.
- [Convocation proceedings](https://uwaterloo.ca/convocation/ceremonies/proceedings-and-schedule), 2026, opened. Graduates gather 90 minutes before the start, doors open 60 minutes before and the procession begins 20 minutes before.
- [UW move-in guide](https://uwaterloo.ca/campus-housing/movein-guide), 2026, opened. Move-in ran from 3 to 6 September with 30-minute slots, volunteers, carts and unloading zones.
- [campus.json](../../public/assets/campus.json), dated 13 December 2026, and [ground.bin](../../public/assets/ground.bin). All Ezra Avenue measurements below were computed from these files with a script.

## Player experience

The player walks up Ezra Avenue in the early afternoon of 14 March. The first people appear in twos and fives, then the gaps close. Groups face inward and talk, and single people thread through sideways. A chant starts from one loud person, spreads and falls apart. Somebody gets onto a parked van, the people below cheer, and the person climbs down.

People ahead turn their shoulders and give way, and the crowd closes behind. The player is slower only because bodies are there, never because a rule reduced their speed. Standing still, the player is left alone.

When a pavement is full, one person steps off the kerb, then a row, then half the street. Drivers stop, wait and turn back.

Late in the day officers stand in a line across the street and one reads a warning through a loudspeaker. After the third warning the line walks forward a few metres, stops, and walks again. The crowd drains into the side streets named in the warning. A player who stands still sees the line stop, hears an officer speak to them, and has time to decide.

At convocation families stand in loose rings around someone in a gown. The Canada Day crowd faces one way, goes quiet and then roars.

A bad version has an even carpet of people, identical bobbing, a chant that starts on one frame, or a police line that shoves people into a dead end.

## Behaviour and numbers

All durations are elapsed seconds of the [game clock](../../src/things/game-clock/index.ts). Positions are metres east and south.

### Who is in the crowd

The crowd consists only of residents whom the calendar has marked present. For each session read every resident's fact `fact(id,'events-calendar',sessionId)` from [resident-model](../../src/things/resident-model/index.ts) and keep those whose value has `state` `present`. The calendar never writes a departure to this fact. It writes `complete` and `missed` as kind `commitment` under the same key, so also read `fact(id,'events-calendar',sessionId,'commitment')` and drop the person when its `at` is later. After `close`, count only this item's own roster of people who have not left. The number of these people who have entered the site is n. Never add a body to make up a published count.

**Today n is almost 0.** The population file holds 2,493 people in 1,000 households, but 998 households have a null `home`, and the calendar's `offers` and `eligible` need a home or a route origin. Of the four people with homes, three have shifts that conflict with the party. Homes added at runtime by `home-life.ts` and `yard-life.ts` can add a few; count them in the running game. Ticketed and registered sessions (convocation, festhallen, Rangers) also need a ticket that `events-calendar/thing.ts` does not supply until milestone 3 of [tickets-and-venue-entry](tickets-and-venue-entry.md). So production shows no event crowd until the population owner supplies homes through `residents.unit(id,home,capacity,city)` or the calendar receives `routes`. `sessions()` must report each session's n, its expected `peak` and this reason. The checks use fixture counts.

People keep the friends and family they came with. Use [group-walking-and-formations](group-walking-and-formations.md) `of(member)` first, then the resident's `household`. Put the remaining people into groups with these chosen shares of groups: 25 percent of two, 25 percent of three, 20 percent of four, 15 percent of five, 10 percent of six and 5 percent single. The mean is 3.45 people.

### Profiles

Each session uses one profile. Core density is the target at the focus in people per square metre. The mean and edge follow from the shape rule below. Every value in this table is chosen, and the densities stay under the 4.7 guidance limit.

|Profile|Used by|Core|Mean|Edge|Milling / watching / passing|Base energy|Chants per 1,000 people per hour|Climb factor|
|---|---|---|---|---|---|---|---|---|
|`street-party`|St. Patrick's Day, homecoming street party|3.2|2.453|0.96|70 / 5 / 25|0.60|12|1.0|
|`fireworks`|Canada Day|2.5|1.917|0.75|45 / 40 / 15|0.35|2|0.2|
|`parade`|Oktoberfest parade|3.0|2.300|0.90|15 / 75 / 10|0.45|3|0.3|
|`festhalle`|Concordia, Alpine with Transylvania|2.2|1.687|0.66|65 / 15 / 20|0.60|8|0.1|
|`market`|Christkindl Market|1.8|1.380|0.54|40 / 15 / 45|0.25|0|0|
|`arena`|Rangers playoffs|2.8|2.147|0.84|35 / 25 / 40|0.65|10|0.1|
|`ceremony`|Convocation|1.5|1.150|0.45|75 / 10 / 15|0.30|0|0|
|`move-in`|Move-in weekend|0.8|0.613|0.24|30 / 0 / 70|0.30|1|0|

Match the series ID to a row first, because the calendar files convocation and homecoming as `sports`, the Christkindl Market as `festival`, and the festhallen as `meeting`. Any other session uses its category: `gathering` and `street` use `street-party`, `festival` and `screening` use `fireworks`, `market` uses `market`, `sports` uses `arena`, `procession` uses `parade`, and the rest use `ceremony`. A session gets an event crowd when its n first reaches 50 and keeps it until n is 0. The threshold is chosen because ordinary routines handle fewer people well.

### Footprint and density

Every site has a sheet in `src/things/event-crowd-behaviour/sites.ts` with a focus point or line, walkable zones, exits and climbable things. Divide its zones into 2 m by 2 m cells. A cell is usable when its centre is on a support, outside every building, fence, vehicle and water area, and at least 0.4 m from a wall. Each cell stores its walking distance to the focus in metres plus a chosen surface penalty: 0 for a closed carriageway, 2 for a footway, 4 for other paving, 40 for a lawn and 60 for a planted bed.

Sort the cells by that cost and then by cell key. The crowd occupies the first cells whose total area A reaches n ÷ (0.76667 × core). Let q run from 0 at the first cell to 1 at the last by area. The target density of a cell is core × (1 − 0.7q²). The factor 0.76667 is the mean of 1 − 0.7q², so the targets sum to n. The shape is chosen.

When n is 0 there are no occupied cells and no division by a density occurs. When A would exceed the usable area, raise every target by the same factor until the core reaches 4.7. When that is still not enough, hold later arrivals at the entries of the site, outside the crowd, and send them to the next open zone of the sheet. Refuse any step that would take a cell above 5.0. That is Still's upper limit and lies below the dangerous range of 6.

Ezra Avenue shows the arithmetic. It is 381.2 m long and 7.8 m wide with a 2 m footway on each side, so it offers 11.8 m² per metre. My 1 m grid count within 25 m of its centreline gives 3,020 m² of carriageway, 2,476 m² of footways and other paths, 11,302 m² of other open ground and 4,169 m² of buildings.

- 2,000 people need 2,000 ÷ 2.4533 = 815 m², or 34.5 m on each side. Counting driveways and side paths too, the grid gives 5,496 ÷ 381.2 = 14.4 m² per metre, which shortens this to 28.3 m.
- 7,500 people need 3,057 m². Past 40 m from the focus the nearby lawns fill as well.
- 20,000 people need 8,152 m². The street offers 381.2 × 11.8 = 4,498 m², so the crowd covers lawns too. All the open ground together is 16,798 m², so 20,000 people fit.

Recompute the occupied area every 10 s, or at once when n changes by more than 2 percent. Move the edge outward or inward by at most 0.5 m/s, chosen so that the edge never jumps.

### Movement

Desired speed v in metres per second depends on the density ρ of the person's cell: v = 1.34 × (1 − exp(−1.913 × (1/ρ − 1/5.4))). Use 1.34 when ρ is below 0.2 and 0 when ρ is 5.4 or more. This gives 1.06 at 1, 0.61 at 2, 0.29 at 3.2 and 0.04 at 5. The greatest flow is 1.22 people per metre per second, at a density of about 1.8. Multiply v by the resident's own walking pace divided by 1.34, with the ratio limited to 0.6 to 1.3.

A milling person stays with their group, 0.6 to 1.1 m from its centre and facing it. Each group stays for a time drawn from a lognormal distribution with a median of 240 s and a sigma of 0.8, limited to 30 to 1,500 s. It then moves to another cell 8 to 60 m away that is below its target density. A watching person faces the focus and shifts by up to 0.3 m to see. A passing person walks between two exits or between an exit and an attraction, choosing the route with the lowest travel time at current densities. Every standing person changes weight, posture or gaze at intervals drawn evenly from 4 to 11 s. All these values are chosen.

Seed each draw with resident-model's `seed` of `JSON.stringify(['event-crowd-behaviour',1,sessionId,personId,name,index])`.

When the player walks, people within 1.2 m of the path ahead receive a `yield` goal. They turn and step up to 0.5 m sideways, beginning 0.15 to 0.35 s after the player comes within range. People behind return to their targets after 1.0 s. In a cell at or below 4.0 the player must average at least 0.8 m/s while holding the move key and at least 1.6 m/s while holding run. In denser cells the yield range grows to 2.0 m and the same minimum applies. These values are chosen. If dense-crowd-movement resolves a contact differently, its contact result decides where the bodies are and this item only supplies the goal.

When the player and a resident touch, both stay solid. The resident takes the correction first, by a step of up to 0.5 m into free space. The player is displaced only by the ordinary controller contact and is never thrown, knocked down or carried. A run into someone is a shove owned by crowd-contact. Walls, glass, closed doors and floor levels separate cells completely, except for sound through the audio rules.

### Energy, cheers and chants

A session has an energy E between 0 and 1. E = clamp(base × phase × weather + boost, 0, 1). Phase is 0.6 for the first tenth of the public interval, 1.0 in the middle and 0.5 after the event closes or an order to leave. Weather is 1.0 in dry conditions, 0.8 in rain or snow and 0.6 in a storm, which matters only for sessions the calendar does not cancel for storms. Each cue adds its boost, which halves every 45 s, and boosts are summed and limited to 0.5. These factors are chosen.

|Cue|Boost|Response|
|---|---|---|
|Home goal at the Aud|0.5|Cheer by 95 percent within 0.2 to 0.9 s, then a chant|
|Home goal disallowed or goal against|0.1|Groan by 60 percent, then a chant with probability 0.5|
|Playoff win|0.5|Cheer for 8 s, then chants through the exits|
|Playoff loss|0|No chant, talk only, energy base falls to 0.25|
|Large firework or finale|0.4|Quiet for up to 1.5 s, then a cheer by 80 percent|
|Float, band or mascot passes|0.2|Wave and cheer by people within 15 m|
|Graduate comes out through the doors|0.15|Their own group cheers, 2 to 8 people|
|Someone reaches the top of a climb|0.1|Cheer by 50 percent within 12 m|
|Toast called in a festhalle|0.3|Glasses raised by 70 percent within the hall|
|Volunteers greet a new resident|0.05|Greeting by the 2 to 6 volunteers present|

A cheer starts per person after a reaction delay drawn evenly from the range in the table, or from 0.2 to 0.9 s, and lasts 1.5 to 4.0 s.

Chants start at the profile's hourly rate × n ÷ 1,000 × E ÷ base energy. For 2,000 people at base energy a street party gives 24 an hour. Allow at most one chant per 30 m radius and at most four in a session at one time. The starter is an adult with the `outgoing` trait from [personality-traits](personality-traits.md). Until that item is built, draw from the fifth of the adults present who have the highest `personality.interest` in resident-model.

A chant has a radius that grows from the starter at 1.5 m/s up to 4 + 10E metres. In the arena seating it can reach 40 m. A person inside the radius joins with probability 0.2 + 0.6E, multiplied by 0.5 for children under 13 and people over 65. It lasts 4 to 12 repetitions, drawn evenly. The tempo is 2.0 beats per second and the phrase is four beats, so one repetition lasts 2.0 s and a chant lasts 8 to 24 s. Each joiner starts on the next phrase and holds a timing error drawn from a normal distribution with a standard deviation of 60 ms, limited to 150 ms either way. In the last two repetitions each person drops out with probability 0.4 per repetition. If fewer than three people join within 4.0 s, the starter stops and laughs or shrugs. These values are chosen.

Use only these original lines. Street party: "Ez-ra! Ez-ra! Hey! Hey!" and "All day! All day!". Arena: "Go, Kitch-en-er!" and "Blue! Red! Blue! Red!". Canada Day: "Ca-na-da!" and a countdown from ten before the finale. Festhalle: the common toast "Prost!". Parade: "Throw some candy!". Move-in volunteers: "Welcome home!".

The nearest six chanting or cheering people to the player speak with their own voices. All others contribute to the crowd sound bed. Six is chosen because voice-pipeline plays at most eight at once. Show one caption for each chant.

Voices cannot play today: the voice pack holds 0 takes, so every request ends as `missing rendition` with no caption, and `connect` throws for an owner missing from `voice-pipeline/consumers.ts`. Milestone 2 adds `'event-crowd-behaviour':['direct']` there and the lines as `speech` messages in `localized-text-system/messages.ts`. Until takes are recorded, each near voice is an audio-system `instrument` source, and this item attaches one `shout` caption per chant itself.

### Intoxication

Each person's a, from 0 to 1, is the `strength` returned by `read(id)` in [intoxication-states](intoxication-states.md). Do not use its `level`, which is a step. Until that item is built, use a chosen fallback. At a street party 65 percent of adults of 19 or older have a level drawn evenly from 0.2 to 0.8. At a festhalle 60 percent draw from 0.1 to 0.6, and at the arena 35 percent draw from 0.1 to 0.4. Everyone else, everyone at other profiles and everyone under 19 has 0. The fallback feeds only the formulas in this spec and is never saved as a fact about a person.

### Spilling into the road

The calendar's `restrictions(link,t)` decides whether a road is closed in advance. The St. Patrick's session has no links, so `through` is never false on Ezra today, and the site sheet's `closed` list of road stretches adds what the calendar lacks. When either closes a road and the last vehicle has left, its carriageway cells become usable. When the road is open, the crowd takes it in stages, and each side of the road is judged separately.

|Stage|Carriageway in use|Enter when|Leave when|
|---|---|---|---|
|`kerb`|none|start|–|
|`edge`|1.2 m from that kerb|footway cells beside a 10 m stretch average over 2.5 per m² for 60 s|under 1.2 per m² for 180 s|
|`lane`|up to the centreline, 3.9 m on Ezra|the `edge` strip averages over 2.5 per m² for 60 s|under 1.2 per m² for 180 s|
|`full`|whole width, 7.8 m on Ezra|either lane averages over 2.5 per m² for 60 s|under 1.2 per m² for 180 s|

The thresholds are chosen. The gap between 2.5 and 1.2 stops the state from flickering.

A person steps off the kerb only if no vehicle will reach them within 4.0 s at its present speed. At 30 km/h that is 33 m. Watch vehicles in both directions. At `edge` drivers slow to 15 km/h. At `lane` and `full` publish the blocked stretch so that new trips take another route. A vehicle caught inside stops, waits, and may creep at up to 1.5 m/s only while 2.0 m ahead of it is clear. People keep 0.6 m from its bodywork.

Milestone 3 must build the vehicle side, because [traffic.ts](../../src/traffic.ts) has none of it. Its cars brake only for residents with a `route` or `mode`, so they would drive through event bodies. Wrap the existing `traffic.pedestrianLimit`, which `navigation/thing.ts` already sets: return the smaller of its value and this item's clear metres minus 2.0, and restore it on stop. Ambient cars do not read `navigation.change`, sound a horn or turn round, so Milestone 3 also adds a U-turn at the last junction before a blocked stretch. The map has no traffic lane on Ezra Avenue. The nearest is Albert Street, 105 m from F, so on Ezra these rules act only on fixture vehicles until road data adds a lane.

If a vehicle does strike someone, the vehicle and body owners resolve the collision, this item stops chants within 30 m, and panic-and-crowd-flight decides whether people run.

No emergency vehicle drives in the game today, so the fixture supplies one, and the future vehicle owner calls `corridor`. When an emergency vehicle with its lights on comes within 40 m, clear a corridor 3.5 m wide along its path. People move to the nearer side at 1.0 m/s, at most 1.75 m. No stage change may close that corridor until the vehicle has passed by 10 m.

### Climbing

People climb real objects: parked vans and cars, low walls, utility boxes, large bins, planters, porch roofs and fixed barriers. A target needs a lip between 0.4 and 2.6 m above the climber's feet, a top of at least 0.3 m² that slopes less than 20 degrees, and head clearance of 1.9 m. Street trees, light poles, signs, catenary poles, transformers and anything the item owner marks as energised are excluded. Exclude every target within 3 m of a live overhead wire.

Each milling adult under 40 attempts a climb at a rate per minute of 0.0008 × climb factor × (1 + 2a) × E. With 2,000 milling adults, a = 0.5 and E = 0.6, that is 1.92 attempts a minute. If no target within 25 m has room, nothing happens.

A target holds floor(top area ÷ 0.5 m²) people, limited to 6, and also no more than its owner's stated load at 80 kg a person. A top of 0.3 to 0.5 m² holds one.

The climber walks to the lip, waits up to 5 s for it to be free, climbs with the shared mantle motion, straightens up, raises their arms or films for a time drawn from a lognormal distribution with a median of 45 s and a sigma of 0.5, limited to 15 to 180 s, and climbs down on the freest side. The space they will land in must be below 2.0 per m². Otherwise they call down and wait.

The chance of falling during one climb is 0.01 + 0.10 × a². A fall uses the physics owner's body. A person hit by the falling body is also passed to the physics owner, and both can be hurt. People within 5 m step back 1.5 m and look. These values are chosen.

Damage from standing on a car, such as a dented roof, goes to the vehicle's owner as a contact with the climber's mass. The player can climb the same objects with ordinary controls and gets the same cheer.

### Police line and dispersal

Major-event-operations decides whether and when to disperse. Until it exists, use this fallback, which applies only to sessions whose `admission` is `unsanctioned`. Order dispersal at 17:30, chosen from the "early evening" of 2023, or earlier when an emergency vehicle has been unable to reach a casualty in the crowd for 10 minutes. Licensed and public events never get a police line. They close, their music and lights stop, and people leave.

|State|Begins|What happens|
|---|---|---|
|`watch`|when posts are deployed|Officers stand at the crowd's edge in pairs, talk and look around|
|`form`|at the order|Officers walk to the line and take their places, for up to 300 s|
|`warn`|when the line is formed|Three warnings, 180 s apart|
|`advance`|180 s after the third warning|The line walks at 0.5 m/s for 15 s and holds for 15 s, repeatedly|
|`clear`|when the line reaches its last position and fewer than 1 percent remain|Officers stay for 1,800 s and turn back new arrivals|
|`reopen`|after `clear`|Officers leave, the road stages fall to `kerb` and cleanup starts|

The line spans from building or fence to building or fence at the place where it stands, and never leaves a gap wider than 1.5 m. Officers needed are ceil(width ÷ 1.5) + 1. For Ezra's street alone, 11.8 m, that is 8 + 1 = 9, and for a 26 m gap between buildings it is 18 + 1 = 19. Officers left over stand 4 m behind the line in pairs. The 1.5 m is chosen.

Only committed officers can stand in the line. The calendar posts one group of two for each 1,000 people started, so 2,000 people bring 4 officers, which is too few. Those posts are only `{entry,status}` rows, not residents. No police units exist in production either: offscreen-city-simulation's `submit` throws unless an operator is registered, and only its replica and QA code register one. Milestone 5 registers one with `registerOperator(owner,{source,generation,coverage,units,depots},adapter)`: seven vehicles of four officers, 28 in all, at chosen parking poses on drivable edges. Send one order per vehicle and wait for it to arrive. If fewer than the needed number arrive within 300 s, close only the carriageway with officers 2.0 m apart. For 7.8 m that needs ceil(3.9) + 1 = 5. With fewer than five there is no line: officers stay in `watch`, speak to groups and the session ends at its own closing time.

The line forms at the end of the street opposite the open exits and at least 10 m from the nearest person. Each warning lasts 8 to 12 s and is heard to 80 m. The text is original: "This is the police. This street is closed. Leave now by Clayfield Avenue or King Street." Insert the names of the exits that are open at that moment.

After each warning every person who is still there decides once. The probability of leaving is p × (1 − 0.4a), where p is 0.25, 0.35 and 0.45 for the three warnings. A crowd with a = 1 keeps 0.85 × 0.79 × 0.73 = 49 percent. Groups leave together: the member with the lowest draw decides for a group. A person with an injured friend stays until help arrives. The probabilities are chosen.

During `advance` everyone within 12 m of the line, and in front of it, walks toward the exit with the lowest travel time. The line covers 7.5 m in each 30 s cycle. Clearing 280 m of Ezra takes 37 cycles for 277.5 m, which is 1,110 s, and 5 s for the last 2.5 m: 1,115 s, or 18 minutes 35 seconds. The line holds, and does not begin another step, when any of the following is true: a person stands within 3 m in front of it, the 8 m ahead of it average over 3.5 per m², no exit is open, or the flow out of the exits is below 0.8 per metre per second while the density beside them is over 3.5. It resumes 5 s after all of them are false.

An exit can pass at most 1.22 × width people per second.

A person who has not moved after 60 s with the line within 3 m is recorded as refusing. Two officers from the second rank take over that person, and police-response decides what follows. Until it exists, an officer talks to them for 30 s and they leave.

The player is treated the same way, but nothing moves them. The two nearest officers stop 1.5 m away and the rest of the line may pass round. One officer says "You have to go now. That way." and points to an exit. After 30 s this item emits one `refused-dispersal` event, which police-response will read, and the two officers wait. If the player pushes into the line, both bodies stop at contact and the player keeps full control. Walking to an exit ends the matter at once.

### Arrivals and departures

The calendar marks every guest without a travel provider `present` at exactly `open`, and nobody during `setup`. This item therefore spreads the visible arrivals: each person gets a seeded entry time, drawn evenly over the first 20 percent of the public interval (chosen), and until then stays with their routine and is reported as `arriving`. They enter at the site's real entries and walk to their cell. Never place a person in a cell that the player could see being filled.

At `close` the calendar marks every guest left at once, so copy the roster just before it. After the close, departures from that roster follow 1 − exp(−t ÷ τ), where t is the time since the close and τ is a chosen 480 s for `arena` and `ceremony`, 900 s for `fireworks` and `parade`, 1,200 s for `market`, `festhalle` and `move-in`, and 1,800 s for an undisturbed `street-party`. Anyone still there at 3τ leaves then. Exit flow is limited to 1.22 per metre of width per second, and people who cannot get through wait in the crowd.

### Weather and time

Below 5 °C groups stand 15 percent closer to their centre and the dwell median falls to 180 s. Above 28 °C watchers prefer cells in shade when the cost differs by less than 10 m. In rain, 30 percent of milling people move to covered cells within 30 m when there are any. After sunset, passing people prefer lit cells by 5 m of cost. All are chosen.

## States and edge cases

A crowd has these states: `scheduled`, `gathering`, `active`, `dispersing`, `emptying` and `done`. It enters `gathering` at the session's `setup`, when the calendar has nobody present and n is 0, `active` at `open`, `emptying` at `close` and `done` when nobody is left or at `release`. An order to disperse moves it from `gathering` or `active` to `dispersing`, and from there to `emptying` when the line reaches `clear`. It never moves backward. A calendar cancellation goes to `emptying` from any earlier state, and to `done` at once if n is 0.

**Alarm.** At a gunshot, fire, vehicle attack or similar event, panic-and-crowd-flight takes every person it names at its committed instant. This item drops their goals, stops chants and climbs, and freezes the police sequence. It takes people back only when that item releases them. Until that item exists, people within 40 m of the alarm leave by the exit farthest from it at their own fastest safe speed, and the rest stay and look.

**Fights and threats.** A person whom fight-or-flight-response or resident-combat-behaviour claims leaves the crowd rules until released. The crowd forms a gap of 2.5 m around them.

**Conflicting owners.** One resident has one owner of movement. The order is physics body, alarm, fight or arrest, medical care, a conversation with the player, this item, then ordinary routine. A claim by a higher owner ends the crowd's goal without a completion event, and the person rejoins at the nearest cell with room.

**The player leaves.** Beyond 1,250 m, the far plane of the game, no individual goals run. Keep n, the stage of each road stretch, the police state and the exits' flow. When the player returns, place each person with the seeded draws for the current instant before the first frame that can show them. People whom the player saw in the last 600 s go back to within 20 m of their last position. The fast-travel flight counts as a view.

**Skipping time.** When the clock jumps, settle the session at the new instant: chants and climbs in progress end, departures use the formula, and the police sequence advances through its states with the average line speed. Send each skipped transition once, marked `settled`, with no sound.

**Reload.** Save the session ID and revision, state, order time, warnings given, the line's position along its path, road stages, refusals and the last event number. Do not save cells, goals, chants or draws, because they can be rebuilt. After a reload during the second warning's interval, the third warning comes at its original time. If a saved session no longer exists in the calendar, go to `emptying`.

**Failure and late results.** Every site load, route and officer request carries the session ID, revision and a generation number. A result with an old number is dropped and its handles are released. If a site sheet fails to load, its people remain with their routine owner, the session is reported as `unready` with the reason, and no body is placed. Retry after 30 s, 60 s and then every 120 s. Catch these errors inside this item: a throw from any feature's `setup` stops every feature and the map, and a throw from `update` releases this feature and everything that requires it. `ctx.get` reaches only IDs listed in `requires`, so an unbuilt service must be registered with this item by its owner, never looked up. If a listener throws, record it and carry on with the others. When the feature stops, stop all voices, remove navigation changes, release officers and hand each person back at their present position. Starting again builds the state from the saved record.

**Edges.** A person who dies, is taken to hospital or is arrested leaves n at once. A session moved to another site makes people walk there if it is within 1,500 m and otherwise ends this crowd. Two sessions on one site share its cells, and the one with the higher core density chooses first. A person counted by two sessions belongs to the one where the fact has the latest `at`. A site with no open exit cannot begin `advance`. A child under 13 stays within 2 m of their adult, never climbs and never joins a road stage before the adult does. A wheelchair user gets a cell on paving and a passage of 1.0 m, and never a cell reached only by steps.

## Interfaces

### What this item provides

Export the service `EventCrowds` from `src/things/event-crowd-behaviour/index.ts`. All reads are frozen copies with a session ID, revision and instant.

- `sessions(site?)` lists live crowds with profile, state, n, energy, occupied area and any `unready` reason.
- `at(x,z,level)` returns the session, density, energy, road stage and nearest open exit for a point.
- `person(id)` returns the session, role (`mill`, `watch`, `pass`, `climb`, `leave`), group and current goal, or nothing.
- `release(sessionId,from,through)` returns departures and arrivals for each exit in 5-minute rows, with `forecast` or `observed` on each row. Observed rows count confirmed crossings only.
- `cue(sessionId,key,{at,scale,point})` adds a cue from the energy table. The item for each event sends its own cues; none is built yet. An unknown key returns `unknown` and changes nothing.
- `profile(sessionId,patch)` lets the owner of an event change density, base energy, chant lines or climb factor for its own series. Limits are 0.3 to 4.0 for core density and 0 to 1 for energy.
- `corridor(vehicleId,path)` opens the emergency corridor and returns a function that closes it.
- `disperse(sessionId,{by,at,exits})` and `standDown(sessionId)` are called by major-event-operations. Its decision wins over the fallback as soon as it registers.
- `subscribe(filter,listener)` delivers `state`, `stage`, `chant`, `cheer`, `climb`, `fall`, `warning`, `line`, `refuse`, `refused-dispersal`, `exit` and `clear` events with a number that rises by one for each session. Listeners run after the update, so a slow one never delays a resident commit.
- `registerSite(owner,revision,sheet)` adds or replaces a site and returns a removal function. Event items own the furniture and vendors on their site and pass the resulting obstacles and attractions in that sheet.

### What this item uses

- [events-calendar](../../src/things/events-calendar/index.ts): `list`, `get`, `restrictions`, `posts`, `attendance` and `subscribe`. Call `list(from,until,{consumer:'event-crowd-behaviour'})`; the consumer already exists. It returns only sessions open in that interval, so use `get` for setup and clearing. `attendance` returns totals only. `register` can only cancel, reinstate or move a session, not add one.
- [crowd-rendering](crowd-rendering.md): `register`, `prepare`, `pin`, `presentation` and `stats`. This item submits rows and draws nothing. Until it exists, give the nearest people numeric IDs with `residents.alias(n,id)` from a reserved range and set `crowd.guidance.set(n,{x,y,z,a,phase,moving,inLift})`. [Crowd](../../src/crowd.ts) then draws them walking or standing within 107 m, or 78 m on touch, and only those it selects can be talked to. It selects at most 43 on desktop and 26 on touch, shared with strollers. Report the rest as `unpresented`. `Crowd.separateContacts` pushes the player 0.69 m from selected residents, which would move a player standing in a crowd, so Milestone 1 adds a flag that excludes these IDs.
- dense-crowd-movement has no spec. The hook needed is `steer(owner,revision,rows)`, where a row has a person ID, goal point, facing, desired speed, group, personal space and priority `yield`, `corridor` or `normal`. It returns the final support, heading and velocity, and rejects a step that would overlap a body. Until it exists, use a fallback solver in this item: a 1 m grid, bodies as circles of 0.22 m radius, two separation passes per update and no step into a wall. Delete the fallback when the real service registers.
- [intoxication-states](intoxication-states.md) `read`, as described under Intoxication. Its gait and speech apply on top of this item's goals.
- [navigation](../../src/things/navigation/index.ts): `plan`, `quote`, `project` and `change(owner,revision,patch)`. Each patch replaces the owner's last one, so publish every blocked stretch of every session in one patch with a rising revision, and leave a stretch out when its stage returns to `edge`. An unloaded edge or one held by another owner throws, so catch it and report it.
- [audio-system](../../src/things/audio-system/index.ts) `register`, and [voice-pipeline](../../src/things/voice-pipeline/index.ts) as described under chants. Crowd-walla owns the murmur and receives density, energy and the active chants. Until it exists, use one murmur loop per crowd with a gain of 6 dB × log2(n ÷ 100), limited to between −12 and +12 dB. The formula is chosen and is not evaluated at n = 0, when the loop is off.
- [perception](../../src/things/perception/index.ts) `emit` with a consecutive serial and `sound:{x,y,z,kind,R}`. The chosen R is 60 m for a chant, 120 for a cheer, 20 for a fall and 160 for a warning, because words are understood only to half of R. Each call scans the population and saves an observation for every witness, so emit once per chant or cheer and measure its cost first.
- [character-animation](../../src/things/character-animation/layers.ts) `playLayer` and `stopLayer`. They need a rigged body and a supplied clip. Only a wave exists; Milestone 2 adds clapping, filming and raised arms.
- [ledge-grab-and-mantle](ledge-grab-and-mantle.md) `near` and `choose` for climbs. Until it exists, only targets with an authored climb point in the site sheet are used.
- [offscreen-city-simulation](../../src/things/offscreen-city-simulation/index.ts) `registerOperator`, `submit`, `unit(id,instant)`, `cancel(owner,order,revision,instant)` and `on` for the officers' travel. Each order needs the owner's next `sequence` and `issued` equal to the current instant.
- [fight-or-flight-response](fight-or-flight-response.md) `read` and `subscribe`, and [moods-and-emotions](moods-and-emotions.md) `feel`, when they are built.
- [performance-budget](../../src/things/performance-budget/index.ts) `registerCost` and `scope`, and [capture-harness](../../src/things/capture-harness/thing.ts) `registerCapture`.

### Existing code

Keep everything in [crowd.ts](../../src/crowd.ts) and [response.ts](../../src/response.ts). A resident who is present at an event is left out of the ordinary stroller selection by ID, so one person never appears twice. The single officer in `response.ts` is never requested for a line. The code has no event crowd, chant, road spill or police line, so there is nothing to delete.

### Test control

None of this exists yet. Milestone 1 delivers `walk.eventCrowds`, a getter on the `walk` object in `src/main.ts`, which needs localhost and `?qa`. It also delivers `registerCapture('event-crowd-behaviour',{prepare,ready,target,observe,dispose})`. Harness cases set the date with `when:'2026-03-14T13:00:00-04:00'` and the draws with `seed`; replacing `Date.now` does not set the game clock.

- `fixture(options)` sets the instant, weather, profile, n, seed, site, focus, road state, alcohol level, officers, exits and forced draws. It holds the calendar, ordinary traffic, routines and responses still unless an option names them. It uses real population rows first and isolated fixture identities beyond them. It never saves, except that `record:true` writes this item's saved record under a separate test key and `restore:true` starts from it. Fixtures vanish on reload, so a reload check must call `fixture` again.
- `ready()` resolves after the ground, buildings, site sheet, first poses and presentation revision are published. It rejects after 60 s with the names of what is missing.
- `step(seconds)` advances the simulation in fixed steps of 1/60 s.
- `state()` returns the counts, cells, densities, stages, chants, climbs, line and events.
- `camera(east,height,south,yaw,pitch)` places an independent camera with a vertical field of view of 56 degrees. `camera()` returns to the player.
- `dispose()` removes every fixture identity, voice and network change.

Later milestones add their own options to `fixture`: cues and a forced starter in Milestone 2, vehicles with their own straight test lane in Milestone 3, test boxes and forced climbs in Milestone 4, officers and exits in Milestone 5, and dates and supplementary sessions in Milestone 6.

## Coverage

An anchor is the calendar's parcel point and does not mark an entrance.

|Event|Site and anchor (east, south)|Dates and size in the game|Exits and movement|
|---|---|---|---|
|St. Patrick's Day party|Ezra Avenue, focus F (1202.21, −131.87)|Calendar, 07:00 to 23:00 on 14 and 17 March 2026, then 17 March. Peak 7,500 on 14 March 2026 and 2,000 otherwise|Albert Street, Clayfield Avenue and the King Street end|
|Convocation|PAC, building 43250596|Calendar, 23 and 24 October 2026 and June. Peak 600 for each ceremony. Needs tickets|Setup is 60 minutes before, photos on the lawns after|
|Move-in|Village 1 (−647.9, −167.8) and the other residences|Supplement, see below|Unloading zones to residence doors and back|
|Canada Day|Waterloo Park hilltop and Kitchener City Hall (3988.51, 1980.51)|Calendar, 1 July. Peak 2,000 at the hilltop, 16:00 to 22:00, and 5,000 at City Hall, 12:00 to 23:00|King Street and the ION stops|
|Oktoberfest festhallen|Concordia, 429 Ottawa Street South, and Alpine, 464 Maple Avenue|Calendar, 18:00 to 01:00 on four dates. Its default peak is 80|Doors, coat queue, taxis and buses|
|Oktoberfest parade|Weber Street from Frederick Street to Bridgeport Road|Calendar, 12 October 2026, 09:30 to 12:00. Peak 37,500|Both kerbs, following the last float|
|Christkindl Market|Carl Zehr Square at Kitchener City Hall|Calendar, 3 to 13 December 2026. Peak 2,273|A slow loop past the stalls|
|Rangers playoffs|Aud (6000.45, 2597.55)|Supplement, see below|Concourse, doors, parking and East Avenue|

**Fenced streets.** When event-barricades or major-event-operations fences Ezra Avenue, its cells are unusable. The focus moves to the calendar's own address at Marshall Street and King Street, as happened in 2023. While the map has no street row for Marshall Street, use Bricker Avenue and report the difference.

**Supplementary sessions.** Two parts of the wish have no dated session in the calendar. This item keeps them in `src/things/event-crowd-behaviour/supplement.ts`, reserves people through resident-model `commit(producer,serial,expected,changes,initiator)` under its own provider name, with the next serial and current revisions, in one batch per session rather than one per movement, and uses the `offers` and `eligible` rules exported by [attendance.ts](../../src/things/events-calendar/attendance.ts). Read `present` facts under that provider name for these sessions. When the calendar or the event's own item supplies a session with the same series, date and site, delete the supplement for that date and move its people over without a second reservation.

- Move-in runs on the four days from the Thursday to the Sunday before Labour Day, which gives 3 to 6 September 2026. Use sixteen 30-minute slots from 09:00 to 17:00. Each day takes a quarter of the residents whose home is a residence, each with two helpers. For R such residents a slot has 3R ÷ 64 people, which is 0 when R is 0 and 46.875 when R is 1,000, so fourteen slots take 47 and two take 46. R is 0 in today's population file, because no household has a home in a residence. The hours and helpers are chosen. The threshold of 50 does not apply to move-in.
- Playoff home games are on 27 and 29 March 2026 at 19:00 for 180 minutes with a peak of 7,000, the wishlist's figure for a typical game. In other years use the first Friday on or after 26 March and the Sunday after it, marked `estimated`. Add a later round only when the Rangers' own item reports a win.

**Transylvania Club.** Its 2026 events use the Alpine site and session, inferred from the search summary under References. If the calendar gives the club its own address, that session gets the `festhalle` profile.

**Missing places.** The current map file has no street rows named Marshall Street, King Street West, Frederick Street, Ottawa Street South or Maple Avenue. A site whose ground, streets or venue is not loaded is `unready` and is listed with the item that owns it: kitchener-memorial-auditorium for the Aud, event-oktoberfest-festhallen for the clubs, event-christkindl-market for the square and event-oktoberfest-parade for Weber Street. `registerSite` makes it ready.

## Art direction

This item adds nothing visible of its own. It has 0 triangles, 0 draw calls and 0 MB of textures. Uniforms and loudspeakers belong to police-response. No label or prompt marks a crowd, a climbable object or an exit.

## Milestones

```json
[
  {"title":"A dense crowd on Ezra Avenue","goal":"Turn the calendar's present residents into one crowd with a shaped density, real groups, milling, watching and passing people, yielding to the player, stable identities on return, and the fixture control."},
  {"title":"Energy, cheers and chants","goal":"Add session energy, cues, cheers with natural delays, spreading chants, the six near voices, captions and sound events."},
  {"title":"Spilling into the road","goal":"Fill open roads in stages from the kerb, make cars yield to event bodies, stop and turn round traffic, use closed roads at once, and open a corridor for emergency vehicles."},
  {"title":"Climbing on things","goal":"Let residents climb suitable parked vehicles and street objects, stand, be cheered, climb down and sometimes fall, within each object's capacity."},
  {"title":"Police line and dispersal","goal":"Register the police units, form a line of committed officers, give three warnings, advance in steps that stop before a crush, clear the crowd through open exits, and handle people and a player who stay."},
  {"title":"Every named event in both cities","goal":"Add the profiles, site sheets and supplementary sessions for every named event, departures by exit, a report of sites that are not ready, and the full 20,000 person load within budget."}
]
```

## Acceptance checks

These checks were worked out from code and map data and have not been run. None can be set up today; each needs its own milestone's part of `fixture`. Bodies beyond the `Crowd` limit are judged from `state()` until crowd-rendering exists. Unless a check says otherwise, use the loopback QA game at 1,280 × 720 with 14 March 2026 at 13:00 Toronto, clear weather and seed 2026. Call `fixture`, wait for `ready()`, and drive time only with `step`. The street-party fixture has focus F (1202.21, −131.87), the road closed, phase 1.0, energy 0.60, police off, alcohol at 0 and random chants and climbs off.

Named poses:

- **P** is the player at (1166.14, −114.56), yaw −1.1233, pitch 0.16, set with `walk.go(1166.14,-114.56,-1.1233,0.16)`. It is on Ezra's centreline 40 m west of F and looks east along the street.
- **W** is an independent camera at east 1147.68, height 16, south −105.70, yaw −1.1233, pitch 0.25. The ground there is 4.02 m, so the camera is about 12 m above the street, 60 m west of F. A tree stands 7.8 m away; if it blocks the view, raise the camera and record the change.
- **H** is an independent camera at east 1202.21, height 92, south −131.87, yaw 0, pitch π/2, looking straight down. The ground is 3.37 m, so it covers 2 × 88.6 × tan 28° = 94.2 m from top to bottom.

1. Milestone 1. Player view. Use n = 2,000 and stand at P. The crowd's edge must be between 40 − 34.5 = 5.5 m and 40 − 28.3 = 11.7 m ahead, within 2 m for whole cells. Hold the forward key during `step(20)`. The player must move at least 20 × 0.8 = 16 m. Groups face inward. No two bodies overlap by more than 0.02 m in any step, and the player never falls.
2. Milestone 1. Wide view and density. From W and H with the same fixture, call `step(60)`. The occupied area must be 2,000 ÷ 2.4533 = 815 m² within 4 m². The ten cells nearest F must average 3.2 per m² within 0.4, the outer tenth of the area must average between 0.7 and 1.5, and no cell may exceed 5.0. Repeat with n = 7,500 and expect 3,057 m² within 4 m². In H the crowd is thickest at the centre and has no straight outer edge.
3. Milestone 1. Edge cases. Run n = 0, 49, 50 and 20,000. Expect no event crowd for 0 and 49, an area of 50 ÷ 2.4533 = 20.4 m² within 4 m² for 50, and 8,152 m² within 1 percent for 20,000. At least 3,500 m² of the last area must lie off the street and footways, because these offer only 4,498 m². Every calculated number must be finite. After `dispose()`, `state()` lists no fixture identity.
4. Milestone 1. Leaving and returning. With n = 500, record the positions and clothes of the five people nearest P. Move the player to (−339.5, −200), about 1,540 m from F and so beyond 1,250 m, call `step(300)`, return to P and wait for `ready()`. In the first presented frame each of the five must be within 20 m of the recorded position in the same clothes. Repeat with the instant moved forward two hours and expect the same 500 people without the 20 m limit.
5. Milestone 1. Standing still. Place the player at F with n = 2,000 and no input, and call `step(60)`. The player's position must change by less than 0.05 m, which needs Milestone 1's exclusion from `Crowd.separateContacts`. Passing people go round on both sides, and every body centre stays at least 0.44 m from the player's, which is two radii of 0.22 m.
6. Milestone 2. Player view of a chant. Stand at F with yaw 2.0183 and pitch 0.16, looking west, with n = 2,000. Force one starter 8 m in front of the player and 6 repetitions. The radius limit is 4 + 10 × 0.6 = 10 m, reached after 10 ÷ 1.5 = 6.7 s. The chance to join is 0.2 + 0.6 × 0.6 = 0.56, so with evenly spaced draws 56 percent of the adults of 65 or younger inside 10 m must join, within 3 percentage points. The chant ends 6 × 2.0 = 12.0 s after its first beat. Exactly one caption appears and at most six individual voices play, using the `instrument` fallback while the voice pack is empty.
7. Milestone 2. Timing and wide view. Watch check 6 from W and log the start time of every joiner. The errors from the beat must have a standard deviation between 45 and 75 ms, and none may exceed 150 ms. A second chant forced 20 m from the first while it runs must be refused, and one forced 40 m away must be accepted.
8. Milestone 2. Edge cases. Force a starter whose neighbours all have draws of 0.99 and expect the attempt to stop at 4.0 s with nobody joined. With the arena profile send a home goal and expect E = min(1, 0.65 + 0.5) = 1.0. After 45 s expect 0.65 + 0.25 = 0.90. Send an unknown cue and expect `unknown` with E unchanged. With phase 0.5, a storm and no boost, expect 0.65 × 0.5 × 0.6 = 0.195.
9. Milestone 3. Player view of a spill. Open the road, use n = 200 and force the average on the south footway beside F to 2.6 per m². Watch from (1166.14, −114.56), yaw −1.1233. At 59 s the stage must be `kerb`, and at 60 s it must become `edge`. People step off in ones and twos, and nobody goes more than 1.2 m from the kerb.
10. Milestone 3. Wide view with traffic. The fixture supplies a straight test lane and its navigation edge along Ezra's centreline, because the map has none. From W force the footway and strip averages to 2.6 per m², so that `edge`, `lane` and `full` begin at 60, 120 and 180 s. At 110 s send one car east from (1102.6, −84.07) at 30 km/h. Nobody may step out when the car is less than 4.0 s away, which is 8.33 × 4.0 = 33.3 m. The car stops at least 2.0 m before the nearest person. A route across this stretch planned after 120 s avoids it. Then force every average to 1.1. The stage must hold for 179 s and fall at 180 s.
11. Milestone 3. Edge case, ambulance. Watch from W with `full` and n = 2,000. Send the fixture's emergency vehicle with its lights on along the centreline from the west end at 3 m/s. A corridor 3.5 m wide must be free for 10 m ahead of it at every step, nobody may be touched, and the corridor closes only after the vehicle has passed by 10 m.
12. Milestone 4. Player view of a climb. The fixture places a plain test box 2.0 × 2.0 m and 1.4 m high at (1186.08, −118.14) and forces one named adult to climb it, with a stay of 45 s and no fall. Watch from (1174.73, −118.68), yaw −1.1233, pitch 0.16. The climber waits for room, reaches the top, stays 45 s and comes down where the density is below 2.0. People within 12 m cheer when the climber reaches the top. Feet never sink into the box by more than 0.02 m.
13. Milestone 4. Capacity, wide view. From W force eight people to climb the same box. At most six stand on it, and two wait or leave. Repeat with a stated load of 240 kg and expect at most floor(240 ÷ 80) = 3.
14. Milestone 4. Edge cases. Offer lips at 0.39, 0.40, 2.60 and 2.61 m and expect refusal, acceptance, acceptance and refusal. Offer a light pole, a tree and an energised box and expect three refusals. Force one fall and expect one `fall` event, one body passed to the physics owner, and people within 5 m stepping back. With evenly spaced draws over 1,000 climbs expect 10 falls at a = 0, 35 at 0.5 and 110 at 1.
15. Milestone 5. Warnings, player view. Use n = 2,000, evenly spaced single-person draws, 28 officers on site, the line at (1156.69, −110.03), which is 60 m along Ezra from its west end, and open exits at Clayfield Avenue and the east end. Stand at (1174.73, −118.68), yaw 2.0183, looking at the line. After the three warnings the numbers who have chosen to stay must be 1,500, 975 and 536 (975 × 0.55 = 536.25). Each warning is captioned and names both exits.
16. Milestone 5. Advance, wide view. Continue check 15 with the player moved 30 m behind the line to (1129.65, −97.05) and an independent camera at east 1129.65, height 16, south −97.05, yaw −1.1233, pitch 0.25. The first step begins 180 s after the third warning. The line reaches (1407.98, −233.53), which is 340 m along Ezra, no sooner than 37 × 30 + 2.5 ÷ 0.5 = 1,115 s later. No officer steps to within 3 m of a person in front, no gap is wider than 1.5 m, and no cell ahead of the line exceeds 5.0.
17. Milestone 5. Edge cases. During the advance close both exits. The line must hold at its next decision and stay for 60 s. Open one exit and expect it to resume 5 s after all four holding conditions are false. Restart with only 4 officers and expect no line, state `watch` and one reported reason. Restart with 5 officers and expect a line across the 7.8 m carriageway with gaps of 7.8 ÷ 4 = 1.95 m. Restart with no officers on site and expect seven accepted orders to the Milestone 5 operator.
18. Milestone 5. A player who stays. Stand at (1183.74, −123.01) with no input while the line comes from the west. Two officers stop 1.5 m away, one speaks, and one `refused-dispersal` event is sent after 30 s. The player's position changes by less than 0.05 m. Then hold the forward key for 10 s at yaw −1.1233 and expect ordinary walking speed on the cleared street. In a second run use `record:true`, call `walk.things.flush()` between the second and third warnings, reload, call the same fixture with `restore:true` and expect one third warning at its original time.
19. Milestone 6. Named events. For each row of the coverage table set its date and time, and take n from the fixture. For convocation use 23 October 2026 at 11:30, inside the 10:00 to 12:00 session, with n = 600 and the player at (−339.5, −200), yaw 0, pitch 0.16, and expect 600 ÷ 1.15 = 522 m² within 4 m². Every event must be either active with the profile in the table or listed as `unready` with an owner's ID. A missing Kitchener site passes when it is listed and places nobody.
20. Milestone 6. Move-in and playoffs. Query 1 to 8 September 2026 and expect move-in on the 3rd to the 6th only. With R = 1,000 the sixteen slots of one day must total 3 × 1,000 ÷ 4 = 750 people. Query March 2026 and expect playoff games on the 27th and 29th at 19:00. Add a calendar session with the same series, date and site through the fixture and expect one session with no doubled and no lost guest.
21. Milestone 6. Departures. Use the arena profile on the test street with 7,000 people and a total exit width of 40 m, and close the event. The formula gives 7,000 × (1 − e⁻¹) = 4,425 departures begun by 480 s, within 1 percent. Everyone has begun by 1,440 s, and `release` shows the same totals. Repeat with an exit width of 4 m and expect at most 1.22 × 4 = 4.88 crossings per second and no cell above 5.0.
22. Milestone 6. Performance. Use n = 20,000 with one chant, one climb and a `full` road. Measure at P and W for 60 s each after 10 s of warm-up on Ralph at 1,280 × 720. Measure with `scope` in a connected performance session, outside the capture harness, which replaces `performance.now`. The limits are chosen, not timed: the update takes at most 1.0 ms at the 95th percentile, there and at 844 × 390 in touch mode, and never more than 3.0 ms. The builder must first record a baseline at n = 0, 2,000 and 20,000 and propose new limits if these are out of reach. Its own data must stay under 12 MB, which allows 600 bytes a person, and it must make no draw calls. Report the whole frame with and without the crowd. Overruns caused by bodies belong to crowd-rendering.
23. Milestone 6. Reduced detail, wide view and flight. Freeze the 20,000 person fixture at one instant. From W, from H and from 370 m above F looking straight down, capture the automatic version and the full-detail version. The largest difference per RGB channel on the 0 to 255 scale may be 1, as crowd-rendering requires, and the lists of visible people must match. If crowd-rendering is not built when this runs, record the check as waiting for it and report the number of `unpresented` people.

## Out of scope

- Bodies, distant models and their frame cost: crowd-rendering. Avoidance and contact: dense-crowd-movement and crowd-contact.
- Drunk gait and speech: intoxication-states.
- Event dates, attendance, permits and planned closures: events-calendar and major-event-operations.
- Fences and barriers: event-barricades.
- Flight from danger: panic-and-crowd-flight. Rallies: protest-and-demonstration-crowds.
- Tickets, arrests, force and tactics: police-response.
- Costumes: festival-and-party-costumes. Stalls, floats, fireworks, games, ceremonies and thrown bottles: the item for each event.
- The player's own seat, cheering and heckling: spectating and spectators-and-audiences.
- Crowd murmur and holiday music: crowd-walla and festival-and-holiday-sounds.

