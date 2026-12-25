# Sitting, leaning and lying on any surface

## Summary

Every person in the game, including the player, can rest on the real surface in front of them. The item delivers 47 poses for seats, steps, ledges, grass, vehicles, walls, railings and counters, with the movements into, between and out of them. One service, `rest`, takes a surface description and returns a pose fitted to its height, depth and back, or the reason none fits. It replaces the single pose for a 0.461 m seat and the instant jump onto it. Other items decide who rests, where and when.

## References

No footage was timed here. Frame counts come from the spec named beside them. For "search summary" pages only the search engine's summary was read.

|Source|Date|What to take|
|---|---|---|
| [Animal Crossing bench](https://media1.tenor.com/m/-k4qPEPgxV4AAAAC/acnh-apollo.gif), 20 fps | 3 February 2023 | Counted in [furniture-interactions](furniture-interactions.md): turn at frame 14 (0.70 s), contact at 19 (0.95 s), settled by 23 (1.15 s). The neighbour leans from 16 to 23. |
| [GTA V couch](https://media1.tenor.com/m/sXYWWNPgv64AAAAC/gta-couch.gif), 20 fps | 19 March 2023 | In furniture-interactions: two people on one sofa hold different relaxed poses. |
| [The Sims bed](https://media1.tenor.com/m/AQnrl_AMmAAAAAAC/the-sims-sleep.gif), 16⅔ fps | 26 January 2018 | Counted in furniture-interactions: the body settles from frame 14 to 25. Take the 660 ms recline. |
| [Rising from two types of chairs](http://users.wfu.edu/marshap/MattErin.htm) | Class of 2002 | Students rose from a 0.54 m chair in 1.23 s. |
| [Sit-to-stand with a shoe sensor](https://arxiv.org/pdf/2604.00175) | 2026 | Sixteen adults with a mean age of 76.84 took 1.52 s on average. |
| [Sit-to-stand in healthy young adults](https://www.researchgate.net/publication/352155702_Kinematic_analysis_of_the_human_body_during_sit-to-stand_in_healthy_young_adults) | 2021, search summary | Leaning, transfer and extension take 28%, 18% and 54% of a rise. |
| [Phone use and postures on public transport](https://pmc.ncbi.nlm.nih.gov/articles/PMC4735449/) | 2016, search summary | On the Taipei metro 58% of seated phone users had the trunk on the backrest and both feet down. |
| [Auto seat design recommendations](https://mreed.umtri.umich.edu/mreed/pubs/Reed%20Seating%20Literature%20Review%202000.pdf) | 2000, search summary | A torso angle of 23° (0.401 rad) is the usual design setting. |
| [Whyte, The Social Life of Small Urban Spaces](https://www.scribd.com/document/328108497/William-H-Whyte-The-Social-Life-of-Small-Urban-Spaces-Project-for-Public-Spaces-Inc-2001) | 1980, search summary | People sit on almost anything 1 to 3 feet high (0.305 to 0.914 m). |
| [Ontario handrail and guard heights](https://northlevel.io/handrail-height-ontario) | Undated, read December 2026, search summary | Guards are at least 1,070 mm, or 900 mm in homes. Handrails are 865 to 1,070 mm. |
| [Stool dimensions guide](https://www.stoolguide.com/stool-dimensions) | Undated, read December 2026, search summary | Foot rails are 17 to 19 inches below the seat, for a stool with no stated rail. |

The game's own data was read on 23 December 2026. The joint positions in `student.glb`, `pedestrian.glb`, `reader.glb` and `scholar.glb` are identical.

## Player experience

On the Arts Quad four people share two benches and no two sit alike. Once `smart-object-actions` sends people to seats, a woman walks up, turns, lowers herself and settles back. When she leaves, her weight comes over her feet before she rises.

I press E at a bench and my student turns and sits in under half a second. If I push the stick he gets up at once. If I push it before he touches the seat he keeps walking.

People also rest on the Coutts steps, the limestone blocks, the boardwalk rail and the lawn. On the bus two strangers sit side by side without merging. Cloth rustles when somebody sits, and a wooden bench creaks once under me.

A good version looks like weight on a surface. A bad version shows gaps or overlap, sliding feet, identical neighbours or a floating forearm.

## Behaviour and numbers

### Units, frame and body measurements

Use metres, radians and simulation milliseconds. A heading `h` faces `−(sin h, cos h)`, as in the current code. Trunk pitch is positive forward from vertical, thigh pitch when the knee is above the hip and shin angle when the foot is ahead of the knee.

Read lengths from `description.lengths`, never from constants. The current body has a hip centre at 0.948 m, hip joints 0.014 m lower, a thigh of 0.423 m, a shin of 0.411 m, an ankle at 0.100 m, a shoulder 0.516 m above the hip centre, an upper arm of 0.311 m and a forearm of 0.275 m. The seat socket is 0.098 m below the hip centre. Worked numbers use these values and a body scale `s` of 1 unless stated.

### Surface description

An owner describes a surface with a `Support` record, in world coordinates or relative to a moving frame.

- `kind`: `seat`, `stool`, `couch`, `step`, `ledge`, `ground`, `bus`, `desk`, `car`, `wall`, `rail` or `counter`
- `point`, `yaw`: centre of the seat patch or contact line, and the direction a user faces. For leaning, `yaw` points away from the object.
- `height`: loaded top above the floor under the feet
- `depth`, `width`: usable size
- `slope`: rise from back to front, −0.20 to 0.35 rad
- `soft`: compression under load, 0 to 0.08 m, already taken off `height`
- `back` (optional): height above the seat, angle from vertical and distance behind the front edge
- `foot` (optional): foot rail or lower tread, as height above the floor and distance ahead of the front edge
- `front` (optional): table or counter ahead, as underside height, top height and distance
- `left`, `right` (optional): neighbour, arm, window or wall at a stated distance
- `frame` (optional): moving owner such as a train, bus or car
- `owner`, `revision`: identity and version

Reject a record with a missing point, a nonfinite value or a size of zero or less. Report the first bad field by name.

If a caller supplies only a point and a yaw, as `Activity.seat` does today, `probe` looks the surface up. The game has no collision surface for a seat top: `Physics` and its service's `ray` know only upright line barriers and a walking height. `probe` therefore reads, in order, a described support within 0.30 m, the dimension tables of the modules in Coverage, the furniture prop at that point, and `Barrier.ledge`, which exists only for some ownerless boxes 0.48 to 2.4 m high. For the uneven limestone it samples the drawn mesh at nine points in a 0.24 m square, accepts a spread of 0.04 m and uses the centre height. If nothing matches, keep the legacy 0.461 m seat and list it in the audit.

### Leg fit

Let `H` be the seat height and `F` the height of the foot support above the floor. Work in body units.

`V = (H − F) ÷ s − 0.016`

`V` is the drop from hip joint to ankle. The 0.016 m is 0.100 + 0.014 − 0.098. For a shin angle `k`, the thigh pitch is `t = asin((0.411 cos k − V) ÷ 0.423)`.

Keep `t` between −0.35 and 0.70 rad and `k` between 0 and 1.05 rad (chosen). The largest shin angle is `acos(clamp((V − 0.423 sin 0.35) ÷ 0.411, −1, 1))`, limited to 1.05. The smallest is `acos(clamp((V + 0.423 sin 0.70) ÷ 0.411, −1, 1))`. A pose gets the nearest shin angle inside that interval.

Each line gives `H`, `V`, the shin range and the thigh pitch across it, with `F` = 0 unless stated.

- Lowest seat: 0.150, 0.134; 0.148 to 1.050; 0.700 to 0.167
- Two Coutts risers: 0.335, 0.319; 0 to 1.050; 0.219 to −0.274
- Limestone block 5, at the hips: 0.354, 0.338; 0 to 1.050; 0.173 to −0.321
- Campus bench: 0.457, 0.441; 0 to 0.767; −0.071 to −0.350
- ION cushion: 0.5195, 0.503; 0 to 0.511; −0.220 to −0.350
- Highest seat with feet down: 0.572, 0.556; 0 to 0.015; −0.350
- Stool on its rail, `F` = 0.2765: 0.773, 0.480; solved as a triangle below; −0.330

Apply these rules in order.

1. If `H ÷ s` is below 0.15 m, treat the surface as ground.
2. If a foot rail or lower tread gives a `V` of 0.556 or less, use it. Prefer the option whose drop is closest to 0.40 m, up to four steps down. On Coutts risers of 0.1675 m that is two steps, a drop of 0.335 m.
3. Otherwise, if `V` is 0.556 or less, put the feet on the floor.
4. Otherwise the feet hang. The thigh pitch follows the seat slope, the shin angle is 0.10 rad and the feet swing by ±0.06 rad over 1.7 to 2.6 s.
5. If `H` is above 0.95 m (chosen, just above Whyte's 0.914 m) and the person starts on the lower side, refuse with `too-high`. From the top they may still sit with the legs over the edge.

When the foot support is ahead or behind, as on stairs, solve the leg as a triangle to that point. On the Coutts stair the hip is 0.15 m behind the nosing and the ankle 0.385 m ahead, √(0.535² + 0.319²) = 0.623 m apart. The knee flexes by 1.455 rad, below the 2.79 rad limit, and the thigh pitch is 0.177 rad. Only the thigh limits apply to a triangle.

The stool's foot bar is only 0.124 m ahead of the seat centre. Put the hips 0.05 m behind the centre, because at the centre the thigh pitch would be −0.40. The ankle is then 0.174 m ahead and 0.480 m down, the knee flexes by 1.82 rad and the thigh pitch is −0.330 rad.

Drop any foot option with the ankle more than 0.830 m from the hip joint: the 0.834 m leg less the 0.004 m margin in `reach` in `feet.ts`.

### Hip place, back and depth

`depth` runs from the front edge to the front face of the back at hip height, not to the outside of the furniture. The Backed campus bench is 0.610 m deep overall, but its slats leave 0.476 m.

Let `e` be the distance from the front edge to the hip centre and `r` the body's rear depth: how far its mesh, clothing and pack reach behind the hip centre. Measure `r` once per model. From the present GLB files it is 0.139 m for runner, 0.158 for varsity, 0.169 for reader, 0.298 for scholar and 0.346 for student and pedestrian. The last three wear a pack that is part of the mesh.

- With a back and `r` of 0.20 m or less, `e = depth − r s`, up to 0.38 s. Refuse the poses that use the back if `e` is below 0.18 s.
- With a pack, `e = depth − r s`, up to 0.30 s. Offer only `seat-upright`, `seat-elbows-knees` and `seat-hands-edge`. Refuse with `too-small` if `e` is below 0.12 m.
- Without a back, `e` is the smaller of 0.30 s and half the depth.

These limits are chosen. On the campus bench the reader gets `e` = 0.307 m and the student 0.130 m.

On a deep couch the trunk closes the gap behind the hips by reclining by `asin(gap ÷ 0.29)`, up to 0.45 rad, which is a gap of 0.126 m. For the reader a couch deeper than 0.38 + 0.169 + 0.126 = 0.675 m therefore offers no pose that needs the back, unless `depth` allows for a cushion. Refuse any seat shallower than 0.18 m or narrower than 0.36 m with `too-small`.

If the back has an angle, use it for the trunk, from 0 to 0.60 rad. The campus bench slats lean 0.21 rad. Where no angle is stated use 0.10 rad on chairs and benches, 0.24 rad on couches and 0.401 rad on car seats.

### Contact limits

- The seat patch is within 0.005 m of the loaded surface, as in furniture-interactions.
- The upper back is within 0.010 m of a back that the pose uses.
- A supporting sole, elbow, forearm or palm is within 0.005 m, as in `fitContact`.
- A supporting foot moves by no more than 0.005 m while it carries weight.
- A visible body, clothing or carried prop never goes more than 0.002 m into the object.
- The hips never move faster than 2.5 m/s. The fastest case is the brisk sit: a 0.393 m drop in 250 ms peaks at 1.5 × 0.393 ÷ 0.25 = 2.36 m/s.

### Pose catalogue

A pose is a small authored record that the solver fits. Asymmetric poses have a left and a right version. Each line gives the trunk pitch, then legs and arms, then the half-width: the clear space needed on each side of the centre, at scale 1.

- `seat-back`: back angle; shins 0.10, hands on thighs; 0.27
- `seat-cross-knee`: back angle or 0.05; one knee over the other, hands on it; 0.30
- `seat-ankle-knee`: back angle; one ankle on the other thigh, hand on that shin; 0.38
- `seat-slouch`: back angle − 0.22; hips 0.08 forward, shins 0.55; 0.29
- `seat-elbows-knees`: 0.62; shins 0, elbows on thighs, hands loosely joined; 0.29
- `seat-ankles-out`: back angle − 0.08; shins at their largest, ankles crossed; 0.27
- `seat-upright`: 0.03; shins 0.05, hands in lap; 0.27
- `seat-hands-edge`: 0.12; palms on the front edge beside the thighs; 0.31
- `stool-rail`: 0.06; both feet on the rail; 0.27
- `stool-one-down`: 0.02; one foot on the rail, one hanging or on the floor; 0.29
- `stool-bar`: 0.35; feet on the rail, forearms on the bar; 0.31
- `couch-sink`: −0.30; shins 0.40, a forearm on the couch's arm if present; 0.31
- `couch-tucked`: −0.12; both feet up beside the hips; 0.42
- `couch-corner`: −0.20; turned 0.45 into the corner, arm along the back; 0.40
- `couch-lie`: flat; on the back or side, knees bent if the couch is short; body length
- `step-feet-down`: 0.18; feet one to four steps down, forearms on thighs; 0.28
- `step-elbows-knees`: 0.55; the same feet, elbows on knees; 0.29
- `step-lean-back`: −0.48; elbows on the step behind; 0.33
- `ledge-hang`: 0.08; feet hanging, palms beside the hips; 0.31
- `ledge-ankles`: 0.02; feet hanging, ankles crossed, hands in lap; 0.27
- `ledge-knee-up`: −0.05; one foot on the ledge, arm around that knee; 0.35
- `ground-cross`: 0.12; cross-legged, wrists on knees; 0.42
- `ground-knees`: 0.20; knees up, arms around shins; 0.29
- `ground-hands-back`: −0.45; legs out, palms 0.36 m behind the hips; 0.33
- `ground-elbows-back`: −1.02; propped on both elbows, face up, one knee bent; 0.33
- `ground-lie-back`: flat; hands on the stomach or under the head; 0.42
- `ground-lie-front`: flat, chest raised 0.42; propped on both elbows, shins up or down; 0.33
- `ground-lie-side`: side; propped on one elbow, knees bent; 0.40
- `ground-tree`: −0.18; back against a trunk or wall, knees up; 0.31
- `bus-upright`: back angle; elbows in, hands in lap; 0.24
- `bus-window`: back angle; shoulder and head toward the window; 0.24
- `desk-forward`: 0.24; forearms on the desk; 0.30
- `desk-back`: back angle; one hand on the desk; 0.28
- `desk-chin`: 0.38; one elbow on the desk, chin on the hand; 0.31
- `desk-down`: 0.90; head on folded forearms; 0.36
- `car-driver`: back angle; hands on the wheel, right foot at the pedals; 0.28
- `car-front`: back angle; feet flat, hands in lap; 0.28
- `car-rear`: back angle − 0.05; knees apart, hands in lap; 0.29
- `wall-back`: see Leaning; both soles down, hands behind, in pockets or folded; 0.29
- `wall-foot`: see Leaning; one sole on the wall at 0.45 m; 0.29
- `wall-shoulder`: 0; shoulder on the wall, outer ankle crossed; 0.40
- `rail-forearms`: see Leaning; both forearms along the rail; 0.36
- `rail-back`: −0.10; back to the rail, elbows on top; 0.42
- `rail-foot`: see Leaning; as `rail-forearms`, one foot on a low rail; 0.36
- `counter-forearms`: see Leaning; both forearms on the counter; 0.36
- `counter-hip`: 0.02; side of the hip on the edge, one palm on top; 0.33
- `counter-hands`: 0.28; both palms on the edge, arms nearly straight; 0.33

Angles are in radians and half-widths in metres, all chosen by eye.

Layers from other items play over the arms and head. A layer that asks for a weight-bearing arm makes the solver move to a related pose first.

### Choosing a pose

These shares apply when nobody requests a pose. The 58% is from the metro study. The rest are chosen.

- Chair or bench with a back: `seat-back` 0.58, `seat-cross-knee` 0.14, `seat-slouch` 0.12, `seat-elbows-knees` 0.07, `seat-ankle-knee` 0.05, `seat-ankles-out` 0.04
- Backless seat, low wall or block with feet down: `seat-upright` 0.40, `seat-elbows-knees` 0.22, `seat-hands-edge` 0.20, `seat-cross-knee` 0.18
- Stool: `stool-rail` 0.45, `stool-one-down` 0.30, `stool-bar` 0.25
- Couch: `couch-sink` 0.40, `couch-corner` 0.20, `seat-back` 0.15, `seat-cross-knee` 0.15, `couch-tucked` 0.10
- Steps: `step-feet-down` 0.45, `step-elbows-knees` 0.35, `step-lean-back` 0.20
- Ledge with feet hanging: `ledge-hang` 0.50, `ledge-ankles` 0.30, `ledge-knee-up` 0.20
- Grass: `ground-cross` 0.30, `ground-hands-back` 0.25, `ground-knees` 0.15, `ground-elbows-back` 0.10, `ground-lie-back` 0.08, `ground-lie-side` 0.07, `ground-lie-front` 0.05
- Bus, train or coach seat: `bus-upright` 0.45, `seat-back` 0.25, `seat-slouch` 0.15, `bus-window` 0.15
- Desk or table: `desk-forward` 0.60, `desk-back` 0.25, `desk-chin` 0.15
- Wall: `wall-back` 0.50, `wall-foot` 0.25, `wall-shoulder` 0.25
- Railing: `rail-forearms` 0.60, `rail-foot` 0.25, `rail-back` 0.15
- Counter: `counter-forearms` 0.40, `counter-hip` 0.35, `counter-hands` 0.25

Each line adds up to 1. `couch-lie`, `desk-down` and `ground-tree` are used only when a caller asks for them or, for `ground-tree`, when a back is present. Car poses follow the seat's role.

Remove every pose whose fit, width, front clearance or tags fail. Double the share of one favourite pose per person, chosen by the hash of the ID alone, then divide by the sum. If none remains, refuse. Seed the draw with the existing FNV-1a hash of the person's ID and the support ID, so it survives a reload. If a neighbour within 1.5 m on the same object has the same pose and side, draw again once. Then use the mirrored version or the next pose in list order.

Two people on neighbouring seats need twice the shoulder half-width of 0.237 m. `Crowd.appearance` scales a body by up to 1.028 and widens it again by up to 1.0588, so the widest pair needs 2 × 0.237 × 1.028 × 1.0588 = 0.516 m. Move each of a pair outward by half of what is missing: at most 0.044 m on bus seats 0.428 m apart and 0.014 m on the 0.489 m folding seats.

### Leaning

**Back on a wall.** The heels stand ahead of the wall and the straight body tips back by 0.14 rad (chosen). The chest socket is about 1.171 m above the ankle, so it shifts back by 0.163 m. Adding the 0.14 m back socket puts the root 0.303 m from the wall. For `wall-foot` the hip joint is 0.185 m from the wall and the ankle 0.100 m from it. With a 0.475 m drop the hip-to-ankle distance is 0.483 m and the knee flexes by 1.908 rad, below 2.79. The wall must be solid to 1.40 m or 0.96 of the shoulder height, whichever is greater, over a 0.60 m width. Refuse glass, displays, wet paint, doors and their sweep, and any place within 0.60 m of a door frame.

**Forearms on a rail or counter.** Let `R` be the top height. The trunk pitch is `p = acos((R − 0.593) ÷ 0.516)` with the upper arms 0.35 rad ahead of vertical. The hips are `0.516 sin p + 0.311 sin q` behind the rail, where `q` is the upper arm angle.

Each line gives the top height, then `p`, `q` and the hip distance.

- 0.9305, test counter (chosen): 0.858, 0.350, 0.497
- 0.950, Coutts stair railing: 0.807, 0.350, 0.479
- 1.104, change of rule: 0.140, 0.352, 0.179
- 1.141, boardwalk truss rail: 0.140, 0.610, 0.250
- 1.283, highest allowed: 0.140, 1.199, 0.362

Above 1.104 m hold the trunk at 0.14 rad and open the upper arms with `q = acos((1.396 − R) ÷ 0.311)`. Between 0.80 and 0.926 m use `rail-back`, `counter-hip` or `counter-hands`. Outside 0.80 to 1.283 m refuse. Scale every height by `s`. A rail narrower than 0.025 m supports palms but not forearms. A rail end, gate or gap must be at least 0.40 m from the centre.

`rail-back` needs a top between 0.90 and 1.15 m. `rail-foot` needs a lower rail between 0.10 and 0.35 m. Refuse `rail-back` where the drop beyond is water or more than 3 m. Forearm leans stay allowed there.

### Ground, grass and the jacket

The ground must be within 0.10 rad of a plane over the footprint, slope at most 0.26 rad (15°), and be free of water, roots, roads and cycle paths. A sitter needs a 0.55 m radius and a person lying down 2.05 × 0.85 m times `s`. On a slope above 0.05 rad the head points uphill and seated people face downhill. Test for lawn with `lawnAt` from `src/grass.ts`, and sample `Physics.height` at the centre and eight points around the footprint.

Hands and elbows rest on the soil, not the blade tips. Blades may cover a body until the lawn owner flattens them using `rest.footprints()`.

A jacket belongs to 0.35 of people who lie down on grass and 0.15 of those who sit (chosen). It is a held prop folded over the left forearm, never taken from worn clothes. held-props-and-grips has no jacket or forearm profile today, so Milestone 6 adds one. Spreading it takes 900 ms and picking it up 700 ms. It is 1.05 × 0.70 m and 0.012 m thick, lies under the hips and upper back and follows the ground at nine points. After an urgent exit it stays for 120 s or until out of view, then returns to its owner's record. Nobody else can take it.

### Movements and timing

Times run from the start of the movement and are chosen unless a source is given. Each line gives entry contact, settled; exit release, finished, in ms.

- Seat, brisk: 250, 450; 150, 350 (furniture-interactions)
- Seat, natural: 950, 1,300; 344, 1,230
- Stool: 900, 1,400; 300, 1,100
- Couch: 950, 1,600; 520, 1,600
- Steps: 1,050, 1,500; 420, 1,400
- Ledge from below, over 0.572 m high: 700, 1,400; 250, 900
- Ledge from above: 1,500, 2,300; 700, 2,000
- Ground, sitting: 1,300, 1,900; 600, 2,000
- Seated to lying on the ground: 1,100, 1,400; 300, 1,400
- Couch, seated to lying: 1,140, 1,140; 0, 1,140 (furniture-interactions)
- Desk: 950, 1,500; 344, 1,230
- Wall: 450, 800; 200, 600
- Rail or counter: 500, 850; 200, 600

The natural seat contact of 950 ms is the Animal Crossing count and the 1,230 ms stand is the Wake Forest result. Its 28%, 18% and 54% phases are 344, 221 and 665 ms.

Divide natural times by the walking age factor from [everyday-motion-library](everyday-motion-library.md): 1.061 for ages 6 to 11, 0.888 for 60 to 74 and 0.773 for 75 and over. Until that item exists use 1 for all. At 75 the stand takes 1,230 ÷ 0.773 = 1,591 ms, within 5% of the measured 1,520 ms. The longest movement becomes 2,975 ms, inside the 200 to 6,000 ms that smart-object-actions accepts. Age never slows player or brisk movements.

**Natural sit.** From 0 to 250 ms the person finishes turning and glances back. From 250 to 950 ms the hips drop and move back while the trunk pitches to 0.60 rad at 600 ms. Hip height follows `3u² − 2u³`, so its speed is zero at contact. From 950 to 1,300 ms the seat gives by its `soft` value, the trunk goes to its pose angle, the hands arrive and the head settles last. The hips never pass through the seat's front edge. Both feet stay planted from 250 ms, and a pose lifts one only after 950 ms.

**Natural stand.** The trunk pitches forward to 0.66 rad (chosen) by the release at 344 ms, when the shoulders are over the feet. The weight moves over the soles until 565 ms and the body extends until 1,230 ms. The first step may begin at 900 ms.

**High ledge.** The person turns, pushes up with both palms on the edge, makes contact at 700 ms and keeps the hands down until 1,100 ms.

**Down to the grass.** One foot steps back, that knee lands at 700 ms, a hand at 950 ms and the seat at 1,300 ms. Getting up reverses this. People aged 75 and over never choose the ground themselves.

Changing between two poses on the same surface takes 600 ms for arms only, 900 ms when a leg moves and 1,400 ms when the hips move. Hips lift by at most 0.03 m and slide only while lifted.

### Life while resting

- Breathing uses the body's existing rate of 2.4 to 2.9 rad/s and its seeded phase.
- A pose loop lasts 4.0 s and plays at a seeded rate from 0.90 to 1.10. Trunk sway is at most 0.012 m at the head.
- A small hand, foot or head shift happens every 20 to 60 s from a seeded uniform draw.
- A change of pose happens every 120 to 480 s, or 45 to 150 s when leaning, and not back to the pose just left unless only one fits. `wall-foot` then swaps feet or returns to `wall-back`.
- When somebody sits down within 0.80 m on the same object, a settled neighbour leans away by 0.04 rad over 350 ms (7 frames in the Animal Crossing clip) and returns over 700 ms.
- In a moving vehicle the trunk tilts opposite to the acceleration `a` by `clamp(0.025 × a, −0.10, 0.10)` rad, with `a` in m/s² in the vehicle's frame, smoothed over 250 ms.

### Sound

The audio system has no cloth, rustle or creak sound today. Milestone 3 makes and registers them with `register(owner, key, source)`. Play one at seat contact, one at release and one at each change of pose. Contact uses cloth at −30 dBFS plus a material layer at −34 dBFS chosen from wood, metal, stone, fabric and grass. Shifts use cloth at −38 dBFS (all chosen). Play them for the player and for people within 6 m, with no more than three at once.

## States and edge cases

### States

A body is `free`, `entering`, `settled`, `changing`, `leaving` or `released`. Only `entering`, `settled`, `changing` and `leaving` own the hips and legs.

- **Request accepted:** reserve the footprint and solve the fit. Nothing moves until the pose data is ready.
- **Cancel before contact:** return to standing in place within 100 ms. Publish `cancelled` once.
- **Contact, settled and release markers:** publish each once.
- **Leave request:** the player leaves at once. A resident first finishes the current hand move within 300 ms.
- **Finished:** publish `finished`, free the footprint and return the body to walking.
- **Danger, a strike or an alarm:** use the brisk exit. From lying, roll to one knee in 700 ms, then stand in 350 ms.
- **Knock-down, ragdoll or vehicle crash:** release with cause `physical` and clear `life.seat` before `falls.ts` takes the body and its current pose. No exit plays. Afterwards the person stands where the fall ended.
- **Support moved, broken or removed:** if it moved less than 0.10 m, refit over 200 ms. Otherwise release within one simulation step with cause `support`, then stand briskly if the feet have ground, or give the body to physics.

### One press, from start to finish

The player's press on E at an existing seat happens at 0 ms. The offer is captured and `life.seat` is set then, so the camera, the occupied test and player-activity-state work as now. Until furniture-interactions provides an approach, the root blends to the stance in the first 150 ms if it is at most 0.60 m away and the swept body is clear. Otherwise the existing instant placement is kept. Any movement above 0.1 or a jump before 250 ms cancels, clears `life.seat` and returns control in the same step.

After contact, a mostly sideways push slides to the next seat if the point has a `left` or `right`, as `Life.shift` does now. A second E, a jump or other movement above 0.1 starts the exit, which is final. At the release `life.seat` clears and root motion follows the held input. If `stand` finds no safe place it does nothing, as now, and the person stays seated.

`life.seat` also serves playground slides (`point.slide`) and the piano (`motion: 'piano'`). Slides never call `rest`. The piano keeps its own hands. `src/repairs.ts` and `src/things/damage-model/world.ts` call `life.stand` and expect the seat to be free on return, so that call stays immediate. If no pose fits, the seat uses the legacy pose and the player still sits.

### Collisions with others

- A resting body stops the walker and does not move.
- Seated and leaning people occupy a 0.30 m circle around the hips and a capsule over the lower legs. Lying people occupy a capsule from head to ankles with a 0.28 m radius. Today `Crowd.separateContacts` keeps the player 0.69 m from the centre of selected residents only, and skips any with a route or a `seat`. Extend it to test the shapes from `footprints()`, which also covers bodies outside `crowd.selected`.
- Refuse with `blocks-way` if the footprint blocks a doorway or leaves less than 0.90 m of clear stair or 1.20 m of clear path.
- Walls, glass, closed doors and floors stop the sweep between the stance and the rest.
- Sweep a body behind a table against the tabletop. If the thigh clearance is below 0.02 m, use `seat-back` pulled away from the table or refuse.

### Failure, restart and late results

An error in any feature's `setup` stops the whole game, so return the service at once, load pose data without awaiting it and catch every load error. Without the data `choose` returns `not-ready` and the legacy poses keep running. Retry after 2 s and 8 s, then report `rest-data` in the audit. If the student body fails to bind, character-animation has no service and `ctx.get` throws. Catch that and stay legacy.

An error thrown in `update` releases this item and everything that requires it until all features restart. Catch solver errors per body and return only that body to its legacy pose. One item cannot restart alone: `walk.things.stop()` and `walk.things.restart()` rebuild every feature.

On teardown, put everyone in the legacy pose, free every footprint and remove the hooks. The next start rebuilds rests from their owners' records. A late load sees its aborted `ctx.signal` and is dropped.

Call `subscribe` listeners inside a `try`, so one bad listener cannot stop a movement. Refuse an unknown `kind`, pose or cause by name.

### Persistence

Save nothing for residents: the seeded draw and the caller's schedule rebuild the same settled pose. The player's save keeps its format, which returns the player standing. A resting person who enters view is already settled. An entry that leaves view finishes by time.

`Crowd.find` replaces every selected resident object about every 0.228 s, and pooled bodies change hands. Key each rest by the person's ID, never by a `Resident` or `Body`, and attach it again to the body that now has that ID.

### What residents can see

`src/things/perception/population.ts` uses the real head bone for a drawn body. For anybody undrawn it uses the action label: eyes 1.15 m up for `seated`, `study` and `dining`, and 1.58 m otherwise. That is wrong for ground and ledge poses, and for the terrace labels `reading` and `typing`, which count as standing. Pass `eye`, `stance` and `pitch` from `read` to its `add` when a rest exists. A person lying flat uses `prone`, whose existing eye height is 0.25 m. The range of 40 m and the limits of 55° to each side and 45° up or down stay.

### Weather, time and other items

The caller decides whether anybody rests in rain, snow or darkness. `Fit.weather` passes on `wetness` (0 to 1) and `snowDepthM` from the surface-weather-layer service's `sample(hit)`, or null when it has no record for that face. Snow raises the contact height by the drawn depth up to 0.05 m, and above that the fit is refused with `snow`.

Carried bags are kept. A backpack follows the hip rule above and rules out `wall-back`, `step-lean-back`, `rail-back`, `ground-tree` and every lying pose except `ground-lie-front`. The packs of student, pedestrian and scholar are part of their meshes and cannot come off. Skirts, long coats and wide bodies add 0.02 m of half-width until the clothing owner supplies a measurement.

### Which rule decides

- If a caller supplies both `rest` and `settle`, `rest` wins.
- A full-body layer or `clip.offset` from everyday-motion-library is refused while a rest is active. Upper-body layers win over the arms that carry no weight.
- Physics wins over everything.

## Interfaces

### What this item provides

The feature module in `src/things/sitting-leaning-lying-poses/` publishes one service.

```ts
type Fit = {pose: string, side: -1 | 0 | 1, stance: Point, hips: Point, contacts: Contact[],
  footprint: Shape, enterMs: number, exitMs: number,
  weather: {wetness: number, snowDepthM: number} | null}
type Who = {id: string, scale: number, rear: number, body(): Body | undefined}  // 'player' or 'city/123'
interface Rest {
  describe(support: Support): {id: string, dispose(): void}
  probe(point: Point, yaw: number): Support | {refusal: string}
  choose(who: Who, support: string, ask?: Ask): Fit | {refusal: string}
  enter(who: Who, fit: Fit, token: string, options?: {tempo?: 'natural' | 'brisk', at?: 'start' | 'settled'}): boolean
  change(token: string, ask: Ask): boolean
  leave(token: string, cause: string, options?: {tempo?: 'natural' | 'brisk', toward?: number}): boolean
  read(id: string): Reading | undefined
  footprints(): readonly Shape[]
  subscribe(listener: (event: RestEvent) => void): () => void
}
```

`Ask` holds an optional pose list, free hands, front activity and maximum width. `Reading` holds the state, pose, phase, support, hip height, eye height, stance, head pitch, which arms bear weight and the next pose change. `RestEvent` is `contact`, `settled`, `changed`, `release`, `finished` or `cancelled` with the token, person ID, support, time and cause. `body()` returns nothing while the person is undrawn, and the rest then advances by time only. Refusals are `too-high`, `too-small`, `no-pose`, `occupied`, `blocked`, `blocks-way`, `steep`, `wet-ground`, `snow`, `stale`, `not-ready` and `bad-support`.

### Hooks for dependants

- smart-object-actions: a `motion` provider with the times and markers above, for `bench/sit`, `bench/read`, `bench/lunch`, `shelter/wait` and `wall/lean`. It keeps claims, stances and stay lengths.
- furniture-interactions: brisk `enter` and `leave` and the 1,140 ms recline, instead of its own sit, stand and lie tracks.
- sit-anywhere: `probe`, `choose` with a pose list, `leave` with `toward`, and `at: 'settled'` for a saved seat.
- lean-and-idle: wall, rail and counter supports, and `choose`.
- lie-down-and-sleep: `couch-lie`, the three `ground-lie` poses, and `at: 'settled'` on waking.
- eating-and-drinking-actions: `desk-forward`, `seat-back`, `ground-cross`, free hands and `Reading.hips`.
- study-and-desk-work-actions: the four desk poses and the front surface height.
- park-recreation-actions: the eight ground poses, the jacket and `footprints`.
- commuter-and-passenger-poses: bus and car poses, a lap that holds a bag 0.30 m wide, and the moving frame.
- spectators-and-audiences: brisk `leave` and `enter`, free arms.
- hobbies-and-quiet-pastimes: `ledge-hang` from above, desk poses, `seat-back`.
- campus-and-park-turf, lawn-grass-system: `footprints`.

### What it needs

- **character-animation**, which is built. Use `bindBody`, `playLayer`, `setTargets`, `fitContact`, `owns`, `previewPose` and the seat, back, sole and palm sockets. Current layers cannot move the hips and `fitContact` handles only hands, so add one optional field, `rest`, to the input of `evaluate` in `base.ts`: a complete base pose, a hip position and a blend weight. Skip `Feet.fit` while `rest` owns the legs. Omitting the field must give exactly the present result.
- **smart-object-actions**, which has a spec but no code. Later, register through its `provide(owner, {kind: 'motion', …})`. Its checks that quote 250, 450 or 350 ms run with the brisk tempo. Until then `crowd.ts` calls `rest` with `at: 'settled'` for its existing seats, and no resident walks up, stands up or chooses a place except in tests.
- **`Life` and `Crowd`** are not features and are built before the features start. `setup` puts the service on a new optional `rest` field of each, and teardown removes it. While the field is empty both behave as today.
- **held-props-and-grips**, **audio-system**, **surface-weather-layer** and **perception** are built. This item adds the jacket profile, the sounds and the eye heights to them.
- **furniture-asset-contract**, **railings-and-handrails**, **retaining-walls**, **outdoor-stairs**, **porches-steps-and-stoops** and **traversal-markup** have no code. Later they supply `Support` records for their objects. Until then use `probe` and the modules in Coverage.

### Existing code and its new role

- `base.ts` branches `seated`, `study`, `dining` and `terrace`: keep as the fallback when no `rest` is supplied.
- `Life.act`, `execute` and `stand` in `src/life.ts`: keep the offer, saved pose, occupied test and camera. Replace the instant move with `enter` and `leave`.
- `Life.shift`, 328 ms with a 0.149 m raised midpoint: keep. The rest pose follows the moving seat point.
- Seat camera in `src/camera.ts`: keep the 0.375 m drop and rate of 11 per second, from the press.
- `src/gestures.ts`, −0.389 m when seated: replace with `hips − 0.948`. Legacy hips are 0.461 + 0.098 = 0.559 m, which still gives −0.389.
- `src/reading.ts`, 0.852 m when seated: replace with `0.852 + hips − 0.559`.
- `src/crowd.ts` seats, rail riders and room patrons: outdoor sitters are placed once, when the crowd is built, and never get up. Only terrace seats change, by the hour. Keep IDs, seed 67345, probabilities and every action label (`seated`, `dining`, `study`, `counter`, `talk`, `browse`, `walk`, `reading`, `typing`), because perception, doors and tests read them.
- `src/cabins.ts`, `src/shift.ts`: use the driver poses. Cars show only a driver, in the nearest 10 cars within 32 m (5 on a phone). Keep that body's scale of 0.83, which vehicle-interiors owns.
- `seated()` in `falls.ts`: true refuses a fall and cancels one in progress. Return false for anybody with an active rest, or released as `physical` until the fall ends, even though the resident's `seat` and label remain. Keep it true for drivers, custody, swimmers, riders and seats with no rest, which `falls.test.mjs` checks.
- `owners.ts` and `coverage.ts` in `src/things/character-animation`: add the rest input.

A search for `'seated'`, `life.seat`, `.studyPose` and `seatLift` found 124 files in `src`, `tests` and `tools` at revision 3bf1df27. Repeat it before Milestone 2. No public name, seat point, label or saved value is removed. A test that asserts the player's position at once waits for `settled` instead.

### Test controls

None of this exists today. Milestone 1 delivers both parts, for `?qa` on localhost only. Later milestones add their supports and poses.

**Capture adapter.** `registerCapture('sitting-leaning-lying-poses', …)` accepts only `prepare(params, seed)`, `ready(name)`, `target(name)`, `observe(tick)` and `dispose()`, so a check is one JSON case whose `fixtures` entry describes everything in advance:

- `supports`: a `Support` record, or the name of a real one below.
- `people`: ID, model name, scale, support, pose, side, tempo and age factor.
- `timeline`: rows of `[tick, action, person or support, values]`. Actions are `enter`, `leave`, `change`, `remove`, `accelerate` and `fall`.
- `clearRadius`: hides residents within that distance through `crowd.encounters.unavailable`. Chain and later restore the filter that damage-model already sets there.
- `fail`: `data` or `solver`. `full`: true turns off every reduced version.

`ready('settled')` resolves when the data is loaded and each person marked `settled` is in place. `target(name)` returns a person's hips. `observe` returns states, joint errors, contact gaps, knee and trunk angles, footprints and, in `events`, every `RestEvent` with its tick. Test people are the adapter's own bodies with IDs outside the city's range, so the player cannot talk to them. A `city/` ID poses that resident instead.

**Page object.** `walk.restQA` has `audit()`, `cost()` and `counts(ids, support)`, for work that is not a timed recording. `dispose()` removes all of it.

## Coverage

### Where it appears

Every described or probed surface in both cities. No furniture or people are added.

- Campus benches, `src/arts-furniture.ts`: seats at −0.6, 0 and 0.6 m, height 0.457 m, usable depth 0.584 m backless and 0.476 m backed
- Room chairs, stools and couches, `Room.seat`, `patron` and `prop` through `src/furniture.ts`: stool top 0.773 m, stool foot bar top 0.2765 m, lounge cushion top 0.504 m and usable depth 0.555 m
- Study terrace, `src/study-terrace.ts`: seat 0.524 m, top 0.8195 m
- Stairs, `src/coutts-steps.ts`, `src/arts-steps.ts`, `Physics.flightAt`: Coutts riser 0.1675 m, tread 0.30 m; Arts riser 0.1083 m, tread 0.50 m. For Coutts `couttsTread` and `Physics.height` give a smooth ramp and `flightAt` nothing, so compute the drawn tread from `flights`, `landings` and `riser`
- Low walls, `src/edge-stones.ts` and the wedge seat in `src/arts-quad.ts`: sixteen blocks, nominally 0.40 to 0.48 m high but drawn uneven and lower; wedge 0.455 m
- Railings, `src/coutts-steps.ts`, `src/park-boardwalk.ts`: tops at 0.95, 1.141 and 1.186 m
- Counters: no table of tops exists. Milestone 5 adds the ones it uses
- Lawns: `lawnAt`
- Buses and trains, `src/bus-interior.ts`, `src/light-rail.ts`: tops at 0.473 and 0.5195 m, bus spacing 0.428 m
- Cars, `src/cabins.ts`: its seat point and body scale, driver only

The Arts steps are too shallow for feet on a lower tread: two risers need the feet 1.0 m ahead. People there use `ground-knees` or `ground-cross` on a tread or sit on the top landing.

### Counts

The furniture-interactions census of 19 December 2026 reported 3,195 exterior and 32,145 indoor seat points, 35,340 together. It was not repeated. A text search found 188 calls to `.seat(` in 139 source files. Walls, railings, steps and lawns stay uncounted until the last milestone. Solve fits on use and cache the latest 512.

### How often variants appear

Beyond the shares above, 0.65 of residents who already stand still within 1.0 m of a suitable wall, railing or counter lean on it (chosen), if their caller gives the tag `may-lean`. Shop staff, queues and people in conversation lack it by default.

## Art direction

**Outline.** Each pose must read as a black shape at 25 m, with clearly different trunk, knees and arms. Fingers curl slightly and shoulders drop when arms are supported. Bodies sink up to 0.02 m into soft seats and never into wood or stone.

**Bodies.** Test five bodies in every family: a 1.75 m adult, a 1.28 m child, a 1.80 m broad adult, a 1.62 m older adult and a 1.70 m full-figured adult. Scale the existing models until human-body-generator supplies measured ones, and label those results as provisional.

**Jacket.** Build one folded and one spread garment in Blender from `tools/things/sitting-leaning-lying-poses/jacket.py`, in the material library's `fabric`. Show a collar, two sleeves, a zip, a hem, slight cuff wear and creases 0.01 to 0.03 m high, with no logo or text. Tint it equally often navy, charcoal, olive, tan, burgundy, forest green, denim blue or light grey.

Budgets, each chosen and not timed:

- Spread jackets: 1,800 triangles each; 24 visible use 43,200, one colour draw and one per shadow pass
- Folded jackets: 900 triangles each; 6 visible use 5,400 and the same draws
- Textures: one 1024 × 1024 colour and one normal map, BC7 or ASTC 4×4 at one byte per pixel with mipmaps, 2 × 1,398,101 bytes = 2.80 MB
- Pose data: 47 loops of 4 s at 15 keys/s and 33 s of movements at 30 keys/s, 148 bytes per key: 417,360 + 146,520 = 563,880 bytes, limit 1 MiB
- CPU per frame: 0.010 ms per resting body, 0.44 ms for 44, on top of today's cost. The 0.66 ms in `cost.mjs` is a test limit
- CPU per fit: 0.20 ms, at most two per frame, 0.40 ms

A key is 17 rotations of 8 bytes and one position of 12 bytes. Both jackets share one texture set.

**Distance.** The pose and jacket mesh are the same at every distance. When crowd-rendering draws reduced people, it must read the rest pose.

**Reference.** Render beside the original student model on the Backed silver Arts Quad bench.

## Milestones

```json
[
  {"title": "Bodies fit the seat they are on", "goal": "Add the rest pose input, the surface description, the probe, the fit and the test controls. Show five bodies in the plain pose on supports from 0.15 to 0.95 m high, with the legacy result unchanged."},
  {"title": "Sitting down and standing up", "goal": "Add the brisk and natural seat movements, markers, cancelling and failure handling. Use them for the player's existing seats and for test people. Residents outdoors appear settled, as now."},
  {"title": "Varied poses on chairs, stools, couches and desks", "goal": "Add the seat, stool, couch and desk poses with their shares, changes of pose and neighbour reactions, make the cloth and creak sounds, and connect gestures, reading and room patrons."},
  {"title": "Steps, ledges and low walls", "goal": "Add the step and ledge poses, the choice of foot level and getting on from below and above, shown on the Coutts stair and the limestone blocks."},
  {"title": "Leaning on walls, railings and counters", "goal": "Add the nine leaning poses with the height rules, refusals and foot swaps, shown at a wall, the Coutts railing, the boardwalk and a counter."},
  {"title": "Sitting and lying on grass", "goal": "Add the eight ground poses, the slope and space rules, the lying footprint for collisions and the folded and spread jacket with its forearm carrying profile."},
  {"title": "Bus, train and car seats", "goal": "Add the bus and car poses, the shoulder spacing for pairs and the response to vehicle motion, and connect the riders and drivers that already exist. Car passengers are test bodies only."},
  {"title": "Every resting place on the map", "goal": "Move all remaining seated people to fitted poses, audit every source in both cities, and pass the performance limits with 44 people."}
]
```

## Acceptance checks

These checks have not been run. Expected numbers are calculated from the rules above.

**Common setup.** Each check is a case for `tools/things/capture-harness/run.mjs` unless it names `walk.restQA`. Use `viewport` [1440, 900], `when` 2026-10-06T13:00:00-04:00, `sky` Clear, `seed` 37, `level` ground, and a `wait` list of game, fonts, terrain, pose and `sitting-leaning-lying-poses/settled`. The adapter's parts come from the milestone each check names. At 60 ticks per second a time in ms is tick ms × 0.06, rounded, and every time allows ± 1 tick (17 ms).

**Q** is `pose` [17.65, 66.70, 2.45, 0.38]: east, south, yaw, pitch. **P**, the test support, is on the ground at (17.936, 68.236) with heading 0.879. **C** is the `player` camera. **W** is `fixed` at [20.5, 10, 75.5] with angles [0.3393, 0.4432]. **S** is `fixed` at [15.63, 7.05, 66.32] with angles [−2.2641, 0.2135]. A positive pitch looks down. Other cameras are `fixed` too, aimed from the two points given. "The reader" is the pack-free `reader` model at scale 1.

1. **Milestone 1, normal view.** At Q place the Backed campus bench at P with the reader settled in `seat-back`. Record C and S. The hips are 0.307 ± 0.01 m behind the front edge, and seat, soles and upper back meet the contact limits. With a shin angle of 0.10 rad, thigh pitch is asin((0.411 × 0.9950 − 0.441) ÷ 0.423) = −0.076 ± 0.01 rad. The student is refused `seat-back`, and in `seat-upright` its hips are at 0.130 ± 0.01 m and the pack stays out of the slats.
2. **Milestone 1, wide view.** At Q place backless seats of 0.15, 0.335, 0.457, 0.572 and 0.95 m in a row 1.0 m apart, centred on P, each with the reader in the plain pose. Record W. Feet are down on the first four and hang on the last, where the drop of 0.934 is above 0.556. Knees fall relative to the hips across the first four.
3. **Milestone 1, edge case.** On the 0.457 m bench use the reader at scales 0.73, 0.866 and 1.028. The drops are 0.610, 0.512 and 0.429, so only the 0.73 body has hanging feet. Then request a height of 0.96 m, a depth of 0.17 m and a width of 0.35 m. Expect `too-high`, `too-small` and `too-small`. A record without a point and one with an unknown kind give `bad-support` naming `point` and `kind`.
4. **Milestone 1, unchanged legacy.** With no rest supplied, replay the existing `owners.ts` poses before and after the change. All 17 joint matrices differ by 0.
5. **Milestone 2, player view.** The Backed silver bench on the Arts Quad has its middle seat at (24.013, 73.746), facing east. Use `pose` [24.65, 73.64, 1.731, 0.20], 0.65 m in front of it and facing it, with `clearRadius` 5. At `3bf1df27` all six Backed benches offer nothing: their 0.838 m solid box hides the offer's aim point, 0.616 m above the seat. This milestone makes the sight test ignore the chosen bench's own barriers, as `chairBack` does for room chairs. The first `observe` must name this seat's offer. Press KeyE at tick 60, which is 0 ms here. Expect contact at 250 ms, settled at 450 ms and no hip speed above 2.5 m/s. Hold KeyW from 2,000 ms: release at 2,150 and full walking at 2,350 ms. The body never jumps by more than 0.05 m between ticks.
6. **Milestone 2, wide view.** Record the same bench from (32.097, 68.388), 4 m above the ground. The reader has a natural `enter` at 0 and `leave` at 6,300 ms. Expect contact at 950, settled at 1,300, release at 6,644 and finished at 7,530 ms. The feet slide by at most 0.005 m from 250 ms to the end of the sit. The trunk pitches forward before the hips rise. A resident on another bench is settled from the first frame.
7. **Milestone 2, edge cases.** Repeat check 5 with KeyW at 200 ms. Expect one `cancelled`, no `contact`, and walking in the same step. KeyD after settling slides to the next seat instead of leaving. Remove the bench at 1,000 ms and expect cause `support` within one step. Give a settled person a `fall`: one release with cause `physical` comes first, then `falls.ts` accepts and keeps the body. With `fail: 'data'` the game starts, the player sits in the legacy pose and the audit lists `rest-data`. Outside the harness, stop and restart `walk.things` while two people are entering. No footprint, listener or duplicate person remains.
8. **Milestone 2, age.** At P play a natural stand with an age factor of 0.773. Release comes at 344 ÷ 0.773 = 445 ms and it finishes at 1,591 ms.
9. **Milestone 3, player view.** At Q place the Backed bench at P with the reader, varsity and runner models in `seat-cross-knee`, `seat-slouch` and `seat-elbows-knees`. Record C and S. The outlines differ, no limb intersects a neighbour, and elbows rest on thighs within 0.005 m. In a second case the middle person sits down between two settled ones. Each neighbour leans by 0.04 ± 0.005 rad and is back 1,050 ms after contact.
10. **Milestone 3, stool and bar.** At Q place the `stool` prop at P with a fixture bar top at 1.06 m, 0.30 m ahead, and the reader in `stool-bar`. The hips are 0.05 m behind the stool centre, the knees flex by 1.82 ± 0.03 rad, both soles are on the 0.2765 m foot bar within 0.005 m and forearms rest on the top. Without the bar top the pose is refused and the other shares become 0.45 ÷ 0.75 = 0.60 and 0.30 ÷ 0.75 = 0.40.
11. **Milestone 3, wide view.** At Q record W with ten fixture people on backed seats and no requested pose. Then `walk.restQA.counts` with 100 numbered IDs, which draws nobody, matches a list computed separately from the same hash, before and after a reload.
12. **Milestone 3, edge cases.** On a 0.70 m deep couch without a cushion the reader is refused `couch-sink`, because the limit is 0.675 m. Under a table with 0.01 m of thigh clearance no thigh enters the table. Let a seated reader with the open book change pose at tick 7,200 (120 s). The book stays 0.852 + hips − 0.559 m high and the hands stay on it. The contact sound, delivered by this milestone, plays once per sit.
13. **Milestone 4, player view.** At J.R. Coutts seat the reader with the hips at (111.384, −5.634) on the tread at 4.23 m, facing downhill with heading −1.112. Record C from `pose` [112.780, −6.938, 2.030, 0.20] on the landing. The feet are two drawn risers lower at 3.895 m. Knee flexion is 1.455 ± 0.03 rad and both soles lie wholly on their 0.30 m tread.
14. **Milestone 4, wide view.** On the same stair record from (115.258, −10.840), 3 m above the ground there, looking at the sitter. The player walks up from `pose` [117.941, −10.828, 2.030, 0.20] with KeyW held and passes without touching the sitter, because no resident route is known here. The clear width beside the sitter is 25.40 − 22.11 = 3.29 m, above 0.90.
15. **Milestone 4, limestone block.** Below South Campus Hall seat the reader on block 5 with hips at (140.037, 129.057) and heading −2.744. From `pose` [141.316, 132.099, 0.398, 0.20] record C and a side view from (142.870, 128.056), 1.2 m above the paving. The formula gives a top of 0.4005 m, but `probe` reports the drawn mesh at 0.354 ± 0.01 m. Contact limits hold there and the feet are down.
16. **Milestone 4, edge cases.** At P use a 0.80 m ledge. Entry from below has hand contact, then seat contact at 700 ms, and the feet hang. Entry from above reaches contact at 1,500 ms without passing through the edge. A step with 0.89 m of free width beside it gives `blocks-way`. On a middle tread of the Arts steps `step-feet-down` is refused, and with any pose allowed a ground pose is chosen.
17. **Milestone 5, player view.** On the Coutts landing lean the reader on the lawn-side railing with hips at (112.698, −6.316) and heading −2.682. Record C from `pose` [111.536, −8.665, −2.182, 0.20], with the reader right of the player. The rail's top is 0.95 m. Trunk pitch is 0.807 ± 0.02 rad, both forearms are on it within 0.005 m, and the feet stay on the landing.
18. **Milestone 5, wide view.** On the boardwalk truss crossing lean two pack-free adults on the inner rail about (962.343, 473.848), 0.80 m apart along it, with heading −0.759 and hips 0.25 m behind. There, mid-panel, the diagonals leave about 1.52 m of rail free. Record from [956.535, −1.537, 468.342] with angles [−2.3298, 0.245], 8 m along the deck and 3 m above it. The rail's ridge is 1.141 m above the deck formula and 1.129 m above the drawn boards, so the upper arms are at 0.51 to 0.64 rad. No arm meets a diagonal or a post.
19. **Milestone 5, wall and counter.** At P place a solid 2.4 m fixture wall, then a fixture counter 0.9305 m high. Play the reader in the six wall and counter poses in turn and record S. For `wall-back` the root is 0.303 ± 0.01 m from the wall. For `wall-foot` the knee flexes by 1.908 ± 0.03 rad and the sole is flat on the wall. At the counter trunk pitch is 0.858 ± 0.02 rad. At a timeline `change` the feet swap without sliding under load.
20. **Milestone 5, edge cases.** At P request rails at 0.79, 0.92, 1.104 and 1.29 m. Expect a refusal, a palm or hip pose, a forearm pose and a refusal. Glass, a door and a place 0.50 m from a door frame are refused. The student, whose pack is part of the mesh, is refused `wall-back`.
21. **Milestone 6, player view.** Use `pose` [62, 78, 0, 0.12]. `walk.restQA.audit()` confirms lawn 3 m ahead, between 73.9 and 76.1 m south. Show `ground-cross`, `ground-hands-back` and `ground-elbows-back` at 59.0, 60.5 and 63.5 m east and 75 m south, clear of the player. Palms, elbows and limbs meet the contact limits on the soil.
22. **Milestone 6, wide view.** At (62, 75) record from (66.95, 79.95), 7 m away and 4 m up. With the jacket this milestone adds, the reader spreads it from 0 to 900 ms, sits with contact at 2,200 ms and settles at 2,800 ms, then lies back by 4,200 ms. Leaving at 8,000 ms, the reader is seated at 9,400, standing at 11,400 and has the jacket again at 12,100 ms. The jacket never intersects the ground or shows a gap of more than 0.01 m.
23. **Milestone 6, edge cases.** Walk the player into a lying person from the side and from the feet. The player's centre stops at least 0.28 m plus the player's radius from the body line, and the lying person does not move. Slopes of 0.25 and 0.27 rad give a pose and `steep`. Cancel the entry before contact with the jacket already down. Nobody floats, and the jacket is picked up or expires after 120 s. For an undrawn city resident given `ground-lie-back` through the adapter, perception reports an eye about 0.25 m above the ground, not 1.58 m.
24. **Milestone 7, player view and pair.** At P place the bus pair from `src/bus-interior.ts` with two people of scale 1.028 and width 1.0588. From C and S, the hips are 0.516 ± 0.002 m apart and the arms do not intersect. In a parked fixture car seat a driver and three passengers at the car's body scale of 0.83, with the driver's hands on the wheel within 0.005 m and no head through the roof. Street cars show only a driver, so the passengers are test bodies.
25. **Milestone 7, wide view and edge case.** With `accelerate` give the pair's frame 0, 2, 4 and 6 m/s² for 2 s each while recording W. Trunk responses are 0, 0.05, 0.10 and 0.10 rad opposite to it. When the frame is removed both people release with cause `support` within one step. An existing seated ION rider, observed by ID, keeps the same seat through a station stop.
26. **Milestone 8, player view and distance.** With check 5's `pose` seat the reader, varsity and runner as test people and record C. Then record one tick of a sitter from 5, 25 and 60 m, once normally and once with `full: true`. The two images of each distance agree within 1 of 255 in every colour channel of every pixel.
27. **Milestone 8, wide view and audit.** Record the Arts Quad from the wide camera of check 6 with its normal population. Run `walk.restQA.audit()` in each district as streaming loads it and add up by support ID the described, probed and legacy places per surface kind, with a reason for each legacy one. Expect no legacy pose where a valid fit exists, and no overlapping footprints. Explain any difference from the census of 35,340 seats.
28. **Milestone 8, performance and edge case.** At Q use 44 resting people, with at least three on each surface kind, and 24 spread jackets. Extend `tools/things/character-animation/cost.mjs` with a rest case. First measure the present cost of 44 bodies on the same computer. `walk.restQA.cost()` may add at most 0.44 ms per frame to that, and a fit takes at most 0.20 ms. Read `walk.info()` immediately after `walk.render()` with jackets shown and hidden. They add at most 43,200 triangles and one draw per pass. Give all 44 a timeline `leave` with cause `alarm`. All use the brisk exit, and every footprint and session is gone after 2,000 ms.

## Out of scope

- Choosing who rests, claims, stay lengths and queues: `smart-object-actions` and `daily-routine-planner`
- The player's new offers and control for grass, steps and walls: `sit-anywhere`, `lean-and-idle` and `lie-down-and-sleep`
- Beds, covers, toilets, baths and moving furniture parts: `furniture-interactions`. Sleep: `lie-down-and-sleep`
- Hand activities such as eating, typing and fishing: the dependants under Interfaces
- Getting in and out of vehicles: `vehicle-enter-and-exit`. Straps, bags on laps and buckling up: `commuter-and-passenger-poses`
- New furniture, walls and railings: their own items. Bending grass: `lawn-grass-system`
- Taking off a worn jacket: `clothing-layer-system`. Falling from a ledge: `physics-and-ragdoll`
- Infants, toddlers, wheelchair users and people with a cane belong to `children-and-toddlers` and `elderly-bodies-and-gait`.
