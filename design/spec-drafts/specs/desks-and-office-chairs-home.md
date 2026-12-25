# Desks and desk chairs for homes

## Summary

This item makes the desks and desk chairs in bedrooms, student houses and apartments. It supplies eleven desks, from a small four-leg table to electric standing desks and a drop-front secretary, and six chairs. A person can turn the chair, sit, roll in, type, open a drawer, raise the desk and leave the chair where it stopped. Every piece has a finish, a wear state, a weight, a value and parts that can break. The room furnishing generator then places a fitting pair in homes across Waterloo and Kitchener.

## References

I collected these on 24 December 2026. IKEA and Secretlab figures come from search result extracts of the linked pages, because a direct page read returned only navigation. The builder may correct a size from the page itself. No typing or chair footage was timed for this spec. Motion times come from the accepted furniture-interactions spec, from the game's code, or are marked chosen.

### Desks

- [MICKE desk](https://www.ikea.com/ca/en/p/micke-desk-white-anthracite-10489839/) is 105 × 50 cm with a 28.00 kg package. The [version with an add-on unit](https://www.ikea.com/ca/en/p/micke-desk-white-s09903014/) is 140 cm high.
- [MICKE corner work station](https://www.ikea.com/ca/en/p/micke-corner-work-station-white-50250713/) is 100 × 100 cm and 142 cm high. Its packages weigh 24.00 + 17.98 = 41.98 kg. A drawer holds 1 kg and a shelf 3 kg.
- TROTTEN electric desks in [120 × 70 cm](https://www.ikea.com/ca/en/p/trotten-desk-sit-stand-electric-ash-effect-white-s49621890/) and [160 × 80 cm](https://www.ikea.com/ca/en/p/trotten-desk-sit-stand-electric-white-s39621904/) move from 71 to 118 cm and hold 50 kg. Their packages weigh 35.16 and 43.20 kg.
- [UTESPELARE gaming desk](https://www.ikea.com/us/en/p/utespelare-gaming-desk-black-80507627/) is 160 × 80 cm with six leg heights from 68 to 78 cm and a 30.50 kg package.
- [A 1920s mahogany drop-front secretary](https://www.harpgallery.com/p/traditional-mahogany-1920s-antique-drop-front-secretary-desk/27472) is 39 in wide, 42 in high and 22 in deep closed, or 0.99 × 1.07 × 0.56 m. Open, it is 36 in deep, or 0.91 m, with a writing surface at 29½ in, or 0.749 m. Its supports slide out as the lid falls. I read this page.
- [Local used desks on Kijiji](https://www.kijiji.ca/b-buy-sell-desks/kitchener-waterloo/c239l1700212) included IKEA student desks at $45 to $55, a solid wood desk 48 × 24 in at $85, standing desks from $85, gaming desks from $190 and an oak secretary at $300. I read this page.

### Chairs

- [FLINTAN](https://www.ikea.com/ca/en/p/flintan-office-chair-black-90489029/) has a 71 cm base, reaches 114 cm, has a 46 × 49 cm seat at 45 to 58 cm and weighs 14.65 kg packed.
- [RENBERGET](https://www.ikea.com/ca/en/p/renberget-swivel-chair-bomstad-black-40611094/) has a 67 cm base, is 100 to 111 cm high, has a 48 × 43 cm seat at 44 to 55 cm and weighs 12.90 kg packed.
- [MARKUS](https://www.ikea.com/ca/en/p/markus-office-chair-vissle-dark-gray-90289172/) is 62 × 60 cm and 129 to 140 cm high, with a 53 × 47 cm seat at 46 to 57 cm and a 22.40 kg package.
- [MATCHSPEL gaming chair](https://www.ikea.com/ca/en/p/utespelare-matchspel-gaming-desk-and-chair-ash-effect-light-gray-s19537384/) has a seat 54 cm wide at 47.0 to 59.1 cm and an 18.18 kg package.
- [Secretlab Titan Evo](https://www.bestbuy.com/product/secretlab-titan-evo-ergonomic-gaming-chair-high-back-leatherette-chair-with-lumbar-support-regular-upholstery-black-stealth/BL3WJYYFHZ) is 51.18 in, or 1.30 m, high and reclines from 85 to 165 degrees.
- [Local used chairs on Kijiji](https://www.kijiji.ca/b-furniture/kitchener-waterloo/office-chair/k0c235l1700212) ran from $25 to $65, with a gaming chair at $115. This is a search extract.

### In the project

- `studyPose` in `src/study-terrace.ts` is the typing pose residents already use on the campus terrace. `Typing` in `public/assets/study-props.glb` is a laptop 0.340 m wide, 0.268 m deep and 0.221 m high.
- [Furniture asset contract](furniture-asset-contract.md), [furniture interactions](furniture-interactions.md), [room furnishing generator](room-furnishing-generator.md), [bedrooms generator](bedrooms-generator.md), [sofas and armchairs](sofas-and-armchairs.md) and [container contents](container-contents.md) set the shared rules used here.
- The Sims is the comparison for using a home desk. Nothing was measured from it.

## Player experience

I walk into a student house on a weeknight. Through one bedroom door I see a white flat-pack desk, its corner chipped to brown board, with a kitchen chair pushed under it. In the next room somebody types in short bursts at a wide black desk. Their gaming chair is leaned back a little and one arm is shiny.

I point at my own chair and press E. I turn the chair toward me, sit, swing round and roll in until my hands reach the desk. When I look to the side the chair turns with me. I pull the drawer beside my knee and take out a charger. When I get up the chair rolls back and stays there half turned.

At a standing desk I press the switch under the edge. The top climbs with a low hum and carries the laptop and the mug with it. If it meets a shelf it stops and drops back a little. If the power goes out it stays where it is.

In an older house I lower the front of a secretary desk. Two wooden arms slide out to hold it, and pigeonholes appear behind.

Failures would be knees through a drawer, a chair that slides in without feet moving, hands typing above or inside the desk, a mug left in the air as the desk drops, and a chair that jumps home unseen.

## Behaviour and numbers

All lengths are metres unless marked. Desk coordinates put X to the right as the sitter sees it and measure depth from the front edge. Store lengths and heights as integer millimetres, rounding halves up, and weights as integer grams.

### The desks

| Model | Width × depth × height | Top height | Clear height at the thighs | Work axis X | Mass g | Fresh value cents |
|---|---|---:|---:|---:|---:|---:|
| `table-desk` | 0.90 × 0.55 × 0.74 | 0.74 | 0.71 | 0 | 14,000 | 6,000 |
| `flat-one` | 1.05 × 0.50 × 0.75 | 0.75 | 0.72 | −0.18 | 28,000 | 13,000 |
| `flat-hutch` | 1.05 × 0.50 × 1.40 | 0.75 | 0.72 | −0.18 | 40,000 | 20,000 |
| `solid-desk` | 1.22 × 0.61 × 0.76 | 0.76 | 0.73 | −0.18 | 38,000 | 45,000 |
| `stand-small` | 1.20 × 0.70 × 0.71 to 1.18 | moves | top − 0.06 | 0 | 35,160 | 35,000 |
| `stand-large` | 1.60 × 0.80 × 0.71 to 1.18 | moves | top − 0.06 | 0 | 43,200 | 50,000 |
| `corner-hutch` | 1.00 × 1.00 × 1.42 | 0.75 | 0.71 | diagonal | 41,980 | 18,000 |
| `corner-left` | 1.40 × 1.20 × 0.75 | 0.75 | 0.72 | +0.25 | 36,000 | 22,000 |
| `corner-right` | 1.40 × 1.20 × 0.75 | 0.75 | 0.72 | −0.25 | 36,000 | 22,000 |
| `gaming-desk` | 1.60 × 0.80 × 0.68 to 0.78 | six steps | top − 0.04 | 0 | 30,500 | 28,000 |
| `secretary` | 0.99 × 0.56 × 1.07 | 0.749 open | 0.724 | 0 | 45,000 | 90,000 |

Outlines of the `flat-one`, `flat-hutch`, standing, `corner-hutch`, gaming and secretary desks follow the references, and so do their masses except for `flat-hutch` and `secretary`. Package weight stands in for assembled weight. The `solid-desk` outline is the local listing's. Everything else is chosen. `table-desk` equals the generator's 0.90 × 0.55 m planning envelope, so one real desk always fits.

`flat-one` has one drawer under the top on the right, 0.36 m wide. The free opening runs from X = −0.505 to +0.145, so its middle is −0.18. `solid-desk` has a 0.38 m pedestal on the right and a 0.02 m panel on the left. Its opening runs from −0.59 to +0.23, and its middle is again −0.18. The two L-shaped desks have a main run and a return that are both 0.50 m deep. `corner-left` has its return on the left, so the free front edge starts at −0.70 + 0.50 = −0.20 and ends at +0.70, with its middle at +0.25. `corner-hutch` cuts its front corner between (0.45, 1.00) and (1.00, 0.45), measured from the room corner. That edge is √(0.55² + 0.55²) = 0.778 m long, and the sitter faces the corner across its middle.

`gaming-desk` steps are 0.68, 0.70, 0.72, 0.74, 0.76 and 0.78 m. They are set when the desk is placed and do not move in play.

### The chairs

| Model | Base or outline | Seat width × depth | Seat height | Overall height | Mass g | Fresh value cents |
|---|---|---|---|---:|---:|---:|
| `task-basic` | 0.58 round, no arms | 0.42 × 0.42 | 0.42 to 0.54 | 0.80 to 0.92 | 8,500 | 6,000 |
| `task-mesh` | 0.71 round, arms | 0.46 × 0.49 | 0.45 to 0.58 | 1.01 to 1.14 | 14,650 | 13,000 |
| `task-padded` | 0.67 round, no arms | 0.48 × 0.43 | 0.44 to 0.55 | 1.00 to 1.11 | 12,900 | 11,000 |
| `high-back` | 0.62 round, arms | 0.53 × 0.47 | 0.46 to 0.57 | 1.29 to 1.40 | 22,400 | 28,000 |
| `gaming-chair` | 0.70 round, arms | 0.54 × 0.50 | 0.47 to 0.59 | 1.18 to 1.30 | 18,180 | 25,000 |
| `kitchen-wood` | 0.42 × 0.50, four legs | 0.42 × 0.40 | 0.45 | 0.86 | 4,500 | 4,000 |

The mesh, padded and high-back sizes follow FLINTAN, RENBERGET and MARKUS. The gaming chair joins the MATCHSPEL seat to the Secretlab height. The other values are chosen from the common shape. Seat heights are measured with a person sitting, so there is no second sink value.

`tables-and-chairs-home` owns dining chairs. This item supplies `kitchen-wood` so the mix exists before that item does. Any free four-leg chair from another family with a sit point and a seat between 0.42 and 0.48 m high can serve as a desk chair by the same rules.

The contract's two-hand limit is 20,000 g and 1.20 m. `table-desk`, the three task chairs and `kitchen-wood` can be carried with two hands. `high-back` is too heavy and `gaming-chair` is too tall at its full 1.30 m, so those two only roll. The remaining desks get two hand sockets at each end for a two-person carry and stay put until `carry-heavy-objects` exists.

### Fitting a person to the setup

Let h be the drawn body's standing height, measured once from soles to crown. All factors here are chosen to give ordinary desk posture.

- The fitted seat height is 0.26h, limited to the chair's range. For h = 1.80 it is 0.468, stored as 0.468 m. For h = 1.50 it is 0.390, which `task-basic` raises to 0.420. For h = 2.00 it is 0.520.
- The thigh top is the seat height + 0.085h. It needs 0.02 m of air. The pair fits when seat + 0.085h + 0.02 is at most the clear height, with equality allowed.
- The tallest supported body, 2.00 m, needs 0.520 + 0.170 + 0.020 = 0.710 m. That exactly fits `table-desk` and `corner-hutch`, the lowest fixed desks.
- A standing desk's sit preset is 0.42h and its stand preset is 0.63h, both limited to 0.71 to 1.18 m. For h = 1.80 they are 0.756 and 1.134. For 1.55 they are 0.710 and 0.977.
- `gaming-desk` takes the step nearest 0.42h, and the higher step on a tie. For h = 1.80, 0.756 gives 0.76. For 2.00, 0.840 gives 0.78, with 0.74 clear, above the required 0.710.

Seated typing is allowed when the top is 0.20 to 0.36 m above the seat, inclusive. An adult of 1.80 m has 0.740 − 0.468 = 0.272 m at `table-desk`. A child of 1.30 m on `task-basic` at `solid-desk` has 0.340 m, with feet hanging. Outside this range the person may still sit, with hands in the lap.

Chairs are set to their owner's height when first placed. Sitting in someone else's chair does not change it.

### Chair places

Measure the chair's pivot, the middle of its seat, outward from the desk's front edge along the work axis. Negative is under the top.

| Place | Pivot | Use |
|---|---:|---|
| Working | +0.27 m | Sitting at the desk |
| Out, rolling chair | 0.75 − half its base | Left after use, turned 90 degrees |
| Out, four-leg chair | +0.45 m | Left after use, facing the desk |
| Tucked, no arms | −0.10 m | Tidy rooms |
| Tucked, with arms | −0.10 m, or +0.17 m if the arm tops come within 0.01 m of the underside | Tidy rooms |

The out places keep every chair inside the 0.75 m the generator reserves. They are 0.46 m for `task-basic`, 0.395 for `task-mesh`, 0.415 for `task-padded`, 0.44 for `high-back` and 0.40 for `gaming-chair`. The four-leg chair leaves 0.45 − 0.20 = 0.25 m between its seat and the desk, and its back ends at 0.75 m. Arm tops are 0.20 m above the seat and reach 0.15 m ahead of the pivot, both chosen.

The working place comes from the existing pose. `studyPose` holds the hands 0.378 m ahead of the body and the laptop's centre 0.52 m ahead. With the pivot 0.27 m out, the laptop centre is 0.52 − 0.27 = 0.25 m inside the front edge. The laptop then spans 0.138 to 0.406 m of depth and fits the shallowest desk, 0.50 m.

A player always leaves the chair out. Residents in the tidiest of the generator's three classes tuck it. Everyone else leaves it out.

The `secretary` measures from the edge of its lowered lid, 0.35 m in front of the case. Its chair keeps the same place when the lid is up, so it needs 0.35 + 0.75 = 1.10 m in front of the closed case.

### Sitting at the desk

Use the furniture-interactions clock. A is the end of the approach. S is the moment the chair is ready to take a sitter. The furniture-interactions rule keeps the chair planted from S to S + 450 ms, and this item moves it only before and after.

| Event | Rolling chair, out | Rolling chair, tucked | Four-leg chair, out | Four-leg chair, tucked |
|---|---:|---:|---:|---:|
| Hand on the back | not used | A + 150 | not used | A + 150 |
| Chair out and turned | not used | A + 550 | not used | A + 550 |
| S | A | A + 550 | A + 300 | A + 850 |
| Body touches the seat | A + 250 | A + 800 | A + 550 | A + 1100 |
| Settled, `occupied` | A + 450 | A + 1000 | A + 750 | A + 1300 |
| At the desk, `ready` | A + 950 | A + 1500 | A + 1250 | A + 1800 |

A rolling chair turns 90 degrees toward the side the person comes from. They stand beside it, with their back to the turned seat, their body centre at half the seat depth + 0.15 m from the pivot. After settling they swivel to the desk and roll in with two small foot pushes. This takes a chosen 500 ms. If the chair has more than 0.30 m to travel, use ceil(1000 × distance ÷ 0.6) ms instead, so 1.20 m gives 2000 ms. If one side is blocked use the other. If both are blocked, refuse Sit and leave the chair still.

A four-leg chair never turns under a sitter. The person first stands beside it, 0.51 m from the pivot, which is half its 0.42 m width + 0.30 m. They take 300 ms to step sideways into the 0.25 m gap, sit, then hitch the chair in with two short hops, feet planted between them. The sweep uses the drawn legs and trunk instead of the 0.30 m walking radius, which cannot enter that gap.

Leaving first rolls or hitches the chair out in 400 ms, then stands in the shared 350 ms, a total of 750 ms. A four-leg chair adds the 300 ms side step, a total of 1050 ms. The chair stays exactly there. If someone blocks the way out, try the other side. If neither is clear, stay seated and allow another press.

While at the desk, a rolling chair follows a player who looks aside. The first 45 degrees move only the head and trunk. Beyond that the chair turns by the excess, up to 25 degrees, at no more than 120 degrees per second. A look of 60 degrees turns it 15 degrees in 125 ms. Looks of 70 and 90 degrees both turn it 25. The legs stay inside the opening at that limit. This item never turns the player's camera.

Today `Life.execute` puts the player on the seat at once and may turn `cam.yaw`. `Life.step` stands them on any movement, and `stand` returns them to where they were before sitting. Milestone 3 adds a separate path for these chairs that plays the table above, leaves the camera alone and stands the person beside the chair. Other seats keep the old path. Milestone 1 has only the instant Sit.

### Typing

Offer a work record at each desk, naming the seat, work axis, top height, device on the `keyboard` socket and user. Other items decide who types and what the screen shows.

Write a `deskPose` with the motion of `studyPose`, taking the desk's height in place of the fixed 0.8195 m. Leave `studyPose` unchanged for the terrace. The code gives these rates. The pause wave is sin(0.93t), with a cycle of 2π ÷ 0.93 = 6.76 s. Hands type at full strength for 66 percent of it, 4.48 s, and rest fully for 16 percent, 1.11 s, with blends between. The two hands tap at 19 ÷ 2π = 3.02 and 16 ÷ 2π = 2.55 times per second, together 5.57. Offset t for each resident by `hash(id, 'type') % 6760` ms so neighbours never type in step.

Hands reach the keys 300 ms after a type request, chosen to match a normal reach. Stopping returns them in 300 ms. A moving desk, a removed device, an opened drawer or a request to stand stops typing first. With no device, a person writes on the `Reading` paper prop if it is there, and otherwise rests both forearms on the desk edge.

A resident who should be at a desk when a room opens starts settled at the working place, with no sitting motion played.

### Standing desk

A two-button switch sits under the front edge, 0.25 m in from the right end. One press sends the top to the other preset. Choose the preset farther from the present height, or the stand preset on a tie. A second press stops it, and the next one sends it the opposite way. A person sitting or standing at the desk can press it without leaving.

The finger touches at A + 150 ms and the top starts then. It travels at 0.038 m/s, a chosen motor speed. It speeds up and slows down evenly over 250 ms each. The time in seconds for a distance d is d ÷ 0.038 + 0.25 when d is at least 0.0095 m, and 2√(0.25d ÷ 0.038) below that. Both give 0.500 s at 0.0095 m. The 1.80 m owner's 1.134 − 0.756 = 0.378 m takes 9.947 + 0.25 = 10.197 s. The whole range of 0.470 m takes 12.618 s. The player is free to walk away while it moves.

Everything resting on the top rides with it. Cables have a slack loop of 0.50 m, more than the 0.470 m travel.

- If the top or anything on it meets a solid, stop in that step, then move 0.030 m back and end there. The object takes no push. If less than 0.030 m is free behind, move as far as is clear.
- When going down over a sitter's thighs, stop at the last height that keeps 0.02 m of air, with no reversal. For a 2.00 m sitter that is 0.710 + 0.060 = 0.770 m.
- With more than 50,000 g on top the desk refuses to rise and clicks once. At exactly 50,000 g it rises. It may always go down.
- When the room's power fails, `setSupply(id, 'power', false, revision)` stops it at its present height. When power returns it stays there until the next press. No home power service exists today, so power is on unless `walk.desksQA` turns it off.

To work standing, a person uses the same work axis with their body centre 0.27 m from the edge. The top must be between 0.56h and 0.70h. For h = 1.80 that is 1.008 to 1.260 m. The chair must be out of the way. Roll it to the side, 0.75 m along the front edge and 0.40 m out, trying left, right and then straight behind at 1.05 m. If none is clear, offer no standing work.

### Drawers, lid and levers

Every hand operation uses the shared clock. The hand grips at A + 150 ms, the part moves for 400 ms with 3u² − 2u³, and the hand is free at A + 700 ms. For someone already seated, A is the press.

| Desk | Stores, interior in mm | Payload each |
|---|---|---:|
| `flat-one` | Drawer 330 × 400 × 70 | 3,000 g |
| `flat-hutch` | The same drawer, and three open shelves 320 × 230 × 290 | 3,000 g |
| `solid-desk` | Two drawers 300 × 480 × 90, one deep drawer 300 × 480 × 240 | 10,000 g |
| `corner-hutch` | Drawer 330 × 300 × 60, and two open shelves 440 × 230 × 300 | 1,000 g drawer, 3,000 g shelf |
| `secretary` | Four pigeonholes 200 × 180 × 120, two small drawers 400 × 180 × 80, three lower drawers 880 × 450 × 160 | 1,000, 1,000 and 10,000 g |

That is 1 + 4 + 3 + 3 + 9 = 20 stores, 11 of them drawers. The corner values are from its product page and the rest are chosen. `container-contents` fills them, and its "Desk drawer" row applies to the first drawer of each desk. The `table-desk`, standing, L-shaped and gaming desks have none.

Drawers open 75 percent of their depth, or 0.300 m for the first drawer. Beside a sitter at `flat-one` the drawer front starts 0.145 + 0.18 = 0.325 m from their middle, so it clears a thigh and elbow at 0.25 m. The lower drawers of `secretary` need the lid up and the chair clear. The sweep refuses them otherwise.

The secretary lid swings down 90 degrees in the same 400 ms while its two supports slide out. A standing user keeps their body centre 0.65 m from the closed case, 0.35 for the lid and 0.30 for the body. A sitter at the working place can also lower it, because the lid never passes its own open edge, 0.27 m from the sitter's middle. It will not close while anything rests on it. The pigeonholes and small drawers can be reached only while it is down.

Rolling chairs have a lever under the right side of the seat. A seated person who aims at it and presses E sets the seat to their own fitted height during the 400 ms. If it is already within 0.005 m there is no offer. `gaming-chair` has a second lever on the left that leans the back between 5 and 35 degrees from vertical. The 0.80 m back then reaches 0.80 × (sin 35 − sin 5) = 0.389 m farther behind. Refuse if that space is not clear.

`gaming-desk` has a light strip along its rear edge in blue, red or violet by `hash(id, 'strip') % 3`. Its emission is 40 cd/m², chosen to be seen without lighting the room. It is on only when the owner uses the desk and the power is on, and it adds no scene light.

### Rolling chairs on the floor

Someone who walks into an empty rolling chair pushes it. It takes 0.4 of their speed, up to 1.6 m/s, and slows at 0.6 m/s² on hard floor or 1.5 m/s² on carpet. All four values are chosen for ordinary casters. Below 0.5 m/s of walking speed it only blocks. At the player's 1.93 m/s walk, `legacy` in `src/things/player-controller/drive.ts`, it leaves at 0.772 m/s and rolls 0.772² ÷ 1.2 = 0.497 m on hard floor in 1.287 s, or 0.199 m on carpet. At 4 m/s and above, which includes the 5.8 m/s run, it leaves at 1.6 m/s and rolls 2.133 m. It stops at walls, closed doors, glass and furniture without damage below the damage model's own limits. A chair that reaches a stair edge becomes a physics body through `registerBody` and falls.

Nothing lets a walker push an object today, and `Bounds` in `src/physics.ts` can neither move nor remove a solid. Keep movable chairs, drawers and lids in a separate `Bounds` that this item rebuilds and swaps, as `movingDoors` and `homeDoors` do, and add it beside them in `Physics.blocked` and the walker's `adjust` step. Milestone 1 delivers it for still pieces.

A desk and a chair belong together when the chair's pivot is within 1.20 m of the working place, inclusive, with a clear path. Take the nearest chair, then the lowest ID. Beyond that the chair is an ordinary seat and the desk offers no seated work until it is brought back. Lifting a chair with E uses pick-up-and-hold's two-hand carry where the chair allows it. That item is not built, so until then no carry is offered in play.

### Finishes and wear

| Finish set | Colours |
|---|---|
| Laminate | White `#eeeeea`, black-brown `#2b2521`, birch `#d9c19a`, ash `#a9a29a`, oak effect `#b98f5f` |
| Solid wood | Honey oak `#b27a3f`, walnut `#5b3b26`, mahogany `#5a2a1c`, painted white `#e6e1d5` |
| Chair covers | Black `#1f2022`, grey `#6c7075`, blue `#35506f`, red `#7c2f30`, beige `#b5a68c` |

- `table-desk`, `flat-one`, `flat-hutch` and `corner-hutch` take all five laminates, 20 pairs. The two L-shaped desks take five each, 10 pairs.
- The two standing desks take white, birch and ash, 6 pairs. `gaming-desk` takes black with a red, blue or plain edge, and white, 4 pairs.
- `solid-desk` takes all four woods and `secretary` takes the first three, 7 pairs.
- `task-basic` takes five covers, `task-mesh` black and grey, `task-padded` black, grey and beige, `high-back` black and grey, `gaming-chair` black with red, blue, white or black panels, and `kitchen-wood` four woods. That is 5 + 2 + 3 + 2 + 4 + 4 = 20 pairs.

Desks have 20 + 10 + 6 + 4 + 7 = 47 pairs. With chairs there are 67, and 67 × 4 wear states = 268 looks. Pick the finish as the allowed list at index `hash(id, 'finish') % length`. Here and below, `hash` is the unsigned one in `src/things/material-library/catalog.ts`. Colours are chosen. Use the library parents `wood`, `metals`, `plastics` and `fabric`. Call `registerFinish` once per finish at setup and keep its remover, because a repeated ID throws.

Use the four wear states, tier shares and value factors in the sofa spec: 1, 0.55, 0.20 and 0.04 of the fresh value. The library knows only `clean`, `used` and `worn`, so fresh is `clean`, lived-in is `used` and the last two are both `worn`. A lived-in `flat-one` is 13,000 × 0.55 = 7,150 cents and a worn one 2,600, either side of the local $45 to $55.

| State | Desk | Chair |
|---|---|---|
| Fresh | Clean edges | Clean |
| Lived-in | Two cup rings, light rub at the front edge | Polished arm tops |
| Worn | Laminate chips to brown board at one or two corners, top bowed 0.004 m | Flattened seat, frayed front corner |
| Hand-me-down | Chips at three or four corners, top bowed 0.008 m, one drawer front from another finish when `hash(id, 'odd') % 4` is 0 | Cracked cover showing foam, one caster of another colour |

Solid wood shows scratches and pale rings instead of chips and never bows. Amounts are chosen to read from 3 m. Keep the bow out of the front 0.05 m so that the working height stays true. Wear does not advance with time.

### Which pair goes where

Give the generator one definition per model, and count the left and right corner desks as one choice.

| Tier | Desks | Chairs |
|---|---|---|
| Reused | `table-desk`, `flat-one`, `flat-hutch`, `solid-desk`, `corner-hutch`, `secretary` | `kitchen-wood`, `task-basic`, `task-mesh` |
| Standard | `flat-one`, `flat-hutch`, `solid-desk`, `stand-small`, `corner-hutch`, corner pair | `task-basic`, `task-mesh`, `task-padded`, `high-back` |
| Premium | `stand-small`, `stand-large`, corner pair, `secretary` | `task-padded`, `high-back` |

For a resident whose bedroom setup is a gaming desktop, first use `gaming-desk` when `hash(id, 'gd') % 100` is below 40 and `gaming-chair` when `hash(id, 'gc') % 100` is below 50. These shares are chosen. Otherwise use the generator's equal pick. People aged 8 to 12 never get a standing desk or a secretary.

Test the pick with `fit`, including the drawer, lid and chair spaces. If it fails, try the remaining models of the tier from widest to narrowest, then `table-desk` with `task-basic` in any tier. If that fails, place nothing and report the room. For the corner pair choose the side whose return lies on a wall. If both do, use `hash(id, 'side') % 2`, with 0 for left.

## States and edge cases

A piece is pending until its model, finish, identity and parts agree, then ready, and later held or retired. While pending it draws a plain box desk or chair from the existing `tableTop` and `chair` builders and accepts Sit with no roll. Give those boxes their own mesh, because `Room.render` merges its builders into one mesh and a single piece could not be hidden later. Swap to the model in one frame when ready, or after the present sitter leaves. If a file fails, keep the boxes, warn once and retry when the room next opens. Start loads in `setup` without awaiting them and catch their errors, since a thrown error there stops every feature. If the room closes first, free the late result.

One reservation covers the desk's work axis and the chair together. The first accepted request wins. A second person is refused, or queued if they are a resident. Someone using a drawer from the side does not need the work axis. A person who tries to sit in a linked chair while another person works standing is refused. None of this exists today: `Activity.seat` has no reservation or queue, and seated room patrons are fixed figures that never walk to a seat. Milestone 3 delivers reservation, the queue and one test resident. Real residents come only when study-and-desk-work-actions calls `work`.

- **Interrupted sit.** Moving or jumping before the body touches the seat cancels it and leaves the chair where it is. After contact, finish settling, then stand.
- **Interrupted roll.** If something enters the path, stop at the last clear place. The person stays seated there, and the next look for a clear path is 250 ms later. No `ready` event is sent until the chair arrives.
- **Shove or fall.** Physics takes the body from its present pose. The chair keeps its place and gets the push from the shared solver. The reservation ends in the same step.
- **Chair taken away.** An occupied chair cannot be picked up. An empty one can, and the desk's work record then says it has no seat.
- **Tall object on a seat.** It blocks Sit and is never swept off.
- **Drawer against a chair.** The sweep refuses before any motion. If a body enters later, stop, wait 100 ms and return over the time already used.
- **Walls and glass.** A closed door, pane or wall between the user and a handle refuses the use. Reach never passes through the desk top to a drawer below it.

Damage parts are the desk's frame, top, each drawer, lid and motor, and the chair's seat, back, base, lift and arms. A frame or top at 0 CP removes the work point and leaves the desk tilted 6 degrees on the broken side. Its loose contents fall through physics. A broken drawer opens no more, and its contents can still be taken through the gap. A broken motor holds its height. A broken chair lift drops the seat to its lowest height over 600 ms and stays there. A broken base or seat removes the sit point. A broken arm changes only the arm. The damage model calls `life.stand` at once today, and Milestone 3 replaces that here with the normal stand request.

`seats` in `src/things/damage-model/catalogue.ts` already makes a wooden `ROOM/seat/N` part for every seat point in a room's activity. Mark this item's points and have `seats` skip them without using up a number, or each chair gets two condition records and other seats change ID. Register parts with `registerPart` when a piece becomes ready, never inside a damage listener, where it throws. Queue any follow-on damage for the next update.

After a stop, reload or room unload, restore a chair at its last committed place and height. A save during a roll, a drawer motion or a desk move stores the last committed step: the place before the roll, the drawer before the press and the desk's present height to the millimetre. People restart from their routine, never halfway into a seat.

Save only changed pieces, as desk height, chair X, Z and angle, seat height, recline, open parts and link. The host stores JSON, so budget 160 bytes a row with its ID and at most 1,024 pieces, or 163,840 bytes. Both limits are chosen, and Milestone 6 must measure a full save. At the limit, drop the oldest record of a home the player neither owns nor has entered in 30 game days. If there is none, keep new changes for the session only. Ignore one bad row, write it back unchanged and use the default place. The host checks the version before it calls `accepts(data)`, so `accepts` checks only the outer list. If it returned false for one bad row, the host would protect the whole record and save nothing more.

When a time skip or unload covers a desk move, finish it at the target height without playing it. A blackout during the skip leaves the calculated height for that moment.

## Interfaces

Put code in `src/things/desks-and-office-chairs-home/`, recipes and checks in `tools/things/desks-and-office-chairs-home/` and exports in `public/assets/things/desks-and-office-chairs-home/`. Use the default Thing from [feature modules](feature-modules.md) with world scope and save version 1. Build with `node tools/things/asset-pipeline/asset.mjs build desks-and-office-chairs-home/MODEL --out DIR`.

Export the service `Desks`.

- `spec(id)` returns model, finish, wear, heights, open parts, link and revision, or missing.
- `create(id, options)` lets a shop, quest or furnishing tool choose the model, finish, wear and owner height.
- `stations(filter)` lists work records with room, desk, chair, seated or standing, device, top height and user.
- `work(actor, desk, kind)` starts `type`, `write` or `rest` and returns a token or a refusal. `stop(token)` ends it.
- `operate(id, part, action, actor)` runs a drawer, lid, lever or switch through the same checks as E.
- `subscribe(filter, listener)` reports `ready`, `working`, `left`, `height`, `rolled`, `linked`, `broken` and `retired`. Deliver them from this item's next update, outside the inventory and damage commits, whose listeners run inside the commit. A listener that throws is logged and the rest still run.

An unknown model, finish, part, action or work kind is refused with a reason.

Use Furniture's `define`, `fit`, `bind`, `points`, `reserve`, `contact`, `release` and `subscribe`. Register sit, drawer, lid, lever and switch parts through furniture-interactions `register`, and use its `occupied` and `vacated` with the desk and drawer IDs. Register models with `Furnishings.registerFamily`, the planned generator service and not the existing `Furnishings` class in `src/furniture.ts`. Inventory owns place, contents and custody, but its `Definition` has no value field, so this item keeps the fresh value. DamageModel owns condition. Physics owns a chair that falls or is thrown.

`Life.collect` returns nothing for a seated player who aims at something. Milestone 4 must let it offer the standing desk switch, and Milestone 5 the other parts of the player's own desk and chair. Give those offers a `perform` function, which `execute` already runs before it handles standing. With no aim, E still means stand, or consume when food is held.

Furniture-asset-contract, furniture-interactions and room-furnishing-generator had no code in `src/things` on 24 December 2026. For any still missing, use one local adapter with the same calls. Do not list a missing ID in `requires`, because that stops every feature at startup. For sitting it passes an `Activity.seat` point to Life, and from Milestone 3 it plays the timeline on the avatar. For rooms it uses the fixtures in the checks. Print which adapters ran, and turn each off in the frame its owner binds.

Name these sockets on every top: `keyboard` at 0.25 m of depth on the work axis, `monitor` 0.12 m from the rear edge, `lamp` at the rear corner away from the drawer, `cup`, and three `clutter` places. Tops at least 1.20 m wide add `monitor-two`. `gaming-desk` adds `tower` on the floor and `headset`. Keep 0.45 m of clear width in front of the keyboard, as the bedroom spec asks. Until home-electronics exists, put the `Typing` laptop on `keyboard` for residents who use a computer.

### Existing code

- `workstation`, `carrel`, `tableTop`, `chair`, `laptop` and `screen` in `src/furniture.ts` keep their shapes and callers. The word `workstation` appears in 31 source files. Its furniture uses are campus or public rooms, which belong to office-furniture and the study space items.
- `taskSeat` and `swivel` in `src/raked.ts` stay.
- `src/city-mkv-room.ts` and `src/city-rev-room.ts` have no bedroom desks, so nothing there is replaced.
- `studyPose`, `terraceActivity` and `study-props.glb` stay for the terrace. Nothing is deleted.

### Items that use this one

- bedrooms-generator, room-furnishing-generator and home-offices-and-study-rooms place pairs.
- home-electronics fills the device sockets. home-lighting-fixtures fills `lamp`.
- study-and-desk-work-actions calls `stations`, `work` and `stop` for residents, and laptop-and-computer-use for the player.
- sitting-leaning-lying-poses may replace the seated body pose behind `deskPose`.
- office-furniture may reuse the standing desk motion and the chair rules with its own models.
- container-contents fills the stores. student-rental-dressing, home-furnishing-by-player and furniture shops call `create`.

## Coverage

Three flat-pack desks, two standing, three corner, one gaming and one secretary cover the want line. `solid-desk` adds the used wooden desk common in local listings. The six chairs cover the rest.

The game has no home desk today, so nothing existing is converted. Every home the generator furnishes in either city draws from the same tables, with no district list. The generator's spec gives schoolchildren, students and people working at home one study position each. The bedroom spec counted 71 single students, 230 teens and 169 children aged 8 to 12 in the present 1,000 households. Only two households are linked to a building today, so coverage is proved with fixture rooms and applies to real homes as they open.

The build fails if any of the 17 models or 67 finish pairs cannot be reached from some tier, if any generated pair fails `fit`, or if a study position has a desk and no chair.

## Art direction

`table-desk` is a thin top on four straight legs. Flat-pack desks have flat panels, a visible 0.002 m edge band, cam covers inside and a dark gap round the drawer. `solid-desk` has a rounded edge, turned knobs and grain along the top. A standing desk shows two thick nested columns, a cross beam, a cable tray and a switch readable from sitting distance. `gaming-desk` has a dark mat, angled steel legs and a grommet. The secretary has a panelled lid, brass knobs, a keyhole and dark pigeonholes.

Task chairs have five separate arms and twin-wheel casters that touch the floor and trail the direction of travel. The mesh back is slightly see-through. The gaming chair has a winged back, two belt openings and a neck cushion. `kitchen-wood` has turned legs, a scooped seat and five back spindles. Casters turn by distance ÷ 0.025 m, their chosen radius.

Use no real brand names or logos. The switch arrows and strip buttons are part of the modelled surface.

Judge each model beside `campus-bench` in the asset pipeline's lighting. Until that reference is approved use `public/assets/campus-bench.glb`.

Sounds come from the audio system: casters on hard floor and carpet, hopping wooden legs, drawer runners, lid supports, keys in time with the taps, a gas lift and a motor hum of 45 dB(A) at 1 m, chosen to sit under speech.

A desk has at most 3,500 triangles at L0, 1,300 at L1 and 350 at L2. A chair has at most 3,000, 1,100 and 350. A pair is at most 6,500, the limit in the bedroom spec. Merge the pieces of a room into one buffer for each of two materials, covers and hard parts, with a small table holding each piece's place, joints, finish and wear. Use L2 for shadows. That costs 2 + 1 = 3 draw calls for each visible room, the same plan as the sofas. The library's `bind` takes one descriptor for a whole mesh, so it cannot draw this mix. Write the two batch materials here, import the library's `sampling` from `shader.ts`, read the finish from the table and set weather exposure to 0 indoors.

The worst view is a showroom of 12 pairs. All at L0 they take 12 × 6,500 = 78,000 triangles, plus 12 × 700 = 8,400 for shadows, or 86,400. The laptop limit for a new item is 100,000. The expected phone mix is 2 pairs at L0, 4 at L1 and 6 at L2, or 13,000 + 9,600 + 4,200 + 8,400 = 35,200, under 50,000. This item adds no textures and uses the material library's. Geometry at 0.75 vertices per triangle and 36 bytes per vertex, for 9,600 triangles a pair, takes 259,200 bytes plus 115,200 for indices. Twelve pairs take 4,492,800 bytes, or 4.28 MiB, under the phone limit of 16.

## Milestones

```json
[
  {
    "title": "Model the first student desks and chairs",
    "goal": "Build table-desk, flat-one, task-basic and kitchen-wood with sockets and definitions, the three-draw room batch, the loading fallback, Room D, its capture fixture and the QA control."
  },
  {
    "title": "Finish all desks, chairs, colours and wear",
    "goal": "Build the remaining nine desks and four chairs, all 67 finish pairs and four wear states, validate every definition and show 12 pairs in a test showroom."
  },
  {
    "title": "Sit, roll in and type",
    "goal": "Add chair places, turning, rolling and hitching for the player and a test resident, body fitting, seated look turning, work records, deskPose typing and residents who start at their desks."
  },
  {
    "title": "Raise and lower standing desks",
    "goal": "Add the switch, both presets, riding objects, obstruction, load and power stops, chair parking and standing work."
  },
  {
    "title": "Open drawers and the secretary, and set the chair",
    "goal": "Add all 20 stores, 11 drawers, the drop front, the seat height and recline levers and their use while seated."
  },
  {
    "title": "Push, break, carry and save desks and chairs",
    "goal": "Add rolling from a push, desk and chair links, two-hand carrying, broken part results, saved places and heights, and recovery from bad records."
  },
  {
    "title": "Furnish homes in both cities within budget",
    "goal": "Register all models by tier, age and gaming setup, connect the listed consumers, and prove fit, variety, full reach and performance across Waterloo and Kitchener fixtures."
  }
]
```

## Acceptance checks

No check below has been run. Expected values come from the arithmetic above and from reading the code.

Milestone 1 supplies `node tools/things/desks-and-office-chairs-home/check.mjs N OUT`, where N is the check number and OUT is a new folder outside source. It runs [capture harness](capture-harness.md) cases in Chrome on Ralph at 960 × 540 CSS pixels and scale 1, with `when` set to `2026-10-06T12:00:00-04:00`, `sky` Clear and `seed` 421. It also registers a capture fixture with `registerCapture`, the gate `desks-and-office-chairs-home/ready` and the control below. None of these exist today, so no check can be set up before Milestone 1. Each case waits on `game`, `fonts`, `terrain`, `pose` and that gate. Freeze unrelated actors and fail after 90 seconds.

The harness advances 60 ticks per second, and an input dated tick N acts in the update for tick N + 1. Allow one tick, 17 ms, on every time below. It rejects page reloads and failed requests, and it replaces `performance.now`, so checks 2, 19 and 23 use an ordinary `?qa` page for those parts, with the wide view set through `walk.desksQA`.

Room D is a test room 8 m wide and 10 m long, with X from −4 to 4, Z from −3 to 7, floor 0 and ceiling 2.7 m. X is metres east and Z metres south. It has a hard floor, plain white walls and no other furniture. These are local values. Milestone 1 chooses a flat, dry and empty world origin for Room D, records it here, and adds it to every case pose and camera without rotation. The room is not in the map, so the fixture supplies its floor, walls, ceiling, solids and indoor light, and puts its seat points in the outdoor `site` activity, which Life reads when no room is active. The desk stands at X = 0 with its back 0.02 m from the north wall, except `corner-hutch` and L-shaped desks, which stand 0.02 m from both walls of the northwest corner, or the northeast one for `corner-right`. For `flat-one` the front edge is at Z = −3 + 0.02 + 0.50 = −2.48 and the work axis at X = −0.18. The `task-basic` out place is then (−0.18, −2.02).

The player starts 0.73 m east of the chair pivot with yaw π/2, facing west, and pitch 0.38, at (0.55, −2.02) for that pair. The side stance is 0.21 + 0.15 = 0.36 m from the pivot, so the walk is 0.37 m. It takes ceil(1000 × 0.37 ÷ 1.28) = 290 ms, below the 300 ms minimum. The normal view is the ordinary chase camera. The case `pose` must equal this start, because the harness rejects a player more than 0.1 m from it. The wide view is a `fixed` harness camera at (3.2, 2.3, 1.6) with `angles` [0.663, 0.333], which points at (0, 0.5, −2.5). Harness cameras are always 56 degrees, and this one is never used for aiming. "Both views" means these two.

The control `walk.desksQA`, present only on localhost with `?qa`, supplies `stage(desk, chair, options)`, `aim(part)`, `force(name, value)`, `resident(action)`, `power(on)`, `block(box)`, `showroom()`, `advanceTo(ms)` and `read()`. Later milestones extend it. `force` covers body height, walking speed, typing phase, seat and top height, wear and load. Times are simulation milliseconds after setup. Unless stated, the body is forced to 1.80 m, the desk is `flat-one` in fresh white, the chair is a fresh black `task-basic` in its out place, and E goes down at 100 and up at 150. A is then 400.

1. Milestone 1 checks the four models in D in both views. Expect the outlines in the two tables within 0.002 m, a chipless white edge band, a separate drawer front and casters on the floor within 0.001 m. Run `define` on each and expect no errors. Remove the sit point from a copy of `task-basic` and expect one error and no new entry.
2. Milestone 1 checks loading on an ordinary `?qa` page with the request intercepted. Hold the models back for 3 seconds. Both views show box shapes with a working seat, then one swap in one frame. Make a file fail and expect the game to keep running, one warning and one retry after leaving and entering. Leave D before a held file arrives and expect the buffer count to return to its earlier value.
3. Milestone 1 measures drawing in D. Read `walk.info()` straight after `walk.render()` with this item shown and hidden, and subtract. Expect 2 colour draws and 1 shadow draw. Compare automatic detail with L0 at 1.5, 3, 6 and 9 m and in both views. Each channel may differ by at most 1 of 255, with identical coverage.
4. Milestone 2 checks all 17 models, each in D in both views. Expect the table sizes within 0.002 m and at most 3,500, 1,300 and 350 triangles for a desk and 3,000, 1,100 and 350 for a chair. Expect 47 desk pairs, 20 chair pairs and 268 looks. Expect the open middle of `flat-one` at X = −0.18 and of `corner-left` at +0.25.
5. Milestone 2 checks fitting without images. For heights 1.50, 1.80 and 2.00 m on `task-basic` expect seats of 0.420, 0.468 and 0.520 m. Force 2.00 m at `table-desk` and expect a fit at exactly 0.710 m. Lower the clear height by 0.001 m and expect a refusal. For `gaming-desk` expect steps of 0.76 at 1.80 m and 0.78 at 2.00 m.
6. Milestone 2 checks wear in D. Force `flat-one` through all four states in both views. Expect no chips on the first two, one or two on worn and three or four on hand-me-down, with bows of 0, 0, 0.004 and 0.008 m. The front 0.05 m must stay at 0.75 m within 0.001. Force `secretary` to hand-me-down and expect scratches with no brown board. Call `showroom()` and expect 12 pairs, at most 86,400 triangles including shadows and 3 draws.
7. Milestone 3 checks sitting in D in both views. Expect contact at 400 + 250 = 650, `occupied` at 850 and `ready` at 1350 with the pivot at Z = −2.48 + 0.27 = −2.21 within 0.005 m. The pivot must not move between 400 and 850. Soles stay on the floor or lift for a visible push. Press E at 3000 and expect the chair out at 3400 and the player standing at 3750. Shoulders, knees and hands may enter no desk part by more than 0.002 m.
8. Milestone 3 repeats check 7 from other starts. With the chair tucked at Z = −2.58, expect the hand on the back at 550, contact at 1200 and `ready` at 1900. With `kitchen-wood` out, whose pivot is at Z = −2.03, start at (0.55, −2.03) and expect contact at 950, `occupied` at 1150 and `ready` at 1650. Press E at 3000 and expect the player clear at 4050. The kitchen chair must never turn. Block the east side, start the player on the west side and expect the chair to turn west. Block both and expect no Sit.
9. Milestone 3 checks seated looking in D. After `ready`, turn the look by 45, 60, 70 and 90 degrees in separate runs. Expect chair turns of 0, 15, 25 and 25 degrees, never faster than 120 degrees per second. Expect no turn with `kitchen-wood`.
10. Milestone 3 checks typing in D with the test resident, in both views. Have the resident sit, then call `work` with `type` at 2000. Expect the hands on the laptop at 2300, wrists 0.378 m ahead of the body within 0.02 m and laptop depth from 0.138 to 0.406 m. Force the typing phase t to 0 at 2300. Over the next 13,520 ms, two cycles of 6.76 s, expect full rests at 1.134 to 2.244 s and 7.890 to 9.000 s, each edge within 0.05 s. Force the top to 0.36 and 0.361 m above the seat. The first types and the second rests hands in the lap. Reopen the room with the resident due at the desk and expect them already typing in the first visible frame.
11. Milestone 3 checks two people in D. Let the resident reserve the desk at 90 and press E at 100. Expect a refusal and no movement of the chair. In a new run hold forward from 500, before contact. Expect the sit to end with the player on their feet and the chair at its place. In a third run put a solid box in the roll path at 1000. Expect the player to stay seated, no `ready`, and arrival after the box is removed.
12. Milestone 4 checks `stand-large` in D in both views. Its front edge is at Z = −2.18. Stand at (0.55, −1.88) facing north with a mug and the laptop on top, and the chair parked to the left. Aim at the switch and press at 100. Expect the finger at 550 and the start at 0.756 m. Expect half travel, 0.945 m, at 550 + 5,099 = 5,649 and 1.134 m at 550 + 10,197 = 10,747. The mug and laptop keep their places on the top within 0.001 m. Walk away at 2000 in another run and expect the same end.
13. Milestone 4 checks stops with the same setup and nothing on the top. Put a fixed bar with its lower face at 1.000 m. The top travels 0.244 m, so contact is at 550 + 6,421 + 125 = 7,096 within one tick, and it ends at 0.970 m. In fresh runs cut the power at 5,649 and expect 0.945 m to stay after power returns, load 50,000 g and expect motion, and load 50,001 g and expect none upward. Seat a 2.00 m resident, send the desk down to the 0.710 m preset of a 1.55 m owner and expect it to stop at 0.770 m.
14. Milestone 4 checks standing work at 1.134 m in both views. Expect the chair rolled to X = −0.75, then the resident typing with the body centre 0.27 m from the edge. Place solids at both sides and behind and expect no offer. At 1.007 m expect no offer and at 1.008 m expect one.
15. Milestone 5 checks the drawer in D in both views while seated. Reset the clock after `ready`, aim at the drawer and press at 100. Expect the grip at 250, 0.150 m open at 450, 0.300 m open at 650 and a free hand at 800. The player stays seated, and the drawer clears the thigh. Put in 3,000 g and expect it to be accepted, then 1 g more and a refusal. Run every one of the 11 drawers and expect 20 stores in all.
16. Milestone 5 checks `secretary` in D in both views. Its closed front is at Z = −2.42. Stand 0.65 m from it with the chair removed. Aim at the lid and press at 100. Expect the grip at 550, the lid flat at 950 with its edge at Z = −2.07 and height 0.749 m, and both supports out. Put a cup on the lid and expect Close to be refused. With the lid down and a sitter present, expect the lower drawers to be refused.
17. Milestone 5 checks levers in D. Force `task-basic` to 0.540 m, sit, reset the clock and press at the right lever at 100. Expect 0.468 m at 650 and then no further offer. On `gaming-chair` press the left lever and expect 35 degrees at 650. Put a wall 0.388 m behind the upright back and expect a refusal, then 0.390 m and expect motion.
18. Milestone 6 checks pushing in D in both views. Place `task-basic` alone at (0, 2) and walk into it at 1.93 m/s, releasing the key at contact. Expect it to roll 0.497 m on hard floor and 0.199 m on carpet, within 0.01 m. Keys give only 1.93 and 5.8 m/s, so use `force('speed', value)` for the rest. At 0.49 m/s expect no movement. At 4 m/s expect 2.133 m, or a clean stop at a wall placed 1 m away. Move the pivot 1.200 m from a working place and expect a link, then 1.201 m and expect none.
19. Milestone 6 checks damage and saving in D in both views. Give a wooden `kitchen-wood` seat 100 DP and expect 0 CP and no Sit. Break the lift of an occupied `task-basic` and expect 0.420 m after 600 ms with the sitter still seated. Break the frame of `flat-one` and expect a 6 degree tilt, no work point and the contents on the floor. Do the saving part on an ordinary `?qa` page. In a fresh room move a chair to (1.200, 1.500) at 40 degrees, leave a desk at 0.945 m, call `walk.things.flush()` and reload. Room D does not survive a reload, so stage it again with the same piece IDs before reading. Expect both within 0.001 m and 0.1 degree. Save during a roll and expect the earlier place. Load one good and one bad row and expect the good one restored and the bad bytes kept.
20. Milestone 6 checks carrying. If pick-up-and-hold is still absent, test each definition against the 20,000 g and 1,200 mm rule in `src/things/inventory-and-ownership/graph.ts`, move the chair with `walk.desksQA`, and report the play part as not run. Otherwise offer pick-up on every chair and desk. Expect two-hand carry for `table-desk`, the three task chairs and `kitchen-wood`, and none for the other 12 models. Carry `task-mesh` away from its desk and expect the work record to report no seat.
21. Milestone 7 checks furnishing. If the generator is absent, its adapter supplies the rooms. Make 1,000 rooms for each tier with keys `fixture/TIER/N`, each with a wall 3 m long, and 1,000 more for a gaming desktop owner. Expect `kitchen-wood` in 33.3 percent of reused rooms, `gaming-desk` in 40 percent and `gaming-chair` in 50 percent of gaming rooms, each within 5 points. Expect all 17 models and 67 pairs to appear, no child of 8 to 12 with a standing desk or secretary, and no fit conflicts. View the first room of each group in a chase view and the wide view.
22. Milestone 7 checks the smallest room. Use the bedroom spec's R1, 2.50 × 3.00 m, with its 0.90 m desk space. Expect `table-desk` with `task-basic` in every tier, and the door, bed and chair paths clear. Reduce the space to 0.899 m and expect no desk and one report. Run check 7 once there and once in each city's first enterable home with a desk, using that room's own chase view. If no home can be entered yet, report that and use a fixture with one address in each city.
23. Milestone 7 measures the showroom on Ralph from the normal and wide views at 1440 × 900, on an ordinary `?qa` page with real frame times. Nothing here has been measured yet. The 1 ms, 50,000 triangle and 16 MiB limits come from the performance spec. With automatic detail expect at most 50,000 triangles, 3 draws, 4.28 MiB of geometry and at most 1 ms of added time per frame at the median of 600 frames, with 12 residents typing whose body cost is excluded. Compare automatic detail with L0 and allow at most 1 of 255 per channel with identical coverage. Close the room and expect geometry and draws to return to their first values.

## Out of scope

- Computers, consoles, printers and what screens show belong to home-electronics, home-offices-and-study-rooms and laptop-and-computer-use.
- The player's own typing, menus and study rewards belong to laptop-and-computer-use and study-and-desk-work-actions.
- Office benching, executive desks and campus workstations belong to office-furniture and the study space items.
- Dining sets belong to tables-and-chairs-home. Buying and placing pieces by the player belongs to home-furnishing-by-player.
- Resident schedules and walking to a desk belong to the routine planner. This item gives them the points to use.
- Riding or racing on a rolling chair, assembling a flat pack and locking the secretary are not included.
