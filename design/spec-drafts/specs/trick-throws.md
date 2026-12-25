# Skipping stones, paper airplanes and bottle flips

## Summary

The player can skip a flat stone from a lake shore across the water, fold a loose sheet of paper into an airplane and fly it, and flip a part-full bottle so that it lands standing. One held press serves all three: the draw of the arm sets the power, the moment of release the skill and the crosshair the direction. The stone also skitters over a frozen lake, and wind carries the airplane outdoors. Residents watch, count aloud the skips they see, and try to beat the player with the same physics. A lecturer hit by a paper airplane stops the class and asks who threw it, and names the player only when he saw the throw. Best results are kept in the personal records.

## References

This computer could not run the game or play video, so the counted frames that the guide asks for on a feel item are missing. Every timing below is marked "chosen", except frame times credited to a published paper. No comparable throw was found in GTA V or a similar game.

- Lydéric Bocquet, "The physics of stone skipping", 3 October 2002, https://arxiv.org/abs/physics/0210015. Read in full. Each contact removes a fixed amount of kinetic energy, spin keeps the tilt steady, the tilt changes by roughly g/(Rω²) per contact, and hops shorten near the end. Its estimates, called qualitative, are a minimum speed of about 2 m/s and 6, 17 and 38 bounces at 5, 8 and 12 m/s. Take the structure and use smaller counts.
- Christophe Clanet, Fabien Hersen and Lydéric Bocquet, "Secrets of successful stone-skipping", Nature 427, 29, 2004, https://www.nature.com/articles/427029a. Known here from search results only. Take its best tilt of about 20° between stone and water.
- P. J. Dekker and others, "Water Bottle Flipping Physics", version 2, 20 September 2018, https://arxiv.org/abs/1712.08271. Read in full. It recommends a fill of 20% to 40% and explains that rising water slows the turn. It prints frame times for one flip filmed at 50 frames per second: in hand at 0 s, level near the top at 0.32 s and standing at 0.72 s. Take the water column model and the timing scale.
- "On the Aerodynamics of Paper Airplanes", PDF created 2009, https://lactea.ufpr.br/wp-content/uploads/2018/08/On_the_Aerodynamics_of_Paper_Airplanes.pdf. Partly readable, authors not confirmed. Take its sheet of about 5 g, flights at 3 to 6 m/s and glide ratio of about five.
- Wii Play: Motion, "Skip Skimmer", 2011, reviewed at https://www.gamepeople.co.uk/family_wii_wiiplaymotion.html. Take the idea that power and angle grade the throw. Do not take its scoring, islands or art.
- Live Science, "Acoustics of ice-skipping rocks", https://www.livescience.com/48309-acoustics-of-ice-skipping-rocks.html. From search results only, undated here. High pitches travel faster through ice, so a distant listener hears a falling chirp and a near one a crack.
- Project data and code read for this spec: `public/assets/campus.json`, `public/assets/ground.bin`, `src/math-theatres.ts`, `src/math-plan.ts`, `src/park-lake-plan.ts`, `src/input.ts`, `src/connections.ts`, `src/learning.ts` and the features named under Interfaces.

The contact, glide, flip and position numbers come from small calculation scripts written from the rules below, not from the game.

## Player experience

Flat grey stones lie among the pebbles of the Silver Lake beach. Aiming turns the body side-on, and the held press draws the arm back and cocks the wrist. Released at the top of the draw, the stone smacks the water about 7 m out, leaps, lands about 9 m further on, and then the hops shorten until it patters and slides under. Each contact makes a ring and a crisp slap. A nearby resident says "one, two, three, four" with the slaps and finishes with "nine!" once they come too fast to say.

A tap lobs the stone and it plops in. A late release leaves the wrist loose, so the stone wobbles, digs in an edge and dives after two or three skips. No meter, number or zone appears on the screen. The arm, wrist, wobble and rings are the whole display.

In January the same throw gives a crack underfoot, a falling chirp from across the lake and a long slide over clear ice. On snow the stone scuffs to a stop.

In a lecture hall the hands fold a loose sheet while the player walks. A soft push sends the airplane gliding down over the rows. A hard throw rears up, slows and sails over the lecturer's head. If it hits him he flinches, stops in mid-sentence, looks down at it, turns to the seats and asks who threw it. Some students stare at their desks, someone laughs, and those who saw the throw glance at the thrower.

With a part-full bottle in hand and the crosshair on a table, the player swings and lets go. The water climbs the walls, the turn slows near the top, and the bottle drops onto its base, rocks and stands. A full bottle is hard to land. An empty one spins fast and clatters away.

A good version makes the player blame the release and try again at once. A bad version decides the result by a dice roll, snaps the bottle upright, plays an identical arc every time, shows a floating score, or makes every bystander react with the same line.

## Behaviour and numbers

### Input shared by all three

The trick throws are throw profiles used by `throw-objects`, a wishlist item with no spec or code. It will own holding aim, the arc preview and the left-button throw. This item supplies the draw, launch and flight for a skipping stone, a paper airplane and a reclosed bottle. No outcome is tied to a separate button.

Today there is no aim input and no touch throw control, T acts on key down only, and `throwItem()` serves only held food. Until `throw-objects` exists, this item adds a check in the T branch of `connections.ts` before that call, and a `keyup` listener. For these three things only, pressing T starts the draw and releasing T throws. Key repeats are ignored. T still drops a carried satchel first, does nothing in custody and belongs to the phone while it is open. The phone choice `inventory.food.throw` exists only for food, so Milestones 1 and 3 add choices for stones and airplanes. A phone choice, also the touch control for now, acts as a press held for 0.78 s for a stone, 0.30 s for an airplane and 0.44 s for a bottle, all chosen. Every other thing keeps today's instant T throw.

One timeline covers every profile. Times start at the press.

|Moment|Time|What happens|
|---|---|---|
|Press|0 s|The draw begins. The profile and the held unit are fixed.|
|Soft release|below 0.15 s|The throw is a toss at the lowest power, released at 0.15 s.|
|Draw|0.15 to 0.70 s|Power rises along the curves below. A bottle's turn rate rises until 0.75 s.|
|Ideal hold|0.70 to 0.85 s|Power is full. For a stone the wrist is cocked.|
|Late hold|after 0.85 s|Power stays full. For a stone the wrist relaxes until 1.25 s.|
|Release|any time|Aim, power, spin and random draws become final on this step. The thing leaves the hand 0.08 s later.|
|Recovery|0.35 s after leaving the hand|The arm returns. A new press is accepted from 0.20 s and is remembered until recovery ends.|

All these times are chosen.

Let S(x) = x²(3 − 2x), with x limited to 0 to 1.

Lowering aim, losing window focus, being hit, entering a vehicle, falling or opening a phone during the draw cancels the throw. The arm lowers in 0.20 s, the thing stays in the hand and nothing is recorded. After release nothing cancels it. If the thing is taken from the hand in the 0.08 s before it leaves, the throw ends without a launch.

The player may walk during the draw. Running drops to a walk while aim is held only if `throw-objects` does so. Half of the player's horizontal velocity is added to the launch, a chosen fraction.

### Skipping stones

**The stone.** A skipping stone weighs 0.12 kg, is 85 mm across and is 12 mm thick at its middle, all chosen. There are three shapes: round (shape factor 1.00, 40% of stones), oval (1.25, 40%) and lumpy (1.60, 20%). The shares are chosen. The shape can be seen on the ground and in the hand.

**Picking up.** E picks up the stone under the crosshair within the normal interaction reach, through an offer registered with `interaction-arbitration`. The existing loose-item pickup handles only dropped food and the phone, so stones, airplanes and standing bottles need this item's own offers. With inventory stacking the player carries up to ten stones, otherwise only the one in the hand.

**Launch.** With t the time from press to release in seconds:

- Speed is v = 4 + 8 × S((t − 0.15) / 0.55) m/s, from 4 to 12 m/s.
- Spin up to 0.85 s is 3 + 9 × S((t − 0.15) / 0.55) rev/s, from 3 to 12 rev/s.
- Spin after 0.85 s is 12 − 6 × S((t − 0.85) / 0.40) rev/s, falling to 6 rev/s at 1.25 s.
- Elevation is the angle of the line from the hand to the point under the crosshair, limited to −15° to +15°. The hand releases the stone 1.05 m above the feet.
- Tilt, the angle between the flat of the stone and the water with the leading edge up, starts at 20° plus the elevation.
- A seeded error with a standard deviation of 0.4° is added to heading and elevation. It is chosen to move a good result by at most about one skip.

Before contact the stone flies under gravity only, as an unsupported body does in the physics service. Air drag is ignored because it is small beside the loss at each contact.

**Contact with water.** At each downward crossing of the water surface, take horizontal speed vx, downward speed vd, spin ω in rad/s and radius R = 0.0425 m.

1. The stone sinks if the entry angle atan(vd / vx) is above 40°, the tilt is below 5° or above 45°, or vx is below 2.5 m/s.
2. The loss is K = 6 × shape × (1 + ((tilt − 20) / 12)²) × (1 + min(wind, 10) / 10) × (1 + vd / 6), in m²/s². Wind is the mean wind speed at that point in m/s and stands for chop.
3. If vx² − K is below 6.25 m²/s², the stone sinks.
4. Otherwise it skips. The new horizontal speed is √(vx² − K), the new upward speed is the larger of 0.62 × vd and 0.9 m/s, and the tilt grows by g / (Rω²) radians.

The form follows Bocquet. The factors 6, 12, 10, 0.62, 0.9, 2.5 and the 40° limit are chosen so that a fine throw gives about ten skips and a weak one gives none.

At 12 rev/s the tilt grows by 2.33° per contact. At 3 rev/s it grows by 37°, so a second skip is impossible. Released 1.936 m above the water at 0°, vd is 6.16 m/s, so the stone needs at least 6.16 / tan 40° = 7.34 m/s to skip once.

Results for a round stone in still air, released 1.936 m above the water as on the Silver Lake beach:

|Release|Speed|Spin|Skips at −10°, −6°, 0°, +6°|
|---|---|---|---|
|0.15 s|4.00 m/s|3.00 rev/s|0, 0, 0, 0|
|0.30 s|5.46 m/s|4.64 rev/s|0, 0, 0, 0|
|0.40 s|7.46 m/s|6.89 rev/s|0, 3, 3, 2|
|0.50 s|9.60 m/s|9.30 rev/s|6, 6, 5, 4|
|0.60 s|11.30 m/s|11.22 rev/s|10, 9, 8, 6|
|0.70 to 0.85 s|12.00 m/s|12.00 rev/s|11, 11, 9, 7|
|1.00 s|12.00 m/s|10.10 rev/s|9, 9, 7, 6|
|1.25 s or later|12.00 m/s|6.00 rev/s|4, 4, 3, 3|

The best throw at 0° touches at the nine distances listed in check 1 and sinks at 33.6 m, 3.29 s after leaving the hand. With a wind of 5 m/s it skips 7 times and at 10 m/s 6 times. In still air an oval stone gives 8 and a lumpy one 7.

**Solid things in the way.** A stone that meets a bank, dock, rock, boat or wall bounces under the physics service and its count ends. A stone that meets a swimmer, a person or an animal ends its count and uses the thrown-rock result from `throw-objects`. Until that exists, call `ctx.city.hit(resident, point, contact)`, which records an assault, only at impact speeds above 5 m/s. `contact` holds `point`, `normal` and `impact`; without it the call goes to the thrown-food handler. A slower stone drops.

**Sound and rings.** Each contact publishes one water splash with the stone's speed and mass. The slap is loudest at first contact and falls by 2 dB per skip, a chosen fall. Until the water items supply rings, this item draws up to 24 flat ring marks that grow from 0.1 to 1.2 m across and fade in 1.6 s.

**Wobble.** The stone visibly rocks by a quarter of the difference between its tilt and 20°, up to 8°. The physics service cannot set the angle of a moving body. Tilt and wobble are therefore values kept here and drawn on the mesh.

### Skipping over ice

A frozen point is one where the water service reports ice. On ice, the water contact rule is replaced by a solid contact.

- If the ice is thinner than 15 mm, a stone arriving faster than 4 m/s downward goes through it, leaves a hole 0.15 m across and sinks. Both limits are chosen. Slower stones slide.
- Bounce is 0.45 of the arriving vertical speed until it falls below 0.5 m/s, the speed below which the physics service never rebounds. After that the stone slides.
- Friction is 0.08 on clear ice, 0.30 on snow and 0.16 on slush. These values are chosen. The service otherwise mixes two materials as √(a × b) and takes the smaller bounce, so register each pair with `surface`. A stone sent sliding at speed v travels v² / (2 × friction × 9.81).

On clear ice, 4, 8 and 12 m/s give 10.2, 40.8 and 91.7 m. On snow they give 2.7, 10.9 and 24.5 m. A level 12 m/s throw from 1.936 m bounces four times, starts sliding 18.5 m out at 10.7 m/s and slides 73 m on clear ice.

A listener within 15 m hears a crack at each bounce. Beyond 15 m the sound becomes a chirp falling from 3,000 Hz to 600 Hz, lasting 0.05 s at 15 m and 0.25 s at 100 m or more. These numbers are chosen. Snow removes the chirp and leaves a soft thud.

Bounces on ice do not count as skips. A stone resting on ice stays until the ice is gone and then sinks without a sound. A stone crossing from ice to open water uses the water rule from that point.

### Paper airplanes

**The sheet.** The airplane is one letter sheet, 216 × 279 mm and 5 g. The source is a loose sheet from `books-media-and-paper`. That wishlist entry does not promise one, so the fallback is a loose handout placed by this item on lecture tables. Books, bound notes and residents' own work cannot be folded.

**Folding.** Raising aim with a loose sheet folds it in 1.6 s, a chosen time, while the player keeps moving. Until aim exists, the first T press starts the fold and it continues without being held. Left click without aim reads the sheet as usual. A throw press during folding is remembered and its draw starts when the last fold closes. Lowering aim early, or any cancel above, leaves the sheet part folded, and starting again continues from the last finished fold. A finished airplane stays an airplane in the hand, on a table and in saved state.

**Launch.** The speed is 2.5 + 5.5 × S((t − 0.15) / 0.55) m/s, from 2.5 to 8 m/s. The hand releases it 1.60 m above the feet. The launch elevation is the one that brings the flight closest to the point under the crosshair, within 25° of the line of sight. The search uses steps of 1° and takes the smaller correction when two are equally close. The seeded heading drift is constant for one flight, with a standard deviation of 1.5° per second. These values are chosen.

**Flight.** For speed u relative to the air, lift and drag accelerations are 0.5 × 1.2 × 0.0170 × C × u² / 0.005 m/s². The lift coefficient is 0.26 and the drag coefficient 0.052, which gives the published glide ratio of five. Lift acts at right angles to the relative motion and drag against it. The steady gliding speed is 4.26 m/s. The areas and coefficients are chosen for that. The airplane is a 5 g body, and these forces go through `forceAt` at its centre in `beforeStep`, every 1/120 s.

From the rear of MC 2065, 3.73 m above the stage, a level throw gives these results if no wall or ceiling is in the way. The ceiling is 5.87 m above the stage and its light strips hang to 5.50 m, so the 8 m/s flight can touch a light.

|Launch speed|Distance|Time|Highest point|
|---|---|---|---|
|3.0 m/s|16.2 m|3.98 s|3.73 m|
|4.3 m/s|19.0 m|4.61 s|3.73 m|
|6.0 m/s|22.2 m|5.43 s|4.38 m|
|8.0 m/s|24.6 m|6.28 s|5.61 m|

**Wind.** Outdoors the airplane reads `wind-field` at its own position on every step, so a gust can turn it. A 3 m/s tailwind carries a level 8 m/s throw from 1.60 m 17.3 m instead of 13.5 m. It shortens slow throws: 6 m/s gives 7.3 m instead of 12.2 m. Indoors the field reports no wind. Rain wets the sheet, and its lift falls evenly to zero over 20 s of rain.

**Contact.** The nose creases when it hits anything faster than 3 m/s. The first two creases each reduce lift by 10% and further ones do nothing. After contact the airplane keeps 15% of its speed and flutters down at up to 1.2 m/s. It cannot break glass, knock anything over or hurt anyone. A closed window or door stops it. A person hit on the head or body flinches for 0.15 s, is not moved and receives no damage, strike, incident or fall. On water it floats for 30 s and then sinks. On ice it slides with friction 0.25.

### Bottle flips

**The bottle.** Use the existing cold bottle, 70 mm across and 220 mm tall, with 30 g of bottle and cap. The existing food item has four fills.

|Water|Liquid height|Best starting turn|Turn rate at landing divided by start|Release times that can stand|
|---|---|---|---|---|
|500 g|150 mm|10.20 rad/s|0.583|0.403 to 0.433 s, 30 ms|
|333 g|99.9 mm|12.83 rad/s|0.386|0.481 to 0.572 s, 91 ms|
|166 g|49.8 mm|10.77 rad/s|0.482|0.388 to 0.493 s, 105 ms|
|0 g|0 mm|7.17 rad/s|1.000|none by this estimate|

The last column is an estimate that assumes 35% of the turn survives contact and the base has a radius of 30 mm. The physics service decides each real landing. Nothing forces a bottle to stand or fall.

**Cap.** A bottle that has been opened is reclosed before it is flipped. The food item stores only whether it was opened, so this item keeps the closed cap as its own saved flag. The hand turns the cap during the first 0.15 s of the draw. A cup, a can or a bottle with its cap missing is never flipped and uses the ordinary throw. Test the recipe form `bottle`, because the product name `drink` also covers cans.

**When a throw is a flip.** The hand releases the bottle with its base 0.90 m above the feet, a chosen height. The throw is a flip if the point under the crosshair at release is on an upward surface within 10° of level, at most 1.5 m from the player horizontally, and between 0.9 m below and 0.4 m above that height. It needs 0.15 m of clear room around the point and 0.60 m of clear air above it. Otherwise the bottle uses the ordinary throw. The hand grips the neck for a flip and the body for a throw, and changes grip in 0.10 s if the target changes.

**Launch.** The starting turn is 6 + 10 × S((t − 0.15) / 0.60) rad/s, from 6 to 16 rad/s, reached at 0.75 s. The flight always lasts 0.571 s, a chosen constant rhythm. At release the bottle has already turned 125° in the hand, so it needs 235° more to stand. Dekker's graph suggests about 216°, and 235° is chosen. The body turns about its mass centre, c above the base. At 125° the centre is 0.574c below the base, so it must rise H + 1.574c for a surface H metres above the release height. The upward speed is 0.571 × 9.81 / 2 + (H + 1.574c) / 0.571 m/s. For 166 g, c is 37.9 mm and the speed is 2.91 m/s when H is 0, 1.33 m/s at −0.9 m and 3.61 m/s at +0.4 m. For 500, 333 and 0 g, c is 77.0, 54.9 and 110 mm. The horizontal speed is the distance divided by 0.571 s, at most 2.63 m/s.

**Water inside.** The water is a column of height h. It stays at its rest height h0 for 0.05 s and then rises along S over 0.25 s to 205 mm, or stays at h0 if the bottle is empty. With mb = 0.03 kg and Hb = 0.22 m, the common centre is c = (mb × Hb / 2 + mw × h / 2) / (mb + mw) and the inertia is

I(h) = mb Hb² / 12 + mw h² / 12 + mb (Hb / 2 − c)² + mw (h / 2 − c)².

The target turn rate at each step is the starting rate times I(h0) / I(h). The body keeps the mass, centre and inertia of the settled water. Before each physics step in flight, this item calls `torque` with the body's inertia times the change in rate divided by the step length. Do not change parts or mass in flight, because that rebuilds contacts. This torque stops for good at the first contact. For the next 0.6 s the water drops and a separate torque damps the turn at 6 per second. It then stops, because a body with a pending load cannot sleep.

**Body.** Do not use `Throws` or `fit()` from the physics feature. `fit()` turns a tall item into a capsule, which cannot stand. Launch a separate body, group `thrown`, with a flat-based convex hull: a 16-sided cylinder of 30 mm base radius widening to 35 mm at 15 mm height, and a neck. Register the bottle against `hard`, `road`, `turf` and `wall` through `surface` with friction 0.45 and bounce 0.08, both chosen. The service follows rooms and levels only for bodies owned by `throws`, so this item sets and updates the level itself.

**Result.** The flip has landed when the body has slept, its axis is within 5° of vertical, its base is down and only a level surface supports it. The flip has failed when it sleeps in any other pose or is touched by a person. If it is still moving after 6 s, read its pose then. A bottle landing on its cap counts as failed but draws a stronger reaction. After either result it is an ordinary item with its contents intact.

**Contact with others.** A flipped bottle that hits a person uses the normal light-object result from `throw-objects`, or simply drops until that exists, and ends the flip. It pushes light loose things under physics. It can reach 5.1 m/s at the lowest target, and this item never reports glass damage for it.

### Watching, counting and trying to beat the player

A resident watches when perception reports that the resident saw the release or at least two contacts. A release is an action, seen from at most 10 m in full light. A contact is motion, seen from at most 40 m. Darkness, fog, rain and snow shorten both. Nobody leaves work, driving or an emergency to watch. At most six residents attend to one throw and at most two speak. Use `probe` for each watcher at each contact, and one `emit` each for the release and the result, because each is remembered by everybody who noticed.

**Counting.** One counting resident says the number at each contact that he or she actually sees. When the next contact would come less than 0.28 s after the last, counting stops. The resident then says the final total 0.4 s after the stone sinks. For the best 0° throw the gaps are 0.78, 0.48, 0.30 and 0.19 s, so the resident says "one" to "four" and then "nine". If some contacts were not seen, the resident reports only the seen total and may be wrong. The stored result keeps the true count.

**Reactions.** Up to three skips gives a glance or nothing. Four to seven gives a nod or a short word. Eight or more, or a new best that the resident knows about, gives a clear reaction. A flip that stands gets a reaction at the first success and then on the third, fifth and tenth in a row. The limits are chosen. The type follows age, the resident's seed and the `relationships` value. A disliked player may get none.

**Trying to beat it.** After seeing three or more skips, or a flip that stands, a free resident within 12 m may join in. The chance is 0.20, plus 0.15 for a friend and 0.15 if the player has beaten this resident before. Roll once per resident in 20 game minutes. The resident must be six or older and must fetch a real stone or have a real bottle. Each makes one to three attempts, stops on beating the count, and throws only after the last stone has sunk. If the player picks up another stone they take turns, and the resident waits up to 20 s for the player.

Residents use the launch rules above. Each has a permanent skill k from 0 to 1, drawn from the resident's seed with an average of 0.40 and a standard deviation of 0.18. The release time is drawn around 0.78 s with a standard deviation of 0.25 − 0.20 × k seconds and limited to 0.15 to 1.50 s. Aim elevation is drawn around −4° with a standard deviation of 6 − 4 × k degrees. Ten practice throws raise k by 0.01, up to 0.10 above the starting value.

A resident who beats the player says the number and may offer the player a stone. One who fails laughs, shrugs or walks on.

### The lecturer and the class

A paper airplane hitting a lecturer is not an assault. It must never call `hit`, `strike` or record an incident.

The lecturer answers in class only if a class is running, the person hit is its lecturer, and the airplane touched the head, body or arms. If it lands within 1.5 m without touching him, he glances at it for 0.8 s and continues. Today the timetable data is marked not ready, so no class ever runs, and nobody gives a spoken lecture. Milestone 6 supplies a lesson of six original spoken sentences, started by the test control. The rule reaches ordinary play when the timetable is ready.

|Time from contact|What happens|
|---|---|
|0 s|He flinches. His sentence stops at the current sound. The class becomes paused.|
|0.4 s|He looks at the airplane.|
|1.2 s|He turns to the side it came from.|
|1.8 s|He asks who threw it, in a full spoken line with a subtitle.|
|3.0 to 9.0 s|He scans the seats. Witnesses react.|
|9.0 s|He makes one closing remark.|
|12.0 s|He resumes at the start of the interrupted sentence. The class is running again.|

The times are chosen. The slide and the clock do not change.

He knows who threw it only if perception shows that he saw the release, or saw the airplane leave a visible person's hand, within 10 m. The line at 1.8 s is then addressed to the player and he does not scan. Being the only other person in the room also counts after the scan. Otherwise he does not name, face or approach the player specifically. A student who saw the throw may glance at the player. A student points only when the relationship with the player is poor and the seeded chance of 0.10 succeeds. The lecturer then knows by being told, through `perception.relay` with a confirmed `conversation` delivery, not through gossip, which carries only the station shove.

The player is never held, moved or forced to answer. Ordinary talk works only for nearby residents in the crowd list and not from a seat, so it cannot reach a room's lecturer. During a pause this item offers the E action "Own up", within 4 m of him or from any seat in the hall. It ends the scan and leads to the closing remark.

A second hit in the same class makes the pause 20 s. If he knows the thrower, he asks the player to leave. If the player stays, he waits 20 s, resumes, and remembers it as a resident fact under provider `trick-throws`. A lecturer with no resident record remembers it for that class only. He uses no force and calls no police. A third and any later hit repeats the 12 s pause without a new request. A hit during a pause restarts only the flinch and never adds to the pause beyond 30 s from its first contact.

With no class running, or when anyone else is hit, the person gives a normal personal reaction: surprise, amusement or annoyance.

### Records

Milestone 5 defines these measures with `personal-records`, which has a spec but no code. All use rules version 1. The limits are chosen.

|Measure|Unit|Gold|Silver|Bronze|
|---|---|---|---|---|
|Skips in one throw|points|10|7|4|
|Distance to the last skip|mm|30,000|22,500|15,000|
|Slide on ice|mm|70,000|50,000|30,000|
|Airplane distance to first contact|mm|20,000|14,500|9,000|
|Airplane time to first contact|ms|5,000|3,750|2,500|
|Bottle flips standing in a row|points|5|3|2|

Higher is better in each. Silver is the rounded-down mean of gold and bronze. A streak ends at a failed flip, after 60 s without a flip, or when a different bottle or fill is used. The streak result is submitted when it ends. Throws made under a test control are never submitted. A throw with no skips is not submitted. The ice gold cannot be reached across Silver Lake and needs a longer frozen lake.

## States and edge cases

A trick object moves through held, drawing, released, flying, settling and at rest. A stone may also be sunk. Each has one owner at a time: the hand until it leaves, this item during flight and settling, and the ordinary item system at rest.

**Failure to launch.** The new body and the removal of the held unit are one transaction: `launch` runs outside a physics step and moves the unit in its `commit` callback. It refuses a body that touches something at release. The unit then stays in the hand, the arm finishes its swing without release, and the next press works. A thing is never both held and flying, nor lost.

**Late results.** Each throw has an ID made from the holder, the game time and a counter. A splash, sleep or perception report with an ID that is no longer live is ignored. Submitting the same ID twice to the records has no effect.

**Stopping the feature.** On cleanup, flying things are placed at the nearest valid support below them and become ordinary items. A stone over water is removed. A paused class resumes. Listeners, bodies, rings and captions are released. A restart begins with no live throws. An error thrown in `setup` stops every feature and the map, so a bad stone list, model or voice file is caught here, left out and reported. An error in `update` stops this feature and those that need it.

**Save and reload.** The feature declares save version 1 with an `accepts` guard, world scope. It holds the taken stones of each cluster with the game day, stones and airplanes at rest or held with their creases and wetness, the reclosed caps, and each resident's practice count. Records save through their owner. A save made during a flight stores an airplane or bottle at its predicted rest place, and no skipping stone. A paused class loads as running.

**Leaving the area.** If the player moves more than 120 m from a flying thing, finish its flight by the same rules without drawing it. A class whose room unloads during a pause resumes when it is next loaded.

**Several throws.** At most eight trick objects may fly at once. This number is chosen. A resident waits when the limit is reached. The player's throw always goes ahead and the oldest settling resident object is completed early by reading its pose.

**Litter.** At most 32 airplanes thrown by the player stay in the world. Beyond that, the oldest that nobody can see is removed. Airplanes in rooms go at 04:00 when out of view, until a cleaning staff item exists.

**Ownership.** Taking a stone from the shore is free. Folding a sheet that belongs to somebody is taking it, and ownership rules decide the response. Flipping a shop's bottle before paying does not count as leaving with it.

**Walls and doors.** A wall within 0.6 m of the throwing arm shortens the swing and halves power. Opaque walls and doors block sight. A person behind clear glass may watch without hearing. Hearing a laugh does not tell the lecturer who threw.

**Weather.** Heavy rain changes the skip rule only through its wind. Fog and an unlit shore at night reduce what a resident can see and therefore the count spoken. Stones under more than 50 mm of snow cannot be picked up from natural clusters. Cleared paths and docks still offer them.

**Pool and small water.** The rules apply to any body reported by the water service. Fountains, puddles below 0.10 m deep and baths always end the stone. Silver Lake is modelled only 0.26 m deep, so a sunk stone soon lies on its bed.

**Accessibility.** The spoken count and the lecturer's question have captions through the subtitle feature, attributed to the speaker, with text from `localized-text-system`. No information is given by colour alone.

**Conflicts.** For these profiles this item decides launch values and whether a stone skips. `throw-objects` decides aim and which object is thrown. The physics service decides all solid contacts and rests. The water service decides the motion of a sunk stone, the food feature the contents of a bottle, and perception who knows. The lecturer rule wins over the general reaction rule during a class, and a real danger, such as an alarm or a fight, wins over both.

## Interfaces

### What this item provides

All code goes in `src/things/trick-throws/`, with a `thing.ts` entry of ID `trick-throws`. `ctx.get` throws for any ID that is not in `requires`, and an unknown ID stops startup, so nothing can be "looked up when present". It requires these built features: `physics-and-ragdoll`, `food-and-drink-items`, `inventory-and-ownership`, `held-props-and-grips`, `interaction-arbitration`, `perception`, `resident-model`, `relationships`, `wind-field`, `uw-course-timetable`, `voice-pipeline`, `subtitles-and-captions`, `localized-text-system` and `save-state`. When an owner without code below ships, its ID is added and the fallback removed in the same change.

- `profile(thing)` returns `stone`, `plane`, `bottle` or nothing.
- `begin(holder, thing, instant)` returns a throw ID or a refusal.
- `release(id, aim, instant)` and `cancel(id, reason)` end the draw.
- `live()` returns ID, kind, holder, phase and body for each current throw.
- `stoneAt(point)` and `takeStone(cluster, index, holder)` serve interaction and residents.
- Event `released` carries ID, kind, holder, point and velocity. It fires when the thing leaves the hand.
- Event `skip` carries ID, number, point, speed and gap. Event `sunk` carries ID, count and distance.
- Event `landed` carries ID, kind, upright or not, point, distance and time.
- Event `touched` carries ID, person, body part, speed and thrower. The thrower field is for the simulation. A reaction may use it only after perception confirms knowledge. Perception's own stored observation always has an empty actor.
- Event `class-paused` and `class-resumed` carry room, lecturer and reason.

For a good skip the event order is `released`, `skip` 1 to n, `sunk`, then the record result. For an airplane hitting a lecturer it is `released`, `touched`, `class-paused`, `landed`, `class-resumed`. For a flip it is `released`, then `landed`. A cancelled draw sends no public event.

No wishlist item currently depends on `trick-throws`.

### What this item uses

|Owner|Hook|If it is missing|
|---|---|---|
|`throw-objects` (no spec)|A registry of throw profiles with begin, release and cancel, the aim point, and the ordinary result for a stone or bottle hitting something|Bind T as above and aim along the camera ray|
|`physics-and-ragdoll` (code)|`launch`, `read`, `torque`, `forceAt`, `impulseAt`, `material`, `surface`, `sweep`, `beforeStep`, `afterStep`, `on`, `remove` on `ctx.physics.bodies`|Required. Reattach when that object is replaced, as its test lab does|
|`food-and-drink-items` (code)|The held order, portions and net weight. No spill check runs by itself|Required. Milestone 4 adds a route from hand to flight to rest, and lets the `empty-bottle` left by the last sip be held|
|`water-bodies-system` (spec, no code)|`waterAt` for surface, status, depth and ice, and event `splash`|Use `ctx.physics.wet` and draw the fallback rings. The surface is −6.267 m on Silver Lake. Other lakes are painted on solid ground that is not level, so use the ground height plus 0.05 m at each point. Treat ice as absent|
|`major-lakes-and-dams` (no spec)|Shorelines and beds of Silver Lake, Columbia Lake and Laurel Creek Reservoir|Use the area rings in `campus.json`|
|`victoria-park-lake` (wishlist)|The shoreline and bed of that lake|Coverage there waits for its data|
|`lake-and-pond-ice` (no spec)|Thickness and cover (clear, snow or slush) at a point|Ice exists only in this item's test tank|
|`wind-field` (code)|`sample(point)`, reading `wind` for the airplane and `mean` for chop|Required|
|`books-media-and-paper` (no spec)|A loose sheet with an owner that can become a folded airplane|The handout sheets placed here|
|`lecture-hall-kit` (spec, no code)|Tables, seats, doors and stage of each hall|Use existing room objects|
|`uw-course-timetable` (code, data not ready)|`roomAt(room, instant)` to know whether a class is running|An unknown status counts as no class|
|`faculty-and-researchers` (wishlist)|The lecturer's identity, with `pause` and `resume` for the lecture|Use the standing lecturer already in the room and pause only his speech and gesture|
|`perception` (code)|`probe`, `listen`, `emit`, `relay` and `track`|Required|
|`reactions-to-player` (no spec)|A personal reaction chosen from an event and what the resident knows|Use one of four plain reactions chosen by the resident's seed|
|`personal-records` (spec, no code)|`define`, `submit` and `best`|Keep a session best and show nothing|
|`voice-pipeline`, `subtitles-and-captions` (code)|`speak(request)`, whose token has `interrupt`, and captions. It plays only recorded takes, so Milestones 5 and 6 must add takes|Captions without speech for a missing take|

`water-bodies-system` states that it alone applies buoyancy and water drag. The skip impulse is neither: in `beforeStep` this item finds a crossing due in the coming step and applies the change once through `impulseAt`. It marks the body so that water forces stay off until `sunk`. Without that service, the body is removed at `sunk` and the mesh sinks to the bed.

### Existing code

- `src/connections.ts` handles T at line 151, the phone choice at line 412 and `throwItem()` from line 985. The profile check goes at line 151, before `throwItem()`, whose first tests need held food.
- `hit()` at lines 839 to 853 calls `strike` and then records an assault. Airplanes never reach it.
- `Throws` in `src/things/physics-and-ragdoll/throws.ts` marks a thrown food unit as consumed at impact or sleep. A flip bypasses it.
- The food journal's `launch` moves a unit to its projectile place, and `spill` and `impact` finish it. A flip must send none of them.
- Standing patrons exist in `src/teaching.ts`, `environment-hall.ts`, `arts-halls.ts`, `stc-teaching.ts`, `biology-rostrum.ts`, `coutts-classes.ts`, `eng-pollock-life.ts`, `eng-two-classes.ts` and `perimeter-theatre.ts`. A builder must mark which are lecturers. MC 2065, MC 2066 and the Davis Centre halls have none.
- `src/learning.ts` already accepts attendance by sitting in MC 2065 from 10:00 to 11:20 each day. It has no lecturer. A pause must neither change it nor treat it as a running class.
- No file is deleted or moved and no saved value changes meaning. `throws`, `physics`, `falls`, `streaming`, `journal`, `food`, `grips` and `orders` tests beside those features, and `interaction-arbitration`, `inventory-and-ownership` and `learning` in `tests/`, must pass unchanged.

### Test control

Nothing below exists today. Milestone 1 provides `walk.trickQA` on local hosts with `?qa` and a capture fixture `trick-throws`, with the first two controls, `water`, `refuse`, `trace` and `reset`. Milestone 2 adds ice and `slide`, Milestone 3 `person` and the dry floor, Milestone 5 `person` skills and joining, and Milestone 6 `lesson`.

- `launch({kind, from, heading, elevation, speed, spin, shape, seed})`, which bypasses the draw and sets errors and drift to zero unless told otherwise.
- `press(kind, holdMs, {seed, aim, fill})`, which runs the real draw for an exact time and can fix the elevation and the bottle fill.
- `water({surface, wind, ice, cover, edge, dry, pane})`, a level test tank 60 m long and 8 m wide in a separate body world. `edge` ends the ice part way, `dry` makes a flat hard floor, and `pane` puts closed glass at a distance.
- `slide({speed, cover})`, which starts a stone already sliding.
- `person({id, at, yaw, role, skill, blindFrom, relation})`, which places a registered resident with a perception pose and fixes every random choice. `blindFrom` hides contacts from that number on. It holds other residents' fighting and fleeing off.
- `lesson({room, lecturer, students, light, running})`, which starts or stops a class, fills only the listed seats and fixes the light that perception reads.
- `trace()`, which returns events, numbers and body state, `refuse(on)`, which makes the next launch fail, and `reset()`.
- Ready gate `trick-throws/placed`. The harness reads gates once, before the first input, so there is no gate for settling. Wait for `settled` in `trace()`.

## Coverage

**Water.** Skipping works on every water body the game reports. Stone clusters are placed by a build script in `tools/things/trick-throws/` that walks each natural shoreline every 12 m and keeps points that the player can reach, that are on dry ground within 3 m of the water, and that are not on a private lot or a wall. Each cluster has five to eight stones. The script writes `public/assets/things/trick-throws/stones.json`.

|Lake|Perimeter in current data|Most clusters before the reach test|
|---|---|---|
|Silver Lake|845 m|70|
|Columbia Lake|2,801 m|233|
|Laurel Lake|440 m|36|
|Clair Lake|510 m|42|
|Strauss Lake|215 m|17|

These are perimeter divided by 12 and rounded down. Columbia Lake's island adds 286 m, or 23, if it can be reached. The Sediment Catchment Cell, stormwater ponds, unnamed ponds and pools get no clusters, by choice, but a carried stone skips on them. Laurel Creek Reservoir and Victoria Park Lake are absent from the current map data. The first waits for `major-lakes-and-dams`. The wishlist gives the second a 2.2 km shoreline, so at most 2,200 / 12 = 183 clusters. The coverage report lists both as pending by name, and the next build after their data arrives adds them.

Taken stones return at 04:00 on the next game day if nobody can see the cluster. The shapes follow the 40%, 40% and 20% shares from a seed based on the cluster position.

**Paper.** The fallback handouts are placed in rooms the lecture hall data marks as halls with 70 or more seats, with three sheets on the front table or, where there is none, on the first free writing surface. They return at 04:00. Handouts stop being placed when `books-media-and-paper` supplies loose sheets.

**Bottles.** Any cold bottle can be flipped on any qualifying surface indoors or outdoors.

**People.** Any resident of six or older may watch or try. The lecturer rule covers every timetabled class with a lecturer present, once the timetable data is ready.

## Art direction

**Stones.** Model three flat, water-worn stones of Grand River gravel: a grey limestone disc, a tan oval and a darker lumpy one, with rounded, slightly uneven edges. Use the library's stone material at roughness 0.75 dry and 0.30 wet. A stone is wet when picked within 0.5 m of the water and dries in 90 s. Clusters lie among ordinary pebbles, partly sunk by 2 to 4 mm, without a glow or marker.

**Airplane.** The airplane is a classic dart, 279 mm long with a span of about 150 mm, with sharp folds and wings that are not quite equal. Use white paper at roughness 0.85 with light passing through the single layers. The printed side shows an original course handout. A creased nose and a rain-soaked sheet are separate visible states.

**Bottle.** Use the existing bottle model and label. Add a visible water surface that follows the column height and tilts with the turn.

**Bodies.** The stone throw is sidearm with a clear cocked wrist, a step and a follow-through. The airplane throw is a light push from the ear. The flip is a short underarm swing from the neck of the bottle. All blend with walking. Residents of different ages and builds must not all throw in the same pose.

**Reduced detail.** Stones use the full mesh to 40 m and a 24-triangle mesh beyond. At 40 m a stone spans 0.99 pixel in a 960 × 540 view with a 60° vertical field. The airplane and bottle keep one mesh. Clusters beyond 90 m are not drawn.

|Thing|Triangles each|Most visible|Total triangles|Draw calls|
|---|---|---|---|---|
|Stones, full mesh|320|96|30,720|3|
|Stones, reduced|24|120|2,880|3|
|Airplanes|96|40|3,840|1|
|Rings, fallback only|2|24|48|1|
|Bottle water surface|64|8|512|1|

The total is 38,000 triangles and 9 draw calls. Stones share three 512 × 512 maps in KTX2 with one byte per pixel (BC7 or ASTC 4 × 4). At 0.35 MB each with mipmaps they use 1.05 MB, and the airplane's one map brings the total to 1.40 MB.

Render the stones and the airplane beside the approved bench from `art-reference-set`, in sun and under overcast sky.

## Milestones

```json
[
  {"title":"Stones that skip on water","goal":"Deliver the test control, the stone body, the draw and release, the water contact rule with rings and slaps, and one cluster on the Silver Lake beach, playable with today's throw key."},
  {"title":"Stones on ice, snow and slush","goal":"Add the solid ice contact, slides, thin ice, the crack and chirp, and the change between ice and open water."},
  {"title":"Paper airplanes that glide","goal":"Add the loose sheet with a pickup in MC 2065, folding while walking from the throw key, the phone choice, flight with wind and rain, creases, and harmless contact with people and rooms."},
  {"title":"Bottle flips","goal":"Add reclosing, holding an empty bottle, the route from hand to flight to rest, the flat-based body, the moving water inside and an unforced landing for all four fills."},
  {"title":"Watching, counting and trying to beat the player","goal":"Add perception-based watching, spoken counts with recorded takes, personal reactions, real attempts by residents and the record results."},
  {"title":"The interrupted class","goal":"Add a spoken lesson in MC 2065, the lecturer's pause, question, scan and return, the Own up action, and knowledge taken only from what he and the students saw."},
  {"title":"Coverage across the map","goal":"Place stones on every available lake shore and sheets in every large hall, report pending lakes by name, and meet the performance and detail limits."}
]
```

## Acceptance checks

None of these checks has been run, and positions were only traced in map and room data. Positions are metres east and south. Yaw 0 faces north and π/2 faces west, and positive pitch looks down. Use the capture harness with `?qa`, 960 × 540 at scale 1, seed 12345, clear sky and the case field `when`, a local time with its offset. Replacing `Date.now` alone does not set the game clock. Use a `wind-field` fixture with `base` [0, 0] and wait for `body.ready`, `walk.things.ready` and `trick-throws/placed`. Harness input falls on 1/60 s ticks, so exact holds use `press`. Load a room with `walk.go` to its layout, `walk.rooms.load`, `walk.rooms.enter` and `room.ready`, then teleport. Fixed harness cameras have a 56° vertical lens. For any other, set the camera after `walk.update` and before `walk.render`.

The beach pose is player (1067.840, 399.489), feet at −5.381 m, yaw −2.5404, pitch 0.05. The water is at −6.267 m, so the feet are 0.886 m above it and the hand 1.936 m. Water runs from about 2 to 70 m along that line, with no bridge or deck within 9 m of it. The hall pose is MC 2065, building 43250630 level 2, player (−131.445, −206.924), feet at 3.973 m, in the left aisle behind the first row.

1. Milestone 1, player view. At the beach pose with `when` 2026-07-15T14:00:00-04:00, run `launch` with a round stone 1.936 m above the water at 12 m/s, 12 rev/s and 0°. Expect nine `skip` events and then `sunk`. First contact is at 12 × √(2 × 1.936 / 9.81) = 7.54 m. The next hop is 2 × 11.48 × 3.82 / 9.81 = 8.94 m. Contacts match 7.5, 16.5, 21.8, 25.0, 26.9, 28.6, 30.2, 31.7 and 32.8 m, the first three within 0.3 m and the rest within 0.6 m, because each impulse can fall one step (0.1 m) early. `sunk` comes at 3.29 s within 0.10 s.
2. Milestone 1, wide view. Repeat check 1 with a separate camera at (1057.940, 406.281), 12 m to the thrower's right, at height −1.381 m, aimed at the midpoint between thrower and stone. Each contact shows one ring at the traced point, hops get shorter, the stone never passes under the surface before `sunk`, and the arm releases it from the hand.
3. Milestone 1, skill. With `press` at the beach pose and errors set to zero, aim forced to 0°, hold for 150, 500, 780 and 1,250 ms. Expect 0, 5, 9 and 3 skips. The arm, wrist and wobble differ visibly and no meter or number appears.
4. Milestone 1, edge cases. Launch at 12 m/s, 12 rev/s and 0° with chop wind of 5 and 10 m/s, then with an oval and a lumpy stone in still air. Expect 7, 6, 8 and 7 skips. Launch at 6 m/s and 6 rev/s and expect none, because atan(6.163 / 6) = 45.8° is above 40°. Cancel a draw at 400 ms and expect the stone still in the hand and no event.
5. Milestone 2, player view. In the test tank with 200 mm of clear ice, use a 780 ms press at 0° from 1.936 m. The first contact makes a crack, no `skip` event appears, and the stone bounces four times and starts sliding 18.5 m out within 0.5 m. The end of the tank stops it at 60 m.
6. Milestone 2, wide view. In the tank with 200 mm of ice, run `slide` at 8 m/s on clear ice and then on snow, seen from the side. Expect 40.8 m and 10.9 m, each within 3%. A slide has no bounce, so then `launch` a stone and listen 60 m from its first contact: a chirp of 0.16 s on clear ice and a thud on snow. No lake can freeze until `lake-and-pond-ice` exists.
7. Milestone 2, edge cases. On 10 mm ice, drop a stone at 6 m/s downward. It goes through, leaves a 0.15 m hole and sinks. At 3 m/s downward it stays on top. With `edge` set, slide a stone so that it leaves the ice at 2 m/s. It sinks, because 2 m/s is below the 2.5 m/s limit.
8. Milestone 3, player view. At the hall pose with yaw −2.2414, place a sheet in the hand, press and release T, and walk forward for one step. Five folds finish at 1.6 s. A second press at 1.0 s is remembered and its draw starts at 1.6 s.
9. Milestone 3, wide view. In the dry test tank, launch level from 1.60 m at 3.0, 4.3, 6.0 and 8.0 m/s with no drift. The flights reach 4.0, 8.3, 12.2 and 13.5 m within 5%. The 8 m/s flight visibly rises and slows, and the 4.3 m/s flight settles into a smooth glide.
10. Milestone 3, edge cases. In the dry tank with `pane` at 6 m, launch at 8 m/s and see a creased nose, an unbroken pane and a fluttering fall. Without the pane, set a 3 m/s tailwind and expect 17.3 m at 8 m/s and 7.3 m at 6 m/s, within 5%. Hit a placed resident and confirm a flinch, no damage, no incident and no call to `hit`.
11. Milestone 4, player view. In MC 2065 stand the player on the stage at (−125.022, −200.084), feet at 1.845 m, yaw −2.6775, facing the side table centred at (−124.536, −199.119) with its top at 2.628 m, 0.117 m below the release height. Flip a bottle holding 166 g ten times, with holds from 395 to 485 ms in steps of 10 ms, all inside the estimated window. In the 440 ms flip the turn slows to 0.482 of its start within 3% before contact, which comes 0.571 s after the bottle leaves the hand, within two physics steps. At least seven of ten must stand, a chosen limit. If fewer stand, tune the chosen contact values, never the pose.
12. Milestone 4, wide view. From 2.5 m to the side, record 166 g flips held for 200, 440 and 750 ms. By first contact they have turned to about 260°, 359° and 474°, so the first falls short of upright, the second stands and the third turns too far. The water rises along the walls, the bottle never snaps to a pose, and it stands on its flat base without sinking in or floating.
13. Milestone 4, edge cases. Hold a finished bottle and flip it at 0 g and 300 ms. Its turn rate does not change in flight. Flip an opened and reclosed 333 g bottle and confirm that it still holds 333 g afterwards and can be picked up from the table. Aim at a wall and confirm an ordinary throw. Call `refuse` and confirm that the bottle stays in the hand.
14. Milestone 5, player view. At the beach pose use `person` to place a counting resident 3 m to the player's right, at (1065.365, 401.187) on the sand, facing the lake, and repeat check 1. The furthest contact is 33 m away, inside the 40 m limit, and the July sun gives full light. The resident says "one" to "four" and then "nine" 0.4 s after `sunk`.
15. Milestone 5, wide view. Place three residents with skills of 0.1, 0.5 and 0.9 at (1070.315, 397.791), (1069.077, 398.640) and (1065.365, 401.187), make them join in, three throws each. Each picks up a real stone, waits for the last to sink and follows the traced launch rules. Counts come from the contact rule and are not preset. The three do not move in unison.
16. Milestone 5, edge cases. Turn the counter away and get no count. Set `blindFrom` to 6 and hear a total of five. Send the same throw ID to the record sender twice and see one submission. Run without `personal-records`, as today, and see a session best and no error. Once it exists, repeat and get one record.
17. Milestone 6, player view. With `when` 2026-10-06T10:20:00-04:00, start a lesson in MC 2065 with light 1, no students within 1 m of the flight line, and a lecturer 1.80 m tall at (−123.669, −200.761) on the stage. He faces the board, yaw −2.6775, so the player is 155° from his view, outside its 55°. From the hall pose at yaw −2.2414, `launch` at 4.0 m/s and −14°. The release is 3.73 m above the stage and 9.92 m away. The path clears the seating by 1.3 m and reaches the back of his head 1.66 m above the stage after about 2.33 s. He asks the room 1.8 s after contact, does not name the player and resumes at 12.0 s, each within 0.1 s.
18. Milestone 6, wide view. Repeat with students seated clear of the flight line and a separate camera at (−122.797, −211.151), height 6.30 m, looking at (−127.220, 3.20, −203.233) with a 60° vertical lens, then one at (−119.170, −201.672), height 4.45 m, looking at (−129.234, 3.60, −205.021) with a 70° lens to show the seats. The class falls quiet, students react differently and only those who saw the throw glance at the player.
19. Milestone 6, edge cases. Let the lecturer face the seats, yaw 0.4642, with the player lower in the aisle at (−129.344, −202.729), feet at 2.776 m, yaw −1.9045. The release is 6.1 m from him and 44° from his facing, inside both limits. Launch at 4.3 m/s and −10°, which reaches him 1.4 m above the stage after 1.4 s, and confirm that he addresses the player. A release from the hall pose is 10.1 m from his eyes, so he must not know the thrower. From there launch at 8 m/s and −14° and confirm that it passes about 3.0 m up, over him. Hit him twice and see a 20 s pause. Own up from a seat and hear the closing remark. Stop the feature during a pause and confirm that the class resumes. In every case no incident is recorded and the player keeps control.
20. Milestone 7, coverage. Run the placement script twice and get identical files. Every cluster is reachable, dry and within 3 m of water. Counts do not exceed 70 for Silver Lake, 233 for Columbia Lake, 36 for Laurel Lake, 42 for Clair Lake and 17 for Strauss Lake. Lakes without data are listed as pending by name.
21. Milestone 7, player view. At Columbia Lake, player (−968, −509.2), feet about 2.61 m, yaw π/2, pick a stone from the nearest cluster and run `launch` from 3.87 m, about 1.25 m above the water, at 12 m/s, 12 rev/s and −3°. Expect ten skips, which a calculation over the real ground also gives. Water runs from about 2 to 203 m along that line. Repeat once in the test tank, which stands for lakes still pending.
22. Milestone 7, wide view and detail. From (−950, −480) at height 14.6 m, looking at the Columbia Lake start pose about 36 m away, force full and then reduced stones and capture the shore. No more than 0.1% of pixels may differ by more than 2 of 255 in any channel.
23. Milestone 7, performance. Nothing here has been measured. On the Mac mini at the beach pose with 96 stones, 40 airplanes, eight live throws and six watchers, compare 600 frames with the feature on and off, outside the harness, which replaces the clock. The browser clock steps by 0.1 ms, so also time 1,000 idle updates together. The added median CPU time is at most 0.4 ms and the 95th percentile at most 0.8 ms, both chosen. First record the frame without the feature. The added drawing is at most 38,000 triangles, 9 draw calls and 1.40 MB of textures. After `reset()` the counts of bodies, listeners and buffers return to their starting values.

## Out of scope

- Aim, the arc preview, ordinary throws, frisbees, balls and broken windows: `throw-objects`.
- Water, rings, waves and buoyancy: `water-bodies-system`. Lake shape: `major-lakes-and-dams` and `victoria-park-lake`.
- Freezing, snow cover and people falling through ice: `lake-and-pond-ice`.
- Bottles, drinking, spilling and purchase: `food-and-drink-items`.
- Books, posters and other paper: `books-media-and-paper`.
- Lecture content and lecturers' lives: `faculty-and-researchers` and `job-lecturer`. Marks and discipline: `university-enrolment-and-grades`.
- Record tables, medals and boards: `personal-records`.
- General resident behaviour: `reactions-to-player` and `resident-dialogue`.
- Organised contests, betting and other airplane designs are not included.
