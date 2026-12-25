# Boarded windows, tarps and temporary fencing

## Summary

This item makes what a crew leaves behind between damage and real repair: plywood over broken windows and doors, blue roof tarps, yellow caution tape, wire fence panels on sandbags, and steel plates over road cuts. It supplies the models, the rules that fit each one to a real opening, and a service that puts them up piece by piece, keeps them for days and takes them away. A crew scheduler, not built yet, will decide who comes and when. Until then a stand-in rule boards broken windows, so the player's own damage shows from milestone 1. Every cover is a real object that stops a body, can be broken again and is saved.

## References

I opened these on 24 December 2026. The numbers come from real practice. I timed no gameplay footage.

**Local, seen as photographs**

- [CTV News Kitchener, 17 January 2023](https://www.ctvnews.ca/kitchener/article/nineteen-windows-damaged-by-a-rock-at-kitchener-shoppers-drug-mart-wrps). The main visual reference: a Kitchener drugstore with 19 damaged windows, boarded but open. Raw pale sheets stand edge to edge, with screw heads along every edge and across the middle. Only the lower panes are covered.
- [CTV News Kitchener, 31 December 2024](https://www.ctvnews.ca/kitchener/article/driver-charged-after-hitting-harveys-in-waterloo). A car hit a Waterloo restaurant. The photograph shows a hurried first cover: white sheets at different angles over the frame, with broken masonry below.
- [CTV News Kitchener, 5 April 2024](https://www.ctvnews.ca/kitchener/article/alleged-drunk-driver-crashes-into-waterloo-business). The text says a shop's window was boarded with plywood painted white. The photograph shows only the crash.
- [CTV News Kitchener, 30 December 2021](https://www.ctvnews.ca/kitchener/article/vandals-reportedly-smash-windows-at-waterloo-restaurant). A Waterloo restaurant boarded its smashed windows and opened the same day.

**Practice**

- [US Fire Administration, Board Up Procedures, April 2018](https://www.usfa.fema.gov/downloads/pdf/publications/board-up-procedures.pdf). 1/2 inch exterior plywood, nails every 12 inches, 2-by-4 braces at one third of the height, three braces on a door, 3/8 inch bolts at one third of the brace, or 3 inch screws every 4 inches.
- [City of Waterloo by-law 2016-031](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/securing-vacant-buildings-bylaw/), passed 27 June 2016. Boards on vacant buildings must be in good repair and painted or otherwise protected. An owner gets two business days after an order.
- [Region of Waterloo standard specifications, January 2026](https://www.regionofwaterloo.ca/media/iuvpxzq2/contract_supplemental_general_conditions_and_standard_specifications_2026.pdf), section RWSS 09. Steel plates are at least 25 mm thick, skid resistant, and reach at least 300 mm past the trench on all sides. They stay at most four days, with a bump sign and an advisory speed 20 km/h below the limit.
- [City of Toronto TS 1.30, September 2020](https://www.toronto.ca/wp-content/uploads/2020/09/872a-ecs-specs-roadspecs-TS_1.30_Sep2020.pdf). It adds 13 mm for sidewalks, a welded diamond pattern, cold asphalt round the edge, tack welds after three days, and an engineer's design above a 1.20 m span.
- [New Jersey steel plate detail, BDC17D-08](https://www.nj.gov/transportation/eng/documents/BDC/pdf/BDC17D-08Attachment.pdf). On slower roads, asphalt ramps run 12 times the plate's thickness.
- [Emergency roof tarping guide](https://sites.google.com/view/drdc2025/roof-tarping), undated. A tarp 4 feet past the damage on every side, plywood over holes, strips fastened every 18 inches, more strips every 8 feet and up to 90 days of life.
- [Restoration & Remediation, 18 November 2024](https://www.randrmagonline.com/articles/91050-how-to-install-a-temporary-roof-tarp). The tarp goes 4 feet over a nearby peak or two shingle rows up, plywood reaches 6 inches past a hole, and sandbags may hold the edges.
- [Bob Vila, 10 December 2021](https://www.bobvila.com/articles/how-to-tarp-a-roof/). The tarp wraps once round each 2-by-4.
- [TMG Industrial FMC29 panel](https://tmgindustrial.ca/products/tmg-industrial-6-x-10-temporary-construction-fence-panel-w-top-clips-base-feet-premium-pvc-coating-tmg-fmc29), sold from Mississauga. A panel is 6 by 9 1/2 feet with 2 by 4 inch openings, 25 mm square tube and 4 mm wire. A foot is 860 by 900 by 6 mm, and 45 sets ship at 1,800 lb.
- [Uline S-17867 tape](https://www.uline.com/Product/Detail/S-17867/Barricade-Tape/Barricade-Tape-3-x-1000-Caution-Cuidado). It is 3 inches wide, 3 mil thick, yellow, with 2 inch letters.

A search result for [Kent's 12.5 mm spruce sheet](https://kent.ca/en/1-2-x-4-x-8-12-5mm-spruce-plywood-select-1015829) gave 15.88 kg, but the page did not open. I found no Kitchener vacant building code, sandbag count or local roof tarp photograph.

## Player experience

I throw a punch through a shop window on University Avenue and walk off. When I come back two game hours later, the glass is behind raw plywood, three pale sheets and a narrow one, screwed all round, with the lumber stamp still showing. The shop next door is untouched. I press against the front and it stops me. I punch the wood five times and one sheet comes off, hits the walk flat and lies there.

Three days later the wood is a little duller and the fallen sheet is still there. After five days the pane is whole, the boards are gone and no screw holes float in the air.

A car has gone through a wall. Wire panels ring the hole, their feet pinned by dusty orange bags, and I see the damage through them. A push does nothing. A car flattens one panel and leaves the others standing. On the house behind, a blue tarp runs over the ridge under strips of lumber. It lifts and settles in the wind, shines in rain and vanishes under snow.

A steel plate crosses my lane. I see its black ramps first. The front wheels knock, then the back, and the car barely rises.

A bad version pastes one rectangle over every window, off its frame or through the next door. Cars pass through its fence. Everything vanishes when I look away, or stands for ever.

## Behaviour and numbers

### Sites, covers and pieces

A **site** is one incident at one place. It holds **covers**, each for one opening, roof hole, road cut, tape line or fence run. A cover is made of **pieces**: a sheet, brace, strip, panel, foot, bag, tape span or plate.

A cover never belongs to the glass, wall, roof or road under it. It has its own key, `repair-prop:<site>/<cover>/<piece>`, condition and collision. Putting one up repairs nothing, and breaking one damages nothing underneath.

### Which props a site gets

`suggest(damage)` returns this table's answer, which the crew owner may override. The thresholds are chosen, because no local source gives them.

| Damage | Props |
|---|---|
| One or more broken panes, frame intact | Plywood on each broken pane and no other |
| Broken door leaf or missing leaf | Plywood on the whole doorway |
| Hole in a wall below 3.05 m, up to 2.0 m² | Plywood on the hole |
| Hole in a wall below 3.05 m, over 2.0 m² | Fence round it, and plywood on each piece up to 3.657 by 2.438 m |
| Roof hole | Tarp, and tape across the ground below if an entrance is within 2.0 m |
| Fire | Plywood on every broken opening, tarp on every roof hole, fence along the damaged front |
| Open road cut that traffic must cross | Steel plates |
| Open cut in a closed lane, lawn or path | Fence |
| Fallen debris that is not yet cleared | Tape round it |

### Plywood

Sheets are the standard 1,219 by 2,438 mm, 12.5 mm thick as the fire service's 1/2 inch, and weigh 15.88 kg, or 5.34 kg/m².

**Fit.** Each side reaches past the opening by 75 mm (chosen, so screws land in the frame). Cut that to half the gap to the next opening less 2 mm, to the wall's end and to the floor, but never below 0. A side at 0 ends flush with the opening and screws into the shared frame. An opening over 2,288 and up to 2,418 mm high gets a board exactly one sheet high with equal margins, so a 2,396 mm shop pane gets 21 mm each way instead of a second row.

**Layout.** Try both ways round and take the one with fewer pieces. At equal counts, stand sheets upright. Fill from the left as seen from outside. If the last column or row would be under 300 mm, share its size equally with the one before (chosen, since a crew avoids slivers).

| Opening | Cover | Sheets |
|---|---|---|
| Shop pane 4.392 × 2.396 m, door on its right, wall end 0.096 m to its left | 4.467 × 2.438 m | 1.219, 1.219, 1.219 and 0.810 m wide |
| Shop pane 1.389 × 2.396 m, door on its left | 1.464 × 2.438 m | The second column would be 0.245 m, so two of 0.732 m |
| Campus pane 1.775 × 1.706 m with free sides | 1.925 × 1.856 m | 1.219 and 0.706 m wide |
| Smallest, 0.10 × 0.10 m | 0.25 × 0.25 m | One |
| Exactly 1.069 m wide, 2.0 m high | 1.219 × 2.15 m | One |

An opening under 0.10 m in either direction is refused as `too-small`. A cover holds at most 12 sheets. Glass walls in the game are one part, up to 92 m wide. When an opening needs more than 12, cover a block of three columns and at most two rows, 3.657 by 4.876 m, centred on the last hit and moved to stay inside the opening. A lower opening keeps its own height and margins. Report `partial`.

**Depth.** The back of the sheet rests 2 mm in front of the furthest drawn frame point within 0.10 m of the opening, and at least 12 mm in front of the glass. If the frame needs more than 120 mm, refuse with `obstructed`. On an opening from `building-destruction-layers`, the back of the board sits on the outside face it gives. A sill or lintel that sticks out past the board is notched round.

**Fixings.** These follow the fire service's sheet.

| Style | Used for | Fixing |
|---|---|---|
| `sheet` | Shops, campus and occupied homes, as in the Kitchener photograph | 75 mm screws every 100 mm round each sheet, 25 mm in from the edge |
| `sheet`, bottom edge 3.05 m or more above ground | Upper floors | Nails every 300 mm |
| `braced` | Vacant or burned buildings, and every door on the ground floor | Nails every 300 mm, and 38 × 89 mm braces the width of the board. Two on a window, a third from top and bottom. Three on a door, at one quarter, half and three quarters of its height. Two 9.5 mm bolts per brace, a third in from each end |
| `quick` | The first hours, put up by staff | White 4 mm plastic sheets, one per started 1.1 m of width, each turned 4 to 18° by hash and lapped at least 0.15 m. Tape at the corners |

`quick` follows the Waterloo photograph. A joint that does not fall on a frame bar gets a 19 × 64 mm strip outside.

**Finish.** Draw once per site from its hash, so boards match. Raw is 70%, white 20% and the wall's own colour 10% (chosen; the photographs support raw and white). A vacant building is never raw after day 2, as the by-law gives two business days. A sheet's grain, knots and stamp come from its own hash.

**Age.** Raw spruce goes from `#DDBD90` on day 0 to `#B9A07A` on day 14 and `#9A9184` on day 60, straight lines between (the first is sampled from the Kitchener photograph, the others are chosen). Screws rust from day 7, and paint gains streaks below them after day 14.

### Doors

The board covers the frame and the leaf stays closed behind it, locked for everyone and closed to resident routes. If the leaf is gone or hangs out past the wall face, the crew step `leaf-in`, which stores it inside, must finish first. A building's last working exit is refused with `last-exit` while people are inside.

### Caution tape

Tape is 76 mm wide, yellow with black 51 mm CAUTION, repeating every 400 mm (repeat chosen). It reads correctly from both sides.

A span joins two anchors 1.0 m above ground, at most 6.0 m apart. It sags 3% of its length, so 0.18 m at 6.0 m and 0.03 m at 1.0 m. It turns over once every 2 to 4 m by hash. Anchors are frame edges, posts, trees over 80 mm across, fence tubes and cones. A knot leaves two tails of 0.15 to 0.35 m. Heights, sag and limits are chosen.

Tape is no barrier. When a body pushes a span 0.25 m out of line, or crosses it in one step, it parts there within one step and takes no speed from the body. The two ends fall with 10 points each and sleep within 8 s. At most four broken spans move at once. Further ones drop straight to rest. A body lower than the span passes underneath. The player cannot crouch today. Wind never breaks it, but the tails flap above 6 m/s.

### Fence panels and sandbags

A panel is 1.83 m high and 2.90 m long, a 25 mm square frame with 4 mm wires at 50.8 and 101.6 mm. 1,800 lb for 45 sets is 18.1 kg for a panel with its foot and clip. A solid foot plate would weigh 36 kg, so draw the foot as an open frame of flat bar.

A run of n panels has n + 1 feet. Two clamps join neighbours, 0.30 and 1.55 m up. Each foot carries four bags of 12 kg, two on each side. The weight is that of road sign bags, and the number is chosen.

The wire covers `1 − (1 − 4/50.8)(1 − 4/101.6)` = 0.115 of the face, and the frame 0.237 m². So the wind sees 0.820 m² of 5.307 m². A panel with its foot falls when `0.6 × 0.820 × v² × 0.915` is more than `mass × 9.81 × 0.45`, where 0.45 m is half a foot's depth.

| Bags on its foot | Mass | Falls above |
|---:|---:|---:|
| 0 | 18.1 kg | 13.3 m/s |
| 2 | 42.1 kg | 20.3 m/s |
| 4 | 66.1 kg | 25.5 m/s |

The wind service never gives more than 25 m/s, so a fully bagged run stands. A cloth screen at 85% cover would bring it down at 10.9 m/s, so repair fences never carry one.

**Layout.** Run the front 1.5 m from the wall or 1.2 m from the edge of a hole in the ground (both chosen). It must reach 0.30 m past the damage at each end. Use `ceil(length / 2.90)` panels, centred. At each end one panel turns back to the wall, at 31.1° from 1.5 m out, and meets it 2.482 m further along. The 1.775 m campus pane needs a 2.375 m front, so one panel and two returns, four feet and 16 bags: 3 × 18.1 + 16 × 12 = 246.3 kg.

Leave at least 1.5 m of free walkway beside the fence (chosen). If there is no room, move the front to 1.0 m. If that also fails, report `no-room` and place tape. Never fence off a working door outside the site. Panels step with the ground, and a joint with more than 0.10 m between its two tubes' bottoms gets its own foot on each side.

**Strikes.** The panel, its feet and bags are separate bodies once released. A panel comes loose when the striking body's mass times closing speed reaches 600 kg·m/s (chosen). A 75 kg person at 5.8 m/s has 435, which only rattles it. A 1,480 kg car passes 600 at 0.41 m/s. A panel stays up while it has two loaded feet, or one loaded foot and one clamped neighbour, so a car that takes the middle of three leaves the outer two.

A standing panel is a fixed barrier, which would take a car's whole momentum without moving. So in `beforeStep`, sweep every body that could reach the limit along that step's path. If it will hit, swap the barrier for the loose panel first, so the two bodies share the contact.

Someone may lift a 12 kg bag away with both hands, and the panel then follows the table. Milestone 3 adds the `sandbag` item, 12,000 g, and its grip, since none exists today.

### Roof tarps

Tarps are blue woven plastic, silver-grey inside, 0.15 mm thick and 0.10 kg/m² (weight chosen between two listings at 0.06 and 0.12). Sizes are 2.44 × 3.05, 3.05 × 3.66, 3.66 × 4.88, 3.66 × 6.10, 4.88 × 6.10 and 6.10 × 9.14 m, the common sizes in feet.

- **Holes.** A hole at least 0.30 m wide both ways first gets 12.5 mm plywood on the roof deck, 152 mm past every edge. No roof stops a body today, so this plywood gets its own fixed box and carries a person. A smaller hole gets the tarp only, since no foot fits through.
- **Reach.** The tarp goes 1.219 m past the hole on both sides and below. If the hole's top edge is within 3.05 m of the ridge (chosen), the tarp crosses the ridge and goes 1.219 m down the other side. Otherwise it goes 1.219 m above, and its top edge slides under the shingle row there.
- **Strips.** 38 × 89 mm lumber along each edge, with the tarp turned once round it, which uses 0.254 m per edge. More strips run down the slope so that no gap exceeds 2.44 m. Screws are 450 mm apart. Middle strips never run across, so water does not pool.
- **Choice.** Subtract 0.508 m from each side for the turned edges, then take the smallest size that covers the need either way round. Spare length goes down the slope and spare width is shared.

At the test house, a hole 1.20 m wide and 0.80 m long has its top edge 2.20 m below the ridge. It needs 1.20 + 2 × 1.219 = 3.638 m by 1.219 + 2.20 + 0.80 + 1.219 = 5.438 m. A 3.66 × 6.10 m tarp leaves only 3.150 m of width. The 4.88 × 6.10 m one leaves 4.369 × 5.588 m, so it is chosen, with one middle strip and 0.150 m of spare length.

When even the largest is too small, lay up to four tarps per roof face from the lowest up, each upper one 1.219 m over the one below. Beyond that refuse with `too-large`, and fence the ground. On metal roofs, and roofs under 5°, hold the edges with 12 kg bags every 1.2 m instead of screws. On a roof over 45° refuse with `too-steep` and board the hole.

**Movement.** Between strips the sheet rises by `min(0.10, 0.00016 × v²)` metres, with v the wind at the tarp: 0.004 m at 5 m/s, 0.016 at 10 and 0.10 at 25. It beats at `0.4 × v / gap` times a second, 1.8 at 10 m/s over 2.18 m. Both are chosen, and only the drawn mesh moves. In rain the wetness layer gives it shine and it sags 0.03 m. Snow lies on it as on the roof.

**Age.** Up to 90 days it only fades, from `#1F5FA8` to `#5E88B5` (chosen). After 90 days the edges fray. From then on a gust of 18 m/s pulls the lowest corner loose, up to 1.2 m, and the cover reports `failing`.

### Road plates

Plates are 25 mm steel, 1.219 × 2.438 m at 583 kg or 1.524 × 3.048 m at 912 kg. Sidewalk plates are 13 mm, which halves those weights to 303 and 474 kg.

A plate reaches 0.30 m past the cut on all sides. The shorter side of the plate crosses the cut, so 1.219 m serves cuts up to 0.619 m and 1.524 m serves cuts up to 0.924 m. From there to 1.20 m the longer side crosses. Above 1.20 m refuse with `needs-design`. Within that rule, take the lowest total mass. A cut 0.60 m along the road and 2.40 m across it needs 1.20 × 3.00 m of cover. Two small plates weigh 1,166 kg and one large one 912 kg, so the large one wins. Neighbouring plates touch and are tack welded at the corners after three days.

The plates lie on the road, not set into it. Cold asphalt ramps run 0.30 m out from every edge, 12 times the thickness. Height above the road at distance d from the edge is `0.025 × (1 − d / 0.30)`. On a sidewalk the ramp is 0.156 m.

The bare steel is brown-black, worn bright in the wheel tracks, with a yellow band 0.10 m wide on the edges (chosen; Toronto paints the whole plate yellow).

Each wheel that lands on a plate sends `plateStruck` once per crossing with its speed and load. People and cars cannot move plates. After 96 hours the service reports `overLimit` once.

### Putting up and taking down

A plan is an ordered list of steps, each with pieces, a standing point, tools and a time. The crew owner plays a step and then calls `step`. If nobody can see the place, it may call `complete`.

| Step | Time, all chosen |
|---|---|
| Lift and hold a sheet | 15 s |
| Each screw, nail or bolt | 1.5 s, 1.0 s, 15 s |
| Cut and set a brace | 20 s |
| Tape span | 10 s |
| Fence panel with foot, each bag | 25 s, 6 s |
| Unfold and place a tarp, each strip | 60 s, 60 s |
| Lower a plate, ramps per plate | 120 s, 180 s |

A sheet w by h has `2 × ceil(w / 0.1) + 2 × ceil(h / 0.1)` screws. The campus pane has 26 + 38 = 64 and 16 + 38 = 54, so 15 + 96 and 15 + 81 seconds, 207 s in all. Removal is the same list backwards at half the time.

A piece appears only when its step ends. Until then the crew carries a held copy.

### The stand-in rule

`damage-repair-crews` has not been built. Until it is installed, this item runs one rule on broken exterior panes whose owner is `shell`, which covers every building family.

1. Two hours of game time after the last damage to the building, the plan is due (chosen from the same-day boarding in the news). The clock runs at real speed, so that means playing on or using the wait.
2. It goes up complete at the first moment the player is more than 120 m away, or the place has been out of view for 10 s and is more than 30 m away.
3. Five days after that, 120 hours, under the same viewing rule, the pane is repaired and the boards go in the same step. A broken pane has no points left to lose, so later hits on it do not move the date.

It never opens a repair job on a part that already has one. Installing the crew item switches it off, and existing covers stay.

### Being hit

Each sheet, brace set, panel and tarp has 100 condition points in the damage model. Sheets, strips and braces are `wood`, plastic sheets and tarps are `plastic`, and panels are `metal`. Wood takes the full dose, so five punches of 20 or four kicks of 30 free a sheet. The player has no kick today, so kicks are supplied contacts. At 50 points one corner lifts 15 mm. At 0 the sheet leaves its fixings as one body and the window behind it shows. On a braced board the brace set takes every hit until it is gone, so a sheet needs eight kicks (chosen).

A 1,480 kg car at 13.9 m/s gives only 69 points, and to one part. So when a body over 500 kg takes 20 points or more from a board, the screws shear on every sheet within 0.90 m of the contact (chosen, half a car's width). The next update sends those sheets their remaining points as `explicit` contacts, and hands the wall bay behind them the car's own contact.

A freed sheet is a loose body of its own weight that keeps its grain, screws and age. It starts with its back 2 mm outside the wall's collision, 0.055 m from the glass, because the solver refuses a new body more than 20 mm inside another. It stays until cleared or released to another owner.

## States and edge cases

- **States.** A cover is `planned`, `going-up`, `up`, `failing`, `coming-down` or `gone`. A piece is `waiting`, `fixed`, `loose` or `lost`.
- **Crew stops halfway.** Fixed pieces stay, the cover is `going-up`, and anyone the owner sends can resume it without doubling a piece.
- **The opening changes.** New damage to the wall or frame makes this item check each fixing line. A sheet with less than half its edge still backed comes loose.
- **The pane is already repaired.** Refuse with `intact`.
- **Somebody stands in the way.** Never place a piece through a person, animal, car or loose object. Hold the step and test again every second. Test a board's rectangle out to 0.40 m from the glass (chosen), since the wall keeps bodies away from the glass itself. Tape and the stand-in rule wait too.
- **Somebody is inside a boarded shop.** They leave another way, or `last-exit` refused the board.
- **Real repair finishes.** The owner's call and the removal happen in one update. If the damage model answers `occupied`, both wait.
- **Repair cancelled.** The board stays up without a job.
- **The window breaks from inside.** The room's own pane is a separate part with a `room` key. Breaking it changes neither the outside pane nor the board.
- **Building unloaded.** The record stays. On return it is matched by the opening's corners within 0.05 m, which win over the key. If nothing matches, keep the record, draw nothing and report `lost-opening` once.
- **Level of detail swaps the building.** The near version is drawn within 114 m and kept to 137 m, and far versions may have no panes. So the record keeps the corners from when the damage was read, and draws the board from those.
- **Save.** Each placed step, break, theft of a bag and removal is saved. Loading twice gives one cover. A crash loses at most the last step. The file holds 1,024 covers (chosen, about 250 KB at 240 bytes each). All items share one `localStorage`, so measure the space left first. The next cover is refused with `full`, and nothing old is dropped.
- **Skipped time.** Age, over-limit notes and the stand-in rule follow game time, so skipping five days equals waiting.
- **Asset fails to load.** Collision and records go on. Draw a plain board or panel of the right size, report it, and retry on the next approach.
- **A dependency refuses a body.** Leave the piece fixed, report why and retry each second, at most 10 times. Then remove it out of view.
- **Snow.** Snow lies on every piece. A plough strike counts as a wheel strike.
- **Water.** A plan with any point in water is refused with `water`.
- **Fire.** Wood and plastic burn under the damage model's fire dose, and its char flag is drawn black. Steel and bags remain.
- **Climbing.** A tarp over plywood can be walked on, with 38 mm strips as steps. `fence-climbing` owns the fence. A brace is no foothold.
- **Residents.** Navigation routes test `outdoor` barriers and plan again, so they go round fences. Tape is no barrier. Until the crowd owner reads `areas`, people break the line as the player does.

## Interfaces

### Files

Code goes in `src/things/temporary-repair-props/`, tools in `tools/things/temporary-repair-props/`, exports in `public/assets/things/temporary-repair-props/`, and tests in `tests/temporary-repair-props.test.mjs`. A Blender script rebuilds every GLB. A cut piece moves the edge points of a full-size copy, with texture coordinates in metres so the grain keeps its scale.

Milestone 1 requires `asset-pipeline`, `material-library`, `physics-and-ragdoll`, `damage-model`, `game-clock`, `save-state`, `world-streaming`, `level-of-detail` and `audio-system`. `breakage-and-debris` has no code yet and must be finished first. Milestone 2 adds `exterior-door-family`, `door-handling` and `navigation`. Milestone 3 adds `wind-field`, `perception`, `inventory-and-ownership` and `held-props-and-grips`. Milestone 4 adds `surface-weather-layer`. Never list an ID that has not shipped: like an error in `setup`, that stops every feature and the map. Catch every error in `setup` and `update`. A failed streaming `stage` returns an empty batch and never throws.

### Service

`ctx.get('temporary-repair-props')` offers:

- `suggest(damage)` returns the kinds in the table above.
- `plan(kind, opening, options)` is pure. It returns `{pieces, steps, seconds, stock, notes}` or a named refusal. `stock` counts sheets, braces, bags and kilograms for the crew's van and bill.
- `open(site)` starts a site with owner, incident, city and level. `put(site, plan, request)` returns a cover ID. The same request twice returns the same ID.
- `step(cover, n)`, `complete(cover)`, `takeDown(cover, receipt)`.
- `finish(cover, repair)` calls the owner's repair and removes the cover in one step.
- `read(id)`, `forPart(key)`, `query(bounds, level)` and `areas(bounds, level)` return frozen copies.
- `release(piece, receipt)` gives a loose piece to another owner once.
- `held(kind)` gives the crew a sheet, bag, roll, panel or folded tarp to carry, with grip points.
- `source(kind, reader)` registers who describes openings, roof faces or road cuts.
- `observe(fn)` sends `placed`, `pieceLoose`, `tapeCut`, `plateStruck`, `failing`, `overLimit`, `removed` and `refused`, once each, after the change is complete. A listener that throws is reported and skipped.

Refusals are `too-small`, `too-large`, `too-steep`, `needs-design`, `obstructed`, `no-room`, `last-exit`, `intact`, `water`, `full`, `stale` and `unknown-kind`, which any call gives for a kind it does not know.

### What it uses

- **Openings today.** [world.ts](../../src/things/damage-model/world.ts) registers every exterior pane of a near building as a breakable part, `shell:<block>/0/pane/<n>`, but a broken one still looks whole. Read the panes with `exterior` and `windows` from [panes.ts](../../src/things/audio-system/panes.ts) while the building is near. `building-destruction-layers` will make the hole. Until it ships, a lost board uncovers glass that looks whole.
- **Hits.** Today a hit on a window reaches the wall, whose collision runs across it 0.053 m in front of the glass. In a Node trace 406 of 410 low shop panes met the wall first, so a punch costs the masonry 5 points and the pane none. Both `solidStrike` in [connections.ts](../../src/connections.ts) and [impacts.ts](../../src/things/damage-model/impacts.ts) ask `model.surface`, which falls back to the public `model.locate`. Milestone 1 wraps `locate`. When the old function answers a `walls` or `headers` part and the point lies over an opening of that building, up to 0.12 m outside the glass, answer its unbroken pane, or else the wall. Milestone 2 answers the brace set or sheet first, also for this item's own barriers. On cleanup put the old function back if the wrapper is still in place. One punch, 20 × 5, then breaks a pane, and costs a bare hand 5 health.
- **Openings later.** `building-destruction-layers` has no code. When it ships, use its `openings(id, level)`, `onWall` and cover IDs, and have its clearance ignore a cover removed in the same step. `breakage-and-debris` reports replaced parts through `stageChanged` and `cleared`.
- **Repair jobs.** Call `bindOwner('temporary-repair-props')` first. Then use `beginRepair`, `advanceRepair` with `covered` and later `working`, and `finishRepair` with `amount` 100 and `replacement` and `clear` true. `authorizedBy` must equal the part's owner. Each call needs a new receipt, the serial from `next` and the part's revision read just before, because every commit raises it. Send one window per batch, since one stale row rejects them all. A finished or cancelled job ID cannot be booked again.
- **Queues.** The damage model refuses calls while it delivers events, the game clock throws, and a slow listener slows every hit. So listeners here only queue work for the next update.
- **Clearance.** An exterior pane counts as occupied if a loose, solid, actor or car body lies within 5 mm of it, or the player or a resident in `people.selected` within 0.295 m. Boards are barriers, not bodies, so they never block their own repair.
- **Fixed collision.** Put barriers for boards and panels in a private `Bounds` and add it to `physics.outdoor` with a release function written like the private `walls` helper in [local.ts](../../src/things/world-streaming/local.ts). `Bounds` has no remove call, and the solver ignores the `breached` flag. A board lies inside the wall's collision, so its own barrier only matters once that bay is breached. Never set `placement`, since the damage model would register the barrier as wooden furniture.
- **Seeing through a fence.** Perception treats every outdoor barrier over 1 m as a `wall` that passes no light. The chain-link spec adds a `mesh` layer with its own cover to `materials` in [senses.ts](../../src/things/perception/senses.ts), which has none today. Use it, or add the same one if this item ships first, with cover 0.115.
- **Loose pieces.** Give each breakable piece to `breakage-and-debris` with `register`. It owns the stages, the release and the limit of 64 moving bodies. A sheet is one box of its true weight and material `hard`.
- **Road height.** Cars read `Plan.floor` and walkers `Physics.height`, which ends in the same call. Wrap `Plan.floor` once so a small grid lookup adds the plate's height. [road.ts](../../src/things/physics-and-ragdoll/road.ts) then finds the ramps' slope by itself. Loose bodies rest on terrain triangles, so add a fixed box per plate that accepts `solid`, `thrown` and `actor`, and not `car`. A changed floor also makes `liveWorld` in [world.ts](../../src/things/physics-and-ragdoll/world.ts) add 2 m triangles, `plan/<i>/<j>/0` and `/1`, that slope past the plate. Mask both with `replaceWorld` in every 2 m cell whose centre is raised, before registering the box, or the box is refused as an overlap. Masking one ID twice throws, so count its users. Measure how often `Plan.floor` is called first.
- **Doors.** Shop and campus doors in play belong to `door-handling`. `exterior-door-family` has only test doors today. Take the size from the building's `panels` and the leaf from `read(key)`, which answers only within about 5 m of the player. No leaf can be missing today, so test that row with a fixture.
- **Locking.** `access` in [district.ts](../../src/things/door-handling/district.ts) holds one hidden policy, which a second call silently replaces. Nothing calls it yet. Milestone 2 makes it ask a list, where the first answer wins. Answer `{locked: true, reason: 'locked', revision}`, and trying the door rattles it and shows `Locked`. A door's navigation gate exists only while the player is near, and `registerGate` refuses a second owner. So milestone 2 also adds `closeGate(owner, id)` to `navigation`, which routes check beside the gates.
- **Last exit.** Count the building's unboarded `doors`, the player and `people.selected`. The game knows of nobody else inside.
- **Sound.** Register a boarded opening with `surface` as `wall`. Every call rebuilds the list, so do this only for loaded covers. Use licensed recordings for a screw gun, sheet drop, panel rattle, tarp flap and tape snap. The plate knock belongs to `vehicle-audio`, which has no code yet, so play a recorded knock here until it takes `plateStruck`.
- **Roofs.** `roof-kit` has no code. When it ships, use its `roofSurface`. Until then join the drawn building's roof triangles within 1° and 0.02 m of one plane, and accept a hole only from a fixture.
- **Road cuts.** No code makes one. The reader accepts a rectangle, depth, owner and road class.

### Conflicts

The damage owner decides whether something is broken. The crew owner decides who, when and at what cost. This item decides what fits. The first request holds an opening, and a second owner gets `stale` with the current cover. A real repair beats a cover, and a cover beats a poster. New damage beats a repair in progress on any part that still has points.

### Who builds on this

`damage-repair-crews` is the only item that lists this one. It calls `suggest`, `plan`, `put`, `step`, `held` and `finish`, and reads `stock`.

Others may use the hooks: `fire-response` for whole fronts, `water-main-breaks` and `road-wear-and-repair` for cuts, `windstorm-damage` for roof holes, `property-condition-and-wear` for neglected houses, `poster-surfaces-and-flyers` for sheets as surfaces, `construction-barriers-and-hoarding` for the panel mesh and `road-work-zones` for the plate.

Leave the Lester Street kitchen fire in [repairs.ts](../../src/repairs.ts) and the Mathematics 4 fences in [construction.ts](../../src/construction.ts) alone.

## Coverage

No cover is placed permanently: coverage means that anything breakable can be covered. I counted with Node on 24 December 2026.

| Source today | Buildings | Exterior panes, joined into windows |
|---|---:|---:|
| Campus | 161 | 19,289 |
| Shops | 126 | 518 |
| Houses, where only door and garage glass counts | 1,474 | 1,801 |
| Midrises | 18 | 2,179 |
| All families | 2,210 of 2,391 | 36,847 |

There are also 404 shop and campus doorways. Of 36,703 windows made of one flat pane, 7,876 need one sheet by a plain column and row count, 17,634 two, and 2,011 nine or more. 9,855 have a sill below 3.05 m. The widest pane is 92 m and the tallest 28 m, hence the 12 sheet limit and the block rule.

Ordinary house windows are painted textures and cannot break until their owner gives them openings. The map holds no Kitchener buildings yet. Those use the same readers as their pages arrive.

The last milestone runs `plan` over every window, doorway and roof face on the map. It writes a complete table by city and family with planned, partial and refused counts and a reason for each refusal. Any refusal except `too-small`, `obstructed` or `too-steep` is an error to fix. Also plan a 0.60 by 2.40 m test cut on every road class.

## Art direction

Render each piece beside the approved `campus-bench`.

- **Plywood.** Spruce face with long pale grain, brown knots and a smudged stamp near one corner. The edge shows five thin layers. Screw heads sit slightly below the face with a crushed ring. Edges are rough and up to 3 mm out of parallel.
- **Quick sheets.** Dull white ribbed plastic, bowed 10 to 30 mm, with silver tape.
- **Braces.** Lumber with rounded corners, bolt heads on washers, and paler cut ends.
- **Tape.** Thin, half see-through against the sun, with stretch marks near knots.
- **Panels.** Galvanized or dark green, half of sites each (chosen). Vertical wires welded over level ones, dented tubes, and mud in the lowest 0.2 m.
- **Bags.** Woven orange or white plastic, two thirds full, sagging over the bar.
- **Tarp.** A visible weave at arm's length, fold lines in a 1.2 m grid that soften over 14 days, and brass eyelets every 0.9 m on turned hems.
- **Plate.** Raised diamond pattern, lifting holes at two corners, rust in the low parts, black ramps with crumbs at the toe.

Use the `wood`, `plastics`, `metals`, `fabric` and `asphalt` families, and register finishes for plywood, tarp, tape and plate. Wear follows the library: 20% clean, 65% used, 15% worn.

| Piece | Full, middle, low triangles |
|---|---|
| Sheet | 44 / 12 / 12 |
| Brace or strip | 44 / 12 / 12 |
| Bolt | 48 / 0 / 0 |
| Fence panel | 760 / 220 / 60 |
| Foot, one bag | 160 / 60 / 12, 300 / 96 / 24 |
| Tape span of 6 m | 96 / 24 / 12 |
| Tarp 4.88 × 6.10 m with 5 strips | 1,660 / 480 / 60 |
| Plate with ramps | 364 / 120 / 40 |

A fence bay is a panel, a foot and four bags: 760 + 160 + 1,200 = 2,120 triangles.

The hardest desktop view is a burned block: 30 sheets, 20 braces with 40 bolts, 12 fence bays, two tarps, six tape spans and four plates. That is 1,320 + 880 + 1,920 + 25,440 + 3,320 + 576 + 1,456 = 34,912 triangles. With shadows it is 69,824, below the 100,000 first share. Pieces batch as wood, plastic, bolts, panels, feet, bags, tarps and tape, and plates. That is 8 colour and 7 shadow draws, 15 in all, below 32.

The hardest touch view is 20 sheets, 6 bays, one tarp, three tape spans and two plates: 880 + 12,720 + 1,660 + 288 + 728 = 16,276 triangles, 32,552 with shadows, below 50,000. It uses 7 + 7 = 14 draws, below 16.

Textures are one 1,024 px set of three maps for the plywood face and one 512 px set for everything else. Compressed that is 4.19 + 1.05 = 5.24 MB. Uncompressed it is 16.8 + 4.2 = 21.0 MB, inside the desktop share of 33.6 MB. The touch share is 16.8 MB, so there the plywood set is 512 px, for 8.4 MB.

Draw the full level until the last milestone proves the lower ones.

## Milestones

```json
[
  {
    "title": "Break a shop window and find it boarded",
    "goal": "Let a hit on a window reach its glass, fit plywood and quick sheets to real panes, put them up by steps and by the stand-in rule, save them, and remove them with the real repair."
  },
  {
    "title": "Boarded doors, braces, and boards that come off",
    "goal": "Board and lock doorways, add braces, paint and ageing, and make every sheet take damage, come loose at its true weight and respond to cars and changed walls."
  },
  {
    "title": "Caution tape and wire fence on sandbags",
    "goal": "String tape that sags and snaps, and lay out see-through fence panels that stand by their ballast, fall by the wind table and lose only the panel a car hits."
  },
  {
    "title": "Blue tarps on damaged roofs",
    "goal": "Choose and lay a tarp over a roof hole with plywood and wrapped strips, move it with wind, and handle rain, snow, flat and metal roofs and old age."
  },
  {
    "title": "Steel plates over road cuts",
    "goal": "Plan plates by the Region's rules, lay them with asphalt ramps that walkers and cars ride over, and report wheel strikes and the four-day limit."
  },
  {
    "title": "Every opening in both cities, crew hand-over and cost",
    "goal": "Plan every window, door and roof with a reason for each refusal, and prove the crew hand-over with a scripted owner, reduced detail, streaming and cost."
  }
]
```

## Acceptance checks

### Setup for every check

Nothing here is built, so no check has been run. In the map data, read with Node, the standing points are dry and clear and see their targets. Nobody has seen them in the game. If something hides a target, move the camera along the same line and record it.

Milestone 1 supplies `node tools/things/temporary-repair-props/check.mjs --case N --out DIR`, a `registerCapture` adapter, and the local-only handle `walk.repairPropsQA` with `stage`, `breakPart`, `step`, `hit`, `hours`, `read`, `stats`, `fault`, `restart` and `reset`. Milestone 2 adds `strike`, milestone 3 `wind`, milestone 4 `roofHole`, milestone 5 `cut` and `drive`, and milestone 6 `forceLevel` and `stress`. All call production code with an isolated save.

Use Chrome at 1280 × 720, pixel ratio 1, 56° vertical view, `?qa`, and the case fields `seed` 17, `sky` Clear and `when` `2026-10-06T13:00:00-04:00`, with no wind. The focal length is 360 / tan 28° = 677 pixels. Wait for `walk.things.ready`, `body.ready`, `temporary-repair-props/ready` and `walk.materialQA.settled()`. Time starts at 0 s after that. The harness pins the game clock. `hours` calls its `skip` with this item as owner and a new ID each time. That sets it running, so read due times from the clock. Hold other people and traffic. A capture case cannot reload, so the driver does, as [damage-model's](../../tools/things/damage-model/check.mjs) does. A reload loses fixtures, so prepare them again before comparing the save. `wind` replaces only this item's reading.

`strike` sends a box the size of the saloon's chassis, 1,480 kg, material `road`, 0.16 m above ground.

Poses give east, south, yaw and pitch. Forward is (−sin yaw, −cos yaw). Fixed cameras give east, up and south.

- **Z**, a shop front in the University Shops plaza, block 39606003: (424.575, −226.184, 0.4620, 0.06), ground 9.820 m, 5 m from the front. Pane 0 runs from (419.2842, −229.1349) to (423.2159, −231.0927), pane 1 from (424.1657, −231.5657) to (425.4089, −232.1847), both from 10.274 to 12.670 m up. The door between them is 1.061 by 2.284 m. Close pose **ZD**: (425.004, −228.691, 0.4620, 0), ground 10.032 m. Wide camera: (427.695, 12.085, −219.918) towards (422.347, 11.4, −230.660).
- **S**, South Campus Hall, block 43250637, pane 248: (98.999, 81.386, −1.1145, 0.12), ground 7.990 m, 4 m from the pane, whose centre is (102.590, 10.099, 79.624). Straight camera **SQ**: (98.999, 10.099, 81.386) towards that centre. Wide camera: (90.022, 11.799, 85.793) towards (102.590, 9.9, 79.624).
- **H**, a house with a red roof, block 222365343: (−243.36, 556.05, −0.6246, 0.25), ground 4.761 m. The front roof face rises from 7.80 to 10.27 m, 6.529 m along the slope. The test hole's centre is 2.60 m below the ridge at (−237.712, 9.286, 548.239). Across the street, **HF**: (−250.5, 565.5, −0.6376, 0.12), ground 4.485 m, 21.5 m away. Wide camera: (−260, 27, 566) towards (−236.3, 7, 546.29).
- **P**, a level sports field: (588.2, 172.3, 0, 0), feet −2.136 m, as in `walk.bodyLab`. No barrier stands within 16 m, and a 12 m square falls 0.24 m from corner to corner.
- **T**, Frank Tompa Drive, 10.25 m wide with no resident lane. Station s runs from (−781.30, −675.74) along (0.902445, −0.430806). Offset o is positive along (0.430806, 0.902445). The plate's centre is station 40, offset 2.56: (−744.099, −690.662), ground 15.343 m. The player pose is 4 m back at (−747.709, −688.939, −1.1254, −0.30), ground 15.321 m. Wide camera: (−783.37, 25.4, −684.72) towards (−732.09, 15.5, −698.01).

### Boards

1. Milestone 1. At Z hold W to the front and punch once at pane 0. The pane reads 0 and the wall bay stays at 100. Today it leaves 100 and 95. Break pane 1 with `breakPart` and call `complete`. Pane 0 carries four sheets 1.219, 1.219, 1.219 and 0.810 m wide, 4.467 m together. Pane 1 carries two of 0.732 m. All are 2.438 m high, from 10.253 to 12.691 m, each within 2 mm. No sheet overlaps the door, the glass over it or the next shop, block 39606004. Screws stand 100 mm apart. Capture Z and the wide view. Every sheet's grain differs, and all six share one finish.

2. Milestone 1. At S break pane 248 and place the board. In SQ, 4.0 m from the pane, the cover is 1.925 × 677 / 3.98 = 327 pixels wide and 1.856 × 677 / 3.98 = 316 high, within 3. Seen along the wall, the back face is at least 12 mm from the glass, no frame corner shows through, and no gap exceeds 5 mm. From S hold W. The board's face is 0.0245 m from the pane, inside the wall's 0.053 m, so the wall still stops the body, 0.053 + 0.29 = 0.343 m from the pane, after 3.657 m. That takes 0.30 s over the first 0.29 m and 3.367 / 1.93 = 1.74 s more, so 2.04 s, within 0.10 s.

3. Milestone 1. Play the steps at S with `step`. One 1.219 m sheet appears after 111 s of work and the second after 207 s. Stop after the first and `restart`: one sheet and state `going-up`. Resume: two sheets. Stand against the front in the sheet's place before a step: the step holds, and finishes within 1 s of the player leaving.

4. Milestone 1. The stand-in rule at S. Break the pane at 13:00 and go 130 m away at yaw 3.491 to (143.46, 203.55), 130.5 m from the pane. At 14:59 there is no cover. At 15:00 there is one. Repeat while facing the window at S: none appears at 15:00 or 15:10. Walk 31 m at the same yaw to (109.60, 110.52), 31.7 m from the pane: it appears 10 s later. Then use `hours` to 119 h after placing: the board is up and the part is `covered`. At 120 h, with the player away, the part reads 100, the board is gone and no barrier remains, all in one update. Repeat with a `driven` test body moved into the pane by the solver's `drive` just before 120 h, since the wall keeps people out: both stay until it leaves.

5. Milestone 1. Edge sizes. Plan openings of 0.099, 0.10, 1.069 and 1.071 m wide by 2.0 m high with free sides. Expect `too-small`, one sheet, one sheet and two sheets of 0.6105 m. Break pane 38 of the Quantum-Nano Centre, block 182091547, 39.964 by 10.814 m, with a supplied hit at its centre (−184.08, 16.37, −164.44): exactly six sheets, 3.657 by 4.876 m, centred on the hit and marked `partial`. Place `quick` at S: ceil(1.925 / 1.1) = 2 white sheets, each turned 4 to 18°. Fill the save to 1,024 covers: the next is refused with `full` and the count stays 1,024. Fail the asset: a plain board of the same size is drawn and its barrier exists. Ask for kind `shutter`: `unknown-kind`.

6. Milestone 2. At ZD board the doorway. One sheet 1.061 m wide covers the frame, with three braces centred at 0.25, 0.50 and 0.75 of its height and six bolt heads. Trying the door shows `Locked` and it stays shut. A test policy added to `access` for another door still answers. With the player 60 m away, a navigation request into the shop finds no route through gate `door:39606003:0`. Capture ZD, Z and the wide view. Ask for the board while the player is inside, since this is the shop's only door: `last-exit`. Report a leaf lying outside through a fixture reader: `leaf-in` comes first.

7. Milestone 2. At S supply contacts to the 1.219 m sheet. Four kicks of 30 leave 70, 40, 10 and 0 points. After the third a corner stands 15 mm off. On the fourth the sheet becomes one body of 1.219 × 1.856 × 5.34 = 12.1 kg within 0.1, 0.055 m from the glass, and the other stays at 100. The sheet rests within 8 s and no corner sinks more than 5 mm into the ground. Then hold W to the wall and punch five times, for the same result with the wall bay still at 100. With two braces, eight kicks are needed. Go 300 m away, `restart` and return: the sheet lies where it was within 5 mm.

8. Milestone 2. Use `strike` from Z straight at the front at 13.9 m/s. It meets the front 0.97 m from pane 0's right end. The dose is 13.9 × √(1,480 / 60) = 69 points. The two sheets within 0.90 m come loose, and the other two stay. The wall bay loses 69 / 4 = 17 points, as without boards. Remove half of the frame behind one sheet with `fault`: that sheet falls and its neighbours stay. Show raw plywood in one view at day 0, 14 and 60: the mean face colour in flat grey light is `#DDBD90`, `#B9A07A` and `#9A9184`, within 6 of 255 per channel. A vacant building shows no raw board after 48 h.

### Tape and fence

9. Milestone 3. At P string a 6.0 m and a 1.0 m span between fixture posts. Lowest points are 0.82 and 0.97 m above ground, within 0.01. At 4 m a CAUTION letter is 677 × 0.051 / 4 = 8.6 pixels high and reads correctly from both sides. Walk through the 6 m span: it parts there within one step after 0.25 m of push, the player's speed changes by at most 0.01 m/s, `tapeCut` fires once, and both ends rest within 8 s. Pass a 0.60 m sphere under a third span: it stays whole. Cut six at once: four move and two are already at rest.

10. Milestone 3. At S place the fence. One front panel stands 1.5 m from the wall, two returns meet the wall 2.482 m beyond its ends at 31.1°, and there are 4 feet and 16 bags. The pane is plainly visible through the wire. Hold W: the body meets the panel after 4 − 1.5 − 0.0125 − 0.29 = 2.198 m, at 0.30 + 1.908 / 1.93 = 1.29 s, within 0.10 s. The panel does not move. A watcher 2.5 m outside sees a person moving inside, through the `mesh` layer that this or the chain-link item adds. Capture S and its wide view. Ask at Z for a fence that would close the next shop's door, 9.353 m along the front: `no-room`, and tape instead.

11. Milestone 3. At P stand one free bagged panel and use `wind` across it for 3 s each. With four bags it stands at 25 m/s and falls at 26, with two at 19.5 and 21.5, and with none at 12.5 and 14. The computed limits are 25.5, 20.3 and 13.3. Lift the bags off by carrying them, not with `fault`, in one run.

12. Milestone 3. At P place three straight panels, 8.70 m, 4 m ahead of the player. Strike the middle one at its centre at 13.9 m/s. The swap happens before contact, so no impact names the fixed barrier. It alone comes loose. The outer two keep two loaded feet each and stand. Total momentum along the road is 1,480 × 13.9 = 20,572 N·s before and after the contact, within 0.1%, or 13.73 m/s if the two move together. Walk through the gap. A supplied 75 kg contact at 5.8 m/s, 435 kg·m/s, frees nothing. `restart`: same gap, same panel on the ground.

### Tarps

13. Milestone 4. At H make the test hole, 1.20 m wide and 0.80 m along the slope, and place the tarp. The service picks 4.88 × 6.10 m, finished 4.369 × 5.588 m within 0.02. Its lower edge is 4.369 m down from the ridge, at (−238.672, 8.617, 549.566). It crosses the ridge by 1.219 m. There are five strips, one in the middle, and the plywood underneath is 1.504 × 1.104 m. Capture H, HF and the wide view. Every strip lies within 0.03 m of the roof. Drop a 75 kg body from 1 m onto the hole's centre: it comes to rest on the plywood's own box.

14. Milestone 4. With `wind` at 0, 5, 10 and 25 m/s the greatest lift between strips is 0, 0.004, 0.016 and 0.10 m, within 0.003, and 0 at a strip. At 10 m/s it beats 1.8 times a second within 0.1. In Rain the tarp shines. Under 0.05 m of snow it is hidden like the roof. At day 89 a gust of 25 m/s does nothing. At day 91, 17 m/s does nothing and 18 m/s frees one lower corner by at most 1.2 m and sends `failing` once.

15. Milestone 4. Edge plans on fixture roofs. A hole whose top is 3.05 m from the ridge crosses it, and at 3.06 m the top edge goes under a shingle row. A 0.29 m hole gets no plywood and a 0.30 m one does. A 4° roof and a metal roof get bags 1.2 m apart and no screws. 45° is accepted and 46° gives `too-steep`. A 9 m hole gets several tarps, each upper one 1.219 m over the lower. One needing five gives `too-large`.

### Plates

16. Milestone 5. At T make a cut of 0.60 m along the road and 2.40 m across, and place plates. One plate of 1.524 × 3.048 m lies with its short side along the road, from offset 1.036 to 4.084. Height above the old road is 0.025 m at the centre, 0.0125 at station 40.912 and 0 at 41.07, within 0.001. Capture T and the wide view. Walk across: the feet follow the ramp without a jump over 0.005 m in one update. A ball dropped on it rests on steel, and one dropped 1 m past the ramp rests on the old road. After removal every height equals the first reading.

17. Milestone 5. Drive the player's car along offset 2.56 at 13.9 m/s. Four `plateStruck` events arrive, two for the front wheels and two for the rear, 2.72 / 13.9 = 0.196 s apart within one update. The plate does not move, no wheel sinks more than 0.005 m, and the car holds its line. Repeat at 5.56 m/s: 0.489 s. At 95 h there is no note, and at 97 h one `overLimit` was sent at 96 h. Cuts of 0.619, 0.620, 0.924 and 1.20 m by 0.60 m take a crossing side of 1.219, 1.524, 1.524 and 2.438 m. 1.21 m is refused with `needs-design`. Ask for a plate in the lake: `water`.

### Whole city

18. Milestone 6. Run the plan audit. Its window total is 36,847 and its doorway total 404 for today's map, or every difference is listed by building and reason. Each entry is planned, partial or refused. Capture one accepted board from each building family at 4 and 16 m, at noon and at 21:00. At night no room light shines through a board.

19. Milestone 6. A scripted crew owner fixes Z from start to finish through the public calls alone: `suggest`, `plan`, `put`, each `step`, five days, `finish`. The stand-in rule does nothing meanwhile. Remove that owner halfway and the boards stay. `stock` for pane 0 is four sheets cut from four, 4.467 × 2.438 × 5.34 = 58.2 kg within 0.2. Make a listener throw: the next still hears the event. Cancel the job: the boards stay and belong to no job.

20. Milestone 6. Travel from Z to T and back ten times with a cover of every kind at S, H and T. Barriers, bodies, listeners, sound surfaces and draws return to the first counts. Hold a page's load until its cover was removed elsewhere: no board returns. Swap the building's near and far versions: the board stays on its window.

21. Milestone 6. Reduced detail. From Z, S, H and T, and from 30, 60 and 120 m along the same lines, compare the automatic view with forced full detail. Outlines are identical and each colour channel differs by at most 1 of 255. Repeat at 21:00 and in Rain. Fence cover stays within 0.005 of 0.115 at each distance, and changes by less than 0.002 between frames over 120 frames of a 0.5 m/s sideways move. A level that fails is not used.

22. Milestone 6. Performance. With `stress` build the hardest desktop view, then the hardest touch view at 844 × 390. Follow the [performance budget](performance-budget.md) with three runs and a control without this item. Limits are 32 draws, 100,000 triangles and 33,554,432 bytes of textures on desktop, and 16, 50,000 and 16,777,216 on touch. The item adds at most 1 ms a frame on desktop and 2 ms on touch at the 95th percentile, and planning a 12 sheet cover takes under 2 ms. These times are targets and have not been measured.

Run `npm test` at every milestone, and the tests inside `src/things/damage-model` and `src/things/door-handling`, which it leaves out.

## Out of scope

- `damage-repair-crews` owns reports, bookings, people, tools, prices and dates. `damage-model` owns the damage and `building-destruction-layers` its look.
- `roof-kit` owns roofs, holes and their final repair. Interior owners decide leaks.
- `construction-barriers-and-hoarding` owns fences on block feet, screens, hoarding and concrete barriers. `event-barricades` owns police tape, sawhorses and crowd barricades.
- `traffic-cones-and-drums` owns cones. `construction-signs-and-flaggers` owns the bump and speed signs beside a plate, TC-15 and TC-36. Show the plate without them until it has them.
- `road-work-zones`, `water-main-breaks` and `road-wear-and-repair` own the cut, the trench below, lane closures and the asphalt patch.
- `wrecks-and-debris-cleanup` clears loose pieces, and `poster-surfaces-and-flyers` decides what is posted on plywood.
- Flood sandbag walls, scaffolds, shoring posts and printed heritage window covers are not built.
