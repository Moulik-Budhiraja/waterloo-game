# Ladders, roof hatches and fire escapes

## Summary

The player can walk to the back of a flat-roofed building, climb a steel ladder rung by rung and step out onto the roof. Tall ladders have safety cages and rest platforms. Some older student apartment buildings have steel fire escape stairs that the player walks up normally, and the two Mathematics 4 scaffolds become real climbable frames. Roof hatches open between a mapped interior and its roof, and trades vans carry real ladders that can be taken off and leaned on a wall. This item owns the models, their places, the roof openings and the points that the hands and feet use. Until `ladder-climbing` is built, it also supplies a small climbing action, so its rooftops can be reached on foot from the first milestone.

## References

All pages were opened or searched on 24 December 2026. "Extract" means that only a search extract or a machine summary was read. No footage was timed.

- [Ontario Engineering Data Sheet 2-04, Fixed Access Ladders](https://cdn.shopify.com/s/files/1/0551/2911/2731/files/CTM-Ladders-Engineering-Data-Sheet-Ontario.pdf?v=1620662580), revised January 1997, text read in full; its four drawings could not be viewed. It quotes section 18 of Regulation 851. A fixed ladder is vertical, has rest platforms at most 9 m apart with an offset at each, and has a cage above 5 m. The cage starts at most 2.2 m above grade and ends at least 0.90 m above the landing. Rails also extend 0.90 m. Rungs are at least 0.15 m from the wall. The sheet adds a 680 mm minimum cage width, 680 to 760 mm cage depth from the rung centreline, 10 × 65 mm rails, 3 m maximum support spacing, 760 × 760 mm minimum platforms and a 550 × 900 mm minimum hatch on buildings of more than three storeys. It also describes a locked smooth panel over the lower rungs.
- [Regulation 851, Industrial Establishments](https://www.ontario.ca/laws/regulation/900851/v8). The page refused the request, so its rules come from the data sheet above.
- [Ontario Building Code fire escape articles, transcription](https://www.buildingcode.online/436.html) and a [second summary](https://empcontracting.ca/building-codes/obc/obc-page-363.html), extracts. Stairs are at most 45°, risers at most 210 mm and treads at least 220 mm. Headroom is 1,950 mm plus one riser. Guards are 920 mm. A 550 mm width is allowed for at most three storeys and 15 people. A casement window of at least 1,100 × 550 mm may give access from a dwelling.
- [City of Kitchener Building Permits](https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Permits/FeatureServer/0), queried live, 77,013 records. The query found 27 descriptions containing "fire escape", one containing "roof hatch", and none containing "roof ladder" or "scaffold". They are the main evidence for real local fire escapes. Never store owner or applicant names.
- [144–150 King Street West statement of significance](https://pub-kitchener.escribemeetings.com/filestream.ashx?DocumentId=14481), extract. This four-storey 1895 building in downtown Kitchener has door openings that lead to a fire escape.
- [Waterloo spring 2026 aerial, layer 44](https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer), 10 cm pixels, viewed at University Shops, Valley Blades, Lester Street, Albert Street, Mathematics 4 and King and Princess in Uptown. Take roof form, roof equipment and free wall space. A vertical ladder is too thin to identify in it, and no fire escape could be confirmed at any of these places.
- [Bilco S-20 roof hatch](https://www.globalindustrial.com/p/bilco-s-20-galvanized-roof-hatch-36x30?infoParam.campaignId=T9F), extract. It is 914 × 762 mm, weighs 183 lb (83 kg), has 2 mm steel, compression springs and a hold-open arm, and opens with one hand. The [Bilco guide specification](https://www.bilco.com/Content/BILCO/DownloadCenter/Documents/BILCO-Type-S.doc) gives a 305 mm curb.
- [Weather Guard EZGLIDE2 rack 2291-3-01](https://www.jmesales.com/weather-guard-2291-3-01-ezglide2-extended-mid-high-roof-drop-down-ladder-rack/), extract. The mid and high roof van rack is 130.75 in deep, 75.6 in wide and 19 in high, which is 3.321 × 1.920 × 0.483 m.
- [GTA V ladder controls](https://gamefaqs.gamespot.com/boards/634491-grand-theft-auto-v/67289072) and a [climbing speed thread](https://gtaforums.com/topic/611584-climb-ladders-a-little-bit-faster/), extracts. Sprint speeds up the climb and slides down. Take the single continuous action with no menu.
- [Asset pipeline](asset-pipeline.md), [material library](material-library.md), [placement data](placement-data.md), [player controller](player-controller.md), [commercial building services](commercial-building-services.md) and [tools and yard equipment](tools-and-yard-equipment.md) set the shared rules used below.

## Player experience

**A plaza roof.** Behind University Shops a galvanized ladder stands clear of the wall. The player walks into it, the hands take the rails, and holding W climbs one rung at a time. At the top, the player walks forward through a gap in the parapet and stands on the roof, among the rooftop units once their owner has built them. In the bad version the player floats up a flat picture of a ladder, stops against an invisible wall at the parapet or falls through the roof.

**A tall industrial wall.** At Valley Blades the player climbs inside a cage, steps sideways onto a grated platform halfway up, and continues on a second ladder. The hoops pass close behind the back. In the bad version the camera sits outside the cage with bars across the player, or the body passes through the hoops.

**A fire escape.** Behind a student apartment building the player walks up steel stairs, turns on each landing and looks through open grating at the yard. Steps ring underfoot. In the bad version the stair is a solid ramp, the player catches on each riser or the landing floats away from the wall.

**A locked guard.** Some ladders have a smooth steel panel over the lower rungs. The player sees at once why it cannot be climbed. Parking a van beside it, leaning an extension ladder above it or having the key gets past. The game shows no message.

**Coming back down.** Walking slowly backwards or forwards through the roof gap puts the player on the ladder. Running through it sends the player over the edge, as it should.

## Behaviour and numbers

### Models

| Model | Variants | Size and construction |
|---|---|---|
| `ladder-run` | galvanized, yellow, black | Rungs 300 mm apart, 22 mm in diameter and 450 mm clear between two 10 × 65 mm rails |
| `ladder-cage` | same finishes | 700 mm wide and 700 mm deep from the rung centreline, seven 50 × 6 mm straps |
| `ladder-platform` | left, right | 1.70 × 0.80 m grating with a 1.07 m guard |
| `ladder-guard` | plain, notice | 2.40 × 0.55 m smooth hinged panel with one lock |
| `roof-gap` | cut, stile | Rail returns for a cut parapet, or two steps for a continuous one |
| `roof-hatch` | galvanized, aluminum | 914 × 762 mm clear opening, 305 mm curb |
| `escape-flight` | module of one tread | 800 mm clear width, 255 mm tread run, 35 mm thick bar grating |
| `escape-landing` | end, door | 1.20 m long, 1.68 m deep |
| `scaffold-access` | left, right | 400 mm clear ladder, one 2.142 m lift, hatch in the deck |
| `van-rack` | mid and high roof | 3.321 × 1.920 × 0.483 m |

Rung diameter lies between the data sheet's examples of 20 mm for a 400 mm rung and 25 mm for 600 mm. The 450 mm width, cage depth, strap size and guard size are chosen inside the cited limits. The 1.07 m guards match the guard already used on local rear stairs in the Victorian house spec. The portable `ladder-step` and `ladder-extension` are the models from tools and yard equipment. This item adds no copies of them.

A steel ladder has a mass of about 14.69 kg per metre. The two rails give 2 × 0.010 × 0.065 × 7,850 = 10.21 kg/m. Each rung is π/4 × 0.022² × 0.45 × 7,850 = 1.343 kg, and 1.343 / 0.300 = 4.48 kg/m. The sum is therefore 14.69 kg/m where rungs are present, and 10.21 kg/m on the bare rail extension. Use those two rates when a part is detached.

### Laying out a fixed ladder

Input is the ground height at the foot, the walking height at the top, the wall line and the parapet.

1. Put the rung centreline 0.180 m from the wall. The regulation requires at least 0.150 m; the extra 30 mm clears brick fixings and is chosen.
2. Put the top rung level with the top landing. Space rungs 0.300 m downward and stop when the next would be less than 0.150 m above ground. The lowest rung is then 0.150 to 0.450 m above ground.
3. Extend both rails 0.900 m above the landing. Put a support near each end and at most 3.0 m between supports.
4. If the climb is over 9.0 m, use equal runs of at most 9.0 m, rounded to whole rungs. Offset neighbouring runs by 0.900 m and put a platform between them.
5. If a run is over 5.0 m, or its top is over 5.0 m above the ground below, add a cage. Start it 2.200 m above that run's foot and end it 0.900 m above the run's top. Space hoops at most 1.200 m, a chosen spacing. The lowest hoop flares to 0.800 m.
6. At a parapet, cut a 0.700 m gap if the parapet is 0.300 m high or less than 0.700 m high. Above 0.700 m, use the stile. These limits are chosen from the data sheet's rule that more than one rung space needs a way over.

At exactly 5.000 m there is no cage; at 5.001 m there is. At 9.000 m there is one run; at 9.001 m there are two. A climb under 2.0 m gets no fixed ladder. This limit is chosen; the existing mantle reaches 1.84 m, but only where a barrier carries ledge data, and no roof has any today. The planner refuses a climb over 27.0 m, which would be more than three runs.

**University Shops pilot.** Use frame `local(331.667, −309.362, 0.4967, u, v)`, u = −8.923 at the boundary between bays 4 and 5, and v = −7.154 for the rung centreline. This is world (320.413, −311.399), where the ground is 8.168 m. The lower deck is 8.384 + 4.281 = 12.665 m. The climb is 4.497 m, so there is no cage. There are 15 rungs from 8.465 to 12.665 m, and the rails end at 13.565 m. The two leases are blocks 39606049 (University Convenience) and 39606036 (Fresh Burrito). This ladder is inferred. The 2026 aerial shows the rooftop units that need service but cannot show whether a ladder is here. The game draws no rooftop units on these leases today; `src/buildings.ts` skips them for shops, and commercial building services will add them.

**Valley Blades pilot.** Use block 133938875, wall edge 9, midpoint (−188.070, −1102.070), outward direction (−0.898, 0.440). The aerial shows that this end faces an industrial yard and has a flat roof. Ground is 12.547 m and the deck is 23.100 m, giving a 10.553 m climb. The platform is at 18.000 m. Run 1 rises 5.453 m with 18 rungs from 12.900 m. Run 2 rises 5.100 m with 17 rungs above the platform. Both exceed 5 m and have cages, from 14.747 to 18.900 m and from 20.200 to 24.000 m. Each cage needs five hoops, because 4.153 / 1.2 and 3.800 / 1.2 both round up to four spaces. This placement is also inferred.

### Climbing until `ladder-climbing` is built

The supplied action is deliberately small. `ladder-climbing` later replaces it for every site through the same data.

- **Mount.** Walk into a ladder with movement within 45° of its facing direction, or press E within 0.80 m while looking at it. E is an offer registered with interaction-arbitration, so its aim point must be near the middle of the view, in a clear line, and within the offer's height allowance. A valid offer shows its normal prompt; walking in shows none. The body slides to a point 0.360 m from the rung centreline over 0.35 s. The capsule radius is 0.29 m, so its back reaches 0.650 m and clears the 0.700 m cage by 0.050 m. At the sides it has 0.350 − 0.290 = 0.060 m.
- **Move.** W climbs and S descends at 0.50 m/s. Shift gives 0.90 m/s, or three rungs a second, a chosen hurried pace. A and D step to the next run only at a platform.
- **Leave.** At the top, W continues the step forward over 0.60 s and ends 0.95 m past the rung line. At the bottom, S puts both feet on the ground. Space lets go, and normal falling begins with zero speed. That press must be consumed, so it does not stay buffered as a jump, and the release height becomes the controller's `launchY`. That value updates only on the ground today, so without this the drop would be graded from the wrong height.
- **Descend from a roof.** Moving through the gap at up to 2.2 m/s mounts the ladder. This includes the 1.93 m/s walk and excludes the 5.8 m/s run. E mounts it within 0.80 m if the player is looking at the rail tops; the body may face any way, but the view may not.
- **Hands and feet.** Feet use rung points and hands use the rails 1.20 to 1.55 m above the feet. One body cycle covers two rungs, 0.600 m, so slow climbing lasts 1.20 s per cycle.

The times are chosen so mounting and leaving stay under one second. Hands must be empty or hold an item that can be stowed. A long two-handed tool prevents mounting and produces no other effect.

### Reaching a real roof

Today a building wall blocks the player to 1.7 m above its roof, and the roof has no floor. A ladder alone would lead to an invisible wall. For every roof with a working route:

- Replace the wall allowance above the deck with the visible parapet. Before `roof-kit`, use a 0.45 m high, 0.20 m thick parapet, matching commercial building services, with the ladder gap left open. `shells()` in `src/physics.ts` has three other sources of wall height: a layout's `shellLimits`, the strips over doors, which reach 0.8 m above the roof, and `headers`. Lower all of them to the deck.
- Lower the walls between joined leases to the deck too. The live physics check reports the middle of the pilot route as blocked at (320.915, −310.473) because it stands on a lease boundary.
- Register the deck with `registerBody` as fixed, walkable solid pieces 0.20 m thick, with their tops at the drawn deck height. Registration refuses an unknown material and any overlap deeper than 0.02 m with a world face. Wall lines have a 0.105 m radius, so lower the walls first, then inset the pieces or let them accept bodies but not `world`. Check every returned `ok`. When `roof-kit` supplies a surface, use it and remove these pieces in one step.
- Leave open edges open. A player who walks over a low parapet or through a gap falls under normal gravity.
- Keep the shop below unloaded. Every University Shops lease has `visit: true`, and `Interiors.scan` looks only at x and z. A player on the roof would enter the shop underneath, with its ceiling below their feet, its light and its sound. Give `scan` a height rule: a player whose feet are at or above a registered deck is outside. Valley Blades and 189 Albert are not visitable and do not have this problem.
- Protect the player's height. On a snap update, `src/main.ts` sets the player to `phys.height(x, z)`, the ground, unless the player is seated, swimming, mantling or on a ledge support. A held climber and a player on a registered body must also be exempt.
- Keep the camera out of decks and walls. The camera arm tests line and box barriers, not registered bodies, so it would pass through decks, parapets, guards and platforms. Give each one a camera barrier too.

A 0.774 m step separates the lower deck at 12.665 m from the higher deck over blocks 39606041 and 39606043 at 13.439 m. It gets no ladder. The existing mantle cannot climb it by itself: `Walker.grab` reads only ledge data on barriers, and the only provider ever passed to jump-and-landing's `registerGrip` is its test lab. Milestone 1 registers one grip for this step, 0.774 m above the feet and so inside the accepted 0.13 to 1.84 m. `registerGrip` takes a single provider, so that provider must serve every roof step.

### Fire escapes

Local permits show fire escapes at triplexes, small apartment buildings and downtown commercial blocks, normally at the rear or side. Use them only on buildings with evidence, or through the limited rule under Coverage.

Each floor's landing sits at the floor height. Stairs run parallel to the wall in two lanes, so one flight does not descend through another. Use the fewest equal risers of at most 0.196 m and a 0.255 m tread run. The steepest allowed flight is atan(0.196 / 0.255) = 37.55°. This stays inside both the code's 45° and the player's 40° and 0.200 m limits, so stairs need no special movement. Clear width is 0.800 m because the player's body is 0.580 m wide and cannot use the code's 0.550 m minimum.

**189 Albert Street pilot.** Use block 638265174, four levels, base 9.000 m and height 10.890 m. The rear wall starts at (888.780, −292.770). Distance s runs along (0.6776, 0.7359) and distance d runs outward along (−0.7359, 0.6776). The wall is 10.64 m long.

| Part | Lane, d in metres | s in metres | Height in metres | Risers |
|---|---|---|---|---|
| Flight 1 | outer, 0.93 to 1.73 | 2.000 to 7.100 | 7.720 to 11.7225 | 21 at 0.1906 |
| Landing, floor 2 | both, 0.05 to 1.73 | 7.100 to 8.300 | 11.7225 | |
| Flight 2 | inner, 0.05 to 0.85 | 7.100 to 3.785 | 11.7225 to 14.445 | 14 at 0.1945 |
| Landing, floor 3 | both | 2.585 to 3.785 | 14.445 | |
| Flight 3 | outer | 3.785 to 7.100 | 14.445 to 17.1675 | 14 at 0.1945 |
| Landing, floor 4 | both | 7.100 to 8.300 | 17.1675 | |

A flight has one fewer tread than risers: 20 × 0.255 = 5.100 m and 13 × 0.255 = 3.315 m. Floors are 10.890 / 4 = 2.7225 m apart. Flights 1 and 3 are 5.445 m apart vertically where they overlap, far above the 2.146 m headroom rule. Posts stand at d = 1.65 m on 0.30 m square footings.

The building's wall barrier reaches 0.105 m out from the wall line. Draw the inner lane and landings from d = 0.05 m, but start their solid shapes at d = 0.11 m, or registration refuses them for overlapping the wall. The inner lane then leaves 0.745 m between the barrier and its outer edge, enough for the 0.580 m body.

The aerial shows a hipped roof on this building, although the map stores a flat one. The escape therefore ends at floor 4 and gives no roof route. The aerial also shows a slatted object about 2 m long near (887.6, −294.4). It may be a stair, landing or rack. Placement data has no state for an unresolved lead, so it goes in this item's own review list, not in a placement row.

The escape serves an existing window when no door is known. If the wall owner later provides a door, its sill sets the landing height. Flights reach the ground and stay fixed. No local source found here shows a counterbalanced lower flight, so none is generated.

### Roof hatches

The cover opens 90° in 1.2 s and closes in 1.5 s. These times are chosen for one-handed use with spring support. E pushes it from the ladder below or lifts it from the roof. The hold-open arm locks at 90°. A person, item or snow load in the closing sweep stops the cover at contact.

From inside, the lock is a hand latch and always opens. From the roof, the access owner decides. If a building has no mapped interior below, the hatch is drawn shut and is solid. E tries the locked handle for 0.4 s and nothing else happens. The game must not open onto a dark empty box.

### Ladders on vans and in garages

A trade van passes its roof sockets to this item. Fit the rack only if it leaves at least 0.10 m to each roof side. Plumbing, HVAC and electrical vans carry one extension ladder at 0.70 probability and a step ladder at 0.40. Cleaning and IT vans use 0.10 and 0.40. These shares are chosen by trade, use the van's fixed ID as seed and stay the same through the day.

The ladder is the same Inventory object everywhere. Two clamps hold it. E at the van's side lowers the rack for 1.5 s, and another E takes the ladder. A locked clamp needs the owner's key or a tool approved by the theft owner. Taking another person's ladder is an Inventory `take` change with a case and location, which marks the unit as stolen. Inventory reports it to nobody; the perception event below does that. The existing catering van is not a trades van and gets no rack.

In garages, the garage and tools owners decide where a ladder hangs. This item supplies the climbing points after it is placed. An extension ladder leans at 75.5°, extends 0.914 m past its support and reaches supports 2.657 to 5.312 m high, as in the tools spec. The pilot's 4.497 m roof is inside that range. The player can climb a step ladder to the second tread from the top.

### Scaffolds

Mathematics 4 has two drawn scaffolds, in building coordinates (−92.821, −65.36) and (−68.84, −104.837). Each is blocked by one box and one line whose tops are at about 12.24 and 12.54 m, so the upper half has no collision today. The frames are drawn only at near detail. Each has rails on its outer long side only, local +z, and the building on the other. Keep their visible positions, frames and ten decks. Replace the two solid shapes per scaffold with six posts, ten decks, rails and braces.

Each deck is 5.223 × 1.476 m. Put the lift ladders at alternate ends, with rungs at local x = ±2.400 m. Cut each deck opening from 1.500 to 2.400 m along that end and from −0.600 to 0.050 m across it. The climber's axis is 2.400 − 0.360 = 2.040 m along the deck and −0.275 m across it, so the body spans 1.750 to 2.330 m and −0.565 to 0.015 m and fits. A strip 0.688 m wide remains beside the opening, 0.667 m of it clear of the rail. Lifts are 2.142 m apart, leaving 2.043 m under each 0.099 m deck. The 1.74 m body fits, but a jump needs more than 2.05 m and is refused there.

The openings are off centre because of scaffold 2. Its axis is 0.700 m from the building's wall line, and that wall barrier, which exists only above 15.17 m, reaches local z = −0.595 m. Its decks already pass 0.038 m through the wall line and 0.143 m into the barrier, so stop their solid shapes at −0.590 m. Its outer rail also overlaps the hoarding barrier by about 0.04 m below 6.93 m. Let those rail pieces ignore `world`. The blue cladding stands about 0.23 m out from the wall, so a climber there may appear to touch it.

The hoarding is not a complete enclosure. From the barrier data, scaffold 1 is reached through a gap about 0.60 m wide between the hoarding end and the Mathematics and Computer wall, only 0.02 m wider than the player. Scaffold 2 is reached through a gap about 1.6 m wide at the west end, then along the 1.5 m strip under the building's edge. Milestone 4 must walk both routes. If the first catches the player, open that hoarding end by one 0.90 m gate leaf.

The tenth deck's top is 2.542 + 1.253 + 9 × 2.142 + 0.0495 = 23.123 m. The scaffold ends there. The Mathematics 4 roof has unfinished openings and is not offered as a route.

### Sound, people and rules

Steel rungs, grating and hatch use separate short impacts from the audio system. Play one sound per foot contact, never a loop. `src/sound.ts` picks a footstep from the terrain or room at the player's x and z and ignores what the player stands on, so steps on a roof or stair would sound like the ground below. Pass it the material of the supporting body. Rain, frost and snow come from the surface weather layer; snow lies on treads but falls through grating.

Residents do not climb roof ladders in this item. Trades workers may request a site through navigation. Fire escape stairs join navigation as edges through `registerNetwork`. There is no general evacuation today: `src/repairs.ts` moves residents out of one building in one scripted job. Until an evacuation owner exists, the edges only make the stairs walkable for residents.

A climber above 2.2 m, a forced guard and a taken van ladder each emit one perception event, with the fields that `emit` accepts: world, revision, actor, points, action, required, place, participants, owner, serial and time. A forced guard also carries the `forced` sound, heard to 32 m. Perception sets the limits:

- A witness sees at most 40 m, within 55° to either side and 45° up or down from an eye at 1.58 m. A person at the foot of the wall does not see a climber high above; a person farther back does. Put the points on the climber's head and torso.
- Sight is tested only against line and box barriers. Decks, guards and parapets hide a climber only through the barriers added for the camera.
- The result is an observation in the witness's account. Gossip carries only the station shove story, and no police, access or business code reads these observations today. Any reaction belongs to those owners and does not happen until they add it.

## States and edge cases

- **States.** A ladder is ready, guarded, occupied, damaged or removed. A hatch is sealed, closed, opening, open, closing or jammed. A van ladder is racked, lowering, held, placed or missing.
- **Occupied.** One climber may use each run. Another person waits 0.80 m from its foot or top. A resident gives up after 20 s; the player simply does not mount. Two climbers never overlap.
- **Something in the way.** Test the full 1.74 m body before every movement step. An obstruction stops the climb at the last clear height. W resumes after it moves. If the top is blocked, the player stays on the ladder.
- **Ladder moves.** A van that starts moving, or a portable ladder that slides more than 0.05 m or turns more than 5°, releases the climber with the ladder's current velocity. The limits are chosen to reject visible motion but ignore solver noise.
- **Vehicle and fire escape.** Both take the impulse. The vehicle uses its own damage. A post reports its contact to damage-model. This item registers its own posts and flights with `registerPart`. When damage-model reports a post detached, this item's `project` callback drops the flights above as separate bodies; damage-model does not work out what a post supports. People on them become passengers of normal physics.
- **Vehicle and ladder.** The two 12 mm fixings at each support carry the load into the wall. A detached run becomes one loose body with the mass above. The wall reports its own damage.
- **Building destroyed.** Damage-model removes a building wall one whole segment at a time, under keys such as `shell:<building>/0/walls/<segment>`. Loss of that segment removes every support fixed to it, so a ladder on one segment falls as a whole. Where runs cross two segments, a run needs two remaining supports to stay climbable. There are no roof parts today; losing a deck piece waits for `roof-kit`. Lowering a wall must not change the number or order of segments, because saved damage uses them.
- **Hit while climbing.** A hit handled as a stumble keeps the grip. A knockdown, death or arrest releases it. The next owner receives the exact position and velocity.
- **Pause and menus.** Pause freezes the action. Opening a menu stops input but keeps the player on the ladder.
- **Falling.** Normal rules apply. Jump-and-landing grades a hard landing only from a drop of at least 3 m that closes at 7 m/s or more. A drop from 2.273 m reaches √(2 × 15.8 × 2.273) = 8.47 m/s and gives a crouch. The 4.497 m pilot reaches 11.92 m/s and gives a hard landing. Falls from 9 m can injure, and from 12 m can leave the player down.
- **Save and reload.** The game does not save the player's exact position; a page start places the player on the ground. This item therefore saves its own climber record: site ID, run and height, or deck and position. After the page start has placed the player, it returns a climber to the same height if that is still clear. Otherwise it puts the player at the foot. Save open hatches, unlocked guards, removed parts and moved ladders. Do not save unchanged placements.
- **Late load.** Keep the wall closed and the old roof rule until the model, collision and deck are all ready. Publish them together. Load models after `setup` returns, and catch every failure. If loading fails, keep the former building and retry after 5 s, 15 s and then 60 s. Cancel results from an unloaded cell.
- **Setup failure.** An error thrown in any feature's `setup` stops every feature, not just this one. Check inputs first, and turn a bad site into a logged refusal for that site. An error thrown in `update` releases this feature and those that require it, so its cleanup must restore the walls, remove the decks and put a held player on the ground.
- **Changed evidence.** A newer dated survey may retire a placement. If the player is on it, wait until they leave and are 30 m away.
- **Multiple candidate roofs.** Joined leases with decks within 0.90 m count as one roof. They get one main route.
- **World edge.** Buildings past the walking limit keep visible models but no action.

## Interfaces

Code belongs in `src/things/ladders-and-fire-escapes/`. Recipes belong in `tools/things/ladders-and-fire-escapes/`, and exports in `public/assets/things/ladders-and-fire-escapes/`. Register `{id, requires, setup(ctx)}` through feature modules. Require only the built features it uses: `asset-pipeline`, `material-library`, `placement-data`, `physics-and-ragdoll`, `player-controller`, `player-activity-state`, `interaction-arbitration`, `jump-and-landing`, `navigation`, `perception`, `damage-model`, `audio-system`, `inventory-and-ownership` and `save-state`. `ctx.get` works only for an ID in `requires`. Register the capture adapter by importing `registerCapture`, as other features do.
### Exports

- `plan({ground, landing, wall, parapet})` returns runs, rungs, cage, platforms, gap and a named refusal. It is pure and gives the same result for the same input.
- `sites(bounds)` returns ID, kind, state, foot, landing, facing direction, runs and evidence.
- `site(id).geometry()` returns rung points, two rail lines, mount and leave points, clear volume and occupied bodies, in metres. Traversal markup reads this without changing it.
- `portable(id, pose, setting)` returns the same geometry for a placed step or extension ladder.
- `useClimber(provider)` lets `ladder-climbing` replace the supplied action. A change waits until no ladder is occupied. Only one provider is active.
- `openHatch(id, actor)`, `setGuard(id, open, actor)` and `mountRack(vanId, sockets)` return a result and a reason.
- `routes(roofId)` lists working routes for exploration, roof equipment and navigation.
- `onChange(fn)` reports site ID, revision and changed fields, and returns an unsubscribe function.

### Changes needed in current code

- **`src/things/player-controller/controller.ts`:** its `requestMove` accepts only a grounded player and has no caller today, its `transfer` tests a standing place, and its one flight resolver, set by `bindFlight`, belongs to jump-and-landing. Add `hold(request, callbacks)`. While held, the callback proposes a position, and the controller sweeps the full body, commits it and skips gravity. Exclude only the held ladder from that sweep. `readMotion()` reports a new owner, `ladder`. Release clears a buffered jump, sets `launchY` to the release height and restores normal movement in the same step. Existing callers of the other methods stay unchanged.
- **`src/things/player-activity-state/thing.ts`:** it reports `climbing` only while `p.mantle` is set, so a held climber would count as airborne. Report `climbing` for a hold too. While climbing, `index.ts` refuses most intents. Allow this item's leave, hatch and rack intents, and no others.
- **`src/physics.ts`:** `shells()` sets the wall top from `b.h + 1.7`. Add a lookup by building ID for a roof with a route, applied to the wall, the door strips and `headers`. Every other building keeps its current value.
- **`src/interiors.ts`:** add the height rule to `scan`, as described under Reaching a real roof.
- **`src/main.ts`:** exempt a held climber and a player on a registered body from the snap to ground height.
- **`src/sound.ts`:** choose the footstep from the supporting body's material when there is one.
- **`src/construction.ts`:** remove the drawing in `scaffold()` and the scaffold box and line in `buildingSite()` only after the new scaffold parts are ready. Keep hoarding, trailers and the building.
- **`src/buildings.ts`:** no change to the roof mesh. The added parapet belongs to this item until `roof-kit` takes it.

### Dependencies and fallbacks

| Owner | Use | If it is absent |
|---|---|---|
| Asset pipeline | recipes, detail levels, collision, sockets | required and built |
| Material library | families `metals` and `wood`; galvanized, painted and aluminum finishes are registered by this item with `registerFinish` | required and built; those finishes are not |
| Placement data | families `roof-ladders`, `roof-hatches`, `fire-escapes`, `scaffold-access` | required and built |
| Commercial building services | reserved roof and wall space | use the stored pilot rectangles and keep 0.76 m clear |
| Roof kit | decks, parapets and openings | use the local deck and parapet above |
| Ladder climbing | full climb, slide and animation | use the supplied action |
| Tools and yard equipment | two portable ladder models and placed poses | use capture test bodies with its dimensions; publish no portable ladder |
| Cargo and trade vans | van bodies and roof sockets | use a capture body; publish no rack |
| Building access and property access | lock decisions | guards and sealed hatches stay locked; unguarded ladders work |
| Interiors | the floor and wall below a hatch | sealed hatch |
| Damage model, audio, perception | impacts, sounds and events | all three are built; this item registers with them |

Traversal markup and ladder climbing use the geometry. Scaffolding later takes ownership of the two Mathematics 4 frames through their stable IDs. Rooftop equipment, urban exploration and viewpoints use `routes`. None of these features, nor commercial building services, roof kit, tools and yard equipment, vans or building access, has code today.

Placement IDs have the form `<owner>/<family>/<key>`, which `placement-data` enforces, for example `ladders-and-fire-escapes/roof-ladders/b39606036-1`. The key uses lower-case letters, digits and single hyphens, up to 60 characters. Rows also follow these rules:

- Coordinates are whole centimetres. That is too coarse for the 0.180 m wall gap at 0.001 m, so store the building ID, wall edge and distance along it in `attributes`, and compute the exact line at load.
- `city` is Waterloo or Kitchener, and confidence is `observed`, `interpreted` or `inferred`.
- Every row, including an inferred one, needs dated https evidence for its position and its fields.
- A row at run time is active. Retired rows stay in the source data. Anything else stays in the review list in `tools/things/ladders-and-fire-escapes/`.

## Coverage

Use the current map in `public/assets/campus.json`, dated 13 December 2026. A script considered buildings with no pitched-roof form, removed houses, terraces, garages, sheds, canopies and similar minor structures, required a height of at least 3 m, and joined touching roofs within 0.90 m. Its output was:

```text
blocks 548 groups 421
in the walking area: small 29, 3 to 5 m 40, 5 to 9 m 69, 9 to 20 m 158, over 20 m 72
outside it:          small 3,  3 to 5 m 1,  5 to 9 m 16, 9 to 20 m 27,  over 20 m 6
largest number of 3 to 20 m roofs within 250 m of one roof: 39
```

These are upper limits. The aerial shows hipped roofs at 189 Albert and at 265 and 273 Lester although the map calls them flat. Review every candidate against the 2026 aerial first. Mark pitched roofs as exclusions. Three plaza blocks already have separately drawn pitched or raised roofs in `src/buildings.ts`: 39606026, 39606010 and 39606058. A deck at `b.base + b.h` would not match them, so exclude them until `roof-kit` supplies a surface.

| Place | Rule | Upper count in the walking area |
|---|---|---|
| Roofs over 3 and up to 5 m | One outside ladder on the 50% with the lowest site hash | 20 |
| Roofs over 5 and up to 9 m | One outside ladder on a rear or service wall | 69 |
| Roofs over 9 and up to 20 m | One roof hatch near a stair or service core; Valley Blades uses its outside ladder instead | 158 |
| Roofs over 20 m | None here; the tower or rooftop owner supplies a stair door | 72 |
| Small roofs under 100 m² | None | 29 |
| Older low-rise student apartments | Evidence first, then the rule below | 5 |
| Mathematics 4 scaffolds | Both current scaffolds | 2 |
| Trades vans and garages | Every van or household that owns a ladder | owner's count |

The 50% share and height bands are chosen. They leave some low plazas to be reached by a portable ladder and give taller buildings inside access. Observed evidence always replaces a rule. Put a ladder where 1.10 m of wall and 1.50 m of ground in front are clear, away from doors, windows and meters. If no place fits, record `no-space` and leave the building unchanged.

For fire escapes, the script found 22 three or four storey apartment blocks of 150 to 400 m² in the walking area. The rule gives at most five inferred escapes: the 189 Albert pilot and the four lowest hashes, blocks 133938879, 219960306, 219960307 and 219960303. The last three are 329, 325 and 343 Lester Street. Before publishing each one, confirm that it was built before 1980, that it has no second stair, that its rear wall is long enough, and that no dated image shows a bare wall. If a building fails, omit it and do not choose a replacement. Five is chosen to keep an uncertain feature uncommon.

**Uptown Waterloo.** The Huether Hotel and Kraft Block are in the map but beyond the walking edge. The aerial did not prove a fire escape on either. Survey both sides of King Street from Bridgeport Road to William Street from public pavements before that area opens. Add only what the survey shows.

**Kitchener.** The 27 permit records are evidence, not 27 current fire escapes. Records for 1043 Union, 15 Samuel and 10 Homewood describe removal, so none is placed there from those records. The first four checks for a mapped Kitchener are:

- 87–93 King Street West, with a rear replacement issued on 4 March 2019;
- 151 Charles Street West, with two beside Francis Street, issued on 7 February 2013;
- 274 Highland Road East, with a replacement issued on 16 September 2024;
- 628 Victoria Street South, with a rear repair issued on 18 May 2023.

Also place the hatch recorded at 209 Frederick Street and check 144–150 King Street West. All 27 points lie outside the current map. Keep them in the review list until their buildings exist, then compile the confirmed ones as active rows. Suburban houses, new towers and schools do not get fire escapes from the general rule.

## Art direction

Fixed ladders are practical steel objects. Rails are flat bars with softened edges, rungs pass into the rails with small welds, and each bracket has a plate and bolts. Galvanized steel is matte grey with faint uneven zinc grain. Yellow paint is chipped at the rungs and black paint is dull. Wear follows hands and boots. Rust begins at cut ends and bolts, never as an even orange wash.

Fire escapes have separate stringers, open bar grating, landings and braces. Light must pass through the grating and leave a broken shadow. Hatches show a folded metal cover, a curb, a gasket, springs and the inside handle. Scaffold ladders are lighter tube steel, with worn planks beside them.

Good models have real gaps and believable supports. Bad ones use a rung texture, giant pipes, perfect paint or brackets that end short of the wall. Pale rust stains may run at most 0.60 m below a bracket. No model shows a real manufacturer's name.

Model one reference ladder first, using the campus bench as the quality comparison required by the asset pipeline. Review it in the same light and at the same camera distance before making variants. Use shared materials. This adds no texture files.

### Detail and cost

| Model, whole site | Near | Middle | Far |
|---|---:|---:|---:|
| Straight ladder up to 5 m | 3,000 triangles, 2 draws | 900, 1 | 200, 1 |
| Caged two-run ladder | 8,000 triangles, 4 draws | 2,000, 2 | 500, 1 |
| Four-storey fire escape | 32,000 triangles, 8 draws | 8,000, 4 | 2,000, 2 |
| Hatch | 2,500 triangles, 2 draws | 700, 1 | 120, 1 |
| One scaffold's access parts | 8,000 triangles, 4 draws | 2,000, 2 | 500, 1 |

These are chosen limits within the asset pipeline's ceilings; no model exists to measure yet. The fire escape uses the pipeline's structure bay class and the others its ordinary prop class. Use near detail to 25 m, middle to 90 m and far beyond that while the building is drawn. These distances are starting values. The pipeline allows a reduced level only where matched captures prove it, so shorten or lengthen them from check 17. At 1080 pixels and a 56° view, a 22 mm rung is 1 pixel wide at 540 / tan 28° × 0.022 = 22.3 m. Beyond that, draw thin parts at least one pixel wide and reduce their coverage by true width divided by drawn width. This keeps their brightness and prevents flicker.

A chosen worst view has 39 roof sites: 2 near and 8 middle, all counted as caged ladders, and 29 far. It also has one near, two middle and two far fire escapes. The total is 2 × 8,000 + 8 × 2,000 + 29 × 500 + 32,000 + 2 × 8,000 + 2 × 2,000 = 98,500 triangles. Drawn site by site this would take 2 × 4 + 8 × 2 + 29 × 1 + 8 + 2 × 4 + 2 × 2 = 73 draws. Sharing rungs, rails, hoops and treads as instances across sites is therefore required, not optional. The limit is 100,000 triangles, 40 draws after instancing, 12 MB of geometry, 0.30 ms of CPU time and 0.60 ms of GPU time per frame on Ralph. All of these are chosen; none has been measured. Milestone 1 must first record the frame cost without this feature at the pilot, and milestone 6 at the worst view. Shadow passes use far detail beyond 40 m.

## Milestones

```json
[
  {
    "title": "Climb the University Shops ladder onto a real roof",
    "goal": "Build the straight ladder and its layout planner, the controller hold and supplied climbing action, and the pilot roof with its floor, parapet and gap, so the player can climb up, walk the lower deck and climb down. Include the height rules for snaps and shop loading, the camera barriers and the capture adapter."
  },
  {
    "title": "Tall caged ladders, rest platforms and guards",
    "goal": "Add cages, two-run layouts, platforms, stiles and lockable guards, and prove them on the 10.553 m wall at Valley Blades, with sound and weather."
  },
  {
    "title": "Walkable steel fire escapes",
    "goal": "Build flights and landings from real treads, place the 189 Albert Street pilot with its evidence label, and connect post damage, falling parts and resident walking routes."
  },
  {
    "title": "Climbable Mathematics 4 scaffolds",
    "goal": "Replace both solid scaffold blocks with separate posts, decks, openings and alternating ladders, keeping their present place and appearance."
  },
  {
    "title": "Roof hatches, van racks and portable ladders",
    "goal": "Add hatches with inside, roof and sealed states, removable van ladders and climbing geometry for placed step and extension ladders, using capture bodies where their owners have no code."
  },
  {
    "title": "Both cities, saved changes and final cost",
    "goal": "Review and place every eligible roof route and fire escape in the current map, store the Kitchener evidence, restore changed sites after reload, and match all detail levels within the frame limits."
  }
]
```

## Acceptance checks

These checks were worked out from code, map data and simple ray tests against the current collision data. None has been run in the game. Unless stated otherwise, use 14 October 2026 at 12:00, overcast, 15 °C, dry ground, seed 12345, a 1920 × 1080 image and a 56° vertical field of view. The capture harness advances and takes input in ticks of 1/60 s; physics runs two 1/120 s steps in each. All times below are in ticks or seconds. Poses are x, y, z in metres. Camera yaw is `atan2(eye.x − target.x, eye.z − target.z)`. Camera pitch is `atan2(eye.y − target.y, horizontal distance)`, so positive looks down.

**Shared setup.** None of this can be run until milestone 1 adds the capture adapter; the harness itself exists. The feature calls `registerCapture('ladders-and-fire-escapes', …)`, and each case waits for `ladders-and-fire-escapes/ready`. Use the case fields `when`, `seed`, `sky`, `pose` and `cameras`. Changing `Date.now` alone does not set the game's date. Set temperature and wetness through `fixtures`, with `environment-state` parameters `{global: {celsius: 15, wetness: 0}}`.

A case `pose` always starts on the ground, because the harness settles the player with a snap update. For a start on a roof, ladder, landing or test object, the adapter's `ready()` places the player after that snap, as `movement-test-courses/sites.ts` does. Test bodies come from the adapter's `prepare()` parameters and are removed by `dispose()`. Recording cameras are separate from the player's camera. Timed inputs begin at tick 0. Camera eyes stand 1.66 m above the ground in the terrain data unless stated.

1. **Milestone 1, normal view and layout.** Stand with the eye at (321.155, 8.844, −316.849) and look at (320.413, 10.505, −311.399), yaw 3.006 and pitch −0.293. From 5.50 m away the ladder spans 7.0° below to 40.6° above level, so all of it fits the 56° view in front of the back wall. Data gives 15 rungs from 8.465 to 12.665 m, every gap 0.300 ± 0.001 m, rail tops at 13.565 m, a 0.180 m wall gap and no cage. Compare the ladder with the approved campus bench in the asset review rig.

2. **Milestone 1, climb.** Put the player's feet at (319.700, 7.853, −312.715), facing direction (0.4765, 0.8792). Hold W from tick 0 to 720, which is 12 s. Record from check 1 and from the player camera. The player mounts by tick 120 without E. The 8.120 to 12.665 m rise takes 4.545 / 0.50 = 9.09 s. With at most 1.00 s of approach, 0.35 s to mount and 0.60 s to leave, the player stands on the deck by 11.04 s, or tick 663, at y = 12.665 ± 0.010 m. Height never falls during the climb, and no body sweep overlaps a wall or parapet. Holding W to the end leaves the player walking on the roof. On the ladder the activity state is `climbing`. On the roof no shop is active in `Interiors`, the camera stays above the deck, and a snap update leaves the height unchanged. Then hold S back through the gap; the player mounts, climbs down and stands on the ground.

3. **Milestone 1, wide view.** Use eye (302.647, 7.762, −320.931) and target (320.413, 10.400, −311.399), yaw −2.063 and pitch −0.130. One ladder is visible on the row, it meets the ground and roof, and the parapet has one 0.700 m gap. The building's shops and front wall do not change.

4. **Milestone 1, edge cases.** Give the planner climbs of 1.99, 2.00, 5.000, 5.001, 9.000, 9.001, 27.0 and 27.01 m. Expect refusal, one run, one run without a cage, one caged run, one caged run, two runs, three runs and refusal. In the game, press Space when the feet have risen 2.273 m. The player falls from that height without a jump, reaches about 8.47 m/s and lands in a crouch, because the drop is under 3 m. Start on the deck and approach the roof gap at 1.93 m/s and at 5.8 m/s. The first mounts; the second goes over the edge, falls 4.497 m, reaches about 11.92 m/s and gets a hard landing. Walk along v = −3.0 from u = −12 to u = −6 on the deck, across the lease boundary at u = −8.923; no hidden wall stops the player. At the step up to the higher deck, jump and grab; the registered grip lifts the player 0.774 m. Press E 0.80 m from the ladder with the view turned away from it; nothing mounts.

5. **Milestone 2, normal view.** Use eye (−191.240, 14.174, −1097.176) and target (−188.232, 16.000, −1101.991), yaw −0.558 and pitch −0.311. Run 1, the platform and the start of run 2 are visible; the view ends near 20.0 m, so check 6's wide view shows the top. Data gives 18 and 17 rungs, five hoops on each run, cage bottoms at 14.747 and 20.200 m and rail tops at 18.900 and 24.000 m. The second run starts 0.900 m to the side.

6. **Milestone 2, climb and wide view.** Start at the mount point (−188.555, 12.542, −1101.832). Hold W to the platform, use A or D toward the second run for 1.0 s, then hold W. Pure climbing takes (23.100 − 12.542) / 0.50 = 21.12 s. The full route finishes within 26 s and at 23.100 ± 0.010 m. The body never overlaps a hoop. Record the wide view from (−208.778, 13.488, −1085.242) to (−188.232, 18.000, −1101.991), yaw −0.887 and pitch −0.169. The player camera must not pass inside the head or place a strap over more than 10% of the image for longer than 0.5 s.

7. **Milestone 2, guard and weather edge cases.** Lock a guard on a test ladder. Walking and E both fail to mount. Place a fixed test box 2.45 m high beside it, standing in for a van roof, and start the player on top of it; walking to the ladder mounts the first rung above the panel. No van or way onto one exists yet, so this check does not cover climbing the van. Unlock the guard and repeat from the ground; mounting works. Set the sky to Rain and the `environment-state` fixture to `{global: {celsius: 2}}`, leaving wetness free. The rungs become wet, each contact makes one sound, and no sound continues after input stops.

8. **Milestone 3, normal view.** Use eye (885.680, 8.915, −282.845) and target (891.641, 12.000, −288.333), yaw −0.827 and pitch −0.364. Three flights and three landings are visible and meet the wall. The view ends just above the foot of flight 1, so check 9's wide view shows it meeting the ground. Risers are 21, 14 and 14. The largest is 0.1945 m. The flight pitches are 36.8°, 37.3° and 37.3°, all below 40°. The evidence label is inferred.

9. **Milestone 3, walk and wide view.** Start at flight 1, s = 1.60 m and d = 1.33 m, and walk through (s, d) points (7.70, 1.33), (7.70, 0.45), (3.185, 0.45), (3.185, 1.33) and (7.70, 1.33). The feet reach 11.7225, 14.445 and 17.1675 m, each within 0.010 m, without a jump, slide or climb state. Walk back down. Record from (872.590, 8.344, −277.863) to (891.641, 12.500, −288.333), yaw −1.068 and pitch −0.189.

10. **Milestone 3, edge cases.** Placed landings are solid to the player and to objects, because separate bars would cost too many shapes. The fixture adds one landing with a separate shape for each bar. Drop a test wheel and a 0.02 m ball onto it. The wheel rests and the ball passes. In a separate building fixture, a registered test body of known mass and speed strikes the outer post while the player stands on floor 3. Damage-model reports the post detached and this item's callback releases the flights. They move as separate bodies, the player falls with them, and the striking body receives an equal and opposite impulse within 1%. The pilot offers no roof route because its roof is pitched.

11. **Milestone 4, normal and wide views.** Use eye (−124.501, 3.988, −272.349) to target (−131.207, 7.000, −276.825), yaw 0.982 and pitch −0.358, then eye (−116.908, 3.713, −257.139) to target (−131.207, 12.000, −276.825), yaw 0.628 and pitch −0.328. These show scaffold 1. The first eye is inside the hoarding, 7.0 m in front of the scaffold, and sees its lower decks. The second is outside, so the hoarding hides roughly the lowest 2 m, and all ten decks are visible. The scaffold keeps its outline, ten decks and position. Ladders alternate ends. The old solid box blocks a point at local (0, 0) on the first deck before the change; after it, a standing body fits there.

12. **Milestone 4, climb and edge case.** Walk to each scaffold by its route from outside the hoarding, then climb it. Scaffold 1 rises from 2.528 to 23.123 m. Pure climbing takes 20.595 / 0.50 = 41.2 s, and nine crossings of about 4.0 m at 1.93 m/s take 18.7 s. The climb finishes within 80 s of the first mount. A player walking the 0.688 m strip beside every opening does not fall. A player walking into an opening falls one lift, 2.142 m, reaches 8.23 m/s and lands in a crouch. A jump under a deck is refused. On scaffold 2, every deck registers without a refusal and the climbing body never enters the building's wall barrier. Away from the two gaps, the hoarding and trailers still block the player.

13. **Milestone 5, hatch.** In a fixture with a 9.6 m shaft built from test bodies, with two 4.8 m runs, climb, look up at the handle and press E below the closed cover and leave onto the roof. The cover reaches 90° in 1.2 s. Record a normal player view and a wide view from 12 m. Put a crate on the closing path; the cover stops and never intersects it. On a sealed hatch, E moves the handle for 0.4 s, the cover stays shut and no interior loads.

14. **Milestone 5, van and portable ladder.** Trade vans and the portable ladder models have no code, so this milestone supplies a test van body, a test ladder with the tools spec's dimensions, and its Inventory unit. Mount the rack on that van. Lower it in 1.5 s and take the ladder. One Inventory object moves from van to hand, with no copy left behind. Lean it on the University Shops back wall 2 m from the fixed ladder. It reaches the 12.665 m deck at 75.5° and can be climbed. Start the van while a test climber is on its ladder; the climber is released with the van's velocity. Repeat with a locked clamp; the ladder stays. Take a ladder owned by somebody else while a test observer stands 8 m away facing the van; the unit is marked stolen and one observation is stored for that observer. Expect no police reaction and no gossip. Record normal and wide views of the van.

15. **Milestone 6, coverage.** Compile all four placement families. Every one of the 421 roof groups has a route, a named exclusion or its over-20 m owner. Outside ladders number at most 89 plus the Valley Blades pilot, hatches at most 157 after that pilot is removed, and fire escapes at most five in the current walking area. All 27 Kitchener permits appear in the review list as pending, confirmed or rejected, and none is an active row while its building is unmapped. Every row ID passes the `placement-data` decoder. No owner or applicant name is stored. Running the build twice gives identical files. Inspect ten random placed sites in normal view and all of them in a map-wide view.

16. **Milestone 6, save and failure edge cases.** Unlock a guard, open a hatch, take a van ladder and save while 2.0 m up the pilot. Reload the page with the same stored save. Each change appears once, and this item's climber record returns the player within 0.010 m after the page start has placed them on the ground. Repeat with the adapter placing a crate in the saved body position before the record is applied; the player starts at the ladder's foot. The van and crate are test objects and vanish on reload, so stage them again under the same IDs first. Make a model request fail; the old wall and roof stay in use until all new parts load, and every other feature keeps running.

17. **Milestone 6, matching detail.** At 25 m and 90 m from the pilot, Valley Blades and 189 Albert, capture both adjacent detail levels from the same fixed camera. Their outlines cover identical pixels. No colour channel differs by more than 2 out of 255. Pan 5° in 2 s in clear noon light; rungs, grating and hoops do not flash.

18. **Milestone 6, performance.** On Ralph at 1920 × 1080, stage the counted worst view of 39 roof sites and five fire escapes around (710, −589). Record 60 s after loading, with the feature hidden and shown in alternating runs. Report the hidden runs as the baseline. These limits are chosen, so if a measured model misses one, report the figure instead of changing the limit silently. Added cost at the 95th percentile is at most 0.30 ms CPU and 0.60 ms GPU. Visible geometry is at most 100,000 triangles and 40 draws, with at most 12 MB for geometry. Leaving and returning five times does not raise retained memory by more than 1 MB.

## Out of scope

- Finished hand-over-hand animation, sliding and other climbing controls belong to `ladder-climbing`. It uses this item's sites.
- Roof shapes, coverings, skylights and roof snow belong to `roof-kit`. Units, fans and roof wiring belong to commercial building services and rooftop equipment.
- Portable ladder models, household ownership and placing them by hand belong to tools and yard equipment. Garage storage belongs to garage and workshop interiors.
- Van bodies, liveries and driving belong to cargo and trade vans.
- New scaffolds, netting, swing stages, workers and collapse belong to scaffolding. Tower crane ladders belong to tower cranes.
- Pool, playground and attic ladders belong to their existing owners, although they may use the same geometry format.
- Wooden porch stairs and enclosed exit stairs belong to house and apartment builders.
- Locks, trespass, theft penalties and rescue belong to their own systems.
- Ladders on radio masts, water towers and tall chimneys are excluded because they need separate evidence and fall protection.
