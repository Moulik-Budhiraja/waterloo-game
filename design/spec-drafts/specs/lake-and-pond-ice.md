# Frozen lakes, ponds and creeks

## Summary

Every lake, stormwater pond and creek on the map freezes, carries snow, thaws and opens again on the dates the game's own temperatures produce. In a normal winter the first ice forms along the shore around 7 December, Laurel Lake is about two thirds covered on 15 December, the lakes are closed and white by January, and the ice turns grey and slushy in mid March before it disappears around 21 to 25 March. Moving water stays open: there are dark pools where creeks enter and leave lakes, a dark lane down the middle of Laurel Creek, and shelf ice along the Grand River's banks beside open current. The player can step onto ice, hear it creak, see it crack, break through where it is too thin for their load, and climb back out. Residents call the player and each other off the ice. A single service, `lake-and-pond-ice`, tells every other item the thickness, strength, snow, rot and surface state at any point.

## References

The writer could not run the game or play video, so no timing below comes from footage. Every feel timing is therefore marked "chosen", and the acceptance section says how to confirm it.

- [USACE ERDC/CRREL technical note TN-04-3](https://erdc-library.erdc.dren.mil/server/api/core/bitstreams/81b728f8-711f-4ef8-e053-411ac80adeb3/content), Kathleen White, June 2004. Thickness in inches is C times the square root of accumulated freezing degree-days in °F. C is 0.5 to 0.7 for an average lake with snow, 0.21 to 0.41 for a sheltered small river and 0.12 to 0.15 for an average river with snow. Take the growth law and these coefficients.
- [Minnesota DNR, ice thickness by weight](https://www.dnr.state.mn.us/safety/ice/ice-thickness-guidelines-weight.html), undated, read December 2026. It gives 4 inches for 800 lb and 12 inches for 7,200 lb from Gold's formula at 50 psi for solid clear ice. Take the strength law.
- [City of Waterloo, stormwater pond safety](https://www.waterloo.ca/water-utilities/manage-drainage-and-stormwater/stay-safe-around-stormwater-ponds/), undated, read December 2026. "The ice may look solid, but can break without warning." It names moving water and road salt as causes. Take the weaker ice on stormwater ponds.
- [Water Portal, stormwater pond ice warning](https://waterportal.ca/water-news/stormwater-pond-ice-safety-warning/), 9 February 2026. Pond ice can be unstable even in prolonged cold, and road salt weakens it.
- [Grand River Conservation Authority, water safety](https://www.grandriver.ca/outdoor-recreation/water-safety/), undated, read December 2026. Current under the ice keeps it too thin to hold a person. Take the flow rule.
- [The Grand 101](https://thegrand101.com/2026/01/02/grca-reminds-public-to-stay-off-frozen-natural-water-bodies/), 2 January 2026. Runoff and high water weakened the ice and lifted it away from shorelines. Take the open strip at the shore in the thaw.
- [Grand Experiences, the Grand River's winter transformation](https://grand-experiences.com/the-grand-rivers-winter-transformation-what-ice-up-means-for-safety-and-flow/), about February 2026 (date inferred). It describes "jagged, creeping shelf-ice" and "4 inches of ice at the bank and only a half-inch just a few feet further out". Take the shelf profile.
- [Don Drews, Grand River winter at Bridgeport, Kitchener](https://www.flickr.com/photos/24926605@N02/51878996587/), photograph of 6 March 2021. Only the page text was read. The builder must open the image and use it for shelf edges and colour.
- [Lake Vendyurskoe ice albedo study](https://www.mdpi.com/2076-3263/8/6/206), 7 June 2018. Albedo is 0.80 for fresh snow, 0.60 for old or wet snow, 0.35 for white ice, 0.20 for slush and 0.20 for clear ice. Take the surface brightness.
- [Cutting ice on Silver Lake, 15 February 1906](https://digital.library.uwaterloo.ca/uwdl-9fd72beb-b12a-480b-a5ba-16a1c560fdb3/waterloo-park-cutting-ice-silver-lake-feb-15-1906). Only the catalogue record was read. It shows that Silver Lake carried thick ice in mid February.
- [Wikipedia, Victoria Park, Kitchener](https://en.wikipedia.org/wiki/Victoria_Park,_Kitchener), read December 2026. Schneider Creek feeds the lake, and a forebay was built at its north end in work that began in 2011. Take the inlet position.
- [CBC on people walking on Silver Lake](https://www.cbc.ca/news/canada/kitchener-waterloo/stay-off-stormwater-ponds-silver-lake-waterloo-warning-9.7078021), 2026. The page refused access, so only its search summary was read. It supports the residents who venture out.
- [Border-ice study](https://www.sciencedirect.com/science/article/abs/pii/0165232X89900190), 1989. Only a search summary was read. Border ice stops growing where the surface speed is about 0.35 to 0.4 m/s.
- [Columbia Lake drawdown study](https://www.researchgate.net/publication/227831023_The_effect_of_drawdown_on_suspended_solids_and_phosphorus_export_from_Columbia_Lake_Waterloo_Canada). Only a search summary was read. The lake is about 12 ha with a mean depth of about 1 m.
- `public/assets/campus.json`, dated 13 December 2026, read by script. It holds 54 water areas and 27 stream records.

## Player experience

On 10 December the player walks down to Laurel Lake and finds a thin dark skin along the bank, about three metres wide, with open water beyond. Five days later the skin reaches fifteen metres out and has a dusting of snow near shore, where it is oldest. By Christmas the lake is closed apart from dark water where Laurel Creek flows in and out. In January the lake is a flat white field, and the creek mouth is a dark hole with a grey, ragged margin.

When the player steps onto thin ice, nothing on the screen announces it. The ice creaks underfoot. White cracks then run outward from the feet, and a sharper crack sounds with each step. If the player stops and turns back in time, the ice holds. If they keep going, the plate tips, three or more slabs tilt up, and the player drops into dark water with a splash. In shallow water they stand on the bed. In deeper water they swim in the hole. Pressing Space toward the edge hauls them out with the same mantle used everywhere else. If the edge is too thin it snaps off, the hole grows toward shore, and they try again on thicker ice.

People on the bank notice. A dog walker calls "Hey! That ice isn't safe, come back in!" On another day the player sees one resident wander a few metres out and another shout at them until they return.

In mid March the snow is gone, the ice is grey and shiny with standing water, and a strip of open water separates it from the bank. A week later it is gone.

A good version shows the danger honestly: the thinnest ice is the darkest, snow hides the thickness, and open or grey areas sit where a local would expect them. A bad version fades the entire lake from blue to white at once, draws a hard polygon edge between ice and water, tiles a cracked-ice texture, floats ice above the bank, breaks at random on ice that looks and sounds solid, or shows a warning prompt.

## Behaviour and numbers

### Season model

The model is a pure function of the date, the body and the point. It works in station days (UTC−5). For each day from 1 October to 30 April it calls `anchors(date)` on the `temperature-and-comfort` service with the station date as a string. That service applies the test draw itself and returns `{low, high}`, each with `celsius`. The current instant comes from `environment-state` `current().instant`, not from `game-clock.now()`, because a test pin changes only the first. The model uses these terms.

- M is the mean of the day's low and high in °C. Weather fronts are ignored, because the ice must not change retroactively when a front is forced.
- Sun is the extra melt from stronger spring light. It is 5 °C × clamp01((date − 10 February) ÷ (1 April − 10 February)). This is chosen so that ice leaves in the last third of March in a normal year.
- g = max(0, −M) is the day's freezing and w = max(0, M + sun) is the day's melting, both in °C·day.

While a point has no ice, A = max(0, A − M). When A exceeds the delay D, ice forms with thickness h = α × √(A − D) in cm, and A, rot, snow and total snowfall reset to zero.

While a point has ice, these steps run once per day in this order.

1. h = max(0, √(h² + α² × g) − 0.6 × w). The melt rate of 0.6 cm per °C·day is chosen so that peak ice of 35 cm clears in about 19 days.
2. Rot Q = clamp01(Q + w ÷ 40), and Q falls by 0.02 on a day with g above 2 and w equal to 0. The divisor is chosen so that ice is fully rotten after 40 °C·days of melting.
3. If h is at least 2 cm, lake snow s = max(0, (s + 0.5 × new snow in cm) × 0.93 − 0.6 × w), and total snowfall C increases by the new snow. The factors for wind loss and settling are chosen so that January snow is about 8 cm deep. New snow is the weather system's `totals(from, through).newSnowCm`. Its cost over a season has not been measured. Ask for one day at a time inside the rebuild slices and keep each answer.
4. If h reaches 0, every value resets and the point can freeze again.

The value at an instant is a linear blend between the previous end-of-day value and the current one. At 12:00 EST it is their average. White-ice share φ = min(0.5, C ÷ 120), because snow that floods and refreezes makes white ice. Snow cover share = clamp01(s ÷ 5 cm).

| Class | α in cm per √(°C·day) | Source |
|---|---|---|
| Lake: Silver Lake, Columbia Lake, Clair Lake and Victoria Park Lake | 1.70 | C = 0.50 |
| Pond: every other eligible water area, including Laurel Lake | 1.40 | C = 0.41 |
| Creek | 1.06 | C = 0.31, middle of the sheltered small river range |
| Grand River | 0.46 | C = 0.135, middle of the average river range |

The conversion from C is 2.54 × √1.8 = 3.408.

### Freezing from the edges

The delay D in °C·day is the class term plus noise plus the flow term. Here d is the distance to the nearest shore in metres. The class values are chosen to produce the December dates in the want line.

- Lake: 5 + 40 × (1 − e^(−d ÷ 30)). This is 5 at the shore, 33.5 at 37.5 m and at most 45.
- Pond: 5 + 25 × (1 − e^(−d ÷ 12)). This is 5 at the shore and at most 30.
- Creek and river: 5.
- Noise N = (2v − 1) × 3, where v is smooth value noise from 0 to 1 on a 6 m lattice, seeded by the body name. It gives the frontier an irregular edge (chosen).
- Flow term, with surface speed u in m/s: 0 up to 0.10, then 1,000 × (u − 0.10) up to 0.40. The point never freezes at 0.40 m/s or more. The term reaches 300 just below 0.40. The highest accumulated freezing by 20 February is 378 °C·day in a normal winter, so the fastest water that freezes does so only in late winter.

### Flow

Until `water-bodies-system` supplies speed, use these fallbacks.

- At a mouth, u = u0 × e^(−r ÷ (2 × width)), where r is the distance in metres from the stream's end point. The value u0 is 0.6 m/s for streams wider than 5 m and 0.4 m/s for 3 m streams (chosen).
- Across a channel, u = umax × (1 − (y ÷ b)²), where y is the distance from the centreline and b is 0.44 × the mapped width, which is the wet half-width `Physics.wet` already uses. For the Grand River, b is half the channel width. The value umax is 0.45 m/s for Laurel Creek, 0.30 m/s for 3 m creeks and 0.90 m/s for the Grand River (chosen).
- Where several flows meet, use the highest speed.
- A running fountain or jet holds open a circle of 3 m radius around its landing point (chosen). This item never switches a fountain off.

### Results in a normal winter

These figures use winter 2026–27, draw 0.5, the monthly snow normals, noise 0 and 12:00 EST. The writer computed them with a script of the rules above. The Laurel Creek and Grand River columns are at the bank.

| Date | Pond shore | Pond 5 m out | Pond 29.6 m out | Lake shore | Lake 46.6 m out | Creek | Grand River | Q |
|---|---|---|---|---|---|---|---|---|
| 10 December | 3.13 | 0 | 0 | 3.80 | 0 | 2.37 | 1.03 | 0 |
| 15 December | 5.73 | 4.01 | 0 | 6.96 | 0 | 4.34 | 1.88 | 0 |
| 22 December | 8.76 | 7.75 | 5.64 | 10.64 | 4.66 | 6.63 | 2.88 | 0 |
| 15 January | 17.59 | 17.11 | 16.26 | 21.36 | 19.10 | 13.32 | 5.78 | 0 |
| 20 February | 27.04 | 26.73 | 26.20 | 32.84 | 31.42 | 20.48 | 8.89 | 0 |
| 15 March | 22.43 | 22.14 | 21.65 | 28.71 | 27.41 | 15.31 | 2.75 | 0.288 |
| 20 March | 12.49 | 12.21 | 11.72 | 18.78 | 17.48 | 5.37 | 0 | 0.705 |

Thickness is in cm, before the March shore strip described below. Pond-shore snow depth is 3.34 cm on 15 December, 8.39 cm on 15 January, 0.54 cm on 15 March and 0 on 20 March. The shore first freezes on 7 December. The last ice leaves the Grand River on 16 March, creeks on 21 March, ponds on 23 March and lakes on 25 March.

The extremes behave correctly. These figures are for a lake at a delay of 30, which is about 29 m from shore. A draw of 0 on every day gives a peak of 67.5 cm and last ice on 9 April. A draw of 0.8 gives 24.7 cm, with ice from 31 December to 15 March. A winter 8 °C warmer gives no ice at all. No input gives negative thickness.

### March shore strip

In the thaw the visible and load-bearing thickness is h × clamp01(1 − 1.3 × Q × e^(−d ÷ 2)). It has no effect while Q is 0. On 20 March on a pond it leaves 1.05 cm at the shore, 5.52 cm at 1 m, 8.20 cm at 2 m and 11.29 cm at 5 m. It applies to lakes and ponds only. The factor 1.3 is chosen so that open water appears at the shore once Q passes 0.77.

### Strength and load

Use ratio U = L ÷ (3.5 × h² × q). L is the load in kg, h is in cm and 3.5 kg/cm² is 50 psi. Quality q = (1 − 0.5 × φ) × (1 − 0.7 × Q) × salt. Salt is 1 except on bodies named "Stormwater Retention Pond" or "Sediment Catchment Cell", where it is 1 − 0.4 × v, with v being separate value noise on a 5 m lattice (chosen). At its weakest, q is 0.75 × 0.3 × 0.6 = 0.135. At h = 0 there is no ice and no ratio.

The player weighs 80 kg: 75 kg from `src/things/physics-and-ragdoll/anatomy.ts` and 5 kg of winter clothing (chosen). Load factors are chosen as follows.

| Action | Factor | Load |
|---|---|---|
| Standing or crouching | 1.0 | 80 kg |
| Walking | 1.2 | 96 kg |
| Running, at a speed above 2.3 m/s | 1.5 | 120 kg |
| Landing from a jump or fall | 2.5 | 200 kg |
| Lying, hauling out over an edge, or landing from a jump that began in a hole | 0.5 | 40 kg |

Loads within 3 m of each other add together, so a group is more dangerous than one person. Residents have no body mass of their own in the code, so every resident also counts as 80 kg. A 1,500 kg car would need 20.7 cm of sound clear ice.

- U below 0.35 is silent apart from normal footsteps.
- U from 0.35 to below 0.6 creaks at a footfall, at most once every 1.2 s.
- U from 0.6 to below 1 adds visible cracks 0.4 to 1.2 m long at each footfall. They last until the hole system resets the spot or 24 game hours pass.
- U from 1 to below 2 breaks after 0.6 s of continuous load at U of 1 or more. The timer returns to 0 as soon as U falls below 1.
- U of 2 or more breaks at the next foot contact.
- A landing is judged at contact and breaks at once at U of 1 or more.

The player's loads come only from the committed `onMotion` events and `readMotion()` of `player-controller`. They never come from inside `propose`, which works on a copy that physics may discard and run again in the same tick.

The 0.6 s delay is chosen so that a player who hears the first loud crack can still stop. On Laurel Lake on 15 December at noon, walking reaches U = 1 at 1.20 m from shore and U = 2 at 5.85 m. Standing reaches U = 1 at 2.58 m. Running is over 1 from the shore. On 22 December walking never breaks the ice anywhere on the lake away from the mouths, running breaks it from 22.40 m and landing from a jump breaks it from 5.01 m. On 15 January walking is 0.11 to 0.12 and silent.

### Breaking and climbing out

One timeline covers every break. Time zero is the break decision.

1. At 0 ms the hole becomes final, the event `ice:break` fires, support disappears and the crack sound starts. Input before this point can still avoid the break.
2. The hole radius is 0.9 + 0.25 × (U − 1) m, with a cap of 1.6 m. A ratio of 1 gives 0.9 m, and 3.8 or more gives the cap.
3. From 0 to 180 ms the slabs tilt by 15 to 40 degrees and the player falls under the normal gravity of 15.8 m/s². The player keeps horizontal velocity.
4. When the feet reach the bed, or the swimmer's surface height, the splash plays and `ice:immersed` fires. A press of Space during the fall is discarded, so it cannot start an unwanted climb.
5. The slabs drift for 4 s and settle in the hole (chosen).

Fallback water depth is min(1.4 m, 0.35 × d) in lakes and ponds and min(0.4 m, 0.35 × distance to the bank) in creeks, until `water-bodies-system` supplies depth. Depth is measured down from the local water surface, which is the higher of the body's level and the painted terrain, because Laurel Lake's terrain is 0.6 m higher at the shore than in the middle. The bed is therefore below the terrain, and the opaque painted water hides the legs. Below 1.15 m the player wades on the bed with a speed cap of 2.75 m/s, which is the existing swim speed. At 1.15 m or deeper the player swims. The 1.15 m limit is chosen as chest height, and a pond reaches it 3.29 m from shore.

The ice edge acts as a wall when its top is more than 0.20 m above the feet, which is the controller's `stepLimit`. A lower edge is a normal step. The wall is new code, because today a falling or swimming body is lifted onto a higher support once its centre crosses the line. One rule blocks horizontal movement from open water or a hole onto supported ice, on the bed, in the air or swimming. It tests 0.29 m ahead of the body's centre, which is the capsule radius. Climbing out works like this.

- Press: Space, with an edge within 0.6 m of the body's centre in the facing direction or within the five angles that `Walker.grab` already tries, starts the haul. A swimmer needs no jump, but that is a new branch, because `grab` is never tried while swimming today. A wading player presses Space to jump, and the existing airborne catch takes the edge if Space is held with a direction or pressed again in the air. The catch needs a rise of at least 0.46 m. A lower edge is cleared by the jump alone, which lifts the feet 0.97 m.
- Hold and release change nothing after the haul begins. Holding Space before reaching the edge works through the existing `jumpHeld` rule.
- Contact: ice within 0.5 m of a hole has 0.6 of its normal strength. At the moment of the haul the edge is tested with 40 kg. Sound clear ice of at least 4.4 cm holds, because 40 ÷ (3.5 × 4.4² × 0.6) = 0.98.
- Success: the existing 0.52 s mantle lifts the player to a point 0.6 m beyond the edge, so the whole reach is at most 1.2 m, which is the longest `grab` tries. That point is outside the weakened 0.5 m strip. Normal loads resume when it ends. The event is `ice:out`.
- Failure: the strength test inside the movement step only answers yes or no and changes nothing. The feature's own update then breaks the edge back by 0.5 m in the direction pressed, `ice:edge` fires, and the player stays in the water. A new press works after 0.35 s (chosen). The hole can grow this way until it meets firm ice or the bank, so the player can never be trapped. This growth ignores the 1.6 m cap.
- Cancel: walking away in shallow water, or steering away before the press, cancels without cost. The haul itself cannot be cancelled, as with every existing mantle.

If a swimmer faces no edge, Space keeps its existing dive, which needs a direction key and full swim depth. A dive cannot start within 1.7 m of an ice edge, so hauling out wins over diving inside a hole.

This item never slows, chills or injures the player. `falling-through-ice` owns the body's response, rescue and drowning.

### Refreezing

A hole refreezes with h = α × √(max(0, ΔF − 2)), where ΔF is the freezing degree-days since the break. On a pond broken at noon on 22 December, ΔF at noon on 24 December is 7.41 and the hole has 3.3 cm. At noon on 28 December ΔF is 23.57 and it has 6.5 cm. The first would break under a walker (U = 96 ÷ (3.5 × 3.26²) = 2.58) and the second would hold (U = 0.65). A hole is removed when its ice reaches 0.7 of the surrounding thickness or when the surrounding ice has gone. At L 12 (see the acceptance checks) that happens by 29 December, when the hole's 7.1 cm passes 0.7 × 10.0 cm. Melting days add nothing to ΔF.

### Residents' warnings

A warning is considered when any person is on ice, at least 1.5 m from shore. Eligible speakers are residents in `crowd.selected` with a numeric city ID, so the player can also talk to them. They must be visible, aged 16 or older in the `residents` record, within 25 m, not seated, and not in `crowd.flee`, `encounters.active` or `crowd.guidance`. The code has no "awake" or "driving" field for them.

The speaker must also see the person's torso through a `perception` `probe`. In clear noon light the range is 40 m inside a 55° half-angle for motion, 22 m in shadow or fog and 4 m in the dark. A resident facing away therefore does not notice, and warnings nearly stop at night. Whatever blocks a probe blocks the warning.

- The probability is 0.9 if the ice under the person is thinner than 15 cm, or if cracks or open water lie within 10 m. It is 0.35 on snow-covered ice of 15 cm or more. One draw is made per speaker per visit to the ice (chosen).
- The nearest successful speaker turns, waits 0.8 s and calls out. If the person is still out after 12 s, the same speaker calls a second, sharper line. After that, nobody speaks to that person for 20 s.
- The feature stops and turns the speaker with their own `crowd.guidance` entry, moving 0, and removes it 3 s after the last line (chosen). The arm is the existing 1.72 s `wave`, played through `crowd.greeting`. The whole crowd shares one greeting slot, so a newer greeting replaces it. They do not walk onto the ice.
- If the ice breaks, every eligible witness within 25 m turns to the hole at once, and the feature calls `perception.emit` with an ordinary event: a torso-height point, the action, and the kind `shout`, which carries 32 m. Perception has no emergency kind. `emergency-dispatch` and `falling-through-ice` do not exist yet, so nobody comes to help until they do. Gossip carries only the station shove story, so nothing here enters it.

Speech goes through a `voice-pipeline` port, which plays recorded takes. A line without a take for that speaker gives no sound and no caption today. Milestone 5 therefore registers every line in `src/things/localized-text-system/messages.ts`, records takes for the voices in use, and shows the caption through `subtitles-and-captions` `attach` when a take is missing. Write at least these 12 lines, and add more in the same plain voice.

1. "Hey! That ice isn't safe, come back in!"
2. "You don't know how thick that is!"
3. "Get off the ice, please!"
4. "There's water moving under there!"
5. "Come back the way you went out!"
6. "I can hear it cracking from here!"
7. "The city says stay off that pond!"
8. "It's not worth it, come on back!"
9. "Don't run! Walk back slowly!"
10. "Someone went through there last year!"
11. "That's road salt runoff, it never freezes right!" (stormwater ponds only)
12. "I'm serious, get back to shore!"

Residents also venture out. When a resident who is already within 40 m of a body has free time between 08:00 and 20:00, the chance is 0.03 per game hour (chosen, so that a busy park shows it on some days). They go at most 12 m from shore along a straight path where every point has at least 8 cm of ice and a walking U below 0.6, stay 40 s, and return. Normal routes refuse every wet point, so the feature moves them through `crowd.guidance`, as `navigation` does. That map keeps them in `crowd.selected`, so the player can still talk to them. The feature deletes its entry when they are back on their route. A successful warning makes them return after 1.5 s. At most one venturer exists per body and two on the map.

## States and edge cases

- **Point states.** The service reports `open`, `skin` (0.3 to under 1 cm), `ice`, `snow-ice` (cover share at least 0.5), `slush` (Q at least 0.2 and cover share below 0.5) or `hole`. The order of priority is hole, open, skin, slush, snow-ice, ice.
- **Stepping on.** `fence` in the player controller and `Physics.move` both admit a dry-to-wet step where h is at least 1 cm. Thinner ice acts like open water: the step is blocked, or it becomes swimming at Silver Lake as today.
- **High banks.** Silver Lake's walls stand up to 1.7 m above the ice. Walking off one is an ordinary fall with the landing load, and the existing `grab` climbs back up to 1.84 m.
- **Ice that melts under a standing player.** A clock jump or a slow thaw can remove support. If the player is beyond wading depth, they enter the water without a fall. During fast travel or sleep, a player who would wake on open water is moved to the nearest dry point.
- **Standing on a hole that refreezes.** A swimmer or wader keeps their own hole open until 2 s after they leave it.
- **Freezing over a swimmer.** At Silver Lake in open water, ice never forms within 1.6 m of a swimming person. Their surroundings become a hole with the current instant.
- **Bridges.** `Physics.wet` is false on a bridge, so the bridge always decides support there. Ice is drawn below it.
- **Weather.** Rain and fog change the look only, through the ice's own material. Thickness follows the daily anchors.
- **Night.** Between sunset and sunrise below −8 °C, each lake above 5,000 m² booms about once per 10 min while the player is within 150 m (chosen).
- **Saving.** Only holes are saved: `{id, body, x, z, r, instant}`, with at most 32 per body. When a 33rd is made, the oldest is dropped. The feature declares `version` and `accepts`, its instance returns `save`, and it calls `ctx.checkpoint()` after each change. Cracks and slabs are not saved. Thickness is recomputed on load. A hole whose instant is later than the current one, after the clock moves back, is kept but ignored.
- **Failures.** An error thrown from `setup` stops every feature and the map, and an error thrown from an update releases this feature and all that depend on it. The feature must therefore catch its own errors. If a season table cannot be computed, the body stays open water, `wet` keeps its present behaviour and the error is logged once. If the slab model fails to load, the break still happens and no slabs appear. A saved hole whose body no longer exists is ignored and kept in the save.
- **Stop and restart.** The host can only stop and restart all features together, with `walk.things.stop()` and `restart()`. Stopping disposes meshes, sounds and registrations, and puts anyone on ice on the nearest dry point. A table or model that finishes loading after a stop is discarded by comparing its start number.
- **Clock jumps.** The service computes exact values at once. The drawn table is rebuilt in slices of at most 1 ms per frame, and the old table stays visible until the new one is complete.

## Interfaces

### Provided

None of this exists yet. The feature default-exports `{id: 'lake-and-pond-ice', requires, version, accepts, setup}`. Its `setup` returns the instance with `save` and the service below. `requires` must name every service it reads with `ctx.get`, and each must exist. `ctx.get` fails for any other ID.

- `sample(point)` returns `{body, class, state, thicknessCm, snowCm, whiteShare, rot, quality, speed, depth, level, top, shore, hole}`. It always applies the exact rules, including the March strip and holes.
- `ratio(point, loadKg)` returns U. `supports(point)` is true where thickness is at least 1 cm. Inside a hole, thickness means the hole's own new ice.
- `edge(feet, heading)` is a pure query that returns the haul target and whether the edge holds, for the movement code.
- `load(owner, point, kg, kind)` registers a load for one tick and returns the stage reached. An unknown kind throws.
- `cut(owner, polygon)` opens a hole that stays open until `release()`. This serves `comp-polar-plunge`. `drill(owner, point, radius)` makes a hole of at most 0.13 m radius that does not weaken support. This serves `sport-ice-fishing`, along with `sample` and `load`.
- `reflectance(point)` returns linear colour and roughness, which `victoria-park-holiday-lights` uses.
- `register(body)` adds a body with rings, class, inlets, outlets and channel speeds. `victoria-park-lake`, `schneider-creek` and `grand-river-edge` use it when their tiles arrive.
- Events: `ice:creak`, `ice:crack`, `ice:break`, `ice:immersed`, `ice:edge`, `ice:out`, `ice:refrozen` and `ice:warned`. Each carries the body, point, person, ratio and instant. Listeners run after the tick's work, and an error in one is caught and logged. `falling-through-ice`, when built, starts from `ice:immersed` and ends at `ice:out`.

### Used

- `environment-state`: `current().instant`, and `subscribe` to rebuild the table when the date changes.
- `temperature-and-comfort`: `anchors(date)` and, for the night boom and frazil only, `at(point)`. Compare the day's anchors on each notice, because a changed test draw also changes past days.
- `weather-system`: `totals(from, through).newSnowCm`.
- `snow-cover-accumulation` has no spec yet. This item needs snow depth at a point on ice. When that hook exists it replaces s in every rule here. Until then the fallback above decides.
- `water-bodies-system` has no spec yet. This item needs surface level, bed depth, flow speed, shore distance and inlets at a point. When those exist they replace the fallbacks.- `surface-weather-layer`: copy its snow colour and roughness constants from `shader.ts` into the ice material so that the ice matches the bank. Do not call `contribute`. It allows one owner per channel for the whole world, so ice would shut out `snow-cover-accumulation`. The layer already leaves water uncoated.
- `player-controller` for `onMotion`, `readMotion` and `transfer`, and `residents` for age.
- `perception` for sight and events, `voice-pipeline` for speech, `subtitles-and-captions` for captions without a take, `audio-system` `register(owner, key, source)` for sounds, `material-library` for finishes, `world-streaming` `register({id, layer, stage})`, and the feature host's `ctx.saved` and `ctx.checkpoint`.
- `level-of-detail` `registerPart` throws without a level 0 model, so each ice mesh is registered as its own level 0.
- `navigation`: it already rejects wet points, so residents' routes stay off ice. Only the venturer rule sends anyone onto it, by a direct path outside the network.

### Existing code to change

- `Physics.wet` keeps its meaning, which is "water is here". Its callers therefore keep working: cabins, crowd, cycles, dog-walk, driver-contact, driving, encounters, grass, main, paths, site, stalls, streets, trail-host and travel in `src`, and `held-props-and-grips`, `navigation`, `physics-and-ragdoll/world.ts` and `player-controller/sweep.ts` in `src/things`. Residents, dogs, cycles and cars still avoid frozen water.
- On foot, the player moves through `src/things/player-controller`, not through `Physics.move` and `Walker.tick`, which run only for swimming and mantles. The step and wall rules above go into `fence` in `sweep.ts`, which `jump-and-landing/arc.ts` also calls, and into `Physics.move`. Change both together.
- `Physics.height` returns the ice top where `wet` and `supports` are both true, by the same formula as the drawn mesh. In a hole it returns the bed. `floorAt` in `support.ts` reads it, and `path` in `sweep.ts` then leaves out terrain colliders by itself.
- `Walker.grab` accepts a wet target where `edge` holds. `Walker.tick` tries `edge` for a swimmer before its dive line and sets the same `mantle`.
- `Physics.swimmable` returns false on supported ice, including at Silver Lake, and true in any hole at least 1.15 m deep. Its callers are `camera.ts`, `step.ts`, `sweep.ts`, `jump-and-landing` (`arc.ts`, `landing.ts`, `qa.ts`) and `movement-test-courses/sites.ts`.- `silverLevel` and `coveClearance` are assumed for swimming in `src/physics.ts` (`swimSurface`, the dive test and the exit test), `swimDepth` in `step.ts`, `acceptSwim` in the controller, `src/camera.ts`, and `submerged` in `src/things/audio-mix-and-priorities/index.ts` with its caller `thing.ts`. Replace the level with a new `Physics.waterLevel(x, z)`, which returns `silverLevel` at Silver Lake and the local water surface elsewhere. The cove rules stay at Silver Lake only, and any other hole counts as full swim depth.
- `silverMirror` in `src/park-water.ts` and `lake` in `src/things/wind-field/water.ts` stay. The mirror pass is skipped when at least 99.5 percent of Silver Lake is covered by ice of 1 cm or more, because nothing would be reflected.
- `src/graphics.ts` keeps painting water on the terrain mask. Ice is drawn above it, and open areas show the paint. Nothing is deleted.

## Coverage

The rule for a still body is a mapped water area of at least 200 m² whose name contains neither "reflecting" nor "spillway". It selects 18 of the 54 water areas in the current map, with 198,882 m² of surface and about 8,115 m of shoreline. The other 36 are pools, tanks, reflecting pools and a spillway, which other items own. All 27 stream records freeze as creeks. They total 6,463 m, of which eight Laurel Creek records make up 2,798 m.

| Body | Class | Area in m² | Deepest point: distance from shore and position |
|---|---|---|---|
| Columbia Lake | lake | 119,514 | 90.3 m at (−1080, −511) |
| Silver Lake | lake | 24,939 | 45.5 m at (1152, 399) |
| Clair Lake | lake | 7,464 | 28.5 m at (−887, 759) |
| Laurel Lake | pond | 7,514 | 29.6 m at (−182, 327) |
| Stormwater Retention Pond | pond | 7,114 | 34.0 m at (−280, −1022) |
| Stormwater Retention Pond | pond | 3,677 | 19.9 m at (−335, −995) |
| Stormwater Retention Pond | pond | 1,102 | 16.8 m at (−289, −1081) |
| Sediment Catchment Cell | pond | 3,938 | 19.1 m at (883, 486) |
| Strauss Lake | pond | 2,393 | 18.3 m at (−317, −102) |
| Nine unnamed ponds | pond | 741 to 8,967 | 8.6 to 21.6 m |

A stream end within 1 m of a ring is a mouth. The builder adds two override rows for Silver Lake, which has no stream record: an inlet at (967.2, 467.8) and the weir outlet at (1281.72, 494.95), both 7.6 m wide. A third row joins Columbia Lake's outlet at (−1187.76, −135.33), where the data has a 40.3 m gap before Laurel Creek.

With noise 0, the share of each surface with at least 0.3 cm of ice at noon is as follows.

| Body | 10 December | 15 December | 22 December | 15 January | 20 February |
|---|---|---|---|---|---|
| Laurel Lake | 13.5 % | 65.1 % | 92.4 % | 97.4 % | 99.4 % |
| Silver Lake | 13.8 % | 50.1 % | 95.6 % | 98.2 % | 99.6 % |
| Columbia Lake | 12.2 % | 43.0 % | 100 % | 100 % | 100 % |

Laurel Creek's open lane is 2.77 m on each side of its centreline on 22 December, 2.17 m on 15 January and 1.11 m on 20 February. The 3 m creeks are open for 0.96 m, then 0.48 m, then bridged.

**Victoria Park Lake, Schneider Creek and the Grand River are not in the current map.** Their rows ship now and activate when tiles containing them load. Victoria Park Lake is class lake, with an inlet where Schneider Creek ends in the north forebay: width 6 m and speed 0.6 m/s (chosen). The Grand River is class river with a speed of 0.90 m/s and its channel width from the map. The shelf along each bank is 2.7 m wide on 22 December, 5.2 m on 15 January and 8.4 m on 20 February for a 66 m channel. Until then, two test fixtures prove the rules. The place items named above confirm the real sites when they arrive.

## Art direction

**Surface.** Each still body has one mesh, and streams are merged by 256 m map square, which is the streaming system's own size. Cells are 2 m within 8 m of the shore and 5 m farther in. Streams use 2 m lengths with eight strips across. Vertices store the delay D and the shore distance. Vertex height is the larger of the body's level and the terrain plus 0.04 m, so ice meets the bank without a gap. Near Laurel Lake's shore the ice therefore slopes with the terrain, from about −1.99 m at the edge to the level of −2.60 m. Where the shore is below the level (Laurel Lake's lowest ring point is −2.77 m), the height blends from terrain plus 0.04 m at the ring to the level over 3 m. Silver Lake is exempt, because walls and the weir bound its flat level. The level is the terrain median plus 0.06 m, or `silverLevel` (−6.267 m) for Silver Lake. The ice top rises above the water by 0.08 × thickness, from ice's density of 917 kg/m³.

**Thickness lookup.** A 1,024 × 4 texel RGBA16F table holds thickness, rot, snow and white share, by delay from 0 to 350 °C·day and by class. Two days are kept and blended. That is 1,024 × 4 × 8 × 2 = 65,536 bytes. The table must agree with `sample` within 0.25 cm. The shader evaluates the table per pixel, so the frontier is smooth and does not depend on the mesh.

**Colour, in linear RGB.** The order of layers is ice, slush, then snow.

- New clear ice is (0.06, 0.08, 0.09), chosen for dark water showing through. It blends to white ice (0.33, 0.36, 0.38) by φ ÷ 0.5.
- Slush is (0.20, 0.215, 0.22), blended by clamp01(Q ÷ 0.5).
- Snow uses the weather layer's (0.89, 0.92, 0.96) by cover share, darkening to (0.60, 0.61, 0.62) by clamp01(Q ÷ 0.3).
- Opacity rises from 0 at 0.3 cm to 1 at 1 cm.
- Roughness is 0.12 for clear ice, 0.45 for white ice, 0.15 for wet slush and 0.86 for snow (chosen, except the snow value from the weather layer).

**Detail.** Add trapped bubbles, healed pressure cracks 3 to 20 m long, wind-swept snow patches 2 to 8 m across and a ragged grey margin 0.3 to 1.5 m wide beside open water. Combine two scales of 3.1 m and 11.7 m so that no repeat shows within 100 m. Never use a regular cracked-tile pattern. There is no text on the ice.

**Shelf ice.** On the Grand River the shelf's outer edge is 3 to 6 cm thick with an irregular outline of 0.2 to 0.8 m, in overlapping plates. Below −8 °C, up to 60 rounded frazil pans of 0.3 to 1.2 m drift at the local current speed.

**Broken plates.** Model three slab shapes in Blender from `tools/things/lake-and-pond-ice/build.py`, 0.5 to 0.9 m across and at most 180 triangles each. Scale their thickness from the sample. Export to `public/assets/things/lake-and-pond-ice/slabs.glb`. At most 96 instances exist, and the oldest is removed first.

**Sound.** Record or synthesise original sounds: four creaks, four cracks, three splashes, two booms and one trickle for open mouths. All are mono, positioned at the contact, and at most 400 kB in total.

**Budgets.** All limits here are chosen. Nothing has been timed or drawn. The builder must first record today's triangles, draw calls and frame time in the check 26 views.

| Quantity | Arithmetic | Limit |
|---|---|---|
| Still-body triangles | 64,920 m² ÷ 4 × 2 + 133,962 m² ÷ 25 × 2 = 43,177 | 55,000 |
| Stream triangles | 6,463 ÷ 2 × 8 × 2 = 51,704 | 65,000 |
| Whole map | 43,177 + 51,704 = 94,881 | 120,000 |
| Slabs | 96 × 180 = 17,280 | 17,280 |
| Frazil pans | 60 × 60 = 3,600 | 3,600 |
| Worst single view, all included | chosen as half the map plus slabs and pans | 80,000 |
| Draw calls in one view | surfaces 12, slabs 1, pans 1, cracks 1 | 15 |
| Texture memory | three 1,024² KTX2 maps in ASTC 4 × 4 or BC7 with mips, 1.33 MB each, plus 0.07 MB of tables | 4.1 MB |

The mesh has no reduced version that could pop. `registerPart` receives it as level 0 with its bounds. The fast-travel flight draws separate scenes made by `src/aerial.ts`, which show painted open water in winter today. Milestone 7 adds the same ice meshes to the flight's active scene. Render the ice in the asset pipeline rig beside the approved campus bench of `art-reference-set`. Until that is approved, use the existing `campus-bench.glb`, labelled provisional.

## Milestones

```json
[
  {"title": "Season model, service and test controls", "goal": "Compute thickness, snow, rot, flow and strength at any point and date from the temperature anchors, and expose sample, ratio, supports and the iceQA controls."},
  {"title": "Ice and snow on still water", "goal": "Draw ice growing from the shore of all 18 still bodies in December and a snow-covered surface by January, meeting the bank without gaps."},
  {"title": "Open mouths, creek lanes and shelf ice", "goal": "Keep water open at inlets, outlets and in current, and prove the Grand River shelf and the Victoria Park inlet on two fixtures."},
  {"title": "Walking on ice, breaking through and climbing out", "goal": "Let the player stand on ice, hear and see it fail, break through, climb out by the normal mantle, and find the hole refrozen or saved later."},
  {"title": "Residents warn people off the ice", "goal": "Make residents call the player and other residents off the ice with sight, probability and cooldown rules, and send occasional venturers onto it."},
  {"title": "March thaw", "goal": "Turn the ice grey and slushy, open a strip along the shore, weaken it and clear every body by the end of the season."},
  {"title": "Whole-map coverage and performance", "goal": "Finish every body and stream on the map, meet the budgets, and match a dense reference mesh from the ground and from the fast-travel flight."}
]
```

## Acceptance checks

**Common setup.** Use a 960 × 540 Chrome page at pixel ratio 1 on the loopback host with `?qa` and Toronto time zone. Wait for `walk.things.ready`, the body class `ready` and a loading opacity of 0, then await `walk.streaming.drain()` after each move. Call `walk.environmentQA.replacePins('ice-check', {wind: [0, 0]})`, `walk.comfortQA.setDraw(0.5)` and `walk.clockQA.pin(t, 'Clear')`. Unless a check gives another time, t is 12:00 EST, for example `Date.parse('2026-12-15T17:00:00Z')`. The pin takes both arguments. Pins, the draw and all `iceQA` settings are lost on reload, so set them again. Replacing `Date.now` alone changes nothing here.

Checks that need repeatable frames run as `capture-harness` cases with `seed` 17, a `when` such as `2026-12-15T12:00:00-05:00`, `pose`, tick-based `inputs` and a `player` or `fixed` camera. For 15, 20 and 27 March, noon EST is `T13:00:00-04:00`. The feature registers its fixtures with `registerCapture`. The harness replaces `performance.now`, so frame time is measured outside it.

`walk.iceQA` does not exist today. Milestone 1 delivers it through a getter in `src/main.ts` beside the other `?qa` controls. It has these controls: `setNoise(0.5)`, which gives delay noise 0 and a salt factor of 0.8; `snow('normals')`, which uses the monthly normals in cm (December 37.2, January 43.7, February 30.3, March 26.5) divided by the days of the month; `ready()`, which finishes the table itself, because features do not update while `walk.freeze()` holds or `dt` is 0; `camera(position, target)`, an independent recording camera; `table()`; `stats()`; `show(boolean)`; and `fixture(name)`. Milestone 4 adds `holes()` and `clear()`. Milestone 5 adds `actor(position, yaw)`, which places an existing adult resident with a real city ID through `crowd.guidance`, and `draws(list)`. An actor may speak although it is guided, and it stays until `clear()` or a reload. Every check uses noise 0.5, snow normals, no holes and `await ready()`.

Positions are metres east and south. Yaw 0 faces north, and forward is −(sin yaw, cos yaw). Camera pitch is given in degrees downward. The Laurel line L starts at the shore point (−158.09, 309.52) and runs along (−0.8073, 0.5901), so the point at distance k is (−158.09 − 0.8073k, 309.52 + 0.5901k). "L k" means that point. Map data shows that the standing points on real ground are dry and clear of buildings, walls and trunks. Nobody has seen the views.

1. **Milestone 1, thickness table.** Call `sample` on the shore of Laurel Lake at L 0.05 and at the deepest point (−182, 327) for 10, 15 and 22 December, 15 January and 20 February. Expect the pond shore values 3.13, 5.73, 8.76, 17.59 and 27.04 cm, and the pond 29.6 m values 0, 0, 5.64, 16.26 and 26.20 cm, each within 0.10 cm. For 15 January the shore arithmetic is √(162.85 − 5) × 1.40 = 17.59.
2. **Milestone 1, strength.** At L 1 on 15 December expect 5.38 cm, quality 0.968 and U for 96 kg of 96 ÷ (3.5 × 5.38² × 0.968) = 0.98, within 0.02. At (−280, −1022) on 15 January the salt factor is 0.8 and U is between 0.14 and 0.16.
3. **Milestone 1, edge case.** Sample (−182, 327). With draw 0.8, expect no ice there on 25 December. With draw 0, expect 22.95 cm there on 1 April, within 0.10 cm. Restore draw 0.5 and expect the check 1 values exactly as before.
4. **Milestone 1, player and wide views without visible ice.** Stand at (−155.67, 307.75) with yaw 2.202 and capture, then capture from a camera at (−130, 22, 290) aimed at (−182, −2.7, 327), which is yaw 2.189 and pitch 21.2 degrees. Both must match captures from the build before this milestone, because one feature cannot be switched off alone, within 2 of 255 per channel on 99 percent of pixels, because this milestone draws nothing.
5. **Milestone 2, player view, edges first.** Stand at (−155.67, 307.75) with yaw 2.202 and pitch 10 degrees at noon on 10 and 15 December. On 10 December an ice band runs along the shore, and open water is visible beyond 3.18 m. On 15 December the edge is 15.30 m out. Read the edge along L with `sample`: both distances must be within 0.3 m. No straight polygon edge or gap at the bank may show.
6. **Milestone 2, wide view, January.** On 15 January, put the camera at (−1080, 60, −380) aimed at (−1080, 2.6, −511), which is yaw 0 and pitch 23.7 degrees. Columbia Lake is white from shore to shore, with cover share 1 because snow is above 5 cm. No repeated texture block is visible.
7. **Milestone 2, Silver Lake.** Stand at (1106, 468), 9.5 m from the shore, with yaw −0.588 on 15 December and 15 January. In December the shore is iced, and the middle shows moving mirrored water. In January `sample` at (1152, 399) gives 19 to 20 cm. Any fountain that is running has open water within 3 m of its landing point.
8. **Milestone 2, edge case.** Jump the clock from 15 January to 15 July and back. After each `ready()`, July shows no ice, and January matches its first capture within 2 of 255 on 99 percent of pixels.
9. **Milestone 3, Laurel inlet, player view.** Stand at (−214, 247) with yaw −2.761 at noon on 15 January. Dark open water lies ahead with a ragged grey margin, and white ice beyond. Along the line from (−210.05, 249.35) to (−182, 327), expect 0 cm at 13 m, 8.6 cm at 16 m and 16.7 cm at 31 m, each within 0.6 cm.
10. **Milestone 3, Victoria Park inlet fixture, wide view.** Load `fixture('victoria-forebay')`. It replaces a strip of Columbia Lake, 100 m east to west by 66 m, centred on (−1080, −511), with a class lake basin and a 6 m inlet at (−1130, −511). Put the camera at (−1130, 27.6, −471) aimed at (−1120, 2.6, −511), which is yaw −0.245 and pitch 31.2 degrees. On 15 January the pool is open to between 10 and 11 m from the inlet, and at 14 m the ice is 12.7 cm within 0.6 cm. On 20 February the pool ends between 4 and 5 m.
11. **Milestone 3, Grand River fixture.** Load `fixture('grand')`, a 66 m wide channel on the same strip with banks at south −544 and −478 and a dry earth margin 8 m wide. Stand at (−1080, −476) with yaw 0 for the player view. For the wide view, put the camera at (−1080, 32.6, −451) aimed at (−1080, 2.6, −511), which is pitch 26.6 degrees. On 15 January `sample` at 1, 3 and 5 m from the bank gives 5.78, 4.64 and 1.06 cm, and 0 at 6 m, within 0.10 cm. The middle is moving open water on every date.
12. **Milestone 3, edge case.** On 20 February, `sample` on the Grand fixture's centreline is `open`, and the shelf reaches 8 m with 4.36 cm. Every creek crossing under a bridge has ice drawn below the deck, and the deck still carries the player.
13. **Milestone 4, break by walking.** On 15 December, place the player at (−155.67, 307.75) with yaw 2.202 and hold W for 5 s from time 0. Record from a camera at (−150, 2, 316) aimed at (−159.9, −2.5, 310.9), which is yaw 1.095 and pitch 22 degrees. Cracks appear before the break. `ice:break` fires 2.6 to 3.2 s after the press, because 4.20 m at 1.93 m/s is 2.18 s, plus 0.15 s lost in the controller's 0.3 s acceleration and the 0.6 s delay, which makes 2.93 s. The break point is 2.2 to 2.5 m from shore, and the radius is 0.90 to 0.96 m. The player ends standing on the bed against the far edge, at a depth of 0.75 to 1.15 m, because the bed falls 0.35 m per metre.
14. **Milestone 4, stopping in time.** Repeat check 13 from the normal player camera, but release W when the player is 1.0 m from shore. The player slides to a stop about 0.2 m farther out. No break occurs within 10 s, because standing at 1.2 m gives U = 1.00 × 80 ÷ 96 = 0.83.
15. **Milestone 4, climbing out.** After check 13, face the shore with yaw −0.940, hold W for 1.0 s, then hold Space as well for 0.5 s. The near edge is about 1.4 m from shore and 0.6 to 0.7 m above the feet, so W alone must not lift the player onto it. The haul ends about 0.8 m from shore, where walking gives U = 0.96. The player is on ice or the bank within 1.6 s of the Space press. `ice:out` fires once, and walking on to dry ground causes no second break.
16. **Milestone 4, deep water.** On 22 December, place the player at L 12 facing shore with yaw −0.940 and press Space once from rest. The landing gives U = 200 ÷ (3.5 × 6.76² × 0.968) = 1.29, so the ice breaks at contact with a radius of 0.97 m. The depth is 1.4 m, so the player swims. Hold W for 1.0 s: the edge stops the swimmer, who does not rise onto the ice. Then press Space again with W still held: the haul starts and no dive does, the edge holds, because 40 ÷ (3.5 × 6.76² × 0.968 × 0.6) = 0.43, and the player climbs out. At no time does the camera go below the ice.
17. **Milestone 4, wide view and refreezing.** After check 16, call `walk.things.flush()`, reload the page, repeat the common setup for noon on 22 December and view the hole from the camera in check 4. It is in the same place within 0.05 m. Advance to noon on 24 December and then 28 December. The hole's ice is 3.3 and 6.5 cm within 0.15 cm, and the refrozen patch is darker than its surroundings on the 24th. At noon on 30 December `holes()` no longer lists it.
18. **Milestone 4, regression at Silver Lake.** Run the existing tests `tests/free-roam.test.mjs` (beach entry, swimming, ledge grab), `tests/silver-stroke.test.mjs`, `tests/park-lake.test.mjs`, `src/things/player-controller/ownership.test.mjs`, `src/things/jump-and-landing/flight.test.mjs` and `src/things/physics-and-ragdoll/falls.test.mjs`. Their results are unchanged, and a swim at Silver Lake on 15 July behaves as before. On 15 December, swim at Silver Lake toward the ice band: the edge stops the swimmer until Space hauls them out. Drive a car toward Laurel Lake on 15 January: it is stopped at the shore, as today.
19. **Milestone 5, player warned.** On 22 December, place an adult with `actor` at (−150, 303.6) with yaw 2.202, facing the lake, and force the draw to 0.5, which is below 0.9. Put the player at L 3, 13.0 m from the resident, inside the noon sight range and cone. The resident starts to speak 0.8 s later, within 0.1 s, with a caption and a raised arm, and stays in `crowd.selected`, so the player can walk back and talk to them. The second line comes 12 s after the first. No further line comes for 20 s. Capture the player's view with yaw −0.940, facing shore.
20. **Milestone 5, resident warned, wide view.** Use the check 4 camera at noon on 15 January, when every point on the path has at least 16.9 cm of ice, and force the draw to 0.2, which is below 0.35. Force one actor to venture to L 8 and a second to stand at (−150, 303.6) with yaw 2.202, 18 m away. The second warns the first, who turns back 1.5 s after the line begins and reaches dry ground.
21. **Milestone 5, edge case.** Repeat check 19 with the draw forced to 0.95, then at 0.5 with a wall between them from `fixture('wall')`, which this milestone adds, then at 0.5 with the actor facing away at yaw −0.940. Nobody speaks in any case. Finally remove the take for the speaker's voice: the caption still appears.
22. **Milestone 6, player view, thaw.** Stand at (−155.67, 307.75) with yaw 2.202 at noon on 15 and 20 March. On the 15th Q is 0.288, snow is 0.54 cm and the surface is grey and wet. On the 20th Q is 0.705, no snow remains, and thickness at L 0.05, 1, 2 and 5 is about 1.3, 5.5, 8.2 and 11.3 cm, within 0.3 cm. At L 0.05 the arithmetic is 12.49 × (1 − 1.3 × 0.705 × e^(−0.025)) = 1.33. No white field remains.
23. **Milestone 6, wide view.** From the check 6 camera, capture 20 February, 15 March, 20 March and 27 March. The mean brightness of the lake falls in each step until the ice has gone. On 27 March every body reports `open`.
24. **Milestone 6, edge case.** On 20 March, walk from (−155.67, 307.75) with yaw 2.202. The player breaks through within 2 m of shore, because U at 1 m is 96 ÷ (3.5 × 5.52² × 0.380) = 2.37. Then place the player at L 12 and walk 2 m farther out. The walking ratio is about 0.51, so the ice creaks and does not break.
25. **Milestone 7, coverage.** Call `stats()` on 15 January. It lists 18 still bodies and 27 streams, 198,882 m² within 1 percent, and the three inactive rows for Victoria Park Lake, Schneider Creek and the Grand River. `sample` at every position in the Coverage table reports at least 15 cm.
26. **Milestone 7, player view and performance.** Use the check 7 pose on 15 January and the check 6 camera. Outside the capture harness, call `walk.freeze()`, then time 300 calls of `walk.step(1/60)`, each followed by reading one pixel back so that drawing has finished. Alternate `show(true)` and `show(false)` in blocks of 50. The median added time is at most 1.0 ms on Ralph (chosen, never measured). Record the longest table rebuild slice as well, which must stay under 1 ms. `stats()` reports at most 80,000 triangles, 15 draw calls and 4.1 MB in each view.
27. **Milestone 7, reduced against full detail.** Capture the wide view in check 6, the camera in check 4 and a camera in the flight's own scene at (−182, 220, 327) looking straight down on Laurel Lake, once normally and once with `iceQA.dense(true)`, which this milestone adds and which rebuilds the meshes with 0.5 m cells. At least 99 percent of pixels are within 2 of 255 in every channel, and none differs by more than 6.
28. **Milestone 7, edge case.** Call `walk.things.stop()` and then await `walk.things.restart()`, which act on every feature, while the player stands at L 3 on 15 January and a table rebuild is running. Repeat the common setup. The player is placed on dry ground, no error is logged, and `stats()` matches the values from before the stop.

## Out of scope

- `falling-through-ice` owns cold shock, chilling, rescue, drowning and wet clothing.
- `water-bodies-system` owns bed depth, shorelines, currents and levels. `surface-swimming` and `diving-and-breath` own swimming beyond the ice hole and swimming beneath ice.
- `snow-cover-accumulation` owns snow depth on land and later on ice.
- `ice-and-snow-footing` owns slipping, and `ice-and-black-ice` owns ice on pavement. `winter-driving-traction` and `vehicles-in-water` own vehicles on or in ice.
- `ice-skating`, `sport-public-skating`, `sport-ice-fishing` and `comp-polar-plunge` own those activities.
- `warning-signs` owns thin-ice signs. `emergency-dispatch` and `fire-response` own the emergency response.
- `victoria-park-lake`, `schneider-creek`, `creeks-and-streams`, `grand-river-edge`, `grand-river-bridges`, `clair-lake`, `major-lakes-and-dams` and `laurel-creek-conservation-area` own the places themselves.
- `canada-geese` and `fish` own animals on or under ice. `ambience-parks-and-water` and `ambience-grand-river-corridor` own background sound beds.
- `public-swimming-pools` owns pools. Reflecting pools stay with the items that own their buildings and plazas.
