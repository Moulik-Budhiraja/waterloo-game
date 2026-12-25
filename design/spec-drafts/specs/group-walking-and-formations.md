# Friends, families and couples moving together

## Summary

People who know each other walk as a group instead of as separate strolls. Friends walk side by side and talk, tuck into single file where the path narrows, slow down for the one who lags, and gather again on the far curb after a crossing. Couples hold hands, parents hold or carry small children, and a campus tour follows a guide who walks backwards while speaking. Groups have two to six people, and a tour up to twelve visitors. The people are residents already on the paths, so their number does not change, and at class change 59% of them walk in twos and threes. Other items use one service to form, move, halt and break up a group.

## References

Pages were read on 24 December 2026.

- [Moussaïd and others, PLoS ONE, 2010](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0010047), with Table 1 read from the [arXiv copy](https://arxiv.org/pdf/1003.3894). In Toulouse 55% of people were in groups on a quiet afternoon and 70% on a Saturday shopping street. Speed fell with group size as 1.26 − 0.04n metres per second. Neighbours walked level, 0.78 m apart in pairs, 0.79 and 0.81 m in threes, and 0.87, 0.93 and 0.80 m in fours. In the denser street threes bent into a V and fours into a U, 0.54 to 0.67 m apart.
- [Zanlungo and others, PLoS ONE, 2017](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0187253). Pairs of colleagues walked at 1.25 m/s, friends 1.16, families 1.11, couples 1.09, and pairs with a child under ten at 1.03. Couples walked closest.
- [Nicolas and Hassan, review of social groups in crowds](https://arxiv.org/pdf/2107.13293), Table 1, gives shares of people by group size. Its rows ran together and were matched by their sums. Nottingham University campus had 53% alone, 28% in pairs, 15% in threes, 2% in fours and 2% in larger groups. An Italian campus on an admission test day had 34%, 44%, 17% and about 5% in larger groups.
- [Wagnild and Wall-Scheffler, PLoS ONE, 2013](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0076576). Men walked at 1.44 m/s with a partner and 1.43 holding hands, so hand-holding needs no speed penalty here.
- [Child pedestrian study, Sustainability, 2022](https://www.mdpi.com/2071-1050/14/3/1503). Of 241 adult and child pairs crossing near primary schools, 98 held hands, which is 40.6%. The children were 6 to 12.
- [Bouterse and Wall-Scheffler, PeerJ, 2018](https://peerj.com/articles/5547/), read only through search summaries. Adults with children walked slower in Uganda and faster in Seattle, so the speed for carrying a child below is chosen.
- Red Dead Redemption 2 is the reference named on the [direction page](../direction.md). No footage was timed. Feel values without a measured source are marked "chosen", and a person must confirm them in the running game.
- Code read for this spec: [crowd](../../src/crowd.ts), [strolls](../../src/paths.ts), [navigation](../../src/things/navigation/index.ts) and its [controller](../../src/things/navigation/thing.ts), [resident model](../../src/things/resident-model/index.ts), [animation layers](../../src/things/character-animation/layers.ts), [hand contact](../../src/things/character-animation/hands.ts), [distant residents](../../src/things/level-of-detail/residents.ts), [perception population](../../src/things/perception/population.ts), [signals](../../src/things/junction-control-and-signal-timing/plan.ts), [feature host](../../src/things/feature-modules/index.ts) and [capture harness](../../src/things/capture-harness/thing.ts), with the [navigation](navigation.md) and [resident model](resident-model.md) specs.

## Player experience

It is 9:55 on a Tuesday in October and I am crossing the Arts Quad. Most people come towards me in twos and threes. Two friends walk level, one talking with a hand moving, the other glancing over. Behind them the middle one of three hangs half a step back so they can all hear.

I walk straight at the pair, and they close up and slide to one side. When I stop dead in the middle of the path, the three split round me and join up again behind. Nobody pushes me or walks through me.

On a narrower path one of a pair drops behind to let a stranger pass. One of a group of five stops to fix a shoe, and the others turn round and wait until he catches up.

At Phillip Street four friends bunch at the curb, cross in two rows and wait on the far side until the last one is off the road. A couple passes hand in hand and lets go to get through a gap. Later, once children exist, a father has a toddler on his hip and a girl by the hand. Outside Tatham Centre a student is walking backwards, facing eight visitors, and turns to look where she is going before the steps.

## Behaviour and numbers

### Members, anchor and slots

A group is an ordered list of members, a kind, a leader and one anchor. The kinds are friends, colleagues, couple, family and tour. The anchor is a point that moves along the route, not a person, so losing a member never leaves the group without a position. Each member has a slot placed relative to the anchor and walks to it.

Two sources drive the anchor.

1. An ambient group uses the leader's existing `Stroll`. The anchor is `sample(stroll, elapsed)`. Let r = group pace × waiting factor / `stroll.speed`. For a step dt, add (r − 1) × dt to `stroll.time`. At r = 0 the anchor stands still, which is how `crossingUsers` already holds a walker at the tracks. Generated strolls walk at 1.11 to 1.64 m/s, so r is rarely 1. Keep r = 1 during the 2.7 s pause at each end, so the pause keeps its length.
2. A planned group uses one navigation handle under the actor name `group:<id>`. The service moves the anchor in straight steps to the end of each section and calls `advance`, which refuses a step of zero length. Members never hold a handle, because `next()` invalidates it when the pose given is more than 0.001 m from its last recorded pose.

Slots are measured along the anchor's trail. The service keeps the last 13 m of anchor positions at 0.10 m spacing, which covers the longest file, 1.2 + 11 × 1.0 = 12.2 m for twelve tour visitors. A new group uses the route line behind the anchor. A slot is a distance back along that trail and a sideways offset from it, positive to the walker's right, so a file does not cut corners. Smooth the sideways direction over a chosen 1.5 m of trail, so a sharp vertex does not swing the outer member across the path.

### Pace

| Group | Pace in m/s | Source |
|---|---|---|
| Friends, n people | 1.26 − 0.04n, so 1.18 for two and 1.02 for six | Moussaïd |
| Colleagues, two people | 1.25 | Zanlungo |
| Couple | 1.09 | Zanlungo |
| Family of adults and children over nine | 1.11 | Zanlungo |
| Family with a walking child under ten | 1.03 | Zanlungo |
| Adult carrying a child | 0.90 of the row that applies | Chosen, because the two studied places disagree |
| Tour while the guide faces forward | 1.10 | Chosen between a group of four and a large group |
| Tour while the guide walks backwards | 0.99 | Preferred backward speed quoted in [locomotion-gaits](locomotion-gaits.md) |

Colleagues in groups of three or more use the friends formula. During the ten minutes before a class start multiply the friends pace by 1.12, a chosen hurry that gives a pair 1.32 m/s, next to the 1.33 m/s default of navigation. No course timetable is loaded today, so take class starts from the pattern in [population density](ambient-population-density.md): 10:00, 11:30, 13:00, 14:30 and 16:00 on Tuesday and Thursday, and hourly from 09:30 to 16:30 on the other weekdays. Clamp the result to 0.60 to 1.50 m/s, then obey the lower limit of the path. The lower clamp does not apply to a member who cannot reach it.

Each member steers to their slot. Let e be the distance to the slot along the direction of travel, positive when the slot is ahead, and v the anchor speed. The member's forward speed is v + 0.8e, with e in metres and 0.8 per second, clamped to between 0.55v and 1.4v and never above 1.80 m/s. The limits are chosen so that nobody runs to keep formation. When v is 0, use 0.8e clamped to 0 to 1.10 m/s, so that a member can still finish walking to a slot. Sideways speed is 0.6 per second times the sideways error, clamped to a chosen 0.35 m/s.

A member faces their actual velocity above 0.20 m/s and turns at no more than 2.6 radians per second. Below that speed they face the person speaking, or the anchor direction if nobody is. Advance each member's walk phase by the metres that member actually moved, times 2π / (1.62 × body scale), so feet do not slide when one member speeds up. The navigation controller leaves out body scale, so do not copy its phase. A walker who joins keeps the phase they had. Two people holding hands share one phase.

### Choosing a shape from the space

All spans below are between body centres. Bodies have radius 0.30 m. Two adults never aim for less than 0.62 m between centres, 0.02 m more than two radii.

Measure the free span five times a second. At the anchor and at each metre up to the look-ahead distance, test positions every 0.10 m sideways to 3.0 m either side with `Navigation.clear`, using the live world. Keep only positions inside the paved width, which is half the mapped width less 0.30 m on each side of the centre line. `clear` tests ground, water, walls and roofs but not people, so subtract people separately, as below. If the resulting run of clear positions does not contain the anchor, use the run nearest to it. The free span S is the smallest run found. Look-ahead is 5.0 + 1.5 × (n − 2) metres, so 5.0 m for two and 11.0 m for six. For a tour use n = the number of visitors, capped at 6. A pair needs 61 × 6 = 366 `clear` calls per measurement, so 24 pairs need about 44,000 a second. That cost has never been timed. The milestone 2 builder must measure it first and, if it is too high, test only the paved width.

An oncoming person or a person being overtaken within 6 m reduces the run on their side to positions at least 0.75 m from their predicted centre. The predicted centre assumes constant velocity for up to 3 s. The player counts in the same way.

| People | Span S needed | Shape |
|---|---|---|
| 2 | 0.78 m | Level, 0.78 m apart |
| 2 | 0.62 m | Level, exactly S apart |
| 3 | 1.60 m | Level, 0.80 m between neighbours |
| 3 | 1.24 m | V, outer two 1.24 m apart, middle one 0.20 m back |
| 3 | 0.62 m | Two in front, one behind |
| 4 | 2.60 m | Level, gaps 0.87, 0.93 and 0.80 m |
| 4 | 1.86 m | U, 0.62 m between neighbours, middle two 0.15 m back |
| 4 | 0.62 m | Two rows of two |
| 5 | 1.24 m | Three in front as a V, two behind |
| 5 | 0.62 m | Two, two and one |
| 6 | 1.24 m | Two rows of three, each a V |
| 6 | 0.62 m | Three rows of two |
| Any | Below 0.62 m | Single file |

Use the first row that fits for that number of people. The V and U depths come from the Toulouse angles, for example 0.62 × cos 70.6° = 0.21 m. A couple uses 0.62 m whenever they are level. Rows are a chosen 1.10 m apart and file places 1.00 m apart. A file of six is 5.0 m long.

For example, a path 2.00 m wide leaves a span of 1.40 m, so three form a V. When someone comes the other way along its edge the span falls to 0.65 m and a pair squeezes to 0.65 m. On a 1.74 m path it falls from 1.14 m to 0.39 m and they go into file.

### Changing shape

Narrowing starts as soon as the smaller span is seen. After a chosen 0.30 s for noticing, slots change and the people at the back of the new order slow down to open gaps. A person dropping back d metres loses at most 0.45v each second, so the anchor covers d / 0.45 + 0.30v metres. A pair needs 1.0 / 0.45 + 0.35 = 2.6 m against a look-ahead of 5.0 m. Four level people need 7.0 m against 8.0 m, and six in two rows 9.0 m against 11.0 m. If the gap appears later than that, the anchor slows until each person can enter in turn.

Widening waits until the wider shape fits with 0.10 m to spare over the whole look-ahead for 1.5 s. A change that is reversed during its 0.30 s notice period is dropped with no movement.

Choose who goes where by the smallest total walking distance from current positions to new slots. Break ties by member order. A child and the adult holding them count as one unit, and so does a couple holding hands. In file a child goes directly in front of their adult.

### Splitting around an obstacle

When a test line has two or more clear runs, the group may split if the obstacle is at most 8.0 m long along the route and each side leads back to the anchor line. Give each unit the run that needs the smallest sideways move. Each side forms its own shape from its own span. An obstacle longer than 8.0 m, or a split that would put a child on a different side from their adult, sends the whole group along the wider side. The limit is chosen.

A person standing still is an obstacle of radius 0.30 m. Passing members leave at least 0.78 m between centres where there is space, the gap strolls already use around the player. They never leave less than 0.62 m. If neither side has that much, the group stops 1.2 m short and waits. After 3.0 s without a change they turn into file and look for any side; if none exists the anchor asks for another route or, for a stroll, turns round. Members rejoin within the ordinary steering limits once the anchor is 2.5 m beyond the obstacle.

Every member move ends with a swept `clear` test. A blocked move is retried forward only, then sideways only, then becomes a stop for that step. Members keep 0.62 m from each other and from every other visible resident. The crowd's push between people, step round the player and vehicle avoidance run only for strolls without guidance, so this service must do its own. The crowd's `separateContacts` moves the player away from any walker closer than 0.69 m, guided or not. Make it skip active group members, or the 0.62 m pass would shove the player.

### Waiting for the slow one

Lag L is the largest distance any member is behind their slot along the trail, in metres. Anchor speed is multiplied by f = clamp((3.5 − L) / 2, 0, 1). At L = 1.5 m f is 1, and at 2.5 m it is 0.5. Treat any f of 0.10 or less as 0, so the anchor stops at L = 3.3 m. During a planned change of shape, measure L from the slot moving back at the allowed 0.45v.

Once f reaches 0 the group is waiting. Members finish their step, and 0.6 s later turn to look back. They set off when L is at most 1.0 m. If f stays below 1 for 4.0 s, set the group pace to the smaller of its table value and 0.95 times the slowest member's best speed. Best speed is what that person can walk at now, so someone who has only stopped does not lower it. A hurt person who can walk at 0.70 m/s gives the group 0.665 m/s. Restore the pace 5.0 s after that member can walk faster again.

If the group has waited 20 s, the member nearest the straggler walks back along the trail, up to 12 m, and returns with them. At 60 s, or at once if the straggler is more than 40 m away or has no route, the straggler leaves the group and gets their own route. These times are chosen. A family never leaves a child under 13. An adult goes back and everyone else waits.

### Halts, turning round and parting

A halt closes the group into a loose arc. Two people stand 0.90 m apart, each turned 35° from the travel direction towards the other. Three to six stand evenly on a circle of radius 0.30 + 0.12n metres, but at least 0.75 m. For six that is 1.02 m, with neighbours 1.02 m apart. Keep the circle inside the clear run, and leave 0.75 m of path free where possible. Where it does not fit, people stop in their walking slots.

Strolls turn round during a 2.7 s pause at each end. Each person turns on the spot, and they leave with row order reversed, each on the same side in the world.

When members part, the group faces inward for a chosen 1.5 to 4.0 s, seeded by group and minute. One person plays the `wave` motion from `src/gestures.ts` on a layer. Do not use `crowd.greeting`, which is one slot for people greeting the player. A group cut to one member ends. In a planned group the next adult in order replaces a leader who leaves. An ambient group follows its leader's stroll, so it parts.

Deleting a guidance entry puts a borrowed person back on their own stroll at once, which can be 200 m away. So anyone who leaves in any way keeps their entry and walks a navigation route to the nearest point of their own path. There, set their `stroll.time` so that `sample` gives that same place, and delete the entry. If both places are more than 107 m from the player, delete it at once. If no route exists, they stand until that is true.

### Talking

One person speaks at a time in each conversation. Two to four people share one conversation. Five or six share one when halted and split by row when walking. Turns last 1.5 to 6.0 s with gaps of 0.2 to 1.5 s, and a silence of 8 to 25 s follows every four to nine turns. The ranges are chosen, and seeded by group ID and turn number. Nobody speaks twice running, except after a silence.

While walking, the listener looks at the speaker for 40% of a turn, and the speaker at a listener for 30%. Each look lasts 0.8 to 2.2 s and the head turns at most 0.65 radians, the limit already used for glances at the player. Nobody looks aside within 3 m of a narrowing, a curb or steps. The speaker plays one small gesture per turn with a free hand, on the gesture layer.

The words and voices belong to resident-chat-groups and the voice pipeline, which are not built. This service supplies the speaker, the listeners, the turn start and its planned length. A line returned by a text owner replaces that length. If nothing comes within 0.10 s, the turn is gestures only, with no caption or murmur.

### Crossing a street together

The group has one navigation handle. Without a change its gate would open to cars as soon as the anchor is 0.30 m clear, with people still on the road. Navigation needs three additions.

- An optional `trailing` callback on the request returns the ground poses of all members on the crossing. Release the gate only when the anchor and every one of those poses are more than 0.30 m from every section of that gate.
- A `poll(handle, time)` call makes the same release test. Today the test runs only inside `advance`, which refuses a standing anchor, so a group gathered beyond the curb would hold the gate for ever. The poll must also work after the route has arrived.
- A read-only `permission(id, actor, time)` returns whether the gate admits that actor and the forecast end of entry, because gates and forecasts are private today.

Requests without the callback behave exactly as they do now. A handle holds only one gate, so the anchor stops before a second gate until the first is released.

1. At the curb the group gathers in rows as wide as the crossing's own span allows, with the front row 0.60 m behind the entry line. The anchor does not ask to enter until L is at most 1.0 m.
2. The signal owner permits entry only during the 10 s WALK, and its forecast gives that entry time, not the time to clear. The last row needs (0.60 + depth of the rows) / pace seconds to pass the entry line. If less entry time is left, the group waits for the next WALK. Without a forecast it follows the gate's own answer. Comparing the time left with the whole crossing time would make a long crossing wait for ever. The occupied gate keeps conflicting cars stopped until the group is clear.
3. When the gate admits the group, all members go. Children under 7 are always held by the hand or carried. Children of 7 to 12 are held with probability 0.41, seeded per child, from the 40.6% in the study.
4. Anyone still behind the entry line when permission ends stays on the curb. Anyone already on the road finishes crossing. Nobody turns back.
5. Past the far curb the anchor continues for 2.5 m plus the depth of the rows, to clear the ramp, then waits under the lag rule. People cut off on the first side form a temporary group with their own handle. A gate accepts one handle at a time, so they enter only after the first group has released it. The first group waits a chosen 130 s, longer than the 80 s signal cycle at Phillip Street, before the 60 s straggler rule starts.

### Holding hands

A chosen, seeded 35% of couples hold hands. An adult with a child under 7 holds hands on every sidewalk beside a road. Both people need a free hand on the facing side, checked with `Grips.inspect(actor)` and `owns` for a hand already claimed by another layer. Two adults must be within 0.70 m sideways and 0.15 m along the path, with speeds within 0.10 m/s.

Both hands start to reach at the decision, touch at 0.45 s and are joined and swinging at 0.60 s. If they are not within 0.05 m by 0.70 s, give up. After a miss or release the arms return to the normal walk in 0.25 s.

Start both arms with `pairBodies`, so both end together, and place both palms with `fitContact` on one shared point. Each target needs its own `sweep` test. Contact is confirmed only when both bodies were sampled at the same time, but the crowd offsets each resident's clock by (id mod 71) × 1.9643 s, so today most pairs never confirm. Add an optional `clock` to `Guidance`, used in place of the offset clock, and give both partners the same value. `stopLayer` fades in 0.10 s, so the 0.25 s return is a layer of its own, as `retract` does in `door-handling/hand.ts`. For adults the shared point is midway between them at 0.45 of their mean height. It swings 0.08 m forward and back with the shared phase. For a child use 0.90 of the child's shoulder height. Release when the pair is more than 0.85 m apart for 0.10 s, when either hand is needed, before single file, on a fall, or when an encounter starts. A cancel before 0.45 s returns both arms in 0.25 s without contact. Try again after 6 s of level walking. For a child under 7 beside a road the adult shortens the gap instead of letting go. In a narrow place the child goes in front with the adult's hand on the shoulder.

### Carrying a small child

Children under 1 are always carried against the chest with both arms. Children of 1 to 3 walk by the hand for a seeded 80 to 250 m and then ask to be carried for a seeded 150 to 400 m. Children of 4 and over walk. A carrier needs one free arm for a child of 1 to 3 and both arms for a baby. The distances are chosen.

At the decision the adult stops and the child raises both arms. The adult's hands reach the child's sides at 0.70 s, the feet leave the ground at 0.90 s, and at 1.60 s the child is on the hip and walking resumes.

If the hands are more than 0.10 m from the child at 0.70 s, both straighten in 0.40 s and try once more after 1.0 s. A cancel before 0.90 s leaves the child standing. After 0.90 s the lift completes first. Putting the child down takes 1.40 s, with feet on the ground at 1.00 s, and needs a clear 0.62 m circle in front of the adult. While carried, the child rides on the adult's pelvis and has no ground body. The adult's collision radius becomes 0.38 m, and level spacing beside them 0.70 m. Change the hip after a chosen 75 s, in 0.90 s, if the other arm is free. The rest of the group halts within 2 m during a lift.

An adult who is knocked down while carrying keeps the child against the body until the recovery starts.

### Tours led by a guide

A tour is a guide and 2 to 12 visitors. The guide is at the anchor and has no slot. Visitors stand in rows behind the guide, starting 1.2 m back and 1.0 m apart. Use rows of three where S is at least 1.24 m and rows of two from 0.62 m. In file this gives the places in the tour guide spec, 1.2 m for the first visitor and 6.2 m for the sixth. A file longer than the 8 m limit of the tour guide spec is allowed only for 9 or more visitors through a narrow place. The guide then waits 2 m beyond it.

An ambient guide walks backwards while speaking when the next 6 m are straight within 20°, flat and clear, with no gate or steps, and nobody is in the way. They look over a shoulder for 0.6 s every 4 to 7 s, and turn forward 3 m before that stops being true. The turn takes 0.8 s over two steps and does not change the direction of travel. The walk phase still counts upward by the metres moved, because the feet take their direction from the real movement. Use the backpedal in [locomotion-gaits](locomotion-gaits.md), with a stride of 1.11 × √0.99 = 1.10 m at this pace in place of 1.62 m. It is not built, and neither is the tour guide job. Until the gait exists, the guide walks forward and turns the head and upper body.

At a stop visitors stand on an arc of radius 1.8 m, spread over 120° and facing the guide. Six fit in the first arc, 2 × 1.8 × sin 12° = 0.75 m apart. The rest use a second arc at 2.6 m. A visitor with a question steps to 1.0 m from the guide.

When the player works as the guide, [the job](job-campus-tour-guide.md), once built, owns the list of visitors and asks this service for places. Its list wins any disagreement.

### Making groups from the people on the paths

This item decides who walks with whom and never adds or removes a person. Draw group sizes from a shuffled deck, so the shares hold.

| Deck | Alone | Pairs | Threes | Fours | Fives | Sixes | People | In twos and threes |
|---|---|---|---|---|---|---|---|---|
| Campus, 10 minutes before to 10 minutes after a class start | 102 | 63 | 17 | 3 | 1 | 1 | 302 | 177, 59% |
| Campus, other times | 159 | 42 | 15 | 1 | 0 | 1 | 298 | 129, 43% |
| Shopping streets on evenings and weekends | 90 | 63 | 16 | 6 | 1 | 1 | 299 | 174, 58% |
| Everywhere else | 135 | 51 | 14 | 3 | 1 | 0 | 296 | 144, 49% |

The decks follow the Italian campus, Nottingham, the Saturday street with 30% alone and the quiet afternoon with 45% alone. The divisions of larger groups in the last two are chosen.

Strolls exist in memory only while their 256 m area is loaded, so a build script saves a catalogue of eligible strolls, with tag, path middle and length, age, and kind of area (campus, shopping or other). The game deals from it when the date or deck changes. Its size and the time to deal are not yet measured. Go through areas in key order and strolls in tag order. One area is too small for a deck of about 300, so deal one deck on across areas of the same kind and start a new one when it is empty. Draw a size and let the first ungrouped stroll lead. Fill the group from ungrouped strolls whose path middle is within 200 m, first people linked to someone in the group, then people aged within six years of the leader. If too few people remain, use the largest size that can be filled. A stroll is eligible to lead if its path is at least 20 m long. Exclude dog walkers, anyone already under guidance, and platform and busway walkers. Those carry no mark, so test their paths against `platforms` and `busway` in `src/rail-line.ts`.

Today every stroll walker is an adult of 18 to 65 living alone, with no ties and the duty `office`. The linked partners, parents and housemates are the town's people, who have no stroll. So no ambient family or staff group can form yet. A pair is friends, except that 20% of pairs aged 18 to 30 are couples for display only, never written to their relationships. Families and colleagues come only through `form`, once their owners give those people bodies. Never fill a group with a child from strangers.

The shuffle seed is made of the civil date and deck name, never `Math.random`. Change decks only for a group that is wholly more than 150 m from the player, so nobody sees strangers join up.

`Crowd.find` and `crossingUsers` already skip a stroll whose tag is in `guidance`, so a borrowed member is not drawn twice and `Stroll` needs no new field. Add one optional hook to the crowd, `placed(tag, time)`, that this service sets and that returns a member's pose or nothing. `crossingUsers` and perception must ask it, or they miss the person's real place. Do not use `absent`, because perception treats an absent stroll as a person who is not there.

A group becomes active within 150 m of the player, beyond the 107 m drawing distance, and stops being active beyond 170 m. The nearest 24 active groups, with at most 72 members, measure spans and steer in full. Farther active groups use the default shape for the mapped width, with no span tests. An inactive group costs nothing per frame, and `placed` computes its members on request from the leader's stroll and the default shape.

### Drawing the whole group

The crowd draws 43 full residents on a desktop and 26 on a phone, sorted by closeness. Homes in view take some of those places. Rank all members of a group by their nearest member, and choose the group whole. If it does not fit in the places left, leave out every member and go on to the next. A group within 5 m of the player always comes first. `Crowd.find` passes the distant residents everybody after the last chosen person, so it must now pass the list of people who were not chosen.

Distant residents already read `guidance`, but they draw people only within 76 m of two places, (18, 67) and (165, −352). Elsewhere a group that is left out is not drawn at all, just like a single walker today. So a chosen group keeps its places until its nearest member is 5 m farther than the nearest person left out.

## States and edge cases

| State | Enters when | Leaves when |
|---|---|---|
| Inactive | Formed, or beyond 170 m | Within 150 m |
| Moving | f is above 0 | Any state below |
| Changing shape | Span or members change | Slots within 0.15 m, or 12 s |
| Waiting | f reaches 0 | L at most 1.0 m, or straggler leaves |
| Gathering | At a curb or door | Admitted |
| Crossing | Gate admits the group | Last member clear |
| Halted | An owner asks, or a stroll ends | The owner resumes, or 2.7 s |
| Broken up | One member left, or an owner ends it | Final |

- **Two rules at once.** Physical control wins. Then come flight and encounters, street and rail gates, a child's safety, obstacle passing, waiting, shape and talk. A lower rule continues when the higher one ends.
- **The player walks between two members.** They widen to pass and close up again. Hand-holders release and go round. The player's own movement is never changed.
- **A member is hit, grabbed or runs away.** The crowd already draws the encounter's pose in place of guidance. Keep the entry, because deleting it would send them to their own stroll. Stop steering it and copy the body's pose into it each tick, so the person continues from there. The others stop within one step and face them. If the crowd makes them flee too, each flees alone. Members gather at the last anchor when everyone is free, or after 30 s.
- **The player talks to a member.** `crowd.hold` stops that person's walk motion but not their guidance. The service must read it, halt the group and turn the member to the player.
- **A member dies or is arrested.** They leave the group for good. The others stay halted until the reacting owner releases them, or for 60 s.
- **The route is blocked.** When a handle is invalidated the group halts in walking slots until a new route arrives. If navigation reports unreachable, break up there. A late route for an old generation is ignored.
- **Partial start.** `form` checks every member first and takes all or none. If one is busy, it returns that member's ID and changes nothing. If the memory commit is `stale`, read the revisions again and retry once, then return the failure. A dead member makes the commit `invalid`.
- **A door.** The group goes through in file, one person at a time. Ask the door for each member's own access, because its rules do not know the name `group:<id>`. The front member waits 2 m beyond it. A door that locks behind part of the group makes the rest stragglers. Glass blocks a slot even with open floor on both sides, because each member is swept from where they stand.
- **Steps, ramps and bridges.** Use the edge's own height. Rows on steps are 1.20 m apart and nobody walks backwards. A member who cannot use steps makes the whole planned group take the step-free route.
- **Lifts.** Enter only if the owner has space for everybody, otherwise split by unit in order and gather beyond the door on the other floor.
- **Trams and traffic.** A gate at the tracks holds the whole group. `crossingUsers` runs while a transit shift is active and skips guided people today, so it must read `placed` to see a tail on the tracks.
- **Bikes, horns and running people.** They reduce the span like any oncoming person.
- **Rain and snow.** Pace comes from the path limit. With umbrellas open use 1.00 m level spacing, and file below that span.
- **Leaving the loaded world.** If one member has no loaded ground, the whole group becomes inactive.
- **Pause, save and reload.** A pause stops all timers. Ambient groups are rebuilt from the date and seed. The resident model saves who is in a named group but not where, so its owner places it again, halted in the default shape. No hold, lift or turn is saved. A child being lifted is restored on the hip.
- **Teardown.** Remove every guidance entry and layer this service wrote, cancel its handles, clear the `placed` hook and put children down. Starting again must not add a second listener.
- **Failure.** An error in `setup` stops every feature and the map, so check inputs and log instead of throwing. An error in `update` releases only this feature and those that require it.
- **Bad input.** Refuse fewer than two members, duplicates, more than six outside a tour, more than twelve visitors, an ID with no resident, a group ID equal to a household ID, and positions that are not finite. A member who is not drawn yet is allowed, because bodies exist only within 107 m.

## Interfaces

Build the feature in `src/things/group-walking-and-formations/` and its tools in `tools/things/group-walking-and-formations/`. It requires `navigation`, `resident-model`, `character-animation` and `held-props-and-grips`. A missing requirement stops the map, so owners not yet built, such as voices and tours, call this service and are never required by it.

| Call | Result |
|---|---|
| `form({id, kind, leader, members, route or stroll, seed, persist})` | A group, or the reason and the member that prevented it |
| `join(id, member)`, `leave(id, member, reason)`, `lead(id, member)`, `disband(id, reason)` | A new revision, or a refusal |
| `go(id, request)`, `halt(id, reason, facing)`, `resume(id, reason)` | Halts are counted by reason and all must be released |
| `follow(id, target)` | Uses a moving person as the anchor, including the player |
| `of(member)`, `pose(member, time)`, `state(id)` | Read-only copies |
| `slots(id)` | Current places and shape, for the tour job |
| `on(event, fn)` | formed, shape, waiting, resumed, crossing, gathered, split, joined, left, holding, released, lifted, lowered, speaking, disbanded |

Every event has the group ID, revision, tick, members and reason. The service has one guidance writer per person. Before writing, check that no entry exists for that ID, and remove only entries it created. Features update after the crowd has been drawn, so a pose written in one tick appears in the next. Guidance and bodies use numeric city IDs. Facts use resident ID strings, found with `resolve('city', id)`.

**Resident model.** It already answers `members(group)` from facts of the provider `group-walking-and-formations` whose key is the group ID. For groups made with `persist`, commit one fact per member with the value `{leader, kind}` when the group is formed or its leader or members change. Breaking up writes the value `null`. Use the producer's next serial and each member's current revision. Never commit for ambient groups or movement, because every commit is saved for good.

**Code that changes and who reads it.**

- `src/paths.ts` does not change. Its random order, `tag` and `companionSeed` feed dog walks, resident identities and saved keys.
- `src/crowd.ts` gets whole groups in `find`, the `placed` hook in `crossingUsers`, `clock` in `Guidance`, and the group rule in `separateContacts`.
- `src/things/navigation/index.ts` gets `trailing`, `poll` and `permission`. `src/main.ts` gets a `groups` getter on `walk`, like `navigation`.
- `src/things/perception/population.ts` samples each stroll directly and must ask `placed` first. `src/trail-host.ts` keeps the strolls near its trail from the start and changes their `time`, so leave those out of groups. `src/things/damage-model/population.ts` reads only dogs and needs no change.
- `src/things/world-streaming/local.ts` already saves a changed `stroll.time` when an area unloads. Do not call its `revise`. Only its test page uses that, and a value set there overrides later saved times.
- `src/things/level-of-detail/residents.ts` reads `guidance` and must honour `clock`. `src/things/door-handling/residents.ts` may move a guided person at a door, so read the entry back before steering. `src/things/messaging-backend/travel.ts` never starts for somebody with a stroll, so it cannot take an ambient member.
- Tests that must still pass include `tests/dog-walk.test.mjs`, `tests/resident-model.test.mjs`, `tools/things/navigation/navigation.test.mjs`, `coverage.mjs` for perception and resident model, and `check.mjs` for world streaming.

**Hooks for the items that depend on this one.**

None is built. Until then the game has only ambient groups and tours.

- event-convocation and event-open-house: `form` for families and tours, `halt` with a facing for photographs.
- teen-hangouts and social-life-and-meetups: `form`, `join` for late arrivals, `disband` when they part.
- worship-and-congregations: `form` by household, `halt` outside afterwards.
- visitors-and-tour-groups: `form` with kind tour and its visitors.
- companion-residents: `follow` with the player as the anchor.
- volunteers-and-community-groups: `form` with kind colleagues.

With `follow`, one companion walks level with the player, 0.95 m to the side with more space, and others form a row 1.3 m behind. They stay out of the space 1.2 m wide and 2.5 m long in front of the player and match the player's speed up to 1.80 m/s.

**Neighbouring owners, not built.** Dense crowd movement may pass its own free intervals in place of S. Queues take members through `leave`. Mobility aids and strollers supply a wider body, a speed and the hands they use. Offscreen simulation moves an inactive planned group as one traveller.

**Test controls.** On localhost with `?qa`, `walk.groups` has `setCase`, `advance(seconds)`, `trace`, `barrier` (an ordinary collision box), `body` (a stand-in child), `speak` and `stats`.

## Coverage

The map file has 2,961 foot paths that are not overhead, 156,630 m in total. These counts come from `public/assets/campus.json` and use mapped width only. Lamps, benches and walls reduce the span further.

| Mapped width | Paths | Metres | Largest shape with nobody passing |
|---|---|---|---|
| Below 1.22 m | 6 | 322 | Single file |
| 1.22 to 1.38 m | 9 | 486 | Pair, squeezed |
| 1.38 to 1.84 m | 92 | 11,217 | Pair |
| 1.84 to 2.20 m | 658 | 74,590 | Three in a V |
| 2.20 to 2.46 m | 1,812 | 55,046 | Three level |
| 2.46 to 3.20 m | 83 | 3,514 | Four in a U |
| 3.20 m and over | 301 | 11,455 | Four level |

Only 0.2% of the length is too narrow for a pair by width alone, so single file will mostly come from people passing, obstacles and doors.

There are 412 foot records marked as crossings and 191 step records. The seeded town has 1,609 strolls and, separately, 2,493 people with 552 partner, 1,305 parent and 172 housemate links, from the resident model spec. Every eligible stroll passes through a deck, on campus and in both cities. Indoors, planned groups use the same rules. New areas join when the catalogue script runs again.

Until visitors-and-tour-groups supplies a schedule, form one ambient tour of a guide and eight visitors at 10:30 and 13:30 on weekdays, on the tour guide spec's route from Tatham Centre. The times are chosen. Borrow the people from strolls nearby, and skip the tour if the player is working one then.

## Art direction

This item adds no model, texture or sound. Everybody keeps their own body, clothes and bag, so an ambient guide has no tour shirt until visitors-and-tour-groups supplies one. Only hand-holders share a phase, so groups do not walk in step. No marker or label shows who is in a group. Child bodies come from children-and-toddlers, and stand-ins appear only with `?qa`.

## Milestones

```json
[
  {"title": "Two friends walk level along a path", "goal": "Provide the group service, anchor, slots, steering, one guidance writer and the crowd hook, with two residents walking side by side on Two Row Path and a clean start, parting and teardown."},
  {"title": "Shapes for two to six and splitting around obstacles", "goal": "Measure the free span and its cost, choose and change shapes before a narrow place, and pass people and obstacles on one or both sides."},
  {"title": "Waiting, halting, turning round and parting", "goal": "Wait and go back for a lagging member, stand in a loose circle, turn at the end of a stroll and handle people leaving, being hit or running away."},
  {"title": "Conversation while walking", "goal": "Give each group seeded speaking turns with looks and gestures, and publish speaker events that text and voice owners can fill."},
  {"title": "Crossing streets and passing doors together", "goal": "Gather at the curb, cross on one gate held until the last member is clear, and pass doors in file, with the three navigation additions."},
  {"title": "Holding hands and carrying small children", "goal": "Add the shared pose clock, join and release hands with real contact, and lift, carry and put down a child, using a stand-in body until children exist."},
  {"title": "Campus tours with a guide walking backwards", "goal": "Lead two to twelve visitors behind a guide who faces them once the backwards gait exists, turns forward for hazards, and gathers them in arcs at stops."},
  {"title": "Groups across campus and the whole map", "goal": "Build the stroll catalogue, deal the four decks, activate groups near the player, draw groups whole, save named groups and meet the performance limits everywhere."}
]
```

## Acceptance checks

None of these checks has been run. The poses come from the navigation and tour guide specs. `walk.groups` does not exist today; milestone 1 builds `setCase`, `advance`, `trace` and `stats`, milestone 2 `barrier`, milestone 4 `speak` and milestone 6 `body`.

**Setup.** Write each picture as a capture harness case: `device` desktop, `viewport` 960 × 540, `when` `2026-10-06T09:55:00-04:00`, a Tuesday, `sky` clear, `seed` 421, the player as `pose` and the other camera as `fixed`. The harness replaces the date, clocks and random numbers. Register `setCase` as a fixture with `registerCapture`. In a live page use `?qa`, `walk.freeze()` and `walk.go`. `walk.update(0, true)` does not run features, so `advance` must call `walk.step(1/60)`, which runs the player, crowd and features in the real order. Read poses from the guidance entries, one tick ahead of the drawn bodies.

`setCase` clears other residents and vehicles and switches off the hurry before class. It must also remove the obstacles of the two standing talkers at (45.34, 42.96) and (46.57, 42.16), who are on the Path line about 5 m from its start. It places members itself, because generated strolls avoid the Arts Quad centre. Positions are metres east and south, and angles are radians.

| Case | Player east, south, yaw, pitch | Fixed camera east, height, south, yaw, pitch |
|---|---|---|
| Path | 46.24, 44.16, 0.693, 0.22 | 53, 15, 53, 0.693, 0.62 |
| Steps | −6.496, 60.899, 0.46342, 0.16 | −2, 14, 70, 0.46342, 0.45 |
| Street | 492, −259, 2.22, 0.14 | 508, 22, −265, 2.08, 0.45 |
| Tour | 43.54, 108.07, −2.72569, 0.10 | Use the Path camera with the tour placed at Path |

The Path anchor starts at (43.16, 38.32) on Two Row Path and heads for (64.49, 64.00), 33.383 m away. The path is 6.20 m wide, so its span by width is 5.60 m. Put the player at the stated pose for the picture, and 12 m off the path while numbers are measured. Capture both views and the named edge case for each milestone.

1. **Milestone 1, ordinary.** At Path form two friends of equal size, seed 1, in their slots. Advance 10.0 s. The anchor has moved 1.18 × 10 = 11.80 m to (50.700, 47.397). Members are at (51.000, 47.148) and (50.400, 47.646), each within 0.05 m, and 0.78 ± 0.05 m apart. Each walk phase has advanced by the metres moved × 2π / (1.62 × body scale), within 0.02 radians.
2. **Milestone 1, ownership.** Count `people.guidance` entries before, during and after the case. They rise by two. After `disband` each entry goes when its person reaches their own path, the number returns to the start, and nobody moves more than 0.05 m in one step. Call `form` with one member already guided. It returns that member and changes no entry. Restart ten times with `walk.things.restart` and require one listener for each event.
3. **Milestone 1, wide view.** In the fixed view at 0, 5 and 10 s both people have their feet on the path and do not overlap. Take the 10 s picture with full and reduced detail. At most 0.5% of pixels may differ by more than 8 of 255 in any channel.
4. **Milestone 2, ordinary.** With `barrier`, build two parallel walls 10 m long, the first end 14 m along Path, leaving 1.00 m between faces. The span between body centres is 1.00 − 0.60 = 0.40 m. Run two friends. The shape event comes when the entrance is 4.7 to 5.3 m ahead of the anchor. They are in file before the entrance, never less than 0.62 m apart, touch no wall, and are level again within 6 s after the back person leaves the walls, before the route ends at 33.383 m.
5. **Milestone 2, every boundary.** Feed spans directly to the shape function. At 0.619 m two to six people all give file. At 0.620 m they give a pair, 2 + 1, 2 + 2, 2 + 2 + 1 and 2 + 2 + 2. At 1.240 m three give a V, five give 3 + 2 and six give 3 + 3. Three are level at 1.600 m and not at 1.599 m. Four form a U at 1.860 m and are level at 2.600 m. Repeat widening with 0.099 and 0.101 m to spare. Only the second widens, and only after 1.5 s.
6. **Milestone 2, edge.** Stand the player on the anchor line 10 m ahead of three friends. They pass on both sides, two and one, at 0.78 m or more from the player, and form one shape again within 6 m of the anchor passing 2.5 m beyond. The player's position changes by 0.000 m, which needs the new `separateContacts` rule. Put a member 0.62 m from the player to prove it, and an ungrouped resident there to show that the old push remains. Repeat with a barrier 9.0 m long. All three use one side.
7. **Milestone 2, wide view.** In the fixed view run four and then six friends through the walls of check 4. Every body stays on the paving, and the six are in one file 5.0 ± 0.3 m long when the third person is halfway through.
8. **Milestone 3, ordinary.** Limit the third of three friends to 0.70 m/s from 2.0 s. The anchor first slows when L passes 1.5 m. Before the pace changes, L settles towards 3.5 − 2 × 0.70 / 1.14 = 2.27 m. By 4.1 s after the first slowing the group pace is 0.95 × 0.70 = 0.665 m/s, and L then falls. L never reaches 3.3 m.
9. **Milestone 3, waiting.** Hold the same person still from 0 s for 10 s. L passes 1.5 m near 1.3 s, the anchor speed is half at 2.5 m, and it is zero from 3.3 m, near 5.4 s. The other two look back 0.6 s after stopping, wait, and move when L is 1.0 m or less. Hold for 30 s instead. One friend starts back 20 s after the wait began. Hold for 70 s. The straggler leaves once, 60 s after the wait began.
10. **Milestone 3, edge and wide view.** In the fixed view halt six people. They stand on a circle of radius 1.02 m, neighbours 1.02 ± 0.08 m apart. Start an encounter with one member. The encounter alone moves the body, the group's entry copies its pose each tick, and when the encounter ends the body does not jump more than 0.05 m in one step. End a stroll in a second run. Everyone turns on the spot during 2.7 s and nobody changes side in the world.
11. **Milestone 4, ordinary.** Run two friends for 60 s with seed 1, twice. The turn lists are identical and no two turns overlap. No speaker follows themself, unless the gap before was a silence of 8 s or more. Turns last 1.5 to 6.0 s, and gaps last 0.2 to 1.5 s or 8 to 25 s. Head turns stay within 0.65 radians. The player view in mid-turn shows one person looking across.
12. **Milestone 4, edge and wide view.** Run five friends as 3 + 2 in the fixed view. Two conversations run, one in each row. Halt them, and one conversation remains. Give a 3.0 s line through `speak`, then return none. The first turn lasts 3.0 s and the second is a gesture only.
13. **Milestone 5, ordinary.** At Street send four friends from (468.41, −244.42) to (478.12, −224.54), 22.125 m, in two rows. The real gate there, `cross:1356` at Phillip Street, is already registered, and a second gate with that ID throws. So `setCase` adds a test route on the same line with its own gate and forecast, `test:groups`. Pace is 1.10 m/s and depth 1.10 m, so the back row needs 1.70 / 1.10 = 1.55 s to enter. With 1.4 s of entry time left they wait. With 1.7 s left they go. They are clear (0.60 + 22.125 + 1.10 + 0.30) / 1.10 = 21.9 s after setting off, and the gate stays occupied until the last body is more than 0.30 m clear, even while the anchor stands. Then run the real gate for one 80 s cycle. They enter only during its 10 s WALK.
14. **Milestone 5, edge.** End permission when the front row is 0.5 m past the entry line and the back row is behind it. The front row finishes, the back row stays on the curb, no one turns round, and the back row's new handle is refused until the front row is clear. All four gather after the next permission. Run a single walker without `trailing` before and after the change. The recorded gate events are the same.
15. **Milestone 5, wide view.** From the fixed Street camera, on the real gate `cross:1356` with one car returned to the street, the car waits until the last member is clear. At a door opening of 1.00 m made with `barrier`, five people pass one at a time and the first waits 2.0 ± 0.3 m beyond.
16. **Milestone 6, holding hands.** At Path a couple with free hands decides at 2.000 s. The hands touch at 2.450 s and are joined at 2.600 s, each within one step of 1/60 s, with palms within 0.005 m of the shared point. Choose two IDs whose clock offsets differ, so the shared `clock` is tested. Force the two 0.90 m apart. They release 0.10 s later and the arms are back within a further 0.25 s. Give one a bag in the facing hand. No reach starts.
17. **Milestone 6, carrying.** Use a stand-in child 0.90 m tall. After the decision, contact is at 0.70 s, feet leave the ground at 0.90 s and walking resumes at 1.60 s. The child has no ground body while carried. Cancel at 0.80 s and the child stays standing. Cancel at 1.00 s and the lift completes. Move the child 0.11 m away at 0.70 s. The lift misses and is tried once more.
18. **Milestone 6, wide view.** In the fixed Street view a parent, a child of 6 and a carried child cross. The child is held from curb to curb. With an obstacle beyond the curb, the parent and child pass it on the same side.
19. **Milestone 7, ordinary.** This needs the backpedal of locomotion-gaits, which is not built. Until it is, record this check as blocked and run the forward fallback of check 20. At Tour lead eight visitors for 12 m. The guide's facing and travel have a dot product of −0.5 or less, the pace is 0.99 m/s after the first second, and visitors are in rows of three, three and two at 1.2, 2.2 and 3.2 m, within 0.15 m. Each planted foot moves less than 0.02 m along the ground.
20. **Milestone 7, edge.** Lead the tour to the Steps case. The guide is facing forward at least 3 m before the first step and nobody walks backwards on the flight. Remove the backwards gait. The guide walks forward with the head turned.
21. **Milestone 7, wide view.** At Path stop with six and then twelve visitors in the fixed view. Six stand 1.80 m from the guide and 0.75 ± 0.05 m apart. With twelve, the second six are 2.60 m away. In file the last of six is 6.2 m behind.
22. **Milestone 8, decks.** In Node, build the catalogue and deal the campus class-change deck. Each complete deck has 302 people, 126 in pairs and 51 in threes, and 177 / 302 = 58.6%. First report the number of eligible campus strolls, which has not been counted. Over the campus areas the share in twos and threes is 58.6 ± 4 points, and the number of people is the same as before. If isolated strolls make that impossible, record the real share and correct the deck. A second run gives the same groups. No dog walker, trail, platform or busway walker is in a group.
23. **Milestone 8, walking up.** Stand at Path at 09:55 and render for 60 s, then walk 300 m away and back. No group is part drawn and part left out, nobody changes groups within 107 m, and no person stands in two places in the crowd, the distant residents or perception. Repeat at (18, 67), where distant residents are drawn. Reload in the middle. Ambient groups are the same, and `members` returns a named group's people once.
24. **Milestone 8, performance.** At Path, in the player and fixed views, compare the feature on and off with 20 active groups and 60 members for 60 s, three times each. Time it on a live page, not in the capture harness, whose clock is frozen. No frame time was measured for this spec, so record the feature-off time first. The median added CPU time at the 95th percentile is at most 0.6 ms in the desktop profile and 1.2 ms in the phone profile, both chosen. Both profiles run on the Mac mini. The feature adds no material, texture or draw call. Heap growth over ten minutes is under 1 MiB.
25. **Milestone 8, coverage.** A script visits every area that has a stroll, in both cities, and lists each stroll as leader, member, alone or excluded with a reason. No stroll is missing. On one path from each row of the width table, a group walks 10 m without leaving the paving, or the full path if it is shorter. Compare full and reduced detail at Path as in check 3.

## Out of scope

- How many people are out: ambient-population-density and daily-routine-planner.
- Words, voices and captions: resident-chat-groups and the voice pipeline.
- Whether to cross or jaywalk: street-crossing-behaviour.
- Packed crowds and queues: dense-crowd-movement and queues-and-waiting.
- Children's bodies and play, and strollers: children-and-toddlers, parents-and-young-children and strollers-and-baby-carriers.
- Embraces and arguments: dating-and-romance and couples-and-dating.
- The tour's route, script and credit: job-campus-tour-guide. The backwards gait: locomotion-gaits.
- Asking friends to come along: companion-residents and social-life-and-meetups.

