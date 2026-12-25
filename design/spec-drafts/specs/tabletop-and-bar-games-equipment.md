# Cards, board games and bar games

## Summary

This item supplies the physical games of the city: decks of cards, dice, chess, draughts and Go sets, boxed board games, crokinole, dartboards, table tennis, foosball, air hockey and table shuffleboard. Every set has separate working pieces that can be taken, moved, thrown, stolen and knocked over, and the solved pose that decides a result is the pose people see. It improves the twelve existing table tennis tables, the four foosball tables and the big dice in the uptown games shop, and adds the missing games. It owns models, colliders, surfaces, mounts, containers, scoring geometry and placement. `tabletop-minigames` owns match sessions, cameras, opponents and stakes, and each `game-*` item owns its rules. Without them the equipment works as loose objects and the existing drills keep running.

## References

All pages were consulted on 24 December 2026; undated unless stated.

**Existing code and specs**

- `src/eng-ping.ts` and `src/rally.ts`: the table tennis table, its drill and its analytic ball path. Keep the signatures and the rally code.
- `src/west-foosball.ts`: the foosball cabinet, rods and drill.
- `src/shops-dice.ts`: the only existing dice.
- `src/things/physics-and-ragdoll/`: the solver.
- The specs `asset-pipeline`, `material-library`, `physics-and-ragdoll`, `furniture-asset-contract` and `tabletop-minigames`.

**Dimensions**

- [Table tennis rules summary, Cornilleau Australia](https://cornilleau-tabletennis.com.au/official-ittf-table-tennis-rules) and [Topspin11 table dimensions](https://topspin11.com/tables/dimensions/): table, net, ball, and the 23 cm rebound from a 30 cm drop.
- [Darts rules, BracketEngine](https://bracketengine.net/rules/darts): bull height, throwing distance, ring sizes and board size.
- [Dartboard buying guide, SAM Leisure](https://samleisure.co.uk/best-dartboards-home-use-uk/): board mass of 4.54 to 5.44 kg.
- [Optimal strategies for throwing accurately, Harvard](https://softmath.seas.harvard.edu/wp-content/uploads/2019/10/2017-05.pdf), 2017: dart release speeds of 5.8 to 6.7 m/s.
- [Air hockey rules](https://goldstandardairhockey.com/usaa-official-rules-of-air-hockey/), [table dimensions](https://airhockeyplace.com/air-hockey-table-dimensions/) and [a tournament puck](https://www.gameroomguys.com/Gold-Standard-Games-Red-3-1-4-Lexan-Air-Hockey-Puck): table, playing area, goal width, mallet limit and puck size.
- [Shuffleboard Federation table rules](https://www.shuffleboardfederation.com/shuffleboard-federation-official-table-shuffleboard-rules.html), 1 February 2024: playfield, lines, gutter, puck shape and scores.
- [FIDE Handbook C.02, chess equipment](https://handbook.fide.com/chapter/ChessEquipmentWithoutElectronicComponenets032026), effective 1 March 2026: piece heights, base proportions and square sizes.
- [Foosball table guide](https://footballmarketingagency.com/foosball-table-football-complete-2026-guide-to-dimensions-setup-and-maintenance/), 2026, and [Leonhart ball](https://shop.tablesoccer.org/en/product/balle-baby-foot-leonhart-itsf/): cabinet size and the 34.6 mm, 27 g ball.
- [Playing card dimensions, Packaging Vista](https://packagingvista.com/blog/playing-card-dimensions-and-poker-card-sizes) and [dice guide, FanRoll](https://www.fanrolldice.com/blogs/news/finding-and-caring-for-the-perfect-dice-set): card size and thickness, a deck of about 95 g, and the 16 mm die of 4 to 5.6 g.
- [Go equipment, Wikipedia](https://en.wikipedia.org/wiki/Go_equipment) and [crokinole equipment](https://crokinolerules.com/equipment/): board, line, stone, disc, peg and ditch sizes. [Crokinole, Wikipedia](https://en.m.wikipedia.org/wiki/Crokinole): the world championship in nearby Tavistock.

**Places**

- [Mackenzie King Village](https://uwaterloo.ca/campus-housing/residences/mkv), [Conrad Grebel](https://uwaterloo.ca/grebel/housing-student-life/student-services/services-grebelites) and [United College](https://uwaterloo.ca/united-college/live-at-united/undergraduate-residence): residence games rooms, and the Mackenzie King Village front desk that signs games out.
- [Kitchener Citizen, Tremaine Park table](http://www.kitchenercitizen.com/pingpongsept2016), September 2016: a concrete table of about 815 kg with a green top, steel net and rounded edges. The words cut into its net are not copied.
- [Royal Canadian Legion, Polish Veterans branch](https://www.royalcanadianbanquet.com/sports-activities): five table shuffleboards and weekly shuffleboard and dart leagues.
- [Games on Tap](https://www.gamesontap.ca/) and [Pair a Dice Café](https://www.pairadice.ca/contact): libraries of over 1,000 and over 850 games.
- [City of Waterloo drop-in programs](https://www.waterloo.ca/recreation-and-sports/sport-programs-drop-ins-and-leagues/): table tennis at the Waterloo Memorial Recreation Complex.

No page confirmed a local air hockey table or a full list of outdoor tables. Placements without a source are marked inferred in their data.

## Player experience

**Good version.** A pub has a dartboard in a worn surround, three darts in the cup and a strip to stand behind. You hold the button too long and the first dart flies high. The second hits a wire, rings, and stays on the floorboards until somebody picks it up. Flip a card table and every card on the floor can be turned over and read. Foosball rods slide and spin as far as real ones do. The chess set at a friend's house is a knight short because you pocketed it last week.

**Bad version.** The dice pick a number and animate to match it. A deck explodes into fifty-two jittering bodies and the frame rate drops. Darts stop in the air. Foosball rods pass through the cabinet. Café shelves repeat the same four boxes, and none open.

Equipment never blocks a silly choice. Darts can be thrown at a wall, a window or a person, and mallets can be carried home.

## Behaviour and numbers

Lengths are metres unless written otherwise. "Chosen" means no source gives the value.

### Two ways to use a set, one authority

Each set has exactly one authority at a time:

1. **Free handling** is the default. No generic pickup exists today, so this item registers its own interaction-arbitration provider, `player-activity-state` owner and held-prop profiles.
2. **Drill** is the existing table tennis or foosball activity. It stays available while `tabletop-minigames` is off or absent.
3. **Session** is a match run by `tabletop-minigames`. It reserves the set, moves pieces through `move`, `drive` and `release`, and reads results from this item.

A new authority may start only when the previous one has released the set; otherwise it is refused as `busy`. Leaving a session returns every piece to free handling at its present pose. During a drill, a free ball at rest on that table waits in the ball cup and returns to the same place after it.

### Timeline for each free action

"Final" is when the result is fixed and visible to others.

- **Take a piece.** E starts a reach; for a card, releasing E before 0.30 s starts it. The piece leaves the surface 0.18 s after the start, when the claim is accepted (final), and is in hand at 0.35 s. If it is gone or taken first, the hand returns empty in 0.20 s.
- **Put down.** E with a piece held shows its footprint, which follows the aim point within 1.20 m while held. On release the piece touches at 0.30 s and is let go (final). With no clear footprint it stays in hand and the footprint shows a cross.
- **Throw or slide.** Primary starts the wind-up. Speed rises evenly for 0.80 s, then stays at its maximum. The hand opens 0.10 s after release (final). E or a stumble before release lowers the arm in 0.20 s with the piece in hand.
- **Turn a card over.** Hold E for 0.30 s while aiming at a card within 1.20 m. The turn then takes 0.25 s and is final at 0.12 s, when the card is edge on. If someone else moved the card, nothing changes.
- **Shuffle a held deck.** Hold primary for 0.30 s, then one riffle runs each 1.20 s. The order changes at 0.90 s of each (final); release before that keeps the previous order. The hands square the deck in 0.30 s.
- **Deal.** Tap primary, under 0.30 s, with a deck held. One card leaves on release (final), at most one each 0.22 s. With an empty deck the hand opens with nothing in it.

There is no secondary action: `src/input.ts` ignores the right button and arbitration has only the `interact` (E) and `primary` slots. Taps and holds use its `duration`, `on` and `tap` policy. It has no press buffer, so this item adds one: a press in the last 0.15 s of an action runs when it ends, and a newer press replaces it. Primary offers must name the held item. A held deck is put down or dropped, never wound up. A paddle with its ball, or three darts, is one hand load, because `player-activity-state` allows one. It refuses `pickup` while seated, so seated play uses `use`. All times are chosen. A tap shorter than one frame gives the minimum speed.

Throw speeds in m/s, from zero to full hold: die 1.0 to 4.0, card 2.0 to 9.0, dart 3.0 to 9.0, table tennis ball 1.0 to 12.0, shuffleboard puck 0.4 to 4.0, board game piece 1.0 to 6.0. They are chosen so that the sourced dart speed of 6.2 m/s falls near the middle, at a hold of 0.427 s.

### Physical materials

This item registers named materials once with `physics.material`, then these pairs with `physics.surface`. Unlisted pairs use the solver's normal mixing. Each gives friction, then restitution:

- Tennis ball: table 0.40, 0.8756; net 0.40, 0.10.
- Foosball ball: field 0.40, 0.45; cabinet wall 0.20, 0.79; player figure 0.60, 0.55.
- Air puck: bed with blower on 0.012, 0.05; blower off 0.25, 0.05; rail or mallet 0.05, 0.85.
- Shuffle puck: waxed board 0.051, 0.05; another puck 0.10, 0.85.
- Crokinole disc: board 0.12, 0.05; disc or peg 0.20, 0.70.
- Die: felt 0.55, 0.20; hard surface 0.35, 0.45.

The tennis rebound is √(0.23 ÷ 0.30) from the sourced drop, and the foosball wall value is the existing drill's. The rest are chosen: an air puck loses 0.118 m/s each second, and a waxed board slows a puck by 0.50 m/s².

Surface pairs are global, so any surface that can change has its own material name for each table and state: the air bed on and off, the waxed board by table, and wet or dry concrete. The collider changes name through `replaceParts`. Wax registers a plain friction value for its own table again after every 10 slides, while that table is idle. A surface function would run every step, clear the contact cache and wake every sleeping body.

**Existing room collision.** The solver gives static room meshes, `r.block` barriers, doors and glass one material, `wall`, and cannot tell cork from brick. New tables are therefore drawn outside the static room mesh and supply their own fixed bodies. Loose pieces ignore the table's old `r.block` barrier, which stays for walking people, through `replaceWorld` for that one barrier. Never remove `world` from what a piece accepts, or it falls through the floor.

The solver ignores rebound below a closing speed of 0.5 m/s, so a tennis ball stops bouncing at a peak of 0.5² ÷ (2 × 9.81) = 0.013 m. That is accepted.

The solver's `resistance` lowers spin only. A solid ball that rolls without slipping therefore slows at 2/7 × resistance × radius. The existing foosball drill slows its ball by 0.552 m/s², so the foosball ball uses 0.552 × 3.5 ÷ 0.0174 = 111 rad/s². At 0.8 m/s it rolls 0.580 m. The tennis ball uses 12 rad/s² (chosen), which slows it by 0.069 m/s².

### Loose pieces, stacks and the solver limit

Thin pieces cannot be stacked as separate solver bodies, because the solver corrects overlap only beyond 1 mm and a card is 0.30 mm thick. The rules are:

- A squared deck or a pile of tiles, money or discs is **one body** with an ordered list of contents. Its box height is count × piece thickness.
- A moving single card uses a box collider of 63.5 × 88.9 × 3 mm around a 0.30 mm visible card.
- When a flat piece has a solid surface under its centre of mass, is within 2° of that surface and moves below 0.03 m/s and 0.05 rad/s for 0.05 s, it leaves the solver and joins that surface's **layer list**. Its drawn height is the surface height plus the thickness of the pieces it covers. The settling shift is at most 1.35 mm, half of 3.0 − 0.30 mm, and is spread over 0.10 s.
- A layered piece returns to the solver when it is taken, when anything pushes it with more than 0.02 N·s, when its support moves faster than 0.30 m/s or tilts beyond 15°, or when a piece under it leaves. All chosen.
- At most 64 loose pieces from this item are awake in the solver at once and at most 48 from one set. A spill beyond that travels as packets. A flipped 54-card deck becomes 18 packets of 3 cards, taken in order, and each splits into neighbouring layered cards when it lands. No card is lost.

When 64 are already awake, a new spill first uses packets of up to 6, then waits up to 0.25 s for pieces to sleep, and then drops the remainder as one pile body. The player's own thrown piece always gets a place.

### Cards

A card is 63.5 × 88.9 × 0.30 mm with 3.2 mm corner radius (chosen). A 52-card deck is 15.6 mm thick and 95 g, so one card is 1.83 g. Inventory accepts only whole grams and millimetres, so a deck is one 95 g unit and a single card is recorded as 2 g and 1 mm thick. A deck with two jokers is 16.2 mm. A 24-card euchre deck is 7.2 mm and 43.8 g. There are 52 faces, 2 jokers and 8 backs. Court cards show a goose, a streetcar conductor, a market baker and a skater. Rank and suit appear in two corners.

A deck stores an array of card numbers. A riffle cuts at a point drawn from a binomial distribution with n = the card count and p = 0.5, then takes from either packet with probability equal to its share of the remaining cards. Sessions default to seven riffles. The random stream is seeded by set and shuffle count, so a reload gives the same order. Only its holder can read a face-down card; anyone else gets `hidden`.

A thrown card spins at 40 rad/s about its thin axis (chosen) and has a drag deceleration of 0.045 × v² m/s² (chosen), so at 9 m/s it slows by 3.6 m/s². Cards do not stick in or cut anything. Wet cards curl by 6 mm across the long side and stay marked.

### Dice

A standard die is a 16 mm cube of 5 g with 1.6 mm chamfers and opposite faces adding to seven. Sets also include 4, 8, 10, 12 and 20 sided dice in the box kits. The collider is the visible body's convex hull with at most 32 vertices.

The result is never chosen in advance. When the die sleeps, the face whose normal points most upward is the result, or most downward for a d4. If that component is below 0.985, a tilt above 9.94°, the die is **cocked**, `dice` returns no value, and the thrower rolls again. A die that leaves the table still has a valid face; the rules item decides whether it counts.

`tabletopDice` in the uptown shop keeps its signature, position, prompts and 0.134 m cubes, which become foam shop dice of 72 g (30 kg/m³ × 0.134³). `Math.random` and the set animation are removed. Each die gets a speed of 1.5 to 2.2 m/s and a spin of 8 to 18 rad/s from the shop's seeded stream, and the prompt uses the solved faces. If they are cocked or still moving after 4.0 s, it offers the roll again and shows no total.

### Chess, draughts and Go

Height and base in mm, then mass in g: king 95, 42.8, 52; queen 85, 38.3, 44; bishop 70, 31.5, 32; knight 60, 27.0, 30; rook 55, 24.8, 28; pawn 50, 22.5, 18.

Heights are FIDE's. Bases are 45% of height, the middle of FIDE's 40 to 50%. Masses are chosen and total 840 g. Squares are 50 mm and the board is 440 mm wide with a 20 mm border, which fits the 450 mm free square that the home table spec reserves.

The centre of mass sits at 35% of height, set by collider mass shares. A king tips past atan(21.4 ÷ 33.25) = 32.8°, or 32.3° in the narrowest direction of its 16-sided collider. Below that a piece rocks back; past it the piece falls and rolls. A piece dragged below its neighbours' height can knock them over; a normal lift clears 110 mm.

Draughts are 30 mm discs, 7 mm thick, 6 g, stacking up to 12 as one pile body (chosen). The Go board is 424.2 × 454.5 mm with 19 lines spaced 22 and 23.7 mm, 181 black and 180 white 22.5 mm stones. A stone snaps to an intersection only during a session. The board is 4.5 mm longer than the reserved square, so it is offered only on tables with a clear square of at least 460 mm.

A club chess set adds a two-sided clock. Pressing a side stops it and starts the other within 0.05 s. It counts play time from the shared clock, so pausing the game pauses it.

### Boxed games

Eight physical kits each support five original titles, which gives 40 titles with full rules cards and boards:

1. Track and dice race. 2. Tile laying. 3. Trading and building. 4. Party and drawing. 5. Draughts and backgammon. 6. Go and other line games. 7. Crokinole. 8. Peg-board card scoring.

A kit holds a folding board, up to four sets of coloured pieces, dice, cards, tokens in trays and a printed rules sheet. A further 360 shelf titles, named from 20 first words × 18 second words, have their own spine and cover and open onto one of the eight kits in their own colours. That makes 400 titles. Copies never stand side by side.

A build check rejects every generated name within two letters of one in a reviewed, unshipped list of at least 300 real games.

Box sizes are 300 × 300 × 70, 400 × 265 × 50 and 190 × 130 × 45 mm, with masses of 1,400, 1,100 and 450 g (chosen). Opening takes 0.60 s and places the lid beside the box. A box dropped from above 1.0 m opens and spills. It can be closed with pieces missing and remembers which.

Crokinole has a 660 mm playing surface, lines at 8, 16 and 24 in across, a 35 mm centre hole, 8 pegs, 24 discs of 31.8 mm and a 51 mm ditch.

### Dartboards

The board is 451 mm wide, 38 mm thick and 5.0 kg. The centre is 1.73 m above the standing floor and the throwing line is 2.37 m from the board's face. Sectors clockwise from the top are 20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12 and 5, each 18° wide. Outer radii are: inner bull 6.35 mm (50 points), outer bull 15.9 mm (25), inner single to 99, treble 99 to 107, outer single to 162, double 162 to 170, and no score beyond 170 mm. The mount has a 700 mm surround, a cup for six darts, a scoreboard, a lamp and a raised 38 mm floor line (all chosen).

A dart is 150 mm long and 24 g (chosen within the 50 g limit). An alignment torque of 0.020 N·m per radian turns it toward its direction of travel, with damping at half of critical. With an inertia of 4.5 × 10⁻⁵ kg·m² the undamped wobble is 3.4 Hz, and it falls to under 2% within a 0.403 s flight. All three are chosen. Darts use the solver group `thrown`, which residents' live bodies already accept.

**Aiming.** The camera ray gives the aim point. The arm adds the low arc that would hit it at exactly 6.2 m/s, so the skill is in holding for the right time. At 2.37 m and equal height that arc is ½ × asin(9.81 × 2.37 ÷ 6.2²) = 18.6° and the flight lasts 0.403 s. Beyond 3.92 m the arm uses 45° and the dart falls short. Free handling adds a random spread of 0.4° (chosen).

**Contact.** At 6.2 m/s the tip moves 52 mm per step, more than the board's 38 mm, and the solver's `impact` event arrives after the bounce. A `beforeStep` listener therefore sweeps the tip through the coming step. When it will meet a tagged surface and stick, the listener queues the change to a fixed body at the contact point.

- With a speed into the board of at least 3.0 m/s and an angle within 45° of straight on, the dart sticks. Its depth is ½ m v² ÷ 60 N: 6.9 mm for the arc above and 1.8 mm at 3.0 m/s (60 N chosen).
- Wires are 1.2 mm wide. A tip within 0.3 mm of a wire's centre bounces out at 25% of its speed. A tip on the rest of the wire slides into the nearer bed.
- A slower or flatter hit bounces off. A tip that meets a dart already in the board is deflected by 5 mm and scored where it ends.
- A stuck dart is a fixed body. Pulling it takes 0.35 s. Removing or knocking down the board takes its darts with it.

A dart also sticks in cork, soft wood, drywall and foam with the same rule and resistances of 60, 220, 110 and 25 N (chosen). The game has no such data for walls today. This item adds `tag(surface, kind)`, used by its own boards and surrounds and open to room owners; it throws for an unknown kind. Untagged walls, masonry, steel, tile and glass bounce the dart.

On a person it does not stick; a restitution of 0.10 against flesh makes it drop. The damage model already applies every solver `impact` to the person or registered pane, with the thrower as `instigator`. `person-hit` only reports that contact and must never apply damage again. Only the player and standing residents in `people.selected` have live bodies, so a dart passes through a seated person until `physics-and-ragdoll` covers them. The standing player's body does not accept `thrown` either, which matters only once residents throw darts.

### Table tennis

The top is 2.740 × 1.525 m at 0.760 m. The ball radius is corrected from the drawn 23 mm to 20 mm. Net height is 0.1525 m. Indoor net posts move from ±0.802 to ±0.915, for a net 1.83 m wide (overhang chosen; the fetched pages do not state it). The players' standing positions, the reach and `rally.ts` do not change.

Each indoor table has a pocket under one end with four paddles and six balls. Paddles are 160 × 150 mm blades with 100 mm handles and 180 g (chosen). They replace both old sets: the ones drawn in the static room mesh, and the swung `paddle` models that `src/gestures.ts` and the partner in `src/eng-ping.ts` put in the hand. The net posts now stand 0.113 m outside the old 1.604 m wide collider, so each gets its own small collider. Players and the drill's partner reserve paddles for a drill, and a missing paddle prevents the drill for that side and says why.

Folding tables have two 1.37 m halves on wheels. Folding needs the pieces removed and takes 2.5 s. One half can stand upright for solo practice. Folded, it takes 1.60 × 0.75 m of floor. It is 68 kg and rolls at up to 0.5 m/s when pushed through the solver's `forceAt` (all chosen).

The concrete table is one 815 kg fixed body with rounded 25 mm edges, an anti-graffiti finish and a table-width steel net perforated with our own leaf pattern. A wet top lowers ball restitution to 0.70 and friction to 0.20 (chosen). Snow deeper than 5 mm covers the lines and stops a ball dead until somebody sweeps it, 4.0 s for each half. The Arts Quad tables stay blue. Park tables are green.

A ball resting on a surface is dented when a solver `impact` reports a body of at least 1.0 kg closing on it at 2.0 m/s or more, or when an actor's foot is planted on it (chosen). A dented ball rebounds with restitution 0.35 and rattles. The solver reports no squeezing load. A 180 g paddle never dents a ball. Drag and spin curves come from `sports-equipment-physics`, which may replace this ball's profile through `profile`.

### Foosball

The cabinet keeps its outside footprint, height, colours, 1.20 m playing length and eleven men on four rods for each side. The rods become bodies that slide and turn.

Free travel is the inner half-width 0.339 minus the outer man's offset minus 0.032 for the bumper:

- Goal: 1 man, offset 0, travel 0.120 each way (capped).
- Defence: 2 men, pitch 0.232, offset 0.116, travel 0.120 (capped).
- Midfield: 5 men, pitch 0.121, offset 0.242, travel 0.065.
- Attack: 3 men, pitch 0.196, offset 0.196, travel 0.111.

Each travel covers half the gap between its men, and the goal rod covers the 0.106 half-goal. The bumpers move to the outer men, because at the drawn ±0.307 they would leave about 12 mm of travel. The grip centre moves out from 0.567 to 0.606 and the rod tube ends at 0.676, so the handle of a rod pushed fully in starts at 0.606 − 0.073 − 0.120 = 0.413 m, 10 mm outside the 0.403 m cabinet face. Pulled fully out, it reaches 0.799 m. The standing distance moves from 0.861 to 0.930 m and `gripReach` becomes 0.606 − 0.930 = −0.324. The builder updates that constant, `src/gestures.ts` and the foosball test together.

`drive` takes a target offset and angle. Rod speed is limited to 3.0 m/s and 40 rad/s, so a foot 0.078 m from the rod moves at 3.1 m/s (chosen). Rods are driven bodies, so the ball cannot push them. A lost grip or late request leaves the rod at its last pose. The rod stops at its bumper with a knock. Neighbouring rods are 0.150 m apart and a turned foot reaches about 0.088 m, so men turned toward each other would overlap. Rods ignore each other in the solver, and `drive` stops the later one where their outlines would touch.

A goal counts when the whole ball passes the goal line: its centre is 0.0174 m beyond it. The ball drops into the return tray in 0.60 s and can be taken from the end. There are five score pegs on each side, which people move by hand. Lifting one end of the cabinet 30 mm frees a ball stuck out of reach for 5 s. The four rooms keep their table positions.

### Air hockey

The table is 2.527 × 1.308 × 0.787 m outside with a 2.362 × 1.143 m bed, 40 mm rails and 0.356 m goals with 20 mm high slots. Rail and slot heights are chosen. The puck is 82.55 × 6.35 mm and 45 g with a 24-sided collider. Mallets are 101.6 mm across, within the 103 mm limit, and 160 g, within the 170 g limit.

The blower switch at one end starts the fan. The air builds for 1.5 s, and the bed changes from the "off" material to the "on" material at 1.0 s through `replaceParts`. Switching off reverses this after 0.7 s. Without air a puck at 3.0 m/s stops after 3.0² ÷ (2 × 0.25 × 9.81) = 1.83 m. No power-cut service exists yet; its future owner calls `power(tableId, false)`, which fades in the same 0.7 s.

A mallet in the hand is limited to its half, to 6.0 m/s and to 60 N against the puck. The puck is limited to 9.0 m/s, which is 75 mm per physics step and is swept by the solver. If mallet and rail squeeze the puck, the mallet yields. A puck driven above 6.5 m/s into the upper half of a rail can leave the table. A goal counts when the puck's centre passes the slot plane. The puck falls into the end tray in 0.50 s.

### Table shuffleboard

The playing board is 6.299 × 0.508 × 0.076 m with its top at 0.762 m and a 0.140 m gutter all round. The cabinet is 6.706 × 0.864 m. Lines cross at 0.1524, 0.3048 and 1.8288 m from each end. There are four red and four blue pucks of 58.7 mm by 19.05 mm and 330 g, each widest at half height, with a mark on the cap so that teams do not depend on colour.

A slide at v m/s travels v² ÷ (2 × 0.50) = v² metres. From a puck centred 0.50 m from the near end, 2.36 m/s stops 0.229 m from the far end for 2 points and 2.392 m/s stops 0.077 m from it for 3. A session may map fine pointer motion to speed. Wax is spread with a shaker for 6 s and wears off over 200 slides, raising friction evenly from 0.051 to 0.080 (chosen).

A puck completely past a line scores its zone: 1, 2 or 3, and 4 when it hangs over the end. A puck on a line takes the lower zone. A puck whose centre passes an edge falls into the gutter. `zones` returns each puck's zone and which team leads. Only the leader's pucks ahead of the other team's best puck score.

No wishlist item owns these rules, so this item gives `tabletop-minigames` one small definition: four pucks each in turns, points as above, first to 15. The outdoor lanes at Luther Village in `src/west-lawn-*.ts` stay unchanged.

### Objects as property

Values are chosen as ordinary shop prices.

- One hand: deck 95 g, 499 cents; die 5 g, 50; three darts 72 g, 3,499; paddle 180 g, 1,999; air hockey mallet 160 g, 899; shuffleboard puck 330 g, 1,499; small boxed game 450 g, 1,999.
- Two hands: folding chess set 1,900 g, 3,999 cents; larger boxed games 1,100 and 1,400 g, up to 6,499; crokinole board 6,000 g, 19,900; dartboard 5,000 g, 6,999.
- Pushed: foosball table 85 kg, 89,900 cents; folding tennis table 68 kg, 59,900; air hockey table 110 kg, 149,900.
- Fixed: shuffleboard table 300 kg, 549,900 cents.

Inventory limits a person to 20 kg in total and a hand item to 1,200 mm, and needs both hands above 5,000 g or 600 mm. Tables are therefore pushed through the solver, never held. A pocket holds two items of at most 170 × 100 × 35 mm and 500 g. The two larger boxes do not fit the 400 × 260 × 150 mm daypack.

Each set has an owner. Taking a public or venue piece away from its room is an inventory `take` with its `case` and `location`, which marks it stolen. A borrowed residence game uses inventory's `loan`, whose actor must be the owner. Nobody lends anything at the Mackenzie King Village front desk today; milestone 10 adds a prompt at its loan shelf that makes the residence the lending owner.

### Sound

Every contact picks a sound by material pair and scales it by impulse, with at least four variations and no repeat of the last one. The set covers every game here, including the dart wire's ring and the fan hum. At most 12 sounds from this item play at once, the quietest stopping first, and the fan hum is 46 dB at 1 m (both chosen).

## States and edge cases

A set is `stored`, `free`, `reserved`, `in-play`, `spilled`, `incomplete`, `damaged` or `removed`. A piece is `in-container`, `layered`, `loose`, `held`, `mounted`, `stuck` or `retired`.

**Who records a piece.** Inventory rebuilds its whole graph on every commit and keeps every commit for ever, so it must not receive each deal or chess move. It holds each set or deck as one unit. This item records pieces near their own set, including one held in a hand there. When a piece is pocketed or goes more than 3.0 m from its set (chosen), inventory issues a unit for it, and this item keeps only that unit's id. Putting the piece back retires the unit. Each piece thus has one recorder at any moment.

Every commit goes through `preview` and then `commit` with the revision just read. A `stale` refusal is read again and tried once more; any other refusal cancels the action and says why.

- **Setup.** A feature whose `setup` rejects stops every feature and the map. This item's `setup` therefore registers only code and data. Models, textures and grip profiles load on first use.
- **Partial failure.** Opening a box loads and reserves all of its pieces before showing any. If one kind fails to load, the box stays closed, says that it will not open, and can be tried again after 2 s.
- **Late results.** Each request carries the set's revision. A result for an older one is thrown away.
- **Two takers.** This item collects claims for one step and accepts one. The first wins; in the same step the player wins, then the lowest resident id.
- **Leaving during an action.** Death, arrest, sleep or a change of room releases held pieces at the hand with the hand's velocity, limited to 3.0 m/s. Reservations end within one physics step.
- **Restart.** Places, orders of contents, stuck darts, rod poses, score pegs, blower state, wax, dents and missing pieces are saved. Loose bodies are saved with position and velocity and continue after loading. A changed set should take at most 1.5 KB and the save keeps the 200 most recently changed sets (both chosen; the builder measures a full café first). An older venue set returns to its stored state only out of sight after closing.
- **Room unloads.** A streamed room's collision leaves with it. This item freezes and records its loose pieces first and restores them when the room returns.
- **Reset.** No staff tidying or closing event exists. Milestone 10 adds a tidy pass that runs when the game clock passes a venue's published closing time and the venue is out of sight. It returns pieces inside the venue to their set; pieces that inventory records elsewhere stay missing. `business-open-close-states` may later replace the trigger. Homes are not tidied by a timer.
- **Table moved or flipped.** Everything resting on it returns to the solver with the surface's velocity.
- **Walls and glass.** Swept contact stops thrown pieces at walls, closed doors and windows, not open ones.
- **Floors and stairs.** Pieces fall to the next surface. One 2 m below the lowest floor returns to the last solid point it touched.
- **Water and fire.** Nothing spreads fire to loose objects today; a later fire owner reports exposure. Then cards, boxes and paper money burn in 6 s and leave ash. Plastic deforms after 10 s. Wood discs, balls and cards float; other pieces sink.
- **Trampling.** Actors do not trip over pieces under 25 mm high. Slipping on one waits for a slip call in the ragdoll item.
- **Big contacts.** An impact of 25 N·s knocks a dartboard off its hook, and one above 60 N·s bends a foosball rod. Vehicles strike tables through the shared collision and damage rules.
- **Animals and residents.** Neither uses these objects today; later they may call `reserve`, `move` and `release`.
- **Missing dependency.** Until furniture-asset-contract has code, tables here use their own mounts and fixed colliders, and boards go on any flat surface that passes the footprint test. Afterwards its reservations replace this item's.

## Interfaces

Code lives in `src/things/tabletop-and-bar-games-equipment/`, Blender sources in `tools/things/tabletop-and-bar-games-equipment/` and exports in `public/assets/things/tabletop-and-bar-games-equipment/`. The runtime service is `walk.games`.

- `place({id, set, room, pose, owner, evidence, variant})`: registers a set; returns `{ok, remove}` or a reason.
- `list(filter)`: sets by kind, venue, room or owner, without loading models.
- `read(setId)`: state, revision, piece places, contents count and missing pieces.
- `reserve(setId, actor, use)`: one authority, with `release`.
- `open(setId, actor, surface)` and `close`: unpack or pack a box.
- `move(pieceId, pose, seconds, revision)`: carries one piece along a clear path.
- `release(pieceId, {velocity, spin, actor})`: hands it to the solver.
- `shuffle(deckId, times)`, `draw(deckId)`, `face(cardId, viewer)`: deck actions; `face` may return `hidden`.
- `dice(setId)`: faces, cocked flags and whether all are asleep.
- `segment(boardId, u, v)`: sector, ring and points, in metres from the centre.
- `drive(tableId, rodOrMallet, target, revision)`: foosball rod or air hockey mallet target.
- `power(tableId, on)`: blower.
- `zones(tableId)`: shuffleboard zones, hangers and leader.
- `stock({shelfId, width, height, depth, seed, count})`: shelf boxes from the 400 titles.
- `profile(kind, values)`: ball flight values from the sports physics item.
- `tag(surface, kind)`: marks cork, soft wood, drywall or foam for darts.
- `on(kind, listener)`: `goal`, `stick`, `bounce-out`, `settled`, `spill`, `take`, `dent`, `person-hit`.

Every call throws for an unknown kind, game or set. Listeners run after the step, and one that throws is logged and removed.

**Uses.** This item registers one feature in `src/things/feature-modules/` whose `requires` names everything read with `ctx.get`:

- physics-and-ragdoll: `registerBody`, `drive`, `release`, `launch`, `impulseAt`, `forceAt`, `torque`, `material`, `surface`, `replaceParts`, `replaceWorld`, `sweep`, `beforeStep` and `on`.
- inventory-and-ownership: kinds, `preview`, `commit`, `take` and `loan`.
- held-props-and-grips: profiles for card, deck, die, dart, paddle and mallet. `profiles.ts` throws for a grip mode outside its fixed list, so this item reuses a mode or adds one there. `city.propHands` belongs to `loose.ts` and is not replaced.
- interaction-arbitration and player-activity-state: the offers, intents and hand load above.
- game-clock for the chess clock and tidy pass; save-state; placement-data; damage-model; level-of-detail.
- material-library `openMaterials` and `bind`; asset-pipeline manifests, sockets and collider shapes; localized-text-system for prompts, rules sheets and numbers.
- audio-system `register(owner, key, source)` for every sound, with sources and rights recorded by sound-asset-pipeline.

**Hooks for dependents.** None of these items has code. Only `tabletop-minigames`, `basements-generator`, `office-interiors-generator`, `coin-operated-amusements`, `sports-equipment-physics` and `furniture-asset-contract` have specs; the rest are wishlist items. Until they exist, this item places its own sets in existing rooms.

- `tabletop-minigames` receives a table description from `place` through its `addTable` once a rules item has registered that game.
- `game-euchre-and-cards`, `game-chess`, `game-darts`, `game-table-tennis` and `game-foosball-air-hockey` read `draw`, `dice`, `segment`, `drive` and events, and send moves back.
- `pub-and-bar-interiors`, `residence-common-spaces`, `basements-generator`, `office-interiors-generator` and `mackenzie-king-village` call `place`.
- `arts-quad` and `public-courts-and-greens` give outdoor table positions.
- `books-media-and-paper` uses only `stock`; `coin-operated-amusements` uses `power`; `social-game-night`, `comp-chess-tournament` and `hobbies-and-quiet-pastimes` use `reserve` and `list`.

**Replaced code.** This is the full list of callers in `src/`:

- `pingPong`: `city-mkv-room`, `city-rev-dining`, `city-wmrc-pavilion`, `eng-study`, `west-grebel-games`, `west-jerome-commons`, `west-jerome-residence`, `west-renison-luxton`, `west-v1-commons` and `west-watson`. `quadTennis`, called from `src/site.ts`, serves the two outdoor tables. Signatures, room colliders and prompts stay; the drawing and the loose paddles move here. The swung paddles in `src/gestures.ts`, `src/life.ts` and `src/eng-ping.ts` change with them.
- `foosball`: `city-mkv-room`, `west-grebel-games`, `west-jerome-residence` and `west-renison-luxton`. Signature and collider stay. `src/gestures.ts` uses its `gripReach` and `handleY`.
- `tabletopDice`: `shops-west` only.

Tests to keep passing, all in `tests/` and ending `.test.mjs`, are `engineering`, `west-foosball`, `rally`, `resident-model`, `city-mkv`, `city-rev`, `city-wmrc`, `west-grebel`, `west-jerome`, `west-renison`, `west-village`, `shops`, `inventory-and-ownership` and `interaction-arbitration`. The foosball test needs exactly eight objects named `Foosball rod` or `Foosball striker` and two controls. Only its grip point (0, 0, 0.567) changes, to 0.606.

**When rules conflict.** The recorder under "Who records a piece" decides where a piece is, the solver decides a result, and a rules item decides what it means. Evidence for a named place overrides a generated share. This spec replaces the old table and ball sizes, but old room positions win.

**Test control.** Milestone 1 adds a new getter, `gamesLab`, to the `window.walk` object that `src/main.ts` builds only with `?qa` on localhost. It offers `fixture(name, seed)`, `release(piece, {from, speed, pitch, yaw, spin})`, `advance(seconds)`, `read()`, `camera('normal' | 'wide' | 'contact')`, `goTo(setId)`, `level(0 | 1 | 2 | 'auto')`, `count()` for triangles, draws and texture bytes, and `throwDice(count, seed)`. `release` applies no hand error. `advance` runs the solver at its own 120 Hz step.

## Coverage

**Sourced or already in the map**

- Ten rooms that call `pingPong`, and two Arts Quad tables: corrected tables with real paddles and balls.
- Four rooms that call `foosball`: working rods.
- Uptown games shop: physical shop dice, eight open demonstration sets, a shelf of 120 boxes.
- Games on Tap, 321 Weber St N: 1,000 boxes. Pair a Dice Café, 258 King St N: 850 boxes.
- Polish Legion, 601 Wellington St N: five shuffleboard tables; four dartboards (count inferred from its league).
- Tremaine Park, Kitchener: one concrete table.
- Mackenzie King Village, Grebel, United College: residence games shelves, with a front-desk loan shelf at Mackenzie King Village.

**Inferred for named places.** Aurora Pool and Darts gets six dartboards, the Duke of Wellington two, and Waterloo Memorial Recreation Complex four folding tables instead of the usual two, besides its pavilion table. These counts are chosen.

**Generated shares.** Each share is chosen and applied by ranking a stable hash of the building or household id, so the same places always have the same games.

- Homes: 88% a deck of cards; 62% two to six boxed games; 14% a chess set; 9% crokinole; 4% a folding tennis table and 3% foosball where a room has the space.
- Home games basements: the first that fits of tennis, foosball in 2.60 × 2.40 m, then a dartboard.
- Bars and pubs: 35% one or two dartboards; 10% shuffleboard; 10% foosball; 60% cards or a peg board behind the bar.
- Other cafés: 25% a shelf of 6 to 20 boxes.
- Residences: every common lounge a shelf of 8 to 24 boxes; 50% of games rooms foosball and 50% table tennis.
- The 17 community centres in the landmark register (14 under `kitchener-community-centres`, Albert McCormick, Moses Springer and Waterloo Memorial Recreation Complex): two folding tables, cards and boards; the first five by rank also air hockey.
- Offices over 40 staff: 15% table tennis or foosball in the break room.
- Arcades and bowling: air hockey where `coin-operated-amusements` asks for it.

A dartboard needs a clear 3.00 × 1.50 m lane that crosses no door. Table tennis needs 5.50 × 3.00 m, air hockey 4.40 × 2.60 m, and shuffleboard 7.90 × 2.10 m. A table that does not fit is replaced by the next smaller game. Other outdoor concrete tables appear only where `public-courts-and-greens` data has one. Tremaine Park is not in the landmark register, so the builder positions it from the cited article and marks it inferred.

Where an interior does not exist yet, as for most venues above, the set is recorded as `waiting-for-room` and appears when the room's owner calls `place`. The last milestone reports these by name.

## Art direction

All artwork, titles and board layouts are ours. No equipment carries a real maker's mark.

**Look.** Pieces are plain, well made and used. A pub dartboard is paler around the treble 20. Foosball men have chipped toes. Shelf boxes have crushed corners, tape and faded spines. Wear comes from the material library: 20% clean, 65% used and 15% worn.

**Variants.** 8 card backs; 6 chess materials × 5 board finishes; 400 box titles; 6 dartboard surrounds × 4 wear patterns; 5 table tennis finishes; 6 foosball cabinets, the four existing ones keeping their red and yellow teams; 4 air hockey tables; and 6 shuffleboard cabinets.

**Models.** Small pieces follow the asset pipeline's limits of 2,000, 500 and 100 triangles for objects up to 0.5 m. Tables follow 8,000, 2,000 and 500. Foosball uses about 7,130 at full detail and a full chess set 14,760: 16 pawns × 320, 4 rooks × 420, 4 knights × 900, 4 bishops × 460, 2 queens × 620 and 2 kings × 640. Its two reduced levels are 3,690 and 900. A card is 28 triangles and an instance of one mesh.

**Textures.** One shared library uses BC7 compression with mipmaps. A 1,024 px layer is 1.398 MB and a 512 px layer is 0.350 MB.

- 62 card faces, jokers and backs, 186 × 256 px, 20 per layer: 4 layers, 5.592 MB.
- 400 box spines, 128 × 32 px, 256 per layer: 2 layers, 2.796 MB.
- Dartboard, table graphics, clocks, Go and crokinole: 4 layers, 5.592 MB.
- The 8 nearest box covers at 512 px: 2.796 MB. The 4 nearest open boards at 1,024 px: 5.592 MB.
- **Total: 22.37 MB.**

Covers and boards under 64 px on screen use a small tile from the spine layer.

**Worst visible counts**

- Games café: 120 near boxes × 44, 880 far × 12, 3 open kits × 4,000, 17 × 700 = 39,740 triangles, 20 draws.
- Chess tournament: 2 sets × 14,760, 6 × 3,690, 12 × 900, 20 clocks × 200 = 66,460 triangles, 22 draws.
- Legion: 5 shuffleboards, 40 pucks, 4 dartboards, 24 darts: 20,700 triangles, 12 draws.
- Residence games room with an open chess set: 27,168 triangles, 17 draws.

These counts are planned, not measured. The item's limit in any view is 90,000 triangles, 32 draws and 22.4 MB, inside the first laptop allowance that `performance-budget` gives a new item: 100,000 triangles, 32 draws, 32 MiB and 1 ms.

The phone allowance is 50,000 triangles, 16 draws, 16 MiB and 2 ms. There a tournament shows 1 full set, 5 middle and 14 low, plus clocks: 14,760 + 18,450 + 12,600 + 4,000 = 49,810 triangles. Covers fall to the 4 nearest and boards to the 2 nearest, all at 512 px, for 13.98 + 1.40 + 0.70 = 16.08 MB, or 15.3 MiB. Scenes above 16 draws share batches on phones.

This item's own code may use 0.5 ms a frame (chosen). The solver cost of 64 awake pieces has never been timed; 3.0 ms in total at the 95th percentile on the Mac mini is a chosen target above the 1 ms allowance. Milestone 1 measures it first. If `performance-budget` does not grant it, the 64-piece limit comes down until the cost fits.

A reduced level is used only when no edge moves by more than half a pixel, and it must pass the level match under Acceptance checks. The builder reviews models beside the provisional `campus-bench` from `art-reference-set`.

## Milestones

```json
[
  {"title":"Cards and decks", "goal":"A deck in one existing residence room holds real ordered cards that can be taken, shuffled, dealt, turned, thrown, spilled and saved. Adds pickup, piece records, the layer rule, gamesLab and the solver timing."},
  {"title":"Dice and the games shop table", "goal":"Dice give their result from the solved resting face, cocked dice are reported, and the uptown shop's big dice use the same physics."},
  {"title":"Chess, draughts and Go", "goal":"Weighted sets, boards that fit home tables, a chess clock and three detail levels support twenty boards in one room."},
  {"title":"Boxed board games and crokinole", "goal":"Eight kits, forty full titles and 360 shelf titles open, spill, pack and remember missing pieces, and shelves fill through one stock call."},
  {"title":"Dartboards and darts", "goal":"Darts fly, stick, bounce off wires, score by where the tip ends, and behave correctly against walls, glass and people."},
  {"title":"Table tennis indoors and outdoors", "goal":"All twelve existing tables get correct nets and real paddles and balls, and folding and concrete tables react to weather."},
  {"title":"Foosball with working rods", "goal":"All four existing tables get rods that slide and turn and a physical ball, while the old drill still works."},
  {"title":"Air hockey", "goal":"A table with a switchable air bed, fast puck, limited mallets and goals works in its fixture and the first existing room it fits."},
  {"title":"Table shuffleboard", "goal":"A full-length waxed table with eight pucks, gutters, zone scoring, wax wear and a small rules definition works in its fixture and the first existing room it fits."},
  {"title":"City coverage", "goal":"Every named place and share in both cities is placed or reported as waiting for its room, with saves, theft, loans, tidying and the full budget confirmed."}
]
```

## Acceptance checks

**Shared setup.** No fixture exists today; each milestone delivers those its checks name. Run each check as a capture harness case on localhost at 960 × 540, pixel ratio 1, with `sky` clear, `when` `"2026-12-19T12:00:00-05:00"`, `seed` 17, and the fixture registered by `registerCapture`. Replacing `Date.now` alone does not set the date. Then call `await walk.streaming.drain()`, `walk.update(0, true)` and `walk.render()`. The fixture is centred at 57.8 m east, 58.1 m south, at height G = `walk.plan.terrain.at(57.8, 58.1)`, on the paved Two Row Path in the map data. The builder first confirms that the ground is flat, or moves every coordinate by one common offset. The plain fixture is a 1.0 m square table at 0.76 m; large tables replace it at the same centre, long side east to west.

- **Normal camera S:** `walk.go(57.8, 59.6, 0, 0.18)`.
- **Wide camera W:** eye (62.3, G + 3.0, 62.6), target (57.8, G + 0.9, 58.1), 50° field of view.
- **Contact camera C:** 0.60 m from the named contact, looking down 30°.

Positions called x are metres along the table from its centre. Unless a tolerance is given, lengths match within 10 mm. Times are read from the solver trace within one 1/120 s step. **Level match** means that `level(0)` and `level('auto')` cover identical pixels and no channel differs by more than 2 of 255.

1. **Milestone 1, normal view.** `fixture('deck', 17)`, camera S. Press E at 0.00 s aimed at the deck. It leaves the table at 0.18 s and is in the hand at 0.35 s. Tap primary five times, 0.25 s apart, from 1.00 s, each held 0.05 s. Five cards leave, 47 remain, and the deck's height falls from 15.6 to 14.1 mm. Put the deck down, then hold E on each card; it is turned 0.55 s after the press. Each face can be named in an image from C.
2. **Milestone 1, wide view.** `fixture('deck-54', 17)`, camera W. Flip the table with 60 N·s. At most 48 bodies from the set are awake at any step. By 6.0 s all 54 card numbers appear exactly once, all layered and none below the ground. No landed packet is drawn as a solid block.
3. **Milestone 1, edge case.** Camera C. With a deck held, press primary and release it at 0.90 s, 0.60 s into the first riffle. Save, reload and draw all cards. The order is the one before the riffle. Ask for a face-down card's face as another actor; the answer is `hidden`.
4. **Milestone 2, normal view.** `fixture('dice-felt', 17)`, camera S. Hold primary for 0.40 s with two dice, which gives 2.5 m/s. Both sleep within 4.0 s on or below the table. `dice` equals the faces visible from C.
5. **Milestone 2, fairness.** `throwDice(6000, 17)` without drawing. Each face is expected 1,000 times. Chi-square with five degrees of freedom is below 20.5 (p = 0.001). The same seed gives identical faces again.
6. **Milestone 2, wide view and edge case.** Camera W shows a die leaning on a 5 mm card edge at sin⁻¹(5 ÷ 16) = 18.2°. Its upward component is 0.950, below 0.985, so it is reported cocked. Then use the existing prompt in the uptown games shop; the number in the text equals the faces and no total appears before both dice sleep.
7. **Milestone 3, normal view.** `fixture('chess', 17)`, camera S. The board is 440 mm wide, all 32 pieces stand in their squares and the six kinds can be told apart in the image. Move a knight 100 mm; its lift clears 110 mm and nothing else moves.
8. **Milestone 3, edge case.** Camera C. Release the king tilted by 28° and then by 37°. It returns upright from 28° and falls from 37°.
9. **Milestone 3, wide view and detail.** `fixture('tournament', 17)` places 20 boards 1.8 m apart. From W the set uses at most 66,460 triangles and 22 draws and passes the level match.
10. **Milestone 4, normal view.** `fixture('box-track', 17)`, camera S. Opening takes 0.60 s. The number of pieces shown equals the rules sheet's list. Pocket one token and close the box; `read` reports one missing, inventory holds one unit for that token, and both are the same after a save and reload. Moving ten other tokens on the board adds no inventory commit.
11. **Milestone 4, wide view.** `fixture('game-wall', 17)`, 1,000 boxes on shelves, camera W. There are 400 different titles, none beside its own copy. The scene uses at most 39,740 triangles, 20 draws and 22.4 MB of textures. The build's name test rejects three planted names, each within two letters of a listed one.
12. **Milestone 4, edge case.** Drop a box from 1.2 m at camera C. It lands at √(2 × 1.2 ÷ 9.81) = 0.495 s, opens and spills, with at most 48 pieces awake. Then open `fixture('box-broken', 17)`, whose token model address does not exist. The box stays closed with no loose pieces, and the map and every other feature keep running.
13. **Milestone 5, normal view.** `fixture('dartboard', 17)` puts the board's face at 57.10 m south, facing south. From S the toe is at 59.47 m south, which is 2.37 m away. Release a dart with its tip above the line at height 1.73 m, 6.2 m/s, 18.61° up. It arrives after 0.403 s, sticks 6.9 ± 0.5 mm deep and scores 50.
14. **Milestone 5, slow throw and wide view.** Repeat at 6.0 m/s and 5.6 m/s with camera W. They land 54 ± 3 mm and 180 ± 4 mm below the centre, for 3 points and 0 points. W shows one dart inside the rings and one below them.
15. **Milestone 5, edge case.** Camera C. Release a dart level at 5.0 m/s with its tip 0.10 m from the board, aimed so that after a 2.0 mm fall the tip meets the treble 20's outer wire within 0.1 mm of its centre. It bounces out at 1.25 ± 0.1 m/s. At 2.8 m/s into a bed it does not stick. At 6.2 m/s it sticks in neither a window nor an untagged wall, but 4.2 ± 0.5 mm deep in a fixture panel tagged `drywall`. Fired level at 6.2 m/s from 0.30 m at the chest of a standing resident from `people.selected`, it leaves at no more than 0.62 m/s along the contact normal and sends one `person-hit`. The damage model records exactly one contact. A square hit arrives with 0.149 ± 0.005 N·s.
16. **Milestone 6, normal view.** `fixture('tennis-indoor', 17)`, camera S. Drop a ball with its underside 0.300 m above the top at x = −0.60. Contact is at 0.247 s and the rebound is 0.230 ± 0.010 m. The net is 0.1525 m high and 1.83 m wide.
17. **Milestone 6, edge case.** Camera C. Release a ball at x = −0.60 with its centre 0.880 m above the floor, level, at 5.0 m/s. It reaches the net after 0.116 s at a height of 0.814 m, below the 0.9125 m net top. It returns at no more than 0.55 m/s and never crosses. Then drop a 2.0 kg block from 0.300 m above a ball at rest on the table. It closes at 2.43 m/s, the ball sends one `dent`, and its restitution becomes 0.35. From 0.100 m the block closes at 1.40 m/s and does not dent a new ball.
18. **Milestone 6, existing tables, wide view.** `walk.go(-20.113, 81.573, 2.909, 0.18)` faces the two existing Arts Quad tables at (−23.774, 82.751) and (−20.594, 83.609). Compare images from before and after the change: they are still blue and in place, with separate paddles. Repeat in rain once the top is wet; the same drop rebounds 0.300 × 0.70² = 0.147 ± 0.010 m. The old drill completes, with these paddles in both players' hands.
19. **Milestone 7, normal view.** `fixture('foosball', 17)`, camera S. Push each rod to both ends. Travel matches the list above within 2 mm, and no bumper, man or grip crosses the cabinet. With all rods turned 90°, roll a ball from x = −0.50 at 0.80 m/s along a clear line; it stops at x = 0.08 ± 0.03.
20. **Milestone 7, wide view.** Camera W. Swing the attack rod at 40 rad/s into a ball at rest. The ball leaves at no more than 5.0 m/s (3.12 × 1.55 = 4.84), stays inside the field unless it clears the wall, and a clean shot sends one `goal`. It reaches the tray 0.60 s later.
21. **Milestone 7, edge case.** Visit all four existing tables with `goTo`. Both standing places at 0.930 m are clear of walls and furniture, and hands stay within 3.1 mm of the grips during the old drill. If a stand is blocked, that side reports `blocked`; the room is not changed. Turn two neighbouring rods toward each other; the second stops before their men overlap. The updated foosball test passes, including its drill at 17, 30 and 144 frames per second.
22. **Milestone 8, normal view.** `fixture('air-hockey', 17)`, camera S. With air on, release the puck at x = −1.00 at 3.0 m/s. At x = 1.00 it moves at √(9 − 4 × 0.1177) = 2.92 ± 0.03 m/s. With air off it stops after 1.83 ± 0.05 m.
23. **Milestone 8, wide view and edge case.** Camera W. Release at 9.0 m/s at 45° to a rail. It stays inside every rail through ten contacts and never gains speed. Switch the fan off while the puck moves; the bed material changes 0.7 s later. Press the puck between mallet and rail for 2.0 s; from camera C overlap stays under 1 mm and nothing is thrown out.
24. **Milestone 9, normal view.** `fixture('shuffleboard', 17)`, camera S. From a puck centred 0.50 m from the west end, 2.00 m/s travels 4.00 ± 0.05 m. A second at 2.360 m/s stops with its centre 5.570 m along and scores 2.
25. **Milestone 9, wide view and edge case.** Camera W. Place a puck by the test control with its centre 15 mm inside the far end; it hangs over and scores 4. Another touching the 0.1524 m line scores 2, not 3. A puck released at 3.0 m/s falls off the far end into the gutter and scores 0. After 200 slides, 2.00 m/s travels 4 ÷ (2 × 0.080 × 9.81) = 2.55 ± 0.05 m.
26. **Milestone 10, normal views.** Use `goTo` for Games on Tap, Pair a Dice, the Polish Legion, Tremaine Park and one existing residence room. The first three have no interior today. Each place shows its equipment, or `list` gives `waiting-for-room` and names the interior. Either way the first four record 1,000, 850, five and one.
27. **Milestone 10, wide data check.** A script reads all sets without drawing. The 17 community centres have 36 folding tables (16 × 2 + 4) and five have air hockey. Home shares match the table within 0.5 percentage points. No set overlaps a wall, door swing or other set, and each play area is clear. Running it twice gives the same bytes.
28. **Milestone 10, edge case.** No pub interior exists, so `fixture('venue', 17)` supplies one with closing time 13:00, a paddle, a card table and a dartboard. Take the paddle 10 m away, flip the table, leave a dart in the board, then save and reload. All three changes remain, and inventory marks the paddle stolen. Go 200 m away and move the game clock past 13:00. The tidy pass returns the cards and dart; the paddle stays missing. At the Mackenzie King Village shelf, borrow a box; inventory shows a loan, not a theft.
29. **Milestone 10, detail.** From camera W and at 5, 10, 20 and 40 m, every table and set passes the level match in clear noon light, at night under a lamp and in rain.
30. **Milestone 10, performance.** On Ralph, outside the capture harness and with the clock running, use `fixture('worst', 17)`: 20 chess boards and a 64-piece spill. Record 1,800 frames. At the 95th percentile this item's code takes at most 0.5 ms, and with its solver work at most the figure granted after milestone 1's measurement (target 3.0 ms). This item stays within 90,000 triangles, 32 draws and 22.4 MB, and the whole view within 1,500 draws and 5,000,000 triangles. The phone version stays within 50,000 triangles, 16 draws and 16 MiB.

## Out of scope

- Match rules, scoring screens, opponents, betting and cheating detection: the `game-*` items and `tabletop-minigames`, except the shuffleboard definition.
- Pool tables and cues, including the thirteen existing tables: `game-pool` and `pub-and-bar-interiors`.
- Video cabinets, coin slots and claw machines: `coin-operated-amusements`.
- Ordinary furniture and new interiors.
- Ball drag and spin curves: `sports-equipment-physics`. Injury from darts: the damage model.
- Casino equipment, lawn games, and digital or online versions.
