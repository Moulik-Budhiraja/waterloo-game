# Lawn bowling and horseshoes

## Summary

On warm evenings from June to mid September, older residents of Waterloo and Kitchener pitch horseshoes and roll bowls until the light goes. The player can stroll up, watch, talk, be handed shoes or bowls, and play a full match with ordinary aiming and one left click for each delivery. A horseshoe turns in the air, thuds into sand and sometimes rings round the stake. A bowl bends in towards a small white jack as it slows. The three horseshoe pits already standing at Luther Village on the Park become playable first, because they are inside the present map. The Kitchener greens and other park pits switch on as the map reaches them.

## References

All pages were read on 24 December 2026. No footage was timed, because the writing computer cannot play video. Every delivery timing below is therefore chosen, and check 6 says how the builder confirms it.

### Places and evenings

- [Heritage Greens Lawn Bowling Club](https://www.heritagegreens.ca), 2026 season page. Two full-sized greens at 600 Heritage Drive, Kitchener. The season opened on 9 May 2026. Take the site and season.
- [Heritage Greens leagues](https://heritagegreens.ca/leagues), 2026. Monday Aussie Pairs, Tuesday Night Pairs and Wednesday Night Social all start at 19:00, from 1, 2 and 3 June. Thursday Singles runs from 4 June and gives no time. Take the evening programme.
- [Heritage Greens jitneys](https://heritagegreens.ca/jitneys), 2026. Drop-in games with a random draw, arrival 15 minutes early, flat shoes, and everyone helping to set up and clear away. Take the manners.
- [UW Retirees learn to lawn bowl](https://uwaterloo.ca/retirees-association/events/learn-lawn-bowl), 7 June 2025. A free session where the club lends the equipment. Take the welcome to beginners.
- [Heritage Green on OpenStreetMap](https://www.openstreetmap.org/way/144058323). An outline of 89.1 by 40.5 m, tagged as lit.
- [Kitchener Lawn Bowling Club on OpenStreetMap](https://www.openstreetmap.org/way/140802229). A grass green of 40.2 by 41.1 m beside Highland Courts Park. The [club site](https://kitchenerlawnbowling.wordpress.com/) last posted in March 2021, so whether the club still plays is unconfirmed.
- [Horseshoe Pits, LocalWiki Kitchener](https://localwiki.org/kitchener/Horseshoe_Pits), undated. Eleven public sites, first come, first served. Take the site list.
- [Breithaupt Park pits on OpenStreetMap](https://www.openstreetmap.org/way/929085928). The only mapped pits in either city, 12.3 by 16.0 m.
- [Luther Village on the Park](https://www.luthervillage.org/our-campus), read as a search extract. A community for people aged 55 and over with bocce, shuffleboard and horseshoes outdoors.

### Rules and measurements

- [Laws of the Sport of Bowls, Crystal Mark Fourth Edition](https://www.tauntondeanebowls.com/wp-content/uploads/2026/04/Laws_of_the_Sport_Fourth_Edition.pdf), August 2022. Take rink, ditch, mat, jack and bowl sizes, dead bowls, touchers, and waiting for the last bowl to stop. Law 41 allows walking supports and approved delivery devices.
- [World Bowls performance standards](https://www.worldbowls.com/wp-content/uploads/2018/10/WB-Performance-Standards-booklet-Final.pdf), 2018 upload. Take green speeds of 10 to 18 s and a draw above 0.75 m at 10 to 14 s and above 1.0 m beyond 14.1 s.
- [National Horseshoe Pitchers Association specifications](https://www.horseshoepitching.com/rules/Specifications.html). Take the 40 ft stake spacing, the 37 ft and 27 ft foul lines, and the shoe limits.

### Games

- Red Dead Redemption horseshoes, from [GamerGuides](https://www.gamerguides.com/red-dead-redemption/guide/the-extras/100-multiplayer-cheats-and-more/mini-games) and [CBR](https://www.cbr.com/rdr-horseshoes-guide/), read as search extracts. Take shoes that stay where they land, three points for a ringer and one for the nearest shoe. They give no timing.
- The existing Luther Village bocce game in `src/west-lawn-game.ts`. Take its aim ring, its single press and its resident partner who answers without a menu.
- Red Dead Redemption 2, named on the [direction page](../direction.md) for ambient conversation and routines.

### Footage for the builder to count

- [Lawn bowls delivery by Corey Wedlock](https://tenor.com/view/corey-wedlock-bowls-lawn-bowls-delivery-sport-gif-16422749), 26 February 2020. Located but not counted.

## Player experience

It is half past seven on a Tuesday in June, and the light is low across Luther Village. You hear a soft thud, a pause, then the ring of steel on steel and someone saying "Oh, that's a good one, Ruth." People in their seventies stand at opposite pits. More sit in folding chairs.

Press E at the sideline and you are next. Your partner holds out a shoe and sets its pair by the stake. You look towards the other stake 12 metres away, and a thin ring lies on the sand where the shoe will come down. Move the mouse and the ring moves. Click once. Your arm swings, the shoe leaves your hand turning flat, hangs at the top of its arc and drops. It bites the sand, clips the stake and spins off, or drops round it with a ring. Your opponent pitches two. Then you both walk to the other end, talking.

At the green the pace is slower still. You step onto a small mat with a heavy bowl, and the view narrows down the rink. The jack is a white dot 27 metres off. You aim wide of it, because the bowl will not run straight. You click, step and set it down without a bump. For 13 seconds it runs out along your line, leans, and curls in as it dies. The skip says "A metre short, lovely line." That call, the bowls round the jack and the scoreboard tell you how you did.

**A good version** is calm. The bowl's bend is strongest at the end. A shoe looks as if it weighs more than a kilogram. People keep quiet while someone delivers, then react with a word or a few claps. You can walk away in mid sentence and they carry on.

**A bad version** has a bowl that slides or snaps to the jack, a shoe that bounces like rubber, a power meter, a camera that takes over, twelve people with the same grey hair cheering at once, or a match nobody can leave.

Red Dead Redemption times a stick movement. This game uses one left click, because the direction page makes left click use the held item and [sports-equipment-physics](sports-equipment-physics.md) allows no hold or meter. The skill lies in choosing the line and length. The walk between the pits is ordinary movement, never a prompt.

## Behaviour and numbers

Values marked chosen are design decisions. Coordinates are metres east and south of the map origin. A yaw of `y` faces `(−sin y, −cos y)`, and positive pitch looks down, as in the existing game.

### Horseshoe court

- The stakes stand 12.192 m apart (40 ft, NHPA). The existing pits already match this at 6.096 m either side of centre.
- Each existing stake tube is 0.402 m tall from the terrain. The sand top is 0.0415 m above the terrain, so 0.361 m shows, already inside NHPA's 0.356 to 0.381 m. Its radius is 0.018 m and it leans 0.061 m towards the other. NHPA gives 0.0127 m and 0.076 m. Keep the height, change the radius and lean, and narrow the ivory cap to match, because the thick stake closes 12 per cent of the shoe's opening.
- The sand box stays 1.712 by 1.667 m. The raised board behind the stake is 0.259 m tall and its top is 0.205 m above the sand.
- Today only the stake has a collider, a circle of 0.044 m radius that nearly fills the shoe's opening. This item registers static bodies for the sand top, timbers, board and the true stake.
- The long foul line is 11.278 m from the far stake (37 ft) and the short one 8.230 m (27 ft). Players aged 70 or over use the short line and everyone else the long one (chosen, so that older players reach the stake comfortably).
- You throw from either side of your own stake, between 0.95 and 1.60 m to the side of it and from 1.0 m behind it up to 0.55 m short of your foul line, which leaves room for the step (chosen). This lies outside the timber, whose outer edge is 0.889 m from the middle. The area reaches 0.364 m in front of the stake for the long line and 3.412 m for the short one.

### The shoe

- It weighs 1.150 kg, and is 0.184 m wide, 0.194 m long and 0.025 m high, with an opening of 0.0889 m between the tips. NHPA allows at most 1.191 kg, 0.184 m, 0.194 m and 0.0254 m with this opening.
- Its collision is eleven convex pieces around a U, each 0.025 m wide and 0.013 m high, with two raised tips. The visible shoe follows that outline within 0.003 m (chosen).
- Shoe against stake uses a rebound of 0.25 and friction of 0.35 (chosen, so that a clipped shoe drops near the stake). Shoe against sand uses the dependency's loose sand pair, 0.10 of the rebound and friction 1.00. Shoe against shoe uses 0.30 and 0.35 (chosen).
- Air drag is 0 for the shoe (chosen, to keep the landing ring exact).

### Aiming a shoe

While you stand in the throwing area with a shoe in hand and face within 45 degrees of the far stake, the ring shows on the sand.

- The ring's direction is the horizontal direction of the view's centre, held to 1.5 m either side of the far stake.
- Its distance is the stake's distance plus `5.73 × (0.10 − pitch)` metres, held to 2.0 m either way. The pitch is in radians, so one degree moves the ring 0.10 m (chosen, as the smallest step a mouse makes easily). At a pitch of 0.10 the ring lies at the stake.- The ring is 0.12 m in outer radius and is never drawn less than 14 pixels wide and 5 pixels high. It is pale chalk, `#F1ECD8`, at 80 per cent opacity (chosen, to read on sand and grass at dusk).
- The view narrows from the normal outdoor 55 to 40 degrees over 0.6 s and returns over 0.25 s when you step out of the area (chosen). Look speed scales with the tangent of half the angle, so 40 degrees uses 0.699 of the normal speed. `Chase` in `src/camera.ts` has neither an aim lens nor look-speed scaling today, so Milestone 1 adds both. The camera stays third person.

### Throwing a shoe

One left click, touch Use, or a resident's decision runs this timeline. All its times are chosen.

|Time|What happens|
|---|---|
|0.00 s|The press is accepted. The error for this throw is drawn. `started` fires.|
|0.00 to 0.45 s|The arm swings down and back with the shoe level.|
|0.45 to 0.80 s|The arm swings forward and the opposite foot steps 0.55 m, never over the foul line.|
|0.80 s|The aim is read for the last time, the hand opens at 0.90 m above the ground and `released` fires.|
|0.80 to 1.30 s|The arm follows through and settles. `finished` fires at 1.30 s.|

- Looking and walking stay live throughout. Leaving the throwing area before 0.80 s cancels the throw and keeps the shoe in the hand.
- A press during the timeline is ignored and not stored. Holding or releasing the button has no effect.
- The shoe leaves at 35 degrees. For a horizontal distance `D` from the hand to the ring, and a drop of 0.68 m from the hand to the middle of the stake's height, `v = √(9.81 D² / (2 cos²35° (D tan 35° + 0.68)))`. The hand opens 0.70 m ahead of where the throw began: the 0.55 m step and 0.15 m of reach (chosen).
- For a player 1.15 m to the side:

|From|D|v|Flight|Peak|Spin|
|---|---|---|---|---|---|
|Beside the stake|11.55 m|10.55 m/s|1.337 s|2.77 m|5.88 rad/s|
|Front of the long area|11.18 m|10.36 m/s|1.317 s|2.70 m|5.96 rad/s|
|Front of the short area|8.16 m|8.73 m/s|1.142 s|2.18 m|6.88 rad/s|

- The shoe flies level and makes one and a quarter turns about its vertical axis, arriving with its opening towards the stake. The spin is 7.854 rad divided by the flight time (chosen).

**Error.** Each throw adds three normal draws, each held within 2.5 standard deviations. Sideways error runs from 0.40 m at skill 0 to 0.05 m at skill 100, length error from 0.75 to 0.12 m, and turn error from 45 to 10 degrees. At skill `s` each is `low × (high/low)^(s/100)`, where `low` is the value at skill 0 and `high` the value at skill 100. At skill 50 they are 0.141 m, 0.300 m and 21.2 degrees. These are chosen so that ringers are rare for a beginner and about one in two for an expert.

A simple landing model counted a ringer when the stake fell inside the opening. With 200,000 throws at each skill it gave 1.2, 10.5 and 45.8 per cent at skills 0, 50 and 100. The real solver adds bounces, so check 4 measures its rate. If it falls outside that check's band, multiply all three errors by one shared factor between 0.7 and 1.3 and record it. In the model those limits move the skill 50 rate to 19.2 and 6.1 per cent.

### Counting horseshoes

- A shoe is settled when `sleep` fires, or 4 s after its first contact (chosen), and then stays where it is.
- A **ringer** is a settled shoe whose tips lie on opposite sides of the stake, so that a straight line from tip to tip does not touch it. It scores 3.
- A shoe with any part within 0.1524 m of the stake (6 in) is **near**, and scores 1.
- A shoe that first touches the ground outside the sand box or strikes the board before the sand is **dead**, and is taken aside (chosen, matching common play).
- Points cancel between the two sides. Ringers cancel one for one. After that, the closest live near shoe scores 1, and the other shoe of the same side scores 1 as well if it is closer than both opposing shoes. Two shoes within 0.001 m of the same distance cancel.
- A leaning shoe that does not enclose the stake is near, for 1 point.
- The match is the `horseshoes` ruleset of [sports-rules](sports-rules.md): first to 21, ahead by 2.

Each inning is two shoes a side, one player pitching both before the other. The side that scored last pitches first. A shoe is thrown 2.5 s after the previous one settles (chosen). With the 12 to 14 s walk an inning takes about 45 s, and a close match about 15 to 20 minutes.

### The green

- The playing surface is a level square of 37.0 m a side with seven rinks 5.0 m wide and 1.0 m left at each side. This is chosen within the allowed 31 to 40 m, 4.3 to 5.8 m and at least 0.6 m, and fits both mapped outlines.
- The ditch is 0.30 m wide and 0.10 m deep, and its outer bank rises 0.25 m above the green (chosen within 0.20 to 0.38 m, 0.05 to 0.20 m and at least 0.23 m).
- The mat is 0.600 by 0.360 m, black rubber with a white border, and its front edge is the mat line. It starts 2.0 m from the rear ditch, leaving 35.0 m to the front ditch.
- White rink pegs stand on the bank at each boundary, with a number plate in the middle of each rink.

### Green speed

Green speed `T` is the number of seconds a bowl takes to reach a rest 27 m away. It is `13.0 + day − 1.5 × wet − 0.5 × dew`, held between 10 and 15 s.

- `day` is a seeded value from −1 to 1, fixed for each green and date.
- `wet` is the certified wet fraction of the surface, from 0 to 1.
- `dew` rises evenly from 0 at sunset to 1 an hour later.
- The formula itself runs from 10.0 to 14.0 s, so the holds never act. All parts are chosen within the range World Bowls publishes.

A bowl slows at a constant `a = 54 / T²` m/s². At 13 s that is 0.3195 m/s², at 10 s 0.5400 and at 14 s 0.2755. This follows from stopping after 27 m in `T` seconds.

The equipment spec's turf resistance of 12 rad/s² stops a bowl far too early, and the built solver gives every body 3 rad/s² unless its definition says otherwise. This item registers its bowls and jacks with `resistance: 0` and supplies the force itself, as below. Off the green it hands the piece to the equipment item's grass rule.

### The bowl and jack

- A bowl weighs 1.500 kg with a radius of 0.060 m. The laws allow diameters of 112 to 134 mm and up to 1.59 kg. It is drawn 0.120 m across at the running edge and 0.112 m through the discs, and collides as a sphere of 0.060 m.
- The jack weighs 0.250 kg with a radius of 0.0317 m, within the outdoor limits of 225 to 285 g and 63 to 64 mm. It is white. It has no bias.
- Two bowls meet with a rebound of 0.75 and friction of 0.10. A bowl and the jack use 0.60 and 0.10 (chosen, for a dull click and a jack that jumps away). At 1.00 m/s, a central hit on a still bowl leaves the first at 0.125 and the second at 0.875 m/s. The smaller jack is struck 18 degrees below level, and the same hit leaves the bowl at about 0.775 and the jack at 1.35 m/s.

**Rolling.** While a bowl rolls on the green, apply two forces at its centre on every 120 Hz step:

1. `1.4 × mass × a` against its motion. The factor 1.4 covers the spin a rolling solid ball must also lose.
2. `1.4 × mass × 0.030 × min(1, speed / 0.30)` newtons sideways, towards its biased side. This is a constant pull of 0.030 m/s² that fades below 0.30 m/s, so the bowl settles without a hook.

At 13 s these are 0.671 N and 0.063 N for a full-speed bowl. A constant pull turns a slow bowl more sharply than a fast one, which gives the late bend. The value 0.030 is chosen to give the draw World Bowls asks for. In the last step before rest the first force is limited so that it cannot reverse the bowl. Below 0.003 m/s apply no force at all, because every `forceAt` call wakes the body. The solver then sends `sleep` after 60 quiet steps, so `sleep` comes about 0.5 s after the bowl stops. Times in this spec are to the stop.

These results come from integrating that rule numerically for this spec, with `L` the distance the bowl travels:

|Green speed|L|Launch speed|Time|Sideways at rest|
|---|---|---|---|---|
|10 s|23 m|4.98 m/s|9.2 s|0.64 m|
|10 s|33 m|5.97 m/s|11.1 s|0.91 m|
|13 s|23 m|3.83 m/s|12.0 s|1.07 m|
|13 s|27 m|4.15 m/s|13.0 s|1.26 m|
|13 s|33 m|4.59 m/s|14.4 s|1.54 m|
|14 s|33 m|4.26 m/s|15.5 s|1.79 m|

The largest offset, 1.79 m, stays inside the 2.5 m half width of a rink. The jack uses the first force only, with `a` multiplied by 1.10 (chosen, as a light ball stops sooner).

### Aiming and delivering a bowl

- You deliver when standing with a foot on or over the mat and facing within 30 degrees of the rink's direction.
- The ring's direction is that of the view's centre, held to the rink's width at the jack. Its distance along the rink is the jack's distance plus `17.2 × (0.10 − pitch)` metres, held between 18.0 and 35.0 m. One degree is 0.30 m (chosen).
- The ring marks where a bowl with no bias would stop. It never shows the bend, because judging the bend is the game.
- The bias always turns the bowl towards the centre line. Aim right of the line from the mat to the jack and it bends left. Aim left and it bends right. Within 0.5 degrees of the line it keeps the last side, starting with a bend to the left. The small ring on the bowl's face shows the biased side. No extra button is needed.
- The view narrows from 55 to 20 degrees over 0.6 s while you aim, stays narrow while your bowl rolls, and widens over 0.25 s when you walk. Look speed falls to 0.339 of normal. With the camera 4.85 m behind the player and 600 pixels of height, a bowl 27 m away grows from about 2.2 to 6.4 pixels. It never steers the view. The player's body must not cover the jack, so the builder tunes the shoulder offset.

The timeline is chosen for a single unhurried step. The hand goes back from 0.00 to 0.40 s and comes forward while the front foot steps 0.60 m. At 0.75 s the bowl leaves from the middle line of the mat, 0.60 m ahead of where you stood and 0.02 m above the grass, towards the ring with speed `√(2aL)` and matching roll. `L` runs from that point to the ring. The body rises by 1.35 s. Every other rule of the shoe's timeline applies: the last reading of the aim, cancelling, ignored presses and event names. Leaving the mat before 0.75 s cancels.

**Error.** The direction error is 1.2 degrees at skill 0 and 0.15 at skill 100, and the length error is 8 and 1.2 per cent, joined by the same formula. At skill 50 they are 0.424 degrees and 3.10 per cent, or 0.20 m and 0.84 m at 27 m (chosen).

### An end of bowls

1. The first player lays the mat and rolls the jack, with the same aim and one click. If it stops less than 23.0 m from the mat line, leaves the rink or drops in the ditch, the other side rolls it. After two failures it is placed 2.0 m from the front ditch.
2. A resident at the far end slides the jack to the centre line over 3 s. If it is within 2.0 m of the front ditch it is set at 2.0 m. Jack distances are therefore 23.0 to 33.0 m.
3. The sides deliver alternately. Nobody delivers until every bowl and the jack have slept. The next player steps up 1.5 s later.
4. A bowl is dead if it stops less than 14.0 m from the mat line, stops wholly outside its rink, or falls in the ditch without having touched the jack. A resident moves it to the bank.
5. A bowl that touches the jack before it stops is a **toucher**. A resident walks up and marks it with a 0.04 m chalk cross. It stays live even in the ditch.
6. A jack knocked into the ditch within its rink stays live there. A jack that leaves the rink or stops less than 20.0 m from the mat line kills the end, which is played again.
7. After the last bowl, wait 10 s before the count (chosen, where the laws allow 30 s).
8. Every bowl nearer the jack than the other side's nearest scores one shot. When the two nearest are within 0.001 m the end is tied, with no shots.
9. The winner of the end goes first from the other end, and everyone walks up.

The social match is a new row, `bowls-social`, added through `define`: one to three a side, two bowls each, six ends, and one extra end when tied (chosen). A singles match takes four bowls of about 22 s and a walk of about 35 s an end, or about 12 minutes. League evenings keep the `bowls` row.

### How residents play

- A resident reads the green well. They solve for the line that brings the bowl to rest at their target, then add their own error.
- They aim shoes at the stake and bowls at the jack. When the other side's best bowl is within 0.30 m of the jack, one delivery in four is a firm shot at it, aimed to run 6 m past. When their own side holds the best bowl within 0.50 m, three in ten stop 1.0 m in front of the jack as a guard. These rates are chosen.
- Regulars have a skill of `45 + 25u`, where `u` is their own seeded draw. This is written once through the `skill` change of `resident-model`, under `sport/horseshoes` or `sport/bowls`, when they first join. Other residents and the player use `sports-rules.skill`. The player is 50 until `activity-proficiency` exists.

### Who comes

- A regular is alive, free that evening, and aged 65 or over. The current `population.json` holds 2,493 people: 346 aged 65 or over, 182 of them 75 or over, and 278 of the 346 without a work shift. The oldest is 87.
- Luther Village has 14 regulars, picked once by sorting those 278 by a seeded value from their IDs. About one participant in six is instead aged 50 to 64 (chosen).
- People aged 65 to 74 walk at 1.00 m/s and those 75 and over at 0.85 m/s (chosen). Their deliveries run 1.00 and 1.15 times as long as the timelines above, with the release point scaled too.
- One in eight regulars aged 75 or over steadies on a cane between throws. One bowler in seven uses a long-handled bowling arm, and one in four a lifter to pick up bowls (chosen).

### When they come

|Place|Evenings|Time|People|Source|
|---|---|---|---|---|
|Luther Village pits|Tuesday and Thursday, 1 June to 15 September|18:30 to 20:30|8|Chosen, no schedule is published|
|Heritage Greens pairs|Monday and Tuesday, June to September|19:00 to 21:00|16|Days and start from the club, the rest chosen|
|Heritage Greens social|Wednesday, June to September|19:00 to 21:00|24|Days and start from the club, the rest chosen|
|Heritage Greens singles|Thursday, June to September|19:00 to 21:00|8|Day from the club, the rest inferred|
|Kitchener park pits|Any evening, June to August|18:30 to 20:30|2 to 4, on one evening in four at each site|Chosen|

- Attendance is multiplied by 1.0 from 18 to 28 °C, 0.6 from 14 up to 18 and above 28 up to 32, and 0 outside 14 to 32 °C, then rounded. Rain at the start, wind above 8 m/s or a storm cancels the evening. These are chosen.
- People arrive over the 15 minutes before the start and leave over the 15 minutes after the end.
- Unlit places start no new inning or end later than 10 minutes after sunset. On 16 June 2026 sunset is at about 21:05, so Luther's 20:30 finish holds. On 15 September it is about 19:33, so the last inning starts by 19:43. Lit greens ignore sunset and stop at 21:30.

### Company

- Among eight at Luther, four pitch on two pits and four sit or stand near the chairs. The third pit stays free for the player.
- Everyone within 12 m stops talking and stands still from 0.5 s before a delivery until the shoe or bowl stops, or for 3 s, whichever is shorter.
- Between deliveries, someone speaks every 20 to 45 s: half about the game, three in ten about their own lives and two in ten about the evening. No line repeats within 30 minutes.
- The skip or the opponent describes your delivery within 1.5 s of rest. For bowls it names length and line to the nearest half metre, such as "Half a metre short, bit narrow", or "right length" and "good line" under 0.25 m. For shoes it is "Ringer", "That'll count", "Just off" or "Wide".
- A ringer, a bowl within 0.15 m of the jack or a match point brings two to five soft claps from each of up to four people within 12 m.
- After three visits on different evenings, the regulars greet the player as one of their own, such as "There you are, we saved you a stake." The game stores no player name today, so no line may use one. This item's save holds the visit count, because `resident-model` keeps only 32 ordinary memories a person.
- `voice-pipeline` refuses a spoken line that has no recorded take, and then no caption shows either. Milestones 2 and 3 therefore record every line before using it. Gossip carries only the station shove story, never scores or thefts.
- There is no charge. The host calls the player their guest (chosen).

## States and edge cases

A **piece** is a shoe, bowl or jack. It is `stored`, `held`, `moving`, `resting` or `dead`. An **evening** is `planned`, `arriving`, `playing`, `paused`, `leaving` or `over`. The match itself keeps the states of `sports-rules`.

- **Joining.** The sideline offer comes from `sports-rules`. If the player waits, they are called and have its usual 60 s. The host then passes one piece over a 0.20 s reach. The second waits on the ground beside the stake or mat until the first is thrown, because a hand holds one object. If the player's hands are full, both are set down and E picks them up.
- **The player's turn and they are elsewhere.** After 20 s a resident asks for them. After 60 s in all, a resident delivers one piece for them. Nobody blocks or moves the player.
- **Leaving.** More than 15 m outside for 10 s ends the player's place, as `sports-rules` says, and a spectator takes over. That spec also takes 1 court respect, which these regulars ignore when they invite people.
- **Collecting.** Residents gather the pieces after the count and hand the player theirs at the next end. The player may press E on their own piece, and a held piece is never gathered.
- **Walking off with a piece.** It stays a real object. At 15 m from the court with the match over, or at 30 m at any time, this item sends `inventory-and-ownership` two requests: a `revoke` of the loan with the owner as actor, then a `take` with the player as actor, a new case ID and the place. That adds the case to the piece's `thefts` and leaves its `owner` alone. Only the piece's own provider may send it. A regular who can see the player calls after them. No report is filed, because the city's `incident` call would also cost trust and a fine (chosen). Bringing it back sends `recover`. Away from the courts, left click uses the equipment item's ordinary hand pass.
- **Someone is in the way.** A resident does not deliver while a person or animal is within 1.0 m of the line between the ends. They wait 5 s, ask, and after 30 s move to a free pit or rink, or sit down. The player may still deliver.
- **A piece hits a person.** The person gets the impulse and its injury, and the piece rebounds and stays live only if it lies in play. A shoe at 10.55 m/s carries 64 J, so it hurts. The match suspends and residents react as usual.
- **A piece hits a chair, board, bench or wall.** It rebounds and the object takes the reaction. A pane may break. The shoe is dead under the first-contact rule.
- **Kicked or carried pieces.** A resident puts back a piece the player moved before the count, at its last resting place, over 2 s. After three such moves in one match, the regulars stop inviting the player for that evening.
- **Shoes stacked or leaning.** Each is judged alone after all have slept. Only final positions count, so a later shoe can knock a ringer off.
- **A piece never sleeps.** After 20 s from release it is stopped where it is, and a fault is recorded.
- **A piece falls through or leaves the level.** It is returned to its owner's store, counts as dead and is recorded.
- **Rain.** Light rain pauses play, with its score, for up to 10 minutes under the nearest shelter, and then ends the evening. Storms end it at once.
- **Violence, fire or a vehicle.** `sports-rules` suspends the match. People leave as their own natures decide. If anyone is hurt the evening ends.
- **Winter and the off season.** Pits stay in place under snow and no evening opens. From October to April the belongings are put away and the greens are closed. The player can still throw a shoe they own.
- **Asked elsewhere.** A regular who is ill, dead, jailed or booked is replaced by another. With fewer than two people, the evening is cancelled.
- **Reload.** The score comes from `sports-rules`. This item restores each resting piece's position, whose turn it is and each evening's state. A piece in flight at the save returns to its thrower's hand and is delivered again with the same error draw.
- **Travel or streaming.** When a site unloads, its moving pieces finish through the background model of `sports-rules`, and the resting positions are dropped at the end of that end.
- **Partial start.** An error thrown by any feature's `setup` stops every feature and the map does not open, so `setup` here loads nothing. Models and clips load afterwards inside a caught step. If one fails, the evening opens as company only, with no join offer. The fault is recorded and it retries at the next evening. The stakes belong to the map and always stand.
- **Late results.** Each start has a generation number. A load or event with an older one is released and ignored.
- **Pause and hidden page.** All pieces and timers stop and then continue from the same state.

## Interfaces

### Files

Code goes in `src/things/sport-horseshoes-lawn-bowling/`: `thing.ts`, `service.ts`, `profiles.ts`, `shoes.ts`, `bowls.ts`, `green.ts`, `evenings.ts`, `company.ts`, `sites.ts`, `messages.ts` and `qa.ts`. Blender sources go in `tools/things/sport-horseshoes-lawn-bowling/` and exports in `public/assets/things/sport-horseshoes-lawn-bowling/`.

### What it provides

```ts
interface LawnEvenings {
  sites(): readonly Site[]
  evening(site:string): Evening|null
  court(id:string): Court|null
  pieces(court:string): readonly PieceView[]
  on(kind:'arriving'|'delivery'|'rest'|'counted'|'over', fn:(e:LawnEvent)=>void): ()=>void
}
```

- `Site` holds an ID, kind, position, source, confidence and courts. `PieceView` holds an ID, kind, side, state, position, distance to the target and whether it is a ringer or toucher.
- `delivery` fires at release. `rest` fires when the piece sleeps and carries its final state. `counted` fires after the points are sent.
- No wishlist item names this one as a dependency. `spectating`, `retirees-routines` and `retirement-and-care-homes` can use `evening`, and `activity-proficiency` can read `rest`.

### What it uses

The services below are built unless marked.

- **sports-rules (not built).** `define('sport-horseshoes-lawn-bowling', row)` adds `bowls-social`. `drive` registers a driver for `horseshoes` and one for `bowls`, with `start`, `restart`, `perform`, `stop` and `clear`. `open` starts matches. This item decides where a piece lies and sends it as a `piece` event with `{piece, side, state, distance}`, then `finish` after the count. `sports-rules` alone keeps points, turns, the winner and the score line. Milestone 2 here needs the ends family from its Milestone 9. Until that exists, use a private reducer in `service.ts` with the same row and events, then delete it.
- **sports-equipment-physics (not built).** `register` takes the three profiles, and `act`, `cancel`, `on`, `read` and `predict` run each delivery. `predict` covers at most 3 s, too short for a bowl. Its spec lists no underarm motion. Until it exists, or if `act` refuses a custom motion, play this item's clip with `playLayer` from character-animation and call `launch` on the piece's own body at the release marker.
- **physics-and-ragdoll.** The service is `ctx.physics.bodies`. `registerBody` adds each piece and the static court parts. `material` registers `horseshoe`, `stake`, `pit-sand`, `bowl`, `jack` and `bowling-green`. `surface(a, b, …)` then sets one pair and fails unless both materials exist. A bowl on the green uses rebound 0 and friction 0.40 (chosen), so the 0.02 m drop does not bounce. `beforeStep` and `forceAt` apply the two rolling forces.
- **public-courts-and-greens** has no spec yet. It will own the turf, ditch, bank, sand boxes and fixed lights. This item needs a row per rink and pit with an ID, centre, yaw, length, width, surface name and level. Until then `sites.ts` supplies the rows and `green.ts` builds a plain level green. When a row with the same ID arrives, the local one is removed first, so there are never two surfaces.
- **resident-model, crowd and navigation** supply people, their skill and their routes. Bodies move through `crowd.guidance`, and only entries this item created are removed. A guided person can only walk today, because `Crowd.find` in `src/crowd.ts` fixes the action. Milestone 2 of `sports-rules` adds the `action` and `running` fields and the pause while talking. If it is not built, Milestone 2 here makes that change first. The player can talk only to people in `crowd.selected`, so each regular needs a numeric city ID, joined with `residents.alias`. `navigation.guide` takes the walking pace from `profile.pace`.
- **elderly-bodies-and-gait** is not built. Until it is, this item slows the walk and tints the hair of the older people it guides: 40 per cent `#A9A59D`, 35 per cent `#D8D5CE` and 25 per cent `#6F6B66`. It clones the material and restores the original when the person leaves. Posture waits for that item.
- **interaction-arbitration, held-props-and-grips and inventory-and-ownership** handle the click, the grip and who owns a piece. The click is an offer in the `primary` slot whose `item` is the held piece. No grip profile exists for a shoe, bowl or jack, so register one for each. Register the pieces as inventory units under this item's own provider, in whole grams and millimetres, owned by the club, and pass them with `loan`.
- **game-clock, environment-state and surface-weather-layer** decide the evening, temperature, rain, wind and wetness. `events-calendar` has no call to add a programme, so `evenings.ts` works out its own evenings from the clock's date. Where `surface-weather-layer` returns null, the green uses the wetness in `environment-state`.
- **audio-system, voice-pipeline, localized-text-system, save-state, level-of-detail and capture-harness** are used as they are. Every line and label needs English and French entries.

### Existing code

- `horseshoes(site)` in `src/west-lawn-yard.ts`, lines 80 to 99, draws the three pits and adds a collision circle at each stake. Its only caller is `lawnYard` in the same file, which `src/west-luther-site.ts` calls. Edit the stake tubes and cap there, because the pits are merged into the map's mesh and cannot be replaced at run time.
- Keep each `outdoor.circle` for walking. The solver also turns it into a wall that a shoe cannot pass round, so mask it for thrown bodies with the bodies service's `replaceWorld('outdoor/'+[...a,...b,r,base,top].join('/'))`, and call the restore function it returns at cleanup.
- `src/camera.ts` gains the aim lens and look scaling, `src/main.ts` the `lawnQA` getter in its `walk` object, and `localized-text-system/messages.ts` the lines.
- Keep the bocce and shuffleboard games, their partner, `LawnView` camera and tests unchanged: `src/west-lawn-game.ts`, `west-lawn-rules.ts`, `west-lawn-plan.ts`, `west-lawn-camera.ts`, `west-lawn-cue.ts`, `west-lawn-courts.ts` and `tests/west-lawn.test.mjs`. `sport-roundnet-cornhole` owns bocce. An evening here does not start within 3 m of a lane in use.
- `tests/west-luther.test.mjs`, `tests/west-villas.test.mjs` and `tests/resident-model.test.mjs` must still pass.
- No saved value changes. This item's save is a new version 1 payload of at most 16,384 bytes (chosen): 40 open pieces of 64 bytes, 14 regulars, 12 visit counts and one row for each site.

## Coverage

The world centre is (−21.24, 30.51) and its radius is 1,300 m, so only Luther Village lies inside the map today. Every other row waits, inactive and listed in `sites()`, until ground exists at its position.

|Site|Courts|Position|Confidence|
|---|---|---|---|
|Luther Village on the Park, Waterloo|3 pits|604.5, 756.4|In the map now|
|Breithaupt Park, 350 Margaret Avenue|3 pits, inferred from 12.3 m of width at 3.05 m each|3633.2, 397.3|Mapped outline|
|Kiwanis Park|2 pits|5638, −3608|Park centre|
|Bridgeport Community Centre, 20 Tyson Drive|2 pits, inferred from "multiple"|Address only|Listed|
|Arnold Park|1 pit|4571, 275|Park centre|
|Ash Park|1 pit|4754, 115|Park centre|
|Belmont Park|1 pit|2380, 3111|Park centre|
|Chandler Park|1 pit|3385, 5238|Park centre|
|Glendale Park|1 pit|3597, 3608|Park centre|
|Mauser Park, 219 Stirling Avenue South|1 pit|Address only|Listed|
|Schaefer Park|1 pit|5481, −1424|Park centre|
|Weber Park|1 pit|5466, 1293|Park centre|
|Heritage Greens, Kitchener|2 greens, 14 rinks|8843.5, 1485.8|Mapped outline and club site|
|Kitchener Lawn Bowling Club|1 green, 7 rinks|4008.4, 3373.7|Mapped outline, club status unconfirmed|

- That is 18 pits at 12 sites (3 + 3 + 2 + 2 + 8) and 21 rinks on 3 greens at 2 sites.
- "Park centre" means a site on the LocalWiki list whose pit position is unknown. `public-courts-and-greens` gives the exact place. If it has none, choose the flattest clear 16 by 4 m of grass within 60 m of the centre and at least 8 m from a path, playground or road, and mark it `inferred`.
- Kitchener Lawn Bowling Club gets no scheduled evenings until a dated source shows it is open. On three evenings in ten, two regulars practise there (chosen).
- No present lawn bowling green was found in the city of Waterloo. The old club near Erb and Regina Streets is not built.
- Shoes come in four finishes: worn grey 40 per cent, rust brown 30, faded blue 15 and faded red 15. Bowls come in black 45 per cent, burgundy 20, dark green 15, blue 10 and speckled 10, always with one colour family for each side. Bowls carry one of 12 simple engraved emblems of our own design. All shares are chosen.

## Art direction

Match scale and exposure by rendering the shoes and stakes beside `public/assets/bench.glb` and the bowls beside the present bocce balls.

- **Shoe.** A plain flat U with rounded tips and a small lip inside each, never a horse's nailed shoe. Painted steel, bare along 60 per cent of the outer edge, with dents up to 0.002 m deep and dry sand in the inner corner.
- **Stake.** Bare steel, bright for the lowest 0.15 m, where shoes strike it, and dull brown above.
- **Bowl.** Dense resin with a roughness of 0.18, faint scuffs, finger dimples, a large engraved ring on one side and a small one on the biased side. The emblem turns once every 0.377 m.
- **Jack.** Matt white with green stains.
- **Turf.** Cut to 5 mm, in stripes along the rinks no more than 4 per cent apart in brightness. On a dewy evening bowls leave a line 0.05 m wide and 6 per cent darker that fades over 90 s.
- **Sand.** A shoe leaves a dent up to 0.02 m deep, of which the newest 12 are kept at each pit. A resident rakes them between matches.
- **Belongings.** Folding chairs, a wooden peg score post at the pits, a flip-number scoreboard for each rink, a string measure, a chalk stick, a thermos and enamel mugs. Scoreboard numbers are legible at 12 m. No real club logo is used.
- **People.** Sun hats, light cardigans and flat shoes from the residents' own wardrobe, with white tops for about half of the bowlers.
- **Sound.** Sand gives a soft thud under 0.25 s. A stake rings at about 2 kHz for up to 0.9 s, with loudness following the impact. Bowls rumble low while rolling, audible to 6 m, and click dully on contact. All are made for this game.

Full detail is used within 12 m. Shoes and bowls step to a middle mesh at 12 to 35 m and a simple one beyond, blended by `level-of-detail` with no visible change.

|Item|Triangles near|Most visible at once|Total|
|---|---|---|---|
|Shoe|900|12 at Luther (3 pits × 4)|10,800|
|Stake|96|6|576|
|Bowl|640|84 (7 rinks × 12)|53,760|
|Jack|320|7|2,240|
|Mat, pegs and scoreboard|700 a rink|7|4,900|
|Chair|1,400|8|11,200|
|Small belongings|3,000 a site|1|3,000|

- No green and pits appear together at full detail. The worst case is one green with chairs and belongings, 75,100 triangles. The second Heritage green is over 40 m away and uses the simple meshes, at most 110 triangles a bowl, for 9,240 more.
- Pieces are instanced by type. Allow 8 draw calls in the main pass and 5 in the shadow pass.
- One 1,024 pixel atlas holds everything in three KTX2 maps: colour, normal, and roughness with metal and occlusion. At one byte a pixel in BC7 or ASTC 4×4, with mipmaps, each takes 1.40 MB, for 4.19 MB in all. Its 16 cells of 256 pixels hold 4 shoes, 5 bowls, 1 for the 12 emblems, 1 jack and stake, 1 mat, 2 scoreboards, 1 chair and 1 for belongings.
- The download is at most 2.5 MB for models, maps and clips. The added processor time is at most 1.0 ms a frame with eight pieces moving, on Ralph. These limits and the draw calls are chosen and nothing has been measured, so the builder first records today's frame time and draw calls at the same view.

## Milestones

```json
[
  {"title":"Pitch a horseshoe at Luther Village","goal":"Register the shoe and stake at the three existing pits, with the aim ring, one-click underarm throw, error, settling and correct ringer, near and dead results."},
  {"title":"Play a match with an older resident","goal":"Run a full horseshoe match to 21 with alternate innings, counting, walking, handing back shoes, calls, a score post, leaving and reload."},
  {"title":"Fill a quiet summer evening","goal":"Bring regulars to Luther Village on their evenings with arrivals, chairs, hush, conversation, weather, dusk and theft handling."},
  {"title":"Roll a biased bowl down a test rink","goal":"Build the green surface, bowl, jack and ditch on a test rink, with green speed, late bend, contacts, aiming, the narrowed view and delivery."},
  {"title":"Play an end and a match on the green","goal":"Add the jack roll, touchers, dead pieces, counting, skip calls, bowls-social, pairs and triples, and the club evening on the test green."},
  {"title":"Open every pit and green on the map","goal":"Load the whole site table with map growth, finish all variants and detail levels, and meet the visual, download and frame budgets."}
]
```

## Acceptance checks

None of these checks has been run. The places and numbers come from code, map data and arithmetic only.

**Test controls.** None of these exists yet. Milestone 1 adds `walk.lawnQA` to the `walk` object in `src/main.ts` under `?qa`, and calls `registerCapture` with the ID `sport-horseshoes-lawn-bowling`. Later milestones add their own scenes. It has:

- `scene(name, seed)`, which sets people and turns, and stops other residents, animals, vehicles and random reactions within 40 m. It forces the weather through `walk.environmentQA.capture({celsius:21, wind:[0,0], precipitation:'none', wetness:0})`, because the game's own Clear preset is 19 °C with a wind of 2.5 m/s.
- `aim(x, z)`, which turns the player so the ring lies at that point.
- `error(side, length, turn)`, which fixes the next error draws, and `skill(id, value)`.
- `place(piece, x, z, turn)`, `launch(piece, position, velocity, spin)`, `fail(asset)`, `until(event)` and `state()`, which also lists requested lines and the counts of bodies, listeners and instances.

Unless stated, a check is a capture-harness case with a 960×600 screen at scale 1, `seed` 12345, `when` `2026-06-16T19:30:00-04:00` (a Tuesday, 95 minutes before sunset), `sky` Clear, 21 °C, no wind and dry ground. `when` and `seed` set the game's clock and random draws, which changing `Date.now` alone does not. The harness freezes the game, so time passes only by its own ticks, 60 to the second. Waits are on named events.

**Luther poses.** All are derived from `src/west-lawn-yard.ts`. Pit 2 has stakes at (601.771, 750.975) and (607.199, 761.892). The **pitching pose** is 1.15 m to the right of the south stake: `walk.go(608.229, 761.380, 0.5554, 0.10)`, facing the north stake 12.25 m away, with yaw `atan2(6.458, 10.405) = 0.5554`. The right side clears the nearest mapped tree by about 3.9 m, and the left side by only 1.1 m. The **wide view** is a separate harness camera at (617.022, 750.200), 3.0 m above the ground, with yaw 2.032 and pitch 0.15, looking across the pits from 14 m. The harness's 56 degree lens covers 23.8 m there, so the court fits. No mapped tree lies on that line, but a service road is close, so `scene` clears vehicles. If something blocks it, move along the same line and record the new point.

**Test rink.** `scene('rink')`, from Milestone 4, builds a level 39 m test platform with its top 120 m above the origin, centred on (0, 0). `walk.go` lands on the terrain, so the scene must register the platform and ditch as static bodies, set the player's `y` to 120 and give `walk.p.support` a 39 m ledge with that top. It writes residents' guidance entries with `y` 120 itself, because `navigation` takes heights from the ground. It also supplies `wet`, since the platform is no known surface. Play runs north. The mat line is at z = 16.5, the front ditch starts at z = −18.5, and a jack at 27 m is at (0, −10.5). The **mat pose** is (0, 16.7), yaw 0 and pitch 0.10. The **wide rink view** is at (16, 0), 9 m above the green, with yaw 1.571 and pitch 0.45.

1. Milestone 1, player camera: at the pitching pose with a shoe in hand, call `error(0,0,0)` and click once. `released` comes 0.80 s after the click ± 0.02 and the shoe reaches the stake 1.34 s later ± 0.04. It peaks at 2.77 m ± 0.08 above the ground, turns 450 degrees ± 5, and is a ringer. The ring stays at the stake throughout and no meter shows.
2. Milestone 1, wide view: repeat check 1. The shoe stays level within 10 degrees until contact, leaves the hand without a jump of more than 0.02 m, and never passes through the stake, board or sand. The thrower's foot stays behind the foul line, 11.278 m from the north stake.
3. Milestone 1, edge case: press at 0 and 0.40 s, and release the button at 0.60 s. One shoe leaves. Press again and walk 2 m sideways at 0.50 s. `cancelled` fires once, the shoe stays in the hand, and walking is never slowed.
4. Milestone 1: throw 2,000 shoes through the solver at each of skills 0, 50 and 100 from the long line, clearing the pit after each. Ringers are 0 to 4 per cent, 6 to 16 per cent and 35 to 56 per cent, and rise with skill. If not, apply the shared factor described above, record it and run again.
5. Milestone 1, edge case: use `place` and then `state()`. A shoe whose tip line clears the stake is a ringer, and one whose tip line touches it is near. Shoes with their nearest edge at 0.1520 and 0.1530 m are near and out. A shoe launched to land 0.10 m outside the sand box is dead, even if it slides in.
6. Milestone 1: count the forward swing in the listed bowls footage and in one dated clip of horseshoe pitching that the builder finds. Record the link, frame rate, and start and release frames in `tools/world/findings`. The start is the first frame in which the hand moves forward, and the end is the first with a gap between hand and piece. Compare them with 0.35 s for the shoe and 0.35 s for the bowl. If one differs by more than 0.10 s, use the counted value, held between 0.25 and 0.60 s, and move the release and later markers by the same amount. Change checks 1 and 16 to match.
7. Milestone 2, player camera: `scene('pair')` gives a resident aged 72 with skill 55. Join with E at the sideline, wait for the handover, and play one inning. Fix the player's errors at zero for the first shoe, then `place` the second as a ringer, because a second perfect throw would strike the first. Fix the resident's at 0.60 m wide. The resident pitches two shoes from behind the 8.230 m line. The count is two ringers to nothing, 6 to 0, and the score line and post both show 6. This needs the ends family of `sports-rules` or the private reducer.
8. Milestone 2, edge case: place shoes and count. One ringer each and nothing else gives 0 to 0. One ringer each, plus the player's near shoe at 0.05 m, gives 1 to 0. Two near shoes for the player at 0.03 and 0.06 m, against 0.04 and 0.10 m, give 1 to 0. Against 0.08 and 0.10 m they give 2 to 0. At 20 to 20 a single point does not end the match, and 22 to 20 does.
9. Milestone 2, wide view: record two innings. Both people walk to the far end. The resident takes 12.2 to 13.5 s for the 12.2 m at 1.00 m/s, carries the shoes, and hands the player theirs without passing through them. Nobody crosses the line of a throw.
10. Milestone 2, edge case: save while a shoe is in the air at 9 to 4, then reload. The score is 9 to 4, the resting shoes are within 0.01 m of where they were, and the thrower holds the shoe again. Then walk 16 m away for 10 s. The match continues without the player.
11. Milestone 3, player camera: in `scene('evening')` call `walk.clockQA.live()`, which hands the date to the running clock but does not move time. Stand at (610.0, 757.0) with yaw 0.9 and pitch 0.05, and advance 18,000 harness ticks, or 5 minutes. Pit 3, beside the player, stays free. Eight people are present, four pitching on two pits and four near the chairs. At least six are 65 or over. `state()` lists 6 to 15 conversation lines, not counting calls, with no repeats and none starting within a delivery's hush. Each has a recorded take.
12. Milestone 3, wide view: run separate harness cases with `when` at 18:14, 18:30, 20:29 and 20:46 on 16 June 2026. The scene places people where the evening's plan has them at that minute. The counts at the pits are 0, 8, 8 and 0. On Wednesday 17 June at 19:30 the count is 0. On 16 June with `celsius` captured as 16 it is 5, because 8 × 0.6 = 4.8.
13. Milestone 3, edge case: at 19:30 capture `{celsius:21, precipitation:'rain', rateMmH:1}` through `walk.environmentQA`. Play pauses within 15 s with the score kept. Capture `none` after 18,000 ticks and play resumes. Repeat with rain for 39,600 ticks, or 11 minutes, and everyone leaves. With `when` at 19:30 on 15 September 2026, a Tuesday, no inning starts after 19:43.
14. Milestone 3, edge case: take a club shoe on loan and walk 31 m away in view of a regular. One person calls out. In the inventory the shoe's `owner` is unchanged, its loan grant is gone and `thefts` holds one case. No incident is added to the player's record. Throw a shoe at a standing resident with reactions on. Both the person and the shoe take the impulse, and the match suspends.
15. Milestone 4: on the test rink launch bowls with `T` forced to 13.0 s and no error. For runs of 23, 27 and 33 m they stop after 12.0, 13.0 and 14.4 s ± 0.2, and 1.07, 1.26 and 1.54 m to the side ± 0.06. With `T` at 10.0 s and 23 m they stop after 9.2 s and 0.64 m to the side, with the same limits. Time to the stop, not to `sleep`. Reverse the bias and the offset changes side only.
16. Milestone 4, player camera: at the mat pose, with the jack at 27 m, aim the ring 1.26 m right of the jack and click with zero error. The bowl leaves at 0.75 s ± 0.02 without a bounce above 0.01 m, bends left and stops within 0.30 m of where the jack's centre was, or touches it. The view is 20 degrees wide after 0.6 s, still turns with the mouse, and returns within 0.25 s of walking.
17. Milestone 4, wide rink view: record check 16. The bowl's emblem turns once in each 0.377 m ± 0.01 while it rolls. Measured from its launch line, at least 70 per cent of its sideways travel happens in the last 40 per cent of its distance. The integration gives 77.
18. Milestone 4, edge case: launch a bowl at 1.00 m/s into a still bowl, head on. Read both bodies' centre velocities with `read()` in the step after contact, because the `impact` event's `outgoing` values include spin at the contact point. They are 0.125 and 0.875 m/s ± 0.05. Into the jack, they are 0.775 and 1.35 m/s ± 0.07. A bowl sent 40 m drops into the ditch, stays there and is dead. With `wet` 1, `dew` 1 and `day` −1, `T` is 10.0 s.
19. Milestone 5, player camera: `scene('singles')`. Roll a jack that stops at 22.9 m, and the opponent rolls it instead. Play one end with each bowl placed by `place`: the player's at 0.20 and 0.50 m, the opponent's at 0.40 and 0.90 m. The player scores 1. With the opponent's nearest at 0.60 m the player scores 2. The skip's call for a bowl 1.1 m short and 0.4 m to the side says one metre and half a metre.
20. Milestone 5, wide rink view: `scene('club')` puts 24 people on four rinks, three a side. Record one full end. Nobody delivers before every piece on that rink is asleep, waiting players stand at least 1 m behind the mat, and the bowls are raked together without passing through legs.
21. Milestone 5, edge case: knock the jack into the ditch within the rink with a toucher following it. Both stay live and the toucher has its chalk cross. Knock the jack out of the side, and the end is replayed with no shots. A jack left 19.9 m from the mat kills the end, and one at 20.1 m does not. After six ends at 5 to 5, one extra end is played.
22. Milestone 6: `sites()` returns 14 rows with 18 pits and 21 rinks. Rows on existing ground are active, and the rest are listed as waiting with their reason. With today's map the active list is Luther Village alone. For each active row, take one view from the player camera at the first court and one wide view from 14 m. No piece floats or sinks by more than 0.005 m.
23. Milestone 6: compare detail levels with fixed exposure and no motion. Capture a shoe at 12 and 35 m and a bowl at 12, 27 and 35 m, from the same pose, with full and reduced meshes. Also capture the pits from the fast-travel height of the present flight. No colour channel differs by more than 8 of 255 on 99.5 per cent of the pixels the object covers, and none by more than 24.
24. Milestone 6, performance on Ralph: use the plain `?qa` page, because the harness replaces `performance.now`. Compare `scene('club')` with the same scene and no evening, from the wide rink view at 1920×1080. Time 600 calls of `walk.update(1/60)` for each and record both. With eight pieces moving the added mean is at most 1.0 ms. The main pass adds at most 8 draw calls and 84,340 triangles, excluding people, and the textures take at most 4.2 MB.
25. Milestone 6, edge case: use the plain `?qa` page, because the harness stops at any failed asset. Use `scene('evening')` and `fail(asset)` for each model and clip in turn. People still sit and talk, no join offer shows, the stakes stand at all six points, `walk.things.ready` stays true and nothing else in the game stops. The next evening starts normally. Start and stop the evening 20 times. The counts of bodies, listeners and instances in `state()` return to their first values. The tests `west-lawn`, `west-luther`, `west-villas` and `resident-model` pass.

## Out of scope

- `public-courts-and-greens`: turf, ditch, sand boxes, fences and fixed lights as finished places.
- `sport-roundnet-cornhole`: bocce, cornhole, kubb and roundnet. Shuffleboard stays as it is.
- `retirement-and-care-homes`: the Luther Village buildings and interiors.
- `elderly-bodies-and-gait`: older bodies, posture and gait. `retirees-routines`: the rest of their day.
- `spectating`: sitting down to watch and the watching camera.
- `activity-proficiency`: gaining skill. `personal-records`: records. `wagering`: bets.
- `service-clubs-and-halls`: tournaments, daytime jitneys, membership, fees and the clubhouse.
- `hobby-and-sports-gear-home`: horseshoes and bowls for sale or in homes.
