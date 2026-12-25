# Woodworking

## Summary

The player walks up to a wood bench, a saw station or a lathe, presses E once and watches the character cut, drill, rout, turn, sand and join real stock into a finished piece. Eleven new results join the existing wooden spoon: a wall shelf, toy car, house sign, sized panel, turned leg, spinning top, step stool, side table, picture frame, threshold ramp and kicker ramp. Each can be hung, set down, rolled, spun, walked up or built into something larger, and its joints and surface show how well it was made. Residents use the same stations. Workshops place the equipment through one registration call, and one public bench in Engineering 7 works before those places exist.

## References

All pages were consulted on 24 December 2026. No footage was timed for this spec. The only counted footage was counted by the author of the [crafting system spec](crafting-system.md).

- [Animal Crossing: New Horizons workbench clip](https://tenor.com/view/acnh-animal-crossing-nintendo-switch-nintendo-crafting-gif-17651664), 28 June 2020. The crafting system spec counted a 0.35 s raise, 0.15 s strike and 0.10 s recovery at 50 ms per frame. Take this 0.60 s stroke. It is a hammer stroke, so its use for saws, routers and the lathe is chosen and must be confirmed in the running game.
- [Woodwork Simulator review, PC Gamer](https://www.pcgamer.com/woodwork-simulator-is-the-dark-souls-of-making-birdhouses/), undated. Take the shavings and rhythm it praises. Avoid the control modes it criticises.
- The Sims 4 woodworking table, from search summaries of [Carl's guide](https://www.carls-sims-4-guide.com/skills/handiness/) and the [Sims wiki](https://sims.fandom.com/wiki/Woodworking_table). Take the single choice of project and quality that rises with skill.
- [University of Waterloo E5 Wood Shop](https://uwaterloo.ca/engineering-student-shops/e5-wood-shop) and its [equipment page](https://uwaterloo.ca/engineering-student-shops/e5-wood-shop/equipment), undated: a CNC router, band saw, drill press, belt sander and compound mitre saw, but no table saw or lathe.
- [Kwartzlab, Community Edition](https://www.communityedition.ca/kwartzlab-provides-members-access-to-invaluable-tools/), 9 April 2026, and the search summary of a [CBC article](https://www.cbc.ca/news/canada/kitchener-waterloo/kitchener-kwartzlab-creators-artists-makers-power-tools-1.7282322): a lathe, mitre saw, table saw, band saw and drill press at 145 Bedford Road, Kitchener.
- [DEWALT DWE7485 table saw](https://www.coastaltool.com/products/dewalt-dwe7485-8-1-4-compact-jobsite-table-saw), product page, undated: 210 mm blade, 65 mm depth of cut and 622 mm rip.
- Product pages read only through search summaries, undated: [DWS713 mitre saw](https://www.directools.com/item/?item_id=8286) with a 254 mm blade and 528 × 414 × 349 mm. [DWE6423 sander](https://www.dewalt.ca/product/dwe6423k/5-variable-speed-random-orbit-sander-kit-hl-pad) with a 125 mm pad and 1.54 kg. [DWP611 router](https://www.burnstools.com/dwp611-1-1-4hp-compact-router) at 2.09 kg. [DCD771 drill](https://www.acmetools.com/dewalt-20-v-max-li-ion-compact-drill-driver-kit-dcd771c2/885911325905.html) at 1.63 kg. [Rikon 70-220VSR lathe](https://www.leevalley.com/en-us/shop/tools/power-tools/lathes/101468-rikon-70-220vsr-midi-lathe) with 318 mm swing, 508 mm between centres and 1,035 × 305 × 445 mm.
- [Sjöbergs Original 1900 bench](https://toolstoday.com/sjobergs-original-1900-workbench.html), undated, search summary: a 1,805 × 600 × 60 mm top at 900 mm height.
- [American Association of Woodturners lathe speeds](https://assets-002.noviams.com/novi-file-uploads/aawood/pdfs-and-documents/safety/SafetyLatheSpeed.pdf), undated, read directly: up to 3,000 rpm for 1 inch, 2,000 rpm for 2 inches and 1,500 rpm for 3 inches, starting slow until the blank is round.
- [Shop tool noise levels](https://woodworkingcove.com/how-loud-are-woodworking-tools/), 23 August 2026: routers 92 to 94 dBA, table and mitre saws 86 to 94 dBA and hand drills 98 dBA.
- [Cornell table saw safety](https://ehs.cornell.edu/node/1988), undated. Take the poses: stable footing, guard fitted and no reaching over the blade.
- Ownership: a search summary of a [1993 American Woodworker survey](https://preserve.lehigh.edu/_flysystem/fedora/2025-09/0357.03.01.10.pdf) puts drills and circular saws first. No Canadian figure was found.
- Game sources read: the [direction](../direction.md), the specs for [crafting](crafting-system.md), [held props](held-props-and-grips.md), [materials](crafting-materials.md) and [physics](physics-and-ragdoll.md), the code of the features named under Interfaces, `src/project-shop.ts` and `src/eng-plan.ts`. Tools-and-yard-equipment has no spec, so its wishlist entry was used.

## Player experience

The player stands within reach of a bench that has one pine board on it. The prompt reads "Make a wall shelf (2.4 s, standard, 5% risk)", with the verb taken from the route. They press E. The character steps to the bench, takes the saw from its hook as the first arm raise begins, and cuts on the beat. Dust falls, the pieces separate, the drill replaces the saw on a raise, and the sander finishes the edge. On the fourth contact the finished shelf is on the bench. A second press picks it up. Facing a wall and clicking hangs it there.

A clipboard stands at the left end of every station. Looking directly at it changes the prompt to "Turn to the plan for a house sign". Each press turns to the next plan that this station family can make, and a small coloured drawing on the page changes with it. With no plan chosen, the station offers the first plan the stock allows, in alphabetical order of product ID, so a fully stocked public bench opens on the house sign. A chosen plan that cannot start would hide every offer, so the clipboard skips such plans and clears the choice when its stock or power goes.

The camera stays free during the work, so the player can look around the character at the cut. Walking away stops the motor and leaves the original stock on the bench with the marks already made in it.

In a good version the tool in the hand does the cutting and the kerf appears only under the blade. A bad version, never allowed, plays one hammering loop while an object pops in, asks for a mini-game, a held button or a drying wait, or hides quality in a number.

The clipboard press is optional and exists because the crafting-interface item has not been built.

## Behaviour and numbers

### Stations and tools

All three station families are attended, so no unattended machine job is used. Levels are those of the crafting system: 1 is hand or basic and 2 is powered workshop.

|Family|Equipment|Capabilities and levels|
|---|---|---|
|`wood-bench`|Bench, handsaw, hand drill, sanding block, gouge, mitre box, four clamps, glue and screws|saw 1, drill 1, sand 1, carving 1, mitre 1, join 1|
|`wood-bench` with the power set|The above plus jigsaw, cordless drill, random orbital sander and compact router|saw 2, drill 2, sand 2, rout 2|
|`wood-saw`|Table saw and mitre saw on one stand, two clamps|saw 2, mitre 2, join 1|
|`wood-lathe`|Midi lathe on a stand, with its gouges|turn 2|

Every saw and mitre tool has `maxLength` 2,440 mm (chosen, a standard 8 foot sheet). The limit is checked only for the slots in a need's `covers`, so every saw and mitre need lists its wood slots. The jigsaw, sander, router, table saw, mitre saw and lathe have `powered: true`. The cordless drill has `powered: false`, because its battery is charged and works in a blackout. A provider may register any subset of the tools, and a missing tool removes only the routes that need it.

The crafting system already picks the highest usable tool for each need, so a power cut before the press changes the tool, risk and grade. A cut during a job cancels it if that job chose a powered tool.

Dimensions, as width × depth × height:

- The bench is 1.805×0.600×0.900 m, from the Sjöbergs sheet, with a 60 mm top and 19 mm dog holes.
- The saw stand is 1.600×0.700×0.900 m to the table surface (chosen). The table saw takes the left 0.750 m and the mitre saw the right 0.528 m.
- The lathe is 1.035×0.305×0.445 m on a stand 1.100×0.500×0.750 m. Its spindle is at 1.070 m (chosen, near the student's elbow).

The stance base is the worker's floor position. The front face of the equipment is 0.320 m ahead of it, 0.030 m clear of the player controller's 0.29 m capsule. The work point is 0.420 m ahead of the base, 0.100 m inside the front edge. It is 0.950 m above the floor at the bench and saw and 1.070 m at the lathe. With the crafting system's shoulder height of 1.374 m, the bench distance is √(0.420² + 0.424²) = 0.597 m. The upper body leans 15° (chosen), which brings the shoulder about 0.109 m forward and 0.014 m down for a pivot at 0.950 m. The reach is then √(0.311² + 0.410²) = 0.515 m.

### One press, one timeline

The stroke is the crafting system's: raise peak at 0.35 s, contact at 0.50 s and recovery to 0.60 s. The number of strokes for difficulty 1, 2 and 3 is 4, 8 and 16, so jobs last 2.40, 4.80 and 9.60 s.

1. At 0 s the down edge of E starts the job. The plan, tools and draw are fixed by the crafting system. A held or repeated E does nothing more.
2. From 0 to 0.35 s the character moves in a straight line from its position to the base and turns to face the work point with smoothstep easing. The start must be within 0.650 m of the base (chosen). Average speed at that limit is 0.650 ÷ 0.35 = 1.86 m/s, just under the player's 1.93 m/s walk. In the same interval the hand reaches the tool and lifts it.
3. At each contact the current operation advances by one step, its sound accent plays and chips fly.
4. When the next stroke belongs to another operation, the hand swaps tools during that stroke's 0.35 s raise.
5. At the last contact, total minus 0.10 s, the crafting system decides success or failure and commits the units. Only then can another item observe a result.
6. At the total the job finishes, the tool is on its hook and the character stands free at the base. A finished piece waits at the output.

`sample(actor, stroke)` returns `undefined` when the actor's feet are more than 0.650 m from the base horizontally. Before a job this hides the offer as `unavailable`, and during one it cancels with `closed`. `sample` also returns `undefined` when the player controller's `canStand` or `probeMove` finds the base or the path to it blocked. The move uses the controller's `requestMove` once per fixed step, each with a fresh token and the session, generation and step from `readMotion()`. It sweeps for collisions and leaves velocity alone, so the job is not cancelled as movement. Movement keys pressed at any time cancel.

Look input stays free. The animation holds the character's heading and leaves the aim alone.

### Operations

Each route has an ordered list of operations. With N strokes and k operations, every operation gets floor(N ÷ k) strokes and the remainder goes one each to the earliest. So 4 strokes over 3 operations give 2, 1, 1, while 8 give 3, 3, 2 and 16 give 6, 5, 5. No operation here ever receives zero.

A share is 1 ÷ the operation's strokes.

|Operation|Hand tool action|Power tool action|Change at each contact|
|---|---|---|---|
|Saw|0.30 m push from 0.35 to 0.50 s|Jigsaw or fed board travels one share|A 3 mm kerf grows one share|
|Mitre|Same, in the mitre box|Mitre head drops 0.15 m|One 45° or square cut completes|
|Drill|Crank turns twice|Bit plunges 20 mm|One pair of 4 mm holes appears|
|Rout|None|Router advances one share|A 6 mm wide, 5 mm deep groove grows|
|Carve|Gouge pushes 60 mm|None|Facets replace one share of the surface|
|Turn|None|Gouge moves along the rest|The profile moves one share from square to final|
|Sand|Block slides 0.20 m|Sander slides 0.20 m|Saw marks fade over one share|
|Join|Glue, clamp or screw|Drill drives screws if present|One share of the parts is dry-fitted|

These sizes and stroke lengths are chosen to be visible at the normal camera distance. Glue needs no drying wait. Glue and screws come with the station and are not counted as stock.

The lathe turns at 1,200 rpm for roughing, 2,000 rpm for shaping and 1,500 rpm for sanding. The middle value is the association's 2 inch limit and the others are chosen below it. The drawn rotation uses a blur band above 600 rpm (chosen) so that it does not alias.

### Risk, grade and what they look like

Use the crafting formulas unchanged. S is practice level, D is difficulty and B is the smallest surplus of tool level over need. Failure is F = max(0, 10D − 4S − 5B) percent. Quality is Q = min(100, 50 + 5S + 5B − 5D). Below 50 is rough, 50 to 79 is standard and 80 or more is fine.

|Grade|Joint gap|Surface|Stance of furniture|
|---|---|---|---|
|Rough|2.0 mm|Saw marks 0.5 mm deep, roughness 0.80, two pencil lines left|Leans 2.0° with one foot raised|
|Standard|0.7 mm|Faint sanding lines, roughness 0.65|Square|
|Fine|0.2 mm|Smooth with rounded 1.5 mm edges, roughness 0.50|Square|

All values in this table are chosen. Lean is visual only, so no piece tips a person over.

On failure the board splits along the grain at the last contact with a crack. The crafting system retires only the unit in the route's loss slot. The two halves lie on the bench for 3 s (chosen, long enough to read) and then join the scrap pile.

### Results and routes

All stock is pine at 400 kg/m³ or hardwood at 700 kg/m³ (chosen round densities that match the crafting-materials spec's 800 g board). Sizes are length × width × thickness of the bounding box as the inventory stores them, in millimetres.

In this table "bench", "saw" and "lathe" stand for `wood-bench`, `wood-saw` and `wood-lathe`.

|Result|Size and mass|Route, family, D|Needs in operation order|Stock|
|---|---|---|---|---|
|`wall-shelf`|600×215×100, 630 g|Cut, bench, 1|saw 1, drill 1, sand 1|1 pine board|
|||Mitre cut, saw, 1|mitre 2, join 1|1 pine board|
|`toy-car`|160×90×55, 180 g|Cut and sand, bench, 1|saw 1, drill 1, sand 1|1 short board|
|||Carve, bench, 1|saw 1, carving 1, drill 1|1 short board|
|`house-sign`|400×100×20, 300 g|Rout, bench, 2|saw 1, rout 1, sand 1|1 short board|
|||Carve, bench, 2|saw 1, carving 1|1 short board|
|`sized-panel`|900×195×20, 1,400 g|Rip and glue, saw, 1|saw 2, join 1|2 pine boards|
|||Hand saw and glue, bench, 2|saw 1, join 1|2 pine boards|
|`turned-leg`|430×44×44, 300 g|Turn, lathe, 2|turn 1|1 turning blank|
|||Carve, bench, 3|saw 1, carving 1|1 turning blank|
|`spinning-top`|60×48×48, 30 g|Turn, lathe, 1|turn 1|1 short turning blank|
|||Carve, bench, 1|saw 1, carving 1|1 short turning blank|
|`step-stool`|400×195×190, 1,705 g|From a panel, bench, 2|saw 1, drill 1, join 1|1 panel, 1 pine board|
|||From boards, bench, 2|saw 1, drill 1, join 1, sand 1|3 pine boards|
|`side-table`|450×440×390, 2,960 g|Turned legs, bench, 3|saw 1, drill 1, join 1, sand 1|1 panel, 4 turned legs, 1 pine board|
|||Square legs, bench, 3|saw 1, drill 1, join 1, sand 1|1 panel, 3 pine boards|
|`picture-frame`|250×200×20, 140 g|Mitre saw, saw, 1|mitre 2, join 1|1 short board|
|||Mitre box, bench, 2|mitre 1, join 1|1 short board|
|`threshold-ramp`|900×195×20, 700 g|Bevel a panel, saw, 1|saw 2|1 panel|
|||Bevel boards, bench, 2|saw 1, join 1|2 pine boards|
|`kicker-ramp`|900×585×300, 5,300 g|From panels, bench, 3|saw 1, drill 1, join 1|3 panels, 2 pine boards|
|||From boards, bench, 3|saw 1, drill 1, join 1|8 pine boards|

The lathe routes have three operations, roughing, shaping and sanding, that all use the one `turn` need. The loss slot is the first stock item in each row.

The cutting plans fit the stock with a 3 mm kerf:

- Shelf: one 600 mm shelf and one 195 mm piece cut corner to corner into two brackets, 798 mm of 1,000 mm.
- Toy car: two 160 mm layers and one 60 mm piece for the wheels, 386 mm of 500 mm.
- Panel stool: a 400 mm top and two 170 mm sides, 746 mm of 900 mm. With its 20 mm top it stands 190 mm high, under the 0.20 m step limit. Two 350 mm stretchers come from the board.
- Table: two 440 mm halves of the panel side by side, 883 mm of 900 mm, give a 440 × 390 mm top on 430 mm legs. The aprons are two 340 mm and two 290 mm strips 48 mm wide from one board, 633 mm a row.
- Frame: each strip row uses 453 mm of 500 mm. Four 22 mm strips and three kerfs use 97 mm of 100 mm.
- Kicker: the deck is three 195 mm panels, 585 mm wide. The eight-board route uses six boards, the last ripped to 85 mm, and two for the supports.

The input is never lighter than the output. The kicker uses 6,400 g or 3 × 1,400 + 2 × 800 = 5,800 g against 5,300 g, the turned-leg table 1,400 + 4 × 300 + 800 = 3,400 g against 2,960 g, and the panel stool 2,200 g against 1,705 g.

A crafted `sized-panel` and `turned-leg` are also registered as materials with the same IDs, forms `panel` and `leg`, so later routes accept them. A finished part lands in the output, which is not stock, and a table's six parts cannot be carried together. All stock and parts therefore have the use `build`: a click with one in the hand moves it into the input store of the station within reach, spending nothing. Elsewhere it does nothing. Each input store has 16 places and holds 20 kg (chosen), enough for the largest job's eight boards.

### Stock

The crafting-materials item is not installed. Until it is, this item registers four materials under its own owner:

|Material|Size in mm|Mass|Properties|
|---|---|---|---|
|`pine-board`|1000×100×20|800 g|form `lumber`, material `pine`, sound|
|`short-pine-board`|500×100×20|400 g|form `lumber`, material `pine`, sound|
|`turning-blank`|450×50×50|788 g|form `turning`, material `hardwood`, sound|
|`short-turning-blank`|150×50×50|262 g|form `turning`, material `hardwood`, sound|

Recipes match on form, material, minimum length, width and thickness, minimum mass and soundness, never on a material ID. Board slots require the exact lengths above as a minimum and at most 1,250 mm, and short-board slots require 400 to 750 mm for the sign and 453 to 750 mm for the frame and car. A long board is therefore never wasted on a toy.

The catalogue accepts only `form`, `material`, `foodSafe`, `reclaimed`, `sound` and the measurements, and rejects any other name.

The public bench is stocked with two pine boards, two short boards, one turning blank and one short turning blank. It is topped back up to those six at 06:00 each day (chosen). A missed day is topped up once, when the bench next loads. All stock comes from the crafting system's `supply`, because only that provider may later consume it. A unit's ID is a hash of its supply name, so each name includes the date and row, such as `e7-1401/2026-06-16/3`.

The university owns the stock, and the crafting system uses another owner's stock only with a `convert` grant. `supply` sets no grant and only the unit's provider may add one, so milestone 1 adds `grant(owner, actor, unit, uses)` to the crafting service.

### Uses of the results

The crafting system accepts only the use `stir`: `actions` in `catalogue.ts` is a private set, and `use()` in `index.ts` always looks for a mixing vessel. Milestone 1 adds `registerUse(name, handler)`. The handler receives the actor and unit and returns `{done, spend}` or a refusal reason with its notice, and one use is spent only when `spend` is true. `stir` becomes the first handler, unchanged. A use must be registered before the recipes that name it, an unknown use is still rejected, and `use()` must also accept registered stock, which it refuses today. The inventory's click on the selected unit already calls `use()`.

Nothing in the game today draws a crafted unit. This item draws all of them: held pieces and boards through a held-props grip, and the rest from their inventory places, live and after a reload.

- **Hang** applies to the shelf, sign and frame. The wall must be within 1.20 m of the shoulder along the aim, and all four corners of the back must touch the same flat wall. The centre goes 1.60 m above the floor (chosen, near eye level). It works where a place owner has called `allowHanging(place, permitted)`. The game records no home that the player owns or rents, so until a home item calls it the only permitted walls are the clear flat ones of E7 1401 (chosen) and test walls. Elsewhere the notice reads "You cannot hang that here". No use is spent.
- **Set** applies to the stool, table and both ramps, and to any hangable piece when no wall is in reach. The footprint's near edge lies 0.400 m ahead of the feet, 0.110 m clear of the capsule. The ground must be within 5° of level and vary by at most 0.030 m across the corners (chosen, so nothing floats). The space must be empty. No use is spent.
- **Roll** applies to the toy car. It leaves the hand at ground level at 1.50 m/s and slows at 0.60 m/s² (both chosen). It stops after 1.50 ÷ 0.60 = 2.50 s and 1.50² ÷ (2 × 0.60) = 1.875 m on level ground. A wall or person stops it with no rebound. One use is spent.
- **Spin** applies to the top. It spins on the nearest level surface within 0.80 m for 12 s, wobbles for the last 3 s and falls over (chosen). One use is spent.

E picks up any set, hung, rolled or fallen piece. This item provides that offer until pick-up-and-hold adopts it. A player may have at most 200 placed pieces (chosen). The 201st is refused with "You have too many pieces set out". This does not bound the save, because the inventory keeps every commit in a journal that is replayed on load. At zero uses, the crafting system's worn rule applies to the car and top.

The sign reads the street number of the player's home if a home item supplies one through `homeNumber()`, and WELCOME otherwise. No such record exists today. The text is fixed when the piece is made and stored with it. At 45 mm per letter WELCOME, the longest text, takes 315 mm of the 400 mm sign.

### Ramps and furniture underfoot

The live player moves through `src/things/player-controller/`, which already stands on and collides with any static body in the physics service. From milestone 1, every set piece, bench, saw stand and lathe, except a `bench: 'existing'` row whose room already blocks movement, is one `registerBody({owner: 'woodworking-station', mode: 'static', material: 'hard', ...})` on `ctx.physics.bodies`: boxes for furniture and equipment, a convex `hull` wedge for each ramp. The service has no wood surface. It refuses an overlap deeper than 0.020 m, which is also the final test that a space is empty. `walk.bodyLab.reset` swaps in a new service and later restores the old one, so this item registers its bodies again whenever `ctx.physics.bodies` is a different object.

The controller's capsule has a radius of 0.29 m, steps up at most 0.20 m, walks slopes up to 40° and jumps about 0.975 m (5.55² ÷ (2 × 15.8)).

- The stool top is 0.190 m, so a person steps onto it.
- The table top is 0.450 m, so it blocks walking. A person can jump onto it, or onto a 0.900 m bench, and simply stands there.
- The threshold ramp rises 20 mm over 195 mm, which is atan(20 ÷ 195) = 5.86°.
- The kicker's 0.900 m deck rises 0.300 m, so its run is √(0.900² − 0.300²) = 0.8485 m and its angle is asin(0.300 ÷ 0.900) = 19.47°. A person can step up from the side only along the first 0.8485 × 0.20 ÷ 0.30 = 0.566 m. The rest of the sides and the high edge block walking.

A walker leaving the high edge falls 0.300 m in √(2 × 0.300 ÷ 15.8) = 0.195 s. The physics service has no load limits, so no piece breaks under a person.

A car that touches a set piece breaks it: the piece splits into two halves, stops blocking, and its condition becomes `broken`. A solid contact would slow the car first, so pieces use `accepts: ['solid', 'actor', 'thrown']`, which leaves out the `car` group, and this item tests each piece with `overlap` against nearby cars in every update. The car keeps its speed.

A hung shelf has a static body too, so small loose bodies rest on it. If those whose `support` is the shelf total more than 10 kg (chosen), the newest slides off.

### Sound

Gain at 1 m is 10^((L − 94) ÷ 20), capped at 1, where L is the tool's level in dBA.

|Tool|L|Gain|Source|
|---|---|---|---|
|Router|94|1.000|Noise page, upper value|
|Cordless drill|98|1.000 after the cap|Noise page|
|Table and mitre saws|90|0.631|Middle of 86 to 94|
|Jigsaw|88|0.501|Chosen|
|Random orbital sander|85|0.355|Chosen|
|Lathe cutting|80|0.200|Chosen|
|Handsaw, gouge, sanding block|75|0.112|Chosen|

Every motor starts at the beginning of the operation's first raise and reaches full pitch in 0.30 s, before the first contact at 0.50 s. During 0.35 to 0.50 s of every stroke the pitch falls 8% and then recovers in 0.10 s. It stops at the end of its last stroke. The table saw and mitre saw wind down in 1.00 s and all others in 0.40 s. These are chosen. The audio system has no pitch control and its `stop` fades in 0.02 s, so each motor is an `Instrument` that produces its own spin-up, load dip and wind-down before `stop` is called. Sounds are audible to 30 m (chosen, `R: 30`) with the existing obstruction. Captions such as "router whirring" show once per operation. Captions, prompts and notices need English and French rows in `src/things/localized-text-system/messages.ts`.

### Sawdust and scrap

Each contact with a cutting tool emits 24 chips from a pool of 96 for each station. Chips live 0.6 s and fall under gravity (chosen). Dust mass is 10% of the job's waste and the rest is offcuts (chosen). At 200 kg/m³ in a 30° cone, the pile radius is r = (V ÷ 0.6046)^(1/3), so a shelf's 17 g makes a 0.052 m pile. The pile is capped at 2,000 g, a 0.255 m radius. Offcuts sit in a box under the bench with four fill levels at 0, 1, 5 and 15 kg. Both clear at 06:00. The pile never blocks movement.

## States and edge cases

**Station states.** A station is idle, working, holding a finished piece, unpowered or withdrawn. It has one worker at a time, and a second person sees no offer.

**Cancel.** Moving, being hit, opening a blocking menu, losing the station, losing stock, losing permission or losing power for a chosen powered tool cancels before the last contact. The event order is `cancel` from the crafting system, motor wind-down, tool returned over 0.20 s by the prop's own motion (the arm layer fades in the animation system's fixed 0.10 s) and hands freed. The player can move from the first frame. Dry-fitted parts slide back into the board's outline in the same 0.20 s. No unit is lost and no practice is gained.

**Partial marks.** Kerfs, holes and facets already made remain drawn on the original unit. The record holds unit ID, route, operation and stroke count. After a cancel a finished cut is drawn 5 mm short of through, so the stock is still one board. Restarting the route begins at stroke 1 and draws the larger of saved and current progress, so old marks never heal. Another route can still use the board. The record is deleted with the unit, and at most 500 are kept, oldest out first (chosen).

**After the last contact.** The crafting system has committed. Moving away does not undo it. The result waits at the output, and an output with no room refuses the job before it starts.

**Miss.** A tool tip more than 0.020 m from the work point is a miss under the crafting rule. The tool skids, no material changes, and the job recovers in 0.10 s without loss.

**Blades and people.** Running tools never injure anybody or take away movement. A person pushed into a running saw is stopped by its solid shape, the worker's job cancels and the blade winds down. The same happens when somebody jumps onto the stand, and no job starts while a person stands on it. A thrown object bounces off the equipment and cancels the job only if it hits the worker.

**Barriers.** The crafting system refuses a work point behind a wall, glass, closed door or floor slab. An open door does not matter. Hanging uses the same test.

**Reload.** Practice, stock, results, placed positions, partial marks, dust and the selected plan persist. A job in progress does not persist, and its stock returns as an unfinished board. Unreadable saved data is left untouched: placed pieces stay in the inventory and only this item's own records are missing.

**Loading.** An error thrown by any feature's `setup` stops every feature and the map, so `setup` loads nothing and only registers checked rows. Station meshes, clips and sounds load later, when the player is within 40 m, and every load catches its own error. An error in `update` releases this feature and those that need it. A station offers nothing until its mesh is ready. If a clip fails, the arm layer is refused or the avatar has no rig, the character uses a plain stance and the job still works. If a sound fails, the caption still shows. If a mesh fails, that station stays withdrawn with one warning. Stopping during loading aborts through the feature's signal, removes registrations, layers, voices and bodies, and ignores late results by a generation number.

**Broken and stolen pieces.** Only the unit's provider may change its condition or record a theft, so milestone 3 adds `breakPiece(unit)` and `take(actor, unit)` to the crafting service. The condition text holds the grade and uses, and `broken` replaces it, so this item keeps the old grade with the piece for drawing. A taken piece then follows the inventory's title and theft rules. Until milestone 3 another person's piece offers no pickup.

**Moved pieces.** When the room or ground under a set piece is removed, the piece is returned to the nearest clear floor within 3 m or, failing that, to the player's stored items.

**Time, weather and season.** Indoor stations are unaffected. Outdoors, a `rateMmH` above 0 in the `environment-state` reading makes corded tools unavailable, which leaves hand tools. Wind, snow and season change nothing. Pieces left outdoors stay and do not rot.

**Closing time.** Permission comes from the place. The crafting system rechecks `open` throughout a job, so `sample` keeps reporting the value from the job's start. A job started before closing may finish, and the next one is refused.

## Interfaces

### What this item provides

Code is in `src/things/woodworking-station/`, Blender sources and proofs in `tools/things/woodworking-station/`, and exports in `public/assets/things/woodworking-station/`. The feature ID is `woodworking-station` and it is world scoped.

- `provide(owner, revision, rows)` registers equipment and returns a remover. Each row has `equipmentId`, `family`, `tools`, `place`, `position`, `yaw`, optional `bench: 'own' | 'existing'`, `input`, `output` and `status()`. `status()` returns `{open, power, permitted}` from the owner of the place. It calculates the base and work point and calls the crafting system's `registerStations` once per row, with the owner string `woodworking-station/<equipmentId>` and a revision that starts at 1 and rises by 1, because a shared owner string would cancel jobs at all its stations on any change. It checks each row first and returns the rejected ones by name, because one invalid row would otherwise throw and lose the batch. An unknown family or tool is rejected, and so is an `equipmentId` that another owner holds.
- `work(actor, equipmentId, product)` walks a registered resident to the base and starts a job. No resident schedule sends anybody to a station today, so the items that place equipment must call it.
- `stations(place?)` and `state(equipmentId)` return the family, tools present, worker, operation, dust grams and readiness.
- `subscribe(filter, handler)` publishes `ready`, `operation-start`, `cut`, `operation-end`, `made`, `split`, `placed`, `removed` and `withdrawn`. Every event has equipment or unit ID, actor, time and place. `operation-start` includes the sound level in dBA for any later noise or complaint item.
- `placePiece(actor, unit)` and `takePiece(actor, unit)` are the set, hang and collect actions.
- `operations(product, route)` returns the ordered operations and strokes for the crafting-interface preview.
- Saved data under `woodworking-station`, version 1: partial marks, dust and scrap by equipment ID, last restock date, selected plan by equipment ID, and sign text and old grade by unit ID. Positions are inventory data and are not copied. Listeners do no drawing or loading inside an event, because the inventory calls them before a commit returns.

Items that depend on this one receive these hooks. Crafted-toys uses `rampBody(length, width, rise)` for its ramps and jumps, which returns the wedge for `registerBody`, `operations`, the `wheel` and `deck` part meshes, and `registerUse` for its own toys. Crafted-furniture-and-decor uses `registerRecipes` with these families, `placePiece`, the grade appearance function `finish(grade)` and the panel and leg materials.

### What this item uses

- **Crafting system:** `registerMaterials`, `registerRecipes`, `registerStations`, `registerActor`, `select`, `offer`, `start`, `collect`, `subscribe`, `supply` and `practice`. The built service has no `updateStation`, so a change is a new `registerStations` revision, never made during a job. This item builds the missing methods there: `registerUse` and `grant` in milestone 1, `breakPiece` and `take` in milestone 3. Its thing row requires `crafting-system`. The files to change are the feature's `catalogue.ts`, `index.ts`, `thing.ts` and `checks.mjs`, and `check.mjs` and `probe.mjs` under `tools/things/crafting-system/`. All existing checks must pass unchanged.
- **Tools and yard equipment:** not built. This item makes its own model for every tool in the table. When that item registers a drill or handsaw with the same capability, its model may replace this one through the `tools` row.
- **Held props and grips:** `register(source, revision, profiles, load)`. Its `modes` list has no tool mode. This item adds the mode `tool` to `src/things/held-props-and-grips/profiles.ts` with the `bar` patch for handles and the `cup` patch for the sander. Grip fit is within 0.005 m and 0.05236 rad, and penetration is at most 0.002 m, from that spec. Its one-hand limits of 5,000 g and 600 mm mean the kicker and the 900 mm panel need two hands and the 600 mm shelf one.
- **Character animation:** `playLayer` with kind `held`, the upper mask and palm targets, `setTargets` at each contact and `stopLayer` on cancel. `playLayer` can refuse, for example when another held layer owns the arms, and an unreachable target stops the layer.
- **Interaction arbitration:** the crafting system already registers the work and collect offers at priority 160. This item adds the clipboard with `directOnly: true` at priority 150, and pickup of placed pieces at priority 140. Direct look ranks before priority, so only looking at the clipboard selects it.
- **Player activity state:** the crafting system's `work` action with both hands.
- **Inventory and ownership:** `move`, `stow` and `hold` for placement, input and pickup, with anchor, city, room, level, `xyz` and `q`. This item may make these changes to a unit the player holds, or an unheld one the player owns. Every commit names the current revision of each unit and is previewed again if stale. `bindUse` stays with the crafting system.
- **Audio, sound assets and captions:** `register` returns a handle with `ready`, `start`, `move`, `setGain`, `stop` and `dispose`. Use the effects bus and at most 3 voices for each station. Material-impact-sounds has no code, so the split and drop sounds are one-shots of this item until its wood family exists.
- **Physics and player controller:** `registerBody`, `sweep`, `support` and `overlap` from the physics service, and `canStand`, `probeMove`, `requestMove` and `readMotion` from the controller. Neither feature changes.
- **Home utilities:** not built, so until then only the test probe turns power off, through `status()`.
- **Material library:** wood, metal and plastic families.
- **Crafting materials:** not built. Its spec lists pine at the same sizes and masses under its own IDs, with `species`, `solid` and `sawable`, which the crafting catalogue does not accept yet. When it is installed, this item stops supplying its own pine and each board slot accepts either set of properties. All four material IDs here stay registered, because a unit whose material is withdrawn is no longer stock.

### Which rule decides

The crafting system decides success, quality, loss, practice and ownership. This item decides what is seen and heard. A place's owner decides access, hours and power. Once installed, crafting-interface owns the plan choice and this item removes the clipboard offer.

## Coverage

Home-workshops and garage-and-workshop-interiors place home equipment, campus-maker-spaces places the university shops, and makerspace-equipment and hobby-makerspace-crafts place the community shops. This item never draws a second distribution. It supplies four standard kits for them to pass to `provide`:

|Kit|Contents|Intended places|
|---|---|---|
|`basic`|Bench with hand tools and the cordless drill|Most home workbenches|
|`powered`|Bench with hand tools and all four power tools|Keener home workshops, public bench|
|`shop`|Two powered benches and a saw station|Campus wood shops|
|`full`|Two powered benches, a saw station and a lathe|Kwartzlab and rare home workshops|

The E5 Wood Shop uses `shop` without the table saw, which the published list lacks. Its other machines belong to makerspace-equipment and laser-cutting-and-cnc, and a band saw row can later supply `saw` 2.

Until any of those items exists, this item places exactly one station, so the craft is playable from milestone 1. It is on the existing north bench in E7 1401, the Assembly Area, in `src/project-shop.ts`. That bench is centred at room coordinates (12.571, −5.994) and spans x = 10.111 to 15.032 m. Its top is at 0.882 + 0.039 = 0.921 m and its front edge at −5.547 m. The opposite bench's near edge is at −3.578 m, which leaves an aisle of 1.969 m. The storage bins reach forward to −6.194 m, which leaves 0.647 m of clear top. An overhead shelf at 1.884 m and a lamp whose underside is about 1.81 m hang over the back of the bench. Raised tools and the leaning head must stay in front of or below them.

The base is at room (14.200, −5.227). By `engWorld` that is 220.231 m east and −321.157 m south, facing the building's yaw of −1.07443. The work point is 0.420 m ahead at room (14.200, −5.647) and 0.971 m above the floor, which is 220.600 m east and −321.357 m south. The kit occupies x = 13.250 to 14.950 m of the bench. It uses `bench: 'existing'`, so it adds tools, a vice, stock and the clipboard but no second bench. The real room is not a wood shop, so the row is labelled `inferred: interim public bench`. It is withdrawn while campus-maker-spaces registers any `wood-bench`. Everything else in `src/project-shop.ts` and the pottery worktables in `src/city-gallery-studio.ts` stay unchanged.

Before other items exist the count is therefore 1 in Waterloo and 0 in Kitchener. The final milestone audits every supplied row in both cities.

Variants are chosen by the hash of the equipment ID. Bench finish is oiled beech 50%, dark aged pine 35% and painted legs 15%. Wear is used 60%, worn 30% and clean 10%. Power tools are teal with charcoal or orange with grey, at 50% each. All shares are chosen, and no real brand appears.

## Art direction

The approved reference asset is the backed Arts Quad bench from [the art reference set](art-reference-set.md). Render every new model beside it in the standard rig, because it is also timber and metal at furniture scale.

**Silhouettes.** The bench has a thick top, front vice, square legs and low stretcher. The table saw has a fence, guard and riving knife, the mitre saw a round guard on an arm above a turntable, and the lathe a headstock at the left, two bed rails, a tool rest and a tailstock.

**Materials.** Use the wood family of the material library, base colour `#996d45`, roughness 0.57 at 0.5 m repeat. Pine stock is `#d2ad74` and hardwood is `#9a6a42` (chosen). Grain follows each part's length, end grain shows on cut ends, and fresh cuts are 12% lighter. Metal tables are bare steel and handles are two-tone plastic.

**Detail and wear.** The bench top has glue drips, saw nicks, dog holes and a paler patch at the work point. Blades have real teeth when stopped and a blur disc when running. Tools hang on painted outlines, so a tool in the hand leaves a visible gap. The only text is the plan page, rule marks, speed numbers and original warning symbols.

**Workpieces.** Kerfs use a clip plane with a capped end-grain face. Drill holes are geometry, the lathe profile is a morph, and sanding and carving are masks. The workpiece is swapped for the result only when their outlines agree within 1 mm.

**Budgets.** The worst case is one room with four benches, one saw station, one lathe, three workers and 20 placed pieces. Benches in one room share one hanging set of power tools.

|Part|Triangles each|Worst count|Laptop triangles|Phone triangles|Draw calls|
|---|---|---|---|---|---|
|Bench body|4,000|4|16,000|8,000|1 instanced|
|Shared tool set|20,000|1|20,000|10,000|3|
|Saw station|26,000|1|26,000|13,000|3|
|Lathe and stand|12,000|1|12,000|6,000|3|
|Active workpiece, with chips and dust|2,000|3|6,000|3,000|5|
|Placed result|1,000|20|20,000|10,000|1 batched|
|Total|||100,000|50,000|16|

Chips are camera-facing quads, 96 × 2 = 192 triangles for a station, and a pile uses 64. These counts are chosen, not measured. They fit the performance spec's limits of 100,000 triangles and 32 calls on a laptop and 50,000 triangles and 16 calls on a phone.

Textures are KTX2 in ETC2 RGBA8, 1 byte for each pixel, plus a third for mipmaps. The laptop tool atlas is 2048 × 2048 in three maps, 16.00 MiB. The workpiece and result atlas is 1024 × 1024 in two maps, 2.67 MiB. The total is 18.67 MiB against a limit of 32 MiB. On a phone the tool atlas is 1024 × 1024, 4.00 MiB, for a total of 6.67 MiB against 16 MiB. The tool atlas has 16 cells of 512 pixels and the models need 14. The result atlas has 16 cells of 256 pixels for 12 results, end grain, dust and the plan sheet.

**Distance.** Reduced versions may merge parts and remove features smaller than 0.25 pixel in the current view, but may not change an outline. Check 15 sets the match required.

## Milestones

```json
[
  {
    "title": "Work wood at a bench and use what you make",
    "goal": "One press at the public bench in E7 1401 makes a wall shelf, toy car or house sign with visible hand and power tool operations, sounds, dust, partial marks and a plan clipboard, and the results can be hung, set, rolled and picked up."
  },
  {
    "title": "Saw station, lathe and furniture made from parts",
    "goal": "The table saw, mitre saw and lathe make panels, turned legs and tops, the bench joins them into a step stool and a side table that stand and collide in the world, and power loss falls back to hand tools."
  },
  {
    "title": "Ramps, frames and residents at work",
    "goal": "Threshold and kicker ramps can be placed and walked up, picture frames can be hung, vehicles break pieces they hit, and residents use the same stations one at a time with everything kept across a reload."
  },
  {
    "title": "Every supplied workshop in both cities",
    "goal": "All kits register through one provider call for homes, campus and community shops in Waterloo and Kitchener, the interim bench and stock hand over cleanly, and the worst-case room meets its budgets and matches at every detail level."
  }
]
```

## Acceptance checks

### Shared setup

None of these checks has been run. The numbers come from the rules above and the code. Milestone 1 provides `node tools/things/woodworking-station/check.mjs 1 ../proof1`, and later runs use their milestone number and own output folder. The crafting probe is tied to one library point, one bench and the spoon, and its clock advances only crafting. Milestone 1 therefore builds `tools/things/woodworking-station/probe.mjs` as its own overlay in the same style. It places stations, stock, walls and actors, uses the crafting runtime's `test.force`, `test.seed` and `test.audit`, and advances crafting, this item, the player controller and physics together. Its trace adds operations, tool in hand, motor state, voices and marks. Later milestones extend it.

**Place F.** Use the physics spec's place F on the east soccer pitch in Waterloo Park, 588.2 m east and 172.3 m south, feet at −2.1355 m, yaw 0 and pitch 0.18. Use a capture case with `when` `2026-06-16T12:00:00-04:00`, `sky` Clear, `seed` 138 and pose F, in Chrome at 960 × 600, scale 1, Metal. Replacing `Date.now` alone does not set the game's date. Then call `walk.bodyLab.reset('F', 138)` in local `?qa`. That reset sets Clear and noon but not the date, hides residents and vehicles, and swaps the physics service, so wait for this item to register its bodies again. The student stands with empty hands and 0 practice points unless stated.

Offsets below are (east, up, south) in metres from the starting feet. At yaw 0 the player faces north, which is negative south. The station base is (0, 0, −0.30). The front face is at −0.62, the bench centre at −0.92 and its back at −1.22. The work point is at (0, 0.95, −0.72). Input and output stores come from this item's probe, with full permission, power on and tip error zero. This station exists only in the test world.

**Cameras.** Normal is the ordinary following camera with the HUD at 55°. Work is a separate recorder at (1.8, 1.9, 0.6) looking at (0, 0.95, −0.75) with a 50° vertical field. Wide is a separate recorder at (3.2, 2.4, 2.4) looking at (0, 0.8, −0.9) with a 60° field. The recorders never change the player's aim. Capture all three at each check's named moments.

**Inputs.** E or the left button goes down at 0 s, repeats at 0.05 s and is released at 0.10 s. Advance simulation time in 0.01 s steps that split at the exact times named. Wait for the capture gate `woodworking-station/ready`, which milestone 1 registers through `registerCapture`, before the first input and for the named event before each reading. Forced draws use the crafting runtime's `test.force`. Read foot height from the controller's `readMotion().sole`, because `p.y` sits above the surface on a slope.

1. Milestone 1 at F uses a powered bench and one pine board, selects the bench shelf route and forces draw 10. Press E. Expect contacts at 0.50, 1.10, 1.70 and 2.30 s. The tool in the hand is the jigsaw for the first two, the drill for the third and the sander for the fourth, because 4 strokes over 3 operations give 2, 1, 1. The feet are at (0, 0, −0.30) within 0.005 m by 0.35 s. The board is still one stock unit at 2.29 s. At 2.30 s draw 10 is not below F = 10 − 5 = 5, so one shelf exists at Q = 50 + 5 − 5 = 50, standard, with 2 practice points. The job finishes at 2.40 s. Waste is 170 g and dust is 17 g with a 0.052 m pile radius. In all three views the player, tool and workpiece are visible at 0.50 s and 2.30 s, and the shelf at 2.40 s.
2. Milestone 1 at F repeats check 1 with draw 4, which is below 5. Expect a visible split, no shelf, no board and 1 point. Repeat with draw 10 and power off before the press. The handsaw, cordless drill and sanding block are used, B = 0, F = 10 and Q = 45, rough. Repeat with draw 10, 60 points and power on. S = 6, F = 0 and Q = 50 + 30 + 5 − 5 = 80, fine. Compare the three grades in the Work view. Joint gaps are 2.0, 0.7 and 0.2 mm.
3. Milestone 1 at F, edge cases. During check 1 press the back movement key at 1.75 s, after three contacts. Expect `cancel`, movement in the first frame, the drill off and back on its hook by 1.95 s, one unchanged board and 0 points. The two saw steps and one drilling step remain visible. Reload and require the same marks. Start again and require a full 2.40 s with no mark disappearing. In separate runs start at 0.650 m and at 0.651 m from the base along the south axis. The first has an offer and the second does not. Put a 0.10 m thick wall between the player and the bench, then clear glass, then a closed door, and expect no offer for each. There is no restart for one feature, so stop and start the whole test host while the station's mesh is loading, and release the old load last. Expect one station, zero leftover voices and zero late changes.
4. Milestone 1 at F tests the uses. Place a 3.0 × 2.5 × 0.1 m wall plate, which the probe permits through `allowHanging`, with its near face at offset −1.00 and no bench. From the starting feet, click with the shelf in the hand while aiming level. The centre hangs at 1.60 m height. Repeat with the near face at −1.21, which exceeds the 1.20 m limit, and expect it to be set on the ground instead. Remove the wall and click with a toy car of 50 uses. It stops 1.875 m from its release point at 2.50 s, within 0.02 m and 0.02 s, and has 49 uses. Press E while looking at each piece and require the same unit ID back in the hand. Give the player a short board and click at a bench in reach: it moves to the input store and stays the same unit. Click with it 3 m away and expect no change. Register a recipe with an unknown use and require a rejection. Run the existing crafting-system milestone 1 check and require the spoon and its 45 − 1 = 44 uses to pass unchanged.
5. Milestone 1 in E7 uses the interim bench. Use a capture case with the same `when`, `sky` and `seed`, `level` '1' and pose (219.680, −320.859, −1.07443, 0.18), without the body laboratory. That start is room position (14.200, −4.600), which is 0.627 m from the base and inside the 0.650 m limit. Expect tools only between room x = 13.250 and 14.950 m, no overlap with the bins, shelf or lamp, and the drawers and truing stand unchanged. Look directly at the clipboard and press E until the page shows the toy car. Look at the work point and make it with draw 99. Put the wide recorder 3.0 m along the aisle and 2.2 m high. Require six stock units before the job and five after it. Move the game clock to 06:00 the next day and require six again, then reload and require no second restock.
6. Milestone 1 at F tests the sign. Select the routed letters with one short board, power on and draw 20. D = 2 gives 8 strokes over 3 operations, 3, 3, 2, and a 4.80 s job. F = 20 − 0 − 5 = 15, so draw 20 succeeds. Q = 50 + 5 − 10 = 45, rough. With no `homeNumber()` the sign reads WELCOME, and with the probe supplying 128 it reads 128. The letters are readable in the Work view. Turn power off and require the routed route to be refused and the carved route to be offered at F = 20 and Q = 40. Log voice gains of 0.501 for the jigsaw, 1.000 for the router and 0.355 for the sander.
7. Milestone 2 at F replaces the bench with a saw station in the same position. Make a panel from two pine boards with draw 99. Expect two saw contacts and two joining contacts, a finish at 2.40 s, F = 10, Q = 45 and 1,600 − 1,400 = 200 g of waste. Replace it with the lathe, with its spindle at 1.070 m, and make a leg from a 450 mm blank with draw 99. Expect 8 contacts as 3, 3, 2, a finish at 4.80 s, F = 20 − 5 = 15 and Q = 45. The profile is square at 0 s, changes at each of the first six contacts and matches the finished leg within 1 mm at 4.70 s. Logged speeds are 1,200, 2,000 and 1,500 rpm. Capture the first and last contacts of both.
8. Milestone 2 at F returns to the powered bench. Carry one panel, four turned legs and one pine board to the bench one at a time, clicking each into the input store, and make the side table with draw 99. D = 3 and the joining level give B = 0, so F = 30 and Q = 35, rough. Expect 16 strokes as 4, 4, 4, 4, a commit at 9.50 s and a finish at 9.60 s. Waste is 3,400 − 2,960 = 440 g. Remove the bench and set the table. Its near edge is 0.400 m ahead and it leans 2.0°. Walk north into it at 1.93 m/s and require a stop with no overlap. Jump onto it and require a stable stand at 0.450 m. In a separate run walk onto a set stool. The feet reach 0.190 m above the ground within 0.005 m, and nobody falls from the lean.
9. Milestone 2 at F, edge cases. At the saw station cut the power at 1.00 s of the panel job. Expect a cancel, both boards kept, no practice, and a table saw voice that fades by 2.00 s. Restore power and require a normal job. With power off, require no panel offer at the saw station and an offer for the hand route at the bench at D = 2. At the lathe, power off gives no offer. Try to start with three turned legs and require the shortage of one leg to be named with nothing consumed.
10. Milestone 3 at F makes the kicker from three panels and two boards with draw 99, in 9.60 s, for 5,800 − 5,300 = 500 g of waste. Remove the bench. Set the ramp with its low edge 0.400 m ahead and its high edge at 0.400 + 0.8485 = 1.249 m ahead. Hold forward at the ordinary walking speed. Halfway along the run, 0.824 m ahead of the start, the feet are 0.150 m above the ground within 0.010 m, and just before the edge they are 0.300 m above it. The feet then fall 0.300 m in about 0.195 s with no loss of control. Repeat with the threshold ramp and require a 0.020 m rise over 0.195 m. Walk into the kicker's side at 0.40 m along the run, where it is 0.141 m high, and require a step up, then at 0.75 m, where it is 0.265 m high, and require a stop. Repeat the walk at 30, 60 and 144 Hz and require heights within 0.010 m. Capture Normal and Wide at the halfway point.
11. Milestone 3 at F, edge cases. Set a kicker, walk 3.0 m south, and place the laboratory's car `{car: 'free', id: 'sedan', family: 0, position: (−6, 0, −0.82), yaw: −π/2, speed: 5}`, which drives east over it. The ramp becomes two halves with condition `broken`, stops blocking, and the car's speed changes by no more than 0.1 m/s. Try to set a piece on a plate sloped at 6° and at 4°. The first is refused and the second is accepted. Seed 200 placed pieces and require the 201st to be refused with its notice and kept in the hand. Make and hang a picture frame on the wall plate of check 4. Reload with the ramp, frame, dust and one half-worked board present. The probe places its wall, bench and store units again, because laboratory fixtures do not survive a reload. Require identical positions within 0.001 m, the same IDs and one body and one drawing for each set piece.
12. Milestone 3 at F tests residents. The crafting probe's `p0001` has no body, so use the laboratory's `resident(0, −0.30)`, the visible resident with city ID 321, and register it with `registerActor`. Stand the player 1.0 m east of it. Call `work` for a toy car with draw 99. In Normal and Wide the resident uses the same three tools, for 2.40 s. The player sees no work offer during the job. At 1.20 s push the player against the bench and require no overlap and no cancel of the resident's job. At 2.40 s the car belongs to the resident and the player's practice is unchanged. Taking it through `take` records one theft in the inventory. Repeat and strike the resident at 1.20 s, and require a cancel with their stock kept.
13. Milestone 4 at F registers all four kits twice in reverse order from two test owners. The kits contain 1, 1, 3 and 4 stations, so require 9 stations and 9 named rejections. Register a campus `wood-bench` and require the interim E7 bench to be withdrawn, with a placed car on it left in place and collectable. Remove the campus row and require the interim bench to return. Have the probe register a test lumber material under another owner and ID, since crafting-materials does not exist, and require existing pine boards to remain usable. Then audit both cities. Compare the station IDs with the rows of every installed provider for exact equality. For each supplied station load its place, stand at its base, start its first route with stock supplied and finish it. List absent providers by name. If none is installed, the expected list is one bench in Waterloo and none in Kitchener. Capture Normal and Wide at each supplied station.
14. Milestone 4 at F measures performance in the Normal and the physics spec's Wide poses. An earlier run without this item recorded 427 calls and 1,139,723 triangles in the following view and 465 calls and 1,430,440 in the wide view (`tools/world/findings/spec-physics-and-ragdoll/baseline.json`). The limits below are chosen and nothing of this item has been measured, so first take a new baseline in the same run. Then add four benches, one saw station, one lathe, three active workers and 20 placed pieces north of the player, inside offsets from −4 to 4 m east and −2 to −9 m south. Read `walk.info()` immediately after each render. Require at most 100,000 added triangles, 16 added draw calls and 18.67 MiB of added textures, excluding the workers' bodies, which are present in both runs. Warm 30 updates, then time 20 batches of 30 explicit updates at 60 Hz with `performance.now()`. Require a median increase of at most 1.0 ms for each update. Repeat in the phone profile for 50,000 triangles, 16 calls and 6.67 MiB.
15. Milestone 4 at F, reduced detail edge case. With the loaded scene of check 14 frozen at one time and light, capture the full and reduced versions from recorders 5, 10, 20 and 40 m south of the saw station at 1.6 m height with a 55° field. Require a difference of at most 1 level in 255 in every channel at every pixel and identical coverage. Repeat with motors running at one fixed blade angle and with one half-cut board. Cross each switching distance forwards and backwards at 1.93 m/s and require the same limit on both sides of the switch.

Run `npm run check` and the crafting-system, interaction-arbitration, held-props-and-grips and physics-and-ragdoll tests at each milestone. Keep images and logs outside the source folder.

## Out of scope

- Home-workshops: which households have tools, and access to them. Garage-and-workshop-interiors and detached-garages: the rooms.
- Campus-maker-spaces: the E5 Wood Shop room, cards and hours. Makerspace-equipment: other machines and community shop rooms. Hobby-makerspace-crafts: visits there.
- Laser-cutting-and-cnc and metalworking-station: their machines.
- Crafting-interface: the plan screen and turning preview. Recipe-discovery: hidden and learned recipes.
- Crafting-materials: the full stock list and prices. Salvaging-materials: reclaimed wood.
- Crafted-toys: RC cars, carts, skateboards and how they ride on ramps. Crafted-furniture-and-decor: the wider catalogue, gifts and sales. Home-furnishing-by-player: moving furniture in build mode.
- Tools-and-yard-equipment: yard and portable tools. Sit-anywhere: sitting on the stool. Breakage-and-debris: debris beyond the two halves.
- Tool injuries, hearing loss, blade wear and glue drying are left out, because they take control away or add waiting.
