# Chain-link fences and gates

## Summary

Build one kit for every chain-link fence, backstop and chain-link gate in Waterloo and Kitchener. The kit divides a surveyed path into posts and bays, and each bay is drawn, struck, torn out, climbed, cut open and repaired on its own. Each city's own drawings set the shape of its walkway fences and ball diamond backstops. School, industrial, substation, court, dog park and rail fences use the same parts with their own heights, tops and finishes. A car tears out the bay it hits and leaves the neighbours standing, and a person can climb a sound bay or use a hole. The owner decides how much sag, how many holes and whether barbed wire appears. The work also replaces the fences already in the game without moving them or their openings.

## References

Drawings and rules, read on 24 December 2026:

- [Waterloo CW-805, Chainlink Fence Detail](https://www.waterloo.ca/media/3afins0e/800-parks-and-site-furniture.pdf), page 3, revision 1, May 2023. Take the 1,524 mm height, 50 mm ground gap, posts at most 3,000 mm apart, 89 mm terminal posts with domed caps, 60 mm line posts, 43 mm rails, and a mid rail beside terminal posts. The mesh is 38 mm, 9 gauge, knuckled on all edges, black vinyl over galvanizing and on the municipal side. Ties are 400 mm apart, stretcher bars are 5 × 19 mm and bands are about 300 mm apart.
- [Waterloo CW-502, Walkway and Access Block](https://www.waterloo.ca/media/52edcua4/500-accesses-pathways-trails-and-gates.pdf), page 2, May 2023. Take the 3,000 mm walkway block, the 6,000 mm emergency access block and a fence 150 mm inside each property line.
- [Kitchener 507, Chainlink Fence – Walkway Block](https://www.kitchener.ca/media/amwhkiom/dsd_eng_appendix_a_standard_drawings.pdf), PDF page 52, revised April 2015. Take the 1,219 mm height, the same post, rail and mesh sizes, optional black vinyl, a mid rail only on taller fences, and mesh on the city side.
- Kitchener 501 and 502 in the same file, PDF pages 46 and 47, June 2010. Both are stamped DELETED, so they describe installed stock. 501 is 3.66 m high with three rails. 502 adds a 1.22 m overhang at 45° towards the plate. Drawing 501 prints one half panel as 1.05 m beside 5'-0". The plate distances only close with 1.524 m, so use that.
- [OPSS.PROV 772](https://tcp.mto.gov.on.ca/sites/default/files/2026-06/OPSS%20772.pdf), provincial fence construction. Take corner posts at a 10° turn or more, straining posts at most 150 m apart and a drop bolt with centre rest on double gates.
- [OPSS.PROV 1541](https://tcp.mto.gov.on.ca/sites/default/files/2022-10/OPSS.PROV%201541%20-%20Apr%202023.pdf), April 2023. Take 1,200 and 1,800 mm fabric with 50 mm diamonds, 3.5 mm wire, 4.26 mm after vinyl, one knuckled and one twisted edge, 5,000 N wires and gates that open about 180°.
- [Chain Link Fence Manufacturers Institute manual](https://res.cloudinary.com/engineering-com/image/upload/v1657633089/tips/CLFMI-Product-Manual-revised-March-2017-1_xrw7ku.pdf), March 2017. Take 9 gauge as 3.76 mm, 11 gauge as 3.05 mm, 44 mm court mesh, four-point barbs every 127 mm on two 2.51 mm wires, 48.3 mm gate frames, and rolling gates with a tail of at least 40% of the opening and at most 18.14 kgf to move by hand.
- [Waterloo Fence By-law 2013-017](https://www.waterloo.ca/bylaws-and-enforcement/bylaw-directory/fence-bylaw/), in effect 1 April 2013. Barbed wire is allowed only for safety in non-residential zones and only above 2 m. Tennis fences are chain link up to 3.66 m. Electric fences are prohibited.
- [Kitchener by-law page](https://www.kitchener.ca/bylaws-and-enforcement/bylaws-municipal-code/), Chapter 630. I could read only search excerpts of the chapter. They allow barbed wire on top of commercial and industrial fences leaning into the enclosed land, and on city security fences.
- [Electrical Safety Authority substation inspection points](https://esasafe.com/assets/files/esasafe/pdf/Utilities/Inspection-Points-for-LDCs-Substation-v1.pdf), April 2018, page 3. Take at least 1.8 m of fence before the barbed wire, at least three strands, posts at most 3 m apart, mesh of 50 mm at most and a danger sign on every side.
- [CN requirements for non-sensitive uses](https://www.cramahe.ca/media/ewhp1pjt/cn-rail-pml-non-sensitive.pdf), file dated 11 March 2013. Take a chain-link fence of at least 1.83 m along a shared railway property line.
- [TriTAG on ION fences](https://tritag.ca/blog/2016/08/15/ion-walkability-fences-and-its-never-too-late-to-fix-mistakes), 15 August 2016. People kept crossing through unfinished fence sections. Take holes beside the shortcuts people use.

Games and motion:

- [GTA V truck through a fence](https://media.tenor.com/aDiC0-xDCMkAAAAM/grand-theft-auto-grand-theft-auto-v.gif), file dated 28 February 2024. [Breakable street props](breakable-street-props.md) counted frames at 10 fps: straight fence at frame 30, centre splitting at 31, loose pieces at 36 and debris on the grass at 43. The steps are 0.10, 0.50 and 0.70 s. I did not play the clip. Take an opening that is passable while pieces still move, beside a neighbour that stays up.
- [GTA street accessories](https://gta.wiki/w/Street_Accessories), edited 2 November 2026: fences break.

Project sources: [direction](../direction.md), [survey](street-furniture-survey.md), [materials](material-library.md), today's [mesh fence](../../src/park-fence.ts), [line fences](../../src/site.ts) and [rail fence](../../src/rail-bed.ts). `fence-climbing` has no spec or code yet, so its wishlist entry is the source for what it owns.

## Player experience

Walking a park path, the player sees black mesh that shows the field through it. Close up they see over-and-under wire, ties and domed caps. From across the park the fence is a thin dark veil of the same density, never a solid sheet and never gone. A city walkway is straight and tidy, a rail lot has rust, sag and a hole beside the shortcut everyone uses, and a works yard has barbed wire and a rolling gate.

The player can walk around to an opening, open an unlocked gate with E, climb with Space, go under a lifted edge, squeeze through a hole or drive through. The bad version is a wall with a mesh picture on it, a whole street of fence that falls together, or a hole that looks open and blocks the body.

| Action | Rule in this item | Owner of the input and body |
| --- | --- | --- |
| Walk or run into a bay | Stop with the body centre 0.340 m from the fence centreline. Slide along it with no stagger. | Player controller |
| Space against a fence | Offer the climb surface below. Until that item ships, Space only jumps. | `fence-climbing` |
| E at a gate | Bind the leaf, latch and grips. | `door-handling` |
| Crouch or crawl at a hole | Leave a real gap in the collision. The actor fits or stops at the edge. The game has no crouch or crawl today. | `crouch-and-sneak`, `prone-crawl` |
| Punch or kick a bay | One rattle, no condition loss. Today a punch reaches only residents and there is no kick. | Melee owner sends contact |
| Drive into a bay or gate | Damage, bow or release the parts touched. | Vehicle owner and breakable props |
| Throw or hit a ball | A sphere wider than the clear mesh opening bounces. A smaller one passes. | Sports or throwing owner |
| Look, shoot or shout through | Sight, bullets and sound pass through fabric. Posts and rails block at their own size. Today every fence is a solid wall to residents' eyes and ears and to physics rays. | Perception, firearm and physics owners |

## Behaviour and numbers

Lengths are metres unless a unit is given. "Chosen" marks a value set for the game.

### Layout: from a path to posts and bays

`layout(path, spec)` is a pure function with the same result on every machine.

1. Drop repeated points closer than 0.01 m. Cut the path at both ends, at gate jambs and at every turn of 10° or more. Each cut gets an 89 mm terminal post (OPSS 772).
2. For each part of length L, make `m = ceil(L / 150)` tensioned sections, with a straining post between them (OPSS 772).
3. Give each section `ceil((L / m) / 3.0)` equal bays, measured along the path. Subtract 1e-9 before each ceiling so rounding cannot add a bay. Put a 60 mm line post at each inner boundary.
4. A turn below 10° bends the rails and fabric inside a bay.
5. A part shorter than 0.5 m becomes one filler panel between its two posts. This is chosen, because two posts and a rail still fit.

| L | Sections | Bays | Bay length |
| ---: | ---: | ---: | ---: |
| 0.500 | 1 | 1 | 0.500 |
| 3.000 | 1 | 1 | 3.000 |
| 3.001 | 1 | 2 | 1.5005 |
| 150.000 | 1 | 50 | 3.000 |
| 150.001 | 2 | 52 | 2.8846 |
| 197.859 (the pilot) | 2 | 66 | 2.9979 |

Backstop drawings' own post positions override steps 2 and 3.

The bay ID is the source ID, a hash sign and a three-digit index from the path's first point, for example `osm/way/1544714015#020`. A later correction of height or finish keeps the ID. A changed path issues new IDs and an alias list.

Each post stands plumb on its own ground height. Rails and fabric follow the straight line between adjacent post tops, so a bay is a parallelogram on a slope. Keep the bottom gap at 0.050 m at both posts. If the ground rises into the fabric between posts, lift the bottom edge to clear it by 0.02 m, chosen to avoid a visible cut. If the ground falls more than 0.15 m below the bottom edge, split the bay at the lowest point, also chosen.

### Collision

Put each bay in `physics.outdoor` as one fabric span on the centreline with radius 0.050 m, each rail as a thin span and each post as a circle. The player's capsule has a radius of 0.29 m, so it stops at 0.050 + 0.29 = 0.340 m. Today it stops at 0.047 + 0.29 = 0.337 m on the map-line fences and 0.044 + 0.29 = 0.334 m on `Netting` runs. The fabric span runs from the lower end's ground minus 0.21 m up to the higher end's ground plus the family height, as `Netting.run` does today, so the 0.050 m gap never admits a foot.

At a lifted edge or hole, split the fabric span around the opening and raise the piece above it. End each side piece 0.050 m outside the drawn edge, because its rounded end adds 0.050 m back. The clear width then equals the drawn width.

Block the chase camera only when the family is taller than 2.17 m.

### Families

| Family | Height | Top and mesh | Finish | Source of the values |
| --- | ---: | --- | --- | --- |
| `waterloo-municipal` | 1.524 | Knuckled, 38 mm, 9 gauge | Black vinyl | CW-805 |
| `kitchener-walkway` | 1.219 | Knuckled, 38 mm, 9 gauge | Galvanized, or black where observed | Drawing 507 |
| `kitchener-backstop` | 3.66 | Knuckled, 38 mm, 9 gauge, three rails | Galvanized | Drawing 501 |
| `kitchener-backstop-major` | 3.66 plus 1.22 overhang | Same | Galvanized | Drawing 502 |
| `school` | 1.829 | Knuckled, 50 mm, 3.5 mm wire | Galvanized | Chosen stock size, because no school board drawing was found |
| `industrial` | 1.829 | Twisted top, 50 mm, 3.5 mm wire | Galvanized | OPSS 1541, rounded to six feet |
| `industrial-barbed-waterloo` | 2.134 plus arms | Twisted top and three strands | Galvanized | Height chosen so every barb is above the by-law's 2 m |
| `industrial-barbed-kitchener` | 1.829 plus arms | Twisted top and three strands | Galvanized | OPSS 1541 and the Chapter 630 excerpt |
| `protected` | 2.134 in Waterloo, 1.829 in Kitchener, plus arms | As the city's barbed row, with 50 mm mesh | Galvanized | ESA list and by-laws |
| `court` | 3.66 | Knuckled, 44 mm, 11 gauge | Black vinyl | Waterloo by-law limit and CLFMI court mesh |
| `rail-freight` | 1.829 | Twisted top, 50 mm | Galvanized | CN minimum |
| `ion` | 1.289 | Knuckled, 50 mm | Black vinyl | The current game's height, labelled inferred because no drawing was found |
| `dog-park` | 1.524 | Knuckled, 50 mm | Black fence, galvanized pen | The current game |

An observed height, colour or barbed top always beats the family's value. Municipal fabric goes on the side facing public land. Other owners' fabric faces the nearest public road, chosen because that side is seen most, and rail fabric faces away from the track. Record it as `fabricSide`.

Every family has 89 mm terminal posts, 60 mm line posts and 43 mm rails. The bay next to a terminal, corner, straining or gate post has a 43 mm mid rail in Waterloo's municipal family. Kitchener's walkway family has none. Other families taller than 1.524 m have one beside terminals. This follows the note on drawing 507.

### Backstops

Home plate is at zero with the back panel behind it.

- Standard, short back: a 3.048 m centre panel with its face 5.49 m behind the plate, then two 3.05 m panels each side after a 135° corner. That is five panels and 15.25 m. The centre corners are √(5.49² + 1.524²) = 5.70 m from the plate, against 5.69 m printed.
- Standard, long back: a 6.10 m back made of two panels, then the same wings. That is six panels and 18.30 m.
- Major: the same two plans, 7.62 m behind the plate, plus the overhang. The overhang rises and reaches 1.22 × sin 45° = 0.863 m, so its top edge is 3.66 + 0.863 = 4.523 m up.

Keep the four Waterloo Park diamonds at their existing plans and heights of 6.05 and 6.39 m.

### Barbed tops

Three strands sit on 0.305 m arms, a chosen stock size, at 45° into the enclosed land in both cities. The direction is Kitchener's rule, chosen for Waterloo to match. Each arm rises and reaches 0.305 × sin 45° = 0.216 m, with strands at 0.072, 0.144 and 0.216 m above the fabric. Waterloo's lowest strand is 2.134 + 0.072 = 2.206 m, which clears 2 m. The two total heights are 2.350 and 2.045 m.

Refuse barbed wire on residential, school, walkway, park, court and dog park fences, and in Waterloo when any strand would sit at or below 2.000 m. Keep an observed illegal one and mark it for review.

Without an observation, every electrical substation and 40% of industrial sites get barbed tops, chosen so some works yards look guarded and most do not. Decide once per site.

### Condition by owner

Hash the UTF-8 text `bayID|condition` with 32-bit FNV-1a, modulo 100, and read the row from left to right. Shares are chosen, with better upkeep for public bodies and hazards.

| Owner class | Sound | Sagging | Lifted edge | Hole |
| --- | ---: | ---: | ---: | ---: |
| Municipal | 88 | 8 | 3 | 1 |
| School | 78 | 14 | 5 | 3 |
| Industrial | 62 | 20 | 10 | 8 |
| Freight rail | 50 | 25 | 15 | 10 |
| Protected: ION, substations, wells, treatment plants | 96 | 4 | 0 | 0 |
| Other or unknown | 75 | 15 | 6 | 4 |

- **Sagging** fabric bellies out 0.06 m at its centre and its loose top edge drops 0.05 m between ties.
- **Lifted edge** curls the bottom fabric up to leave a gap 1.20 m wide and 0.35 m high above ground. The gap tapers to 0.050 m at each end.
- **Hole** is a ragged opening 0.70 m wide and 0.90 m high, from the bottom edge. Its lower half folds back on the enclosed side by 0.20 m.

These shapes are chosen so a crawling body can use a lifted edge, a crouching body can use a hole and a standing one can use neither. Until crouching exists, no player can pass a hole. Only place a hole when both sides have walkable ground 0.60 m from the fence within 0.30 m of the fence base height. Otherwise turn it into a lifted edge. Put neither within one bay of an open gate. In freight, industrial and other rows, a line post whose hash of `postID|lean` is below 10 leans 3° in the direction of the fence normal. The 10% and 3° are chosen.

An observed condition replaces the hash. Condition is separate from strength: every bay starts at 100 condition points (CP).

### Strength, cars and debris

Register these parts with the fence recipe in [breakable street props](breakable-street-props.md). This item adds taller bays and line posts and keeps its stages, dose and debris limits.

- A bay's fabric weighs `20 × area / 4.572` kg and each 43 mm rail weighs `5 × length / 3.0` kg. A standard 3.0 × 1.524 m bay is 20 + 2 × 5 = 30 kg, exactly the recipe. A 3.05 × 3.66 m backstop panel is 64.1 kg.
- Every bay has one 100 CP bolted insert with a material divisor of 1, whatever its size. A 1,500 kg car gives floor(speed × 5) dose points (DP). It leaves 1 CP at 19.99 m/s and releases the bay at 20 m/s.
- At 25–74 CP the bay bows 0.08 m. At 1–24 CP it bows 0.24 m. At zero it leaves one fabric piece and its rails as separate bodies and keeps both neighbours. Remove its spans from the `physics.outdoor` grid on that step. Setting `breached` is not enough, because `liveWorld` in the physics solver ignores that flag and cars would still hit the bay.
- A line post is a 25 kg part with its own 100 CP insert at ground level. It leans 4° at 25–74 CP and 12° at 1–24 CP, chosen as visible warnings. At zero it shears and leaves its footing flush.
- When a line post shears, the two bays beside it hang from their other posts and drop to at most 24 CP. A bay with no post left is released on the next physics step. Nothing further along loses CP.
- Terminal, corner, straining and backstop posts are buried steel with the recipe's structural divisor of 4. A 100 DP hit costs 25 CP. They stay standing.

When a car touches several parts on one step, give the episode's dose to one part only: a terminal post first, then a line post, then the bay with the greatest overlap, then the lower index. The car keeps its solved speed and meets the next part on a later step as a new contact. The damage model already listens to every solver impact and bills any world face that is registered with it, so register fence parts under this item's own receipts and not as world faces. Never set `placement` on a fence barrier: the damage model registers every outdoor barrier that has it as wooden furniture.

For a car centred on a line post at 20 m/s, the post goes first and then both hanging bays, on separate steps. Check 7 gives the speeds. At 19.99 m/s the post keeps 1 CP and the car stops against it.

A gate has two parts in series that both receive the episode's dose. The latch, chain or lock has 50 CP and the hinges or rollers have 100 CP, chosen because a chain or fork is lighter than a hinge pair. The damage model repairs every part to 100, so register the latch at 50 and register it afresh after a repair. At 10 m/s a 1,500 kg car gives 50 DP, so the latch breaks and the leaf swings or rolls free. At 20 m/s the leaf comes off. An open leaf takes the dose at its hinges only.

A fist, kick, thrown bottle or ball costs a bay 0 CP, overriding the recipe's general melee dose for this family. That is chosen because single wires carry 5,000 N. Bats and other hand weapons cost 0 CP too. A cutting tool's owner calls `cut` to make the hole shape above. No wishlist item owns bolt cutters, so no player cut ships here.

### Gates

| Gate | Clear opening | Leaf | Use |
| --- | ---: | --- | --- |
| Pedestrian swing | 1.22 | One leaf, 20 kg | Parks, courts, schools |
| Dog park swing | 1.33 | Two leaves in series, 20 kg each | Existing double-gated pen |
| Vehicle double swing | 6.00 | Two 3.00 m leaves, 45 kg each | Yards and emergency access |
| Rolling cantilever | 7.32 | One leaf of 10.25 m, 220 kg | Works yards, impounds and rail corridor service entrances |

Masses and the two vehicle widths are chosen stock sizes. The rolling leaf is 7.32 × 1.4 = 10.248 m long because CLFMI requires a 40% tail. Where the fence beside the opening is shorter, use a double swing gate.

`door-handling` runs every hand-operated gate. It cannot do this today, so milestone 3 extends it as listed under Uses. An unlocked swing leaf opens to 90° from the closed line and can be pushed to 180° by a body or car. A manual rolling leaf follows the hand along its track up to 0.80 m/s, chosen as a slow walk with a load, so opening fully takes at least 7.32 / 0.80 = 9.15 s. Letting go stops it within 0.20 s. The hand force stays under 18.14 × 9.81 = 178 N.

A powered rolling gate moves at 0.30 m/s with 0.50 s ramps at each end, both chosen so a person can step clear. Each ramp covers 0.075 m, so a full move takes 0.5 + 7.17 / 0.30 + 0.5 = 24.9 s. Sweep the leading post before each step. On contact with a body, vehicle or loose object, stop before overlap, reverse 0.30 m and wait 1.0 s after the space clears. Loss of power stops it, and an authorised hand can then roll it.

Each site supplies who may enter and when. A non-residential yard without a schedule uses 07:00 inclusive to 18:00 exclusive on weekdays, chosen as a day shift. Municipal park and walkway gates are unlocked. Substation, ION and well gates are always locked. Lock and offence rules belong to [property access and keys](property-access-and-keys.md), which has no code yet.

### Climbing and openings

Register every bay with a sound or damaged frame as a climb surface. Send both faces, the actual top line, the fabric type, rail heights, top kind and a revision. Hands and toes hold the wire anywhere, but prefer a rail within 0.15 m, chosen to avoid a visible stretch.

| Top | Climb rule sent |
| --- | --- |
| Knuckled | Free crossing |
| Twisted | Free crossing, with the hands on the rail and not on the wire ends |
| Barbed, from either side | `blocked`: three strands fill the space above the rail |
| Barbed, bay below 75 CP or strand marked missing | `hurt`: one crossing gives one sharp contact |

Fence-climbing decides the injury, the motion, the time and whether to refuse at the ground. Sound barbed tops block because a guarded yard should make the player look for the gate or hole. A climber can always go back down the side they came from.

A climber's weight moves the fabric at the held point by `min(0.06, 0.03 × mass / 80)` m. An empty hold gives 0, 80 kg gives 0.03 and 160 kg or more gives 0.06. The scale is chosen to read as springy wire and costs no CP. Send perception one sound of kind `rattle` per hand or foot contact with `R` 15, and one with `R` 25 on landing or a hard bump. Both are metres and chosen. `R` is required, because perception has no range for that kind and rejects the event without it. Residents hear it and nothing more: no resident reacts to a rattle and gossip does not carry it.

Withdraw a bay below 25 CP from climbing. If a car damages a bay someone is on, send `supportLost` before the fabric moves, and fence-climbing drops them on their side. A closed, still gate leaf can be climbed.

`openings(bay)` returns polygons in the bay plane with a floor line and depth. The body owner tests its own shape. The standing player needs 0.58 m of width and 1.74 m of height, so they pass only where a bay has gone, not through a 0.90 m high hole.

### Sight, sound, weather and time

With wire diameter d and mesh size p, the fraction of a square-on view covered by wire is `1 − (1 − d/p)²`. Vinyl adds 0.76 mm, taken from OPSS 1541's 3.50 to 4.26 mm.

| Mesh | d / p | Covered |
| --- | --- | ---: |
| 38 mm, 9 gauge, vinyl | 4.52 / 38 | 0.224 |
| 38 mm, 9 gauge, galvanized | 3.76 / 38 | 0.188 |
| 50 mm, vinyl | 4.26 / 50 | 0.163 |
| 50 mm, galvanized | 3.50 / 50 | 0.135 |
| 44 mm court, 11 gauge | 3.05 / 44 | 0.134 |

The formula gives 0 at zero wire and 1 at d = p. Keep these averages at every distance.

Perception today treats any outdoor barrier longer than 1 m as a wall that passes no light and costs 16 m of hearing, so a 15 m rattle on the fence line is never heard through it. Milestone 1 adds a `mesh` layer to perception's `materials`: each layer carries its own cover, light passes at 1 − cover, sound loses 0 m, and `daylight` ignores it when it looks for shadow. Posts and rails use the existing `post` layer. Behind black municipal mesh in full daylight, the distance at which a resident notices movement falls from 40 m to 4 + 36 × 0.776 = 31.9 m.

Wind reads building walls only, so a fence changes nothing there. Fabric does not sway in wind. Damp, frost and grime come from the surface weather owner, and settled snow from its own items.

### Repair

A crew replaces whole parts through the dependency's `repairProp`. Time the wait with `game-clock`, as a participant whose next boundary is the due time. Queue work after 24 calendar hours for protected sites, 72 for industrial sites, 120 for municipal and school sites and 336 for freight rail or unknown owners. These are chosen, with hazards first. A repaired bay is new and sound and does not return to its hashed hole or sag. Never repair in view. Original holes stay.

## States and edge cases

- A bay is `sound`, `marked`, `damaged`, `failing`, `released` or `repairing`. Condition such as a hole is a separate field. A released bay keeps no hole.
- Reject a stale revision, and read the current revision of each part just before a batch, because the previous row may have changed it. The same receipt sent twice returns the first result. A repair that finishes after a new hit fails its revision check and goes back in the queue.
- This item never listens to keys. Losing window focus lets go of a manual leaf.
- A leaf that would close on a body stops first. If the player saves inside a gate line, restore the leaf with a 0.70 m gap.
- In the one-part order, a closed gate leaf ranks beside a bay.
- If the player stands where a repaired bay would return, wait until the space plus 0.50 m is clear.
- Loose fabric can block a car or a path like any other debris. A fence on a deck uses that deck's level, and its debris lands there.
- Walls and buildings end the path at their face with a terminal post 0.05 m clear. A door swing or shop opening that meets a fence line needs a gate or gap in the source record.
- A path with one point, a repeated point only, no ground, or a missing height, and an unknown family, city or owner class, return a named error from `registerRun` and appear in `stats()`. Never throw it from `setup`: one exception there stops every feature in the game. Draw no partial fence and keep the old fence for that source.
- Overlapping surveys resolve to one physical record. A duplicate path within 0.50 m for more than half its length is held for review.
- Streaming out while pieces move saves the released state and places settled debris on return, with no replayed sound or impulse. A late page load from before the hit cannot restore the bay.
- Save only changed bays, posts and gates by ID, revision, CP, pose and receipt, through the feature's own `save`, `version` and `accepts`. The host discards the whole record when `accepts` returns false, so `accepts` checks only the outer shape. Check each entry in `setup`, keep a corrupt one aside and load that bay at its surveyed state.
- Travelling by map or ending a session cancels pending gate motion and late asset results.

## Interfaces

Put code in `src/things/chain-link-fences/`, Blender and audit scripts in `tools/things/chain-link-fences/` and exports in `public/assets/things/chain-link-fences/`.

### Provides

`ctx.get<ChainLinkFences>('chain-link-fences')` offers:

- `layout(path, spec)` returns posts, bays, sections and errors, with no world access.
- `registerRun(def)` takes source ID, city, owner class, family, path, level, openings, gates, observed fields, evidence and confidence. It returns `ready`, `release` and any named error.
- `read(id)` returns the current part, revision, CP, condition, finish, frame and owner. `query(bounds, level)` returns sorted IDs.
- `openings(id)`, `coverage(id)` and `climbSurface(id, face)` return the facts above.
- `cut(id, point, receipt)` opens a hole at the point, moved so the whole shape fits inside the bay.
- `anchor(id, name)` gives sockets for signs, windscreens, vines, locks and lights.
- `observe(filter, fn)` reports `ready`, `changed`, `rattled`, `opened`, `supportLost`, `released`, `repaired` and `failed` once each, after the change is complete. Catch a listener's exception and carry on with the next. An unknown filter returns a named error.
- `stats()` reports source, active, estimated and unresolved counts, errors, draws, bytes and queues.

### Uses

The other services named here have working code. None exists for `breakable-street-props`, `fence-climbing`, `property-access-and-keys`, `street-prop-instancing`, `crouch-and-sneak`, `prone-crawl` or `traversal-markup`. The first two are dependencies and finish before this item. Add an ID to `requires` only once it is installed, because a missing one stops the whole game from starting, and `ctx.get` throws for an ID that is not listed.

- **Survey:** run `export chain-link-fences --consumer chain-link-fences`, with `--include-estimates` when inferred paths are wanted. It exports accepted rows only, and today there are none, so accept the pilot with `decide` and `build` first. Keep its evidence and estimate label.
- **Breakable props:** `registerProp`, `commitImpact`, `readProp`, `observeProp` and `repairProp`. It owns CP, dose and release. This item owns which part is chosen, the hanging-bay rule and `supportLost`, which that spec does not have. If the finished service has no per-family contact filter for the zero-loss rule, ask that owner to add it. Do not add a second damage store.
- **Physics:** `liveWorld` in `physics-and-ragdoll/world.ts` gives every outdoor barrier to every body, so a 30 mm ball bounces off a fence today. Add a clear-opening width to the fabric barrier, and skip it for a thinner body in the loop that already skips parked cars. A ray passes no body there, so treat a missing one as zero width.
- **Material library:** `registerFinish('chain-link-black-vinyl', 'plastics', …)` and `registerFinish('chain-link-galvanized', 'metals', …)`, then `bind`. It owns wear and wetness.
- **Fence climbing:** it must accept a surface with ID, revision, two faces, top line, rail heights, fabric, top rule and level, and it must handle `supportLost`. If either hook is missing, report it and hold the climbing part of milestone 4. Until then a fence stays solid.
- **Door handling:** `bind` takes door leaves once, or `RecordSource` rows whose key is a nine-part JSON list. Rows of that second kind can be driven by code but are never offered on E. Milestone 3 adds the offer for outdoor rows, a leaf that a body can push, and a rolling leaf that follows the hand. `install` already takes the swing angle.
- **Property access:** until that item ships, answer through `door-handling`'s `access(read)` with the defaults above. It holds one reader for the whole game, so call the previous reader for any other door. A breach sends property, part, actor and time once.
- **Level of detail:** `registerPart` with a `proof` and a pixel limit for each level. The service puts every part that shares a `batch` name at L0 when their levels differ, so give each bay its own name. One shared name would draw 682 × 400 = 272,800 triangles.

### Conflicts

An observed site fact beats a city drawing, then a family value, then a hashed value. A property lock beats a gate's hours. Released state beats a repair, a climb and a gate motion. The body owner decides fit, and this item decides the opening. For chain link of any height, fence-climbing takes Space before vaulting. If it refuses, `vault-and-hurdle` may use the top line of a 1.219 or 1.289 m fence.

### Items that depend on this one

- `yard-fences-and-gates` registers side-yard chain link with owner class `other`.
- `park-sports-fixtures` attaches dugouts, padding and windscreens to backstop and court anchors. A windscreen supplies its own cover value and wind load.
- `public-courts-and-greens` supplies court outlines and gate positions for the `court` family.
- `electrical-substations` supplies the site outline, `protected` class and danger signs, one on every side.
- `heavy-industrial-yards` and `tow-and-impound-yards` supply site outline, barbed choice, gate type and hours.

Other items do not list this one but can use its hooks. `ion-dedicated-corridor`, `kitchener-rail-lines` and `spurline-trail` supply track edges and crossing gaps, and `neighbourhood-walkways` supplies blocks. `bike-locks-and-theft` and `roses-and-climbers` use anchors, and `crafting-materials` receives released masses.

### Replacing today's fences

- `Netting.run` draws fences and adds collision for park-ballparks, park-dogs, park-sports, park-stadium, park-cricket and rail-bed. Move those calls to `registerRun`, and remove the old drawing and barrier together when the new run is ready.
- `railFence` cuts its runs every nine points and builds them by 256 m streaming page. Join those pieces into one source path before calling `layout`, or 23 rail runs become 200 and 1,570 bays become 1,719.
- Keep `Netting.panel`, `mount` and the woven material for goal nets, cricket net roofs, the bike cage and the furniture in park-tennis and park-choice. They are not fences.
- Keep the two openings beside every ballpark's backstop, the gaps at rail crossings and roads, and `railFence`'s present offsets of 3.501 and 2.638–3.609 m. Keep the travel rule that lands people 4.5 m clear of the rails.
- The dog park's two leaves are drawings with no collision. They swing when someone comes near, one after the other. Keep that code until the door service has bound both, then remove it. An unlocked leaf must still open for a person who walks into it.
- `streetSpan` in site.ts draws 68 map lines as metal pickets. Replace the 11 that match a chain-link source, using both endpoints within 1 m, because the rows carry no source ID. Leave the other 57 as they are, because their type is unknown.
- `streetSpan` leaves out 22 of the 162 pieces of those 11 lines, for being within 1 m of a service road or footway or 2 m of a door. Draw a bay wherever the source line stays off the pavement or overlaps it by at most 0.10 m, and keep the door clear. One line runs up to 1.76 m inside a service road for 99.85 m, from (−685.35, −390.27) to (−727.02, −479.85). Keep that stretch open as it is today and list it for review.
- Streamed play does not call `transport`. It rebuilds each piece from the `streetSpan` rows that `tools/things/world-streaming/pack.mjs` writes and `local.ts` reads. Drop the 11 lines' pieces there too and rebuild the pages, or both fences appear.
- Leave the 68 rows in `campus.json` for tools/park.mjs, life-centre.mjs and city-access.mjs. hud.ts and aerial.ts keep fence lines hidden on both maps.
- Map-line fences block the chase camera at every height today, and `Netting` only above 2.17 m. The 11 replaced lines are at most 2 m high, so the camera will now pass them.
- Keep these tests passing: park, park-dogs, park-clubs, park-stadium, park-cricket, aerial-park, travel, shops, patio-posts and world-streaming. No test names today's stopping distance.

## Coverage

The survey has no accepted chain-link position in either city today. It holds 66 unresolved OpenStreetMap ways tagged `fence_type=chain_link`, snapshot 19 December 2026, and a query on 24 December gave the same number.

| City | Tagged ways | Length | Bays by the rule above |
| --- | ---: | ---: | ---: |
| Waterloo | 28 | 4,592.4 m | 1,599 |
| Kitchener | 38 | 4,952.6 m | 1,723 |

Together the 66 ways are 9,545.0 m and 3,322 bays, and need 295 terminal posts, 14 straining posts and 3,053 line posts. Another 512 fences in Waterloo and 346 in Kitchener have no type. Never turn one into chain link without other evidence.

The current game has 6,996.9 m of `Netting` runs. With the 11 matched map lines, less the open stretch above, the new rule gives 2,814 bays in today's world: 1,570 rail, 410 matched map lines, 336 outfield, 181 stadium, 162 at other courts and enclosures, 62 dog park, 35 cricket, 34 backstop and 24 dugout.

Fill the rest from these layers, labelled as estimates until observed:

- **Kitchener diamonds:** [95 records](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Baseball_Diamonds/FeatureServer/0), edited 9 December 2026. The 14 rated A1 get the long major backstop and the 7 rated A2 the short major one. The other 74 get the standard one, short when the source ID's hash is below 50 and long otherwise. The rating link is chosen because no layer records the backstop. The 3 temporarily closed diamonds keep theirs.
- **Waterloo diamonds:** [47 of 127 sports field records](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/SportsFieldsDiamonds/FeatureServer/0), edited 24 January 2018. Keep the park's four surveyed ones. The others get the short standard form, inferred from Kitchener.
- **Courts:** 47 Kitchener records and 18 Waterloo tennis records from the same services.
- **Walkways:** Waterloo's 340 walkway segments from its trails layer, edited 15 June 2024. Place a pair only where parcel lines show a block of 3 or 6 m, 0.150 m inside each line. Kitchener's 4,325 trail segments need the same parcel test.
- **Schools:** 40 Waterloo records from 2018. Fence only the yard edges that maps or permitted street images show fenced.
- **Rail:** 174 Kitchener and 45 Waterloo rail segments supply the corridor but do not prove a fence.
- **Dog parks:** five in Kitchener, one in Waterloo.

No layer tells which gates are chain link, so the 126 and 240 mapped gates only suggest where openings are. Owner class comes from the parcel or facility record, or is `other`.

The builder finishes with a table per city of source records, accepted and estimated runs, bays, gates, leads and rejected records with a reason. Every source ID appears once.

## Art direction

Model every hard part in Blender from a script and export GLB: line, terminal and backstop posts, domed and loop caps, rails, bands, stretcher bar, ties, barbed arm, strand and barb, hinges, fork latch, drop bolt, rollers and three gate frames. Fabric is a flat grid whose texture carries the wire. A 3.76 mm wire is 677 × 0.00376 / 3 = 0.85 pixel wide at 3 m, so real wire geometry would only shimmer.

Black vinyl is colour #1c1e1e, roughness 0.48 and metalness 0. Galvanized steel is #aeb3b4, roughness 0.55 and metalness 1. All are chosen, the steel duller than the library's clean metal because old zinc goes grey. Vinyl wears to chalky grey on top of the rails with small bare chips at bands. Galvanizing wears to white bloom, then brown at cut ends, ties and the lowest 0.15 m. Use the library's 20, 65 and 15% wear buckets.

Wires in the texture pass over and under, with a dark side below each crossing. Knuckled edges fold over and twisted edges end in pairs of points 0.02 m above the last crossing. The fabric stands 0.035 m off the post centreline, on one side only.

Fabric shadows use the covered fraction: a light grid close by and an even thin tone further off, never a solid shadow.

| Level | Used within | Main-view triangles per line bay | Extra at a terminal |
| --- | ---: | ---: | ---: |
| L0 | 26 m | 400 | 500 |
| L1 | 60 m | 96 | 60 |
| L2 | 211 m | 24 | 8 |

Distances are planning limits, chosen to match the game's present 182 m load and 211 m unload distances at the far end. The level-of-detail service decides, and a level may be used only when its image matches L0 within one code value per colour channel. L1 rails have six sides. L2 uses flat strips with the same covered width. Holes, bows and missing bays stay at every level.

The densest spots, counted from today's data with the new layout, are 53 bays within 26 m at (947.4, 76.0), 172 within 60 m at (955.0, 77.1), 563 within 182 m at (846.6, 115.7) and 682 within 211 m at (820.3, 143.6). Adding these maxima gives 53 × 400 + 119 × 96 + 510 × 24 = 44,864 triangles. Allow terminal extras at one bay in five, 11 near, 24 mid and 102 far, for 5,500 + 1,440 + 816 = 7,756. The budget is 53,000 triangles in the main view and the same in all shadow passes together.

Use at most 12 main-view draws and 8 shadow draws, chosen from three levels of hard parts, gates, barbs and fabric. These are shared instanced meshes and are separate from the level-of-detail `batch` names. The shared textures are three meshes with a cover and a normal layer each, plus one hole mask. That is seven 512 × 512 layers in ASTC or BC7 at one byte per pixel. With mipmaps, 7 × 512 × 512 × 4 / 3 = 2.45 MB.

Update cost is at most 1 ms at the 95th percentile on the build Mac, chosen to match its dependency. Unchanged fences do no work per frame beyond the level-of-detail service's own pass over the 682 registered bays. None of these limits has been measured. Milestone 1 first records today's draws, triangles, frame time and texture bytes at the densest spot, then the time of that pass with 682 parts. If the pass alone takes over 1 ms, register groups of neighbouring bays and recompute the triangles.

## Milestones

```json
[
  {
    "title": "Fence kit, layout and one real Waterloo fence",
    "goal": "Build the Blender parts, mesh materials and layout function, then replace the pilot fence beside University Avenue with correct posts, bays, collision and detail, see-through to residents and open to small balls."
  },
  {
    "title": "Cars, debris, saving and repair",
    "goal": "Connect bays and posts to breakable street props so a car opens only what it hits, the opening can be walked through at once, and damage survives reload until a crew repairs it."
  },
  {
    "title": "Gates, barbed tops, backstops and owner condition",
    "goal": "Add swing and rolling gates, both cities' barbed tops, the Kitchener backstops and walkway fence, and the sag, lifted edges and holes that vary by owner, each with a real gap in the collision."
  },
  {
    "title": "Climbing, holes and replacing today's fences",
    "goal": "Register climb surfaces and openings with their body owners, then move every chain-link fence in the current game to the kit without losing an opening, a barrier or a test."
  },
  {
    "title": "Both cities, full audit and performance",
    "goal": "Place every supported fence, backstop, court and gate in Waterloo and Kitchener, account for each source record and prove streaming, image match and cost at the densest places."
  }
]
```

## Acceptance checks

### Setup for every check

No acceptance check has been run, because nothing in this item is built. Positions, floors and clear routes were computed from the project's data with Node, not seen in the game.

Use the capture harness with `?qa` at 1280 × 720. Set the case's `when` to `2026-10-06T13:00:00-04:00`, `sky` to `Clear` and `seed` to 17. The harness sets the game's clock from those fields, and replacing `Date.now` alone does not. A pose is east, south, yaw and pitch. Other positions are metres east, up and south, and angles are radians. Fixed cameras use a 56° vertical view. Hold other actors and traffic still.

`registerCapture('chain-link-fences', adapter)` accepts only prepare, ready, target, observe and dispose. Pass the family, owner, condition, level and site through the case's `fixtures`. Milestone 1 adds a separate `walk.fences` handle in QA mode for `contact`, `gate`, `cut` and `stats`. Move the calendar with the game clock's `skip`. A page reload loses every fixture, so drive reload checks from a browser script, prepare the case again and compare what the save restored. The harness replaces `performance.now`, so take timings outside it.

- **P**, player start at the pilot: east 235.472, south 228.988, yaw 1.2093, pitch 0.10, floor −1.655. This is 2.5 m east of the centre of bay 20 of `osm/way/1544714015`, at (233.134, −1.407, 228.104). It stands in a gap between two parked cars. Force the fabric to the east side.
- **PS**, fixed square-on view: from (237.811, −0.645, 229.872) towards (233.134, −0.645, 228.104).
- **PW**, fixed wide view: from (259.483, 6.2, 198.004) towards (227.302, −1.4, 243.526). Parked cars hide the lowest part of many bays, so judge the tops and posts here.
- **T**, test ground: an isolated flat physics scene, with the origin at the fence base, east across the fence and south along it. Nothing like it exists, and milestone 1 builds it with a `PhysicsService` of its own and draws it under the case's sky. The car is a 1,500 kg box 4 m long, 1.8 m wide and 1.4 m high, with no friction or rebound and its centre of mass aligned with the struck part. View it from (−6, 1.6, 4) towards (0, 0.8, 0), and wide from (−14, 8, 12) towards (0, 0, 0).
- **TP**, the same fixture bays on the soccer pitch at (588.2, −2.135, 172.3), for checks that need the real player. `walk.bodyLab` already starts there. No barrier or tree stands within 16 m and the ground falls 0.62 m across that square. `bodyLab.reset` forces Clear and noon, so set the case's time again after it.

### The kit

1. Milestone 1 runs `layout` on straight paths of 0.500, 3.000, 3.001, 150.000 and 150.001 m. Expect 1, 1, 2, 50 and 52 bays and the lengths in the table. Then run two 6 m legs that meet at 9.99° and at 10.00°. The first is one 12 m part with 4 bays and 2 terminal posts. The second has 3 terminal posts, 4 bays and 2 line posts. Run each path reversed and expect the same post positions within 0.001 m.
2. Milestone 1 starts at P. The pilot's 197.859 m gives 2 sections of 33 bays, 66 bays of 2.9979 m, 2 terminal posts, 1 straining post and 66 − 2 = 64 line posts, 67 in all. The straining post stands at (219.880, 263.155). Today 22 picket pieces stand on this line. None may remain, and exactly one fabric span crosses P's path. Capture P, PS and PW at 0 s.
3. Milestone 1 measures PS on L0 at 0 s. At 5 m the bay is 677.06 × 2.9979 / 5 = 405.9 pixels between post centres and 677.06 × 1.524 / 5 = 206.4 pixels high, each within 2 pixels. The view shows a bottom gap of 0.050 × 135.4 = 6.8 pixels at the posts. Mean fabric cover over 20 whole diamonds is 0.224 ± 0.010. At TP put a watcher 2.5 m from the fence and a moving point at the same height across it, along the pitch's long axis. At 30 m from the watcher it is seen and the only layer reported is `mesh`. At 34 m it is not, because the limit is 31.9 m. At T a 30 mm ball aimed at the centre of a 38 mm diamond passes, because the clear width is 38 − 4.52 = 33.48 mm. A 34 mm ball does not.
4. Milestone 1 starts at P and holds W from 0 to 2 s. The player reaches 1.93 m/s at constant acceleration in 0.30 s, which covers 0.29 m. The remaining 2.160 − 0.290 = 1.870 m takes 0.969 s, so contact comes at 1.27 s on level ground. The ground rises 0.248 m, which adds about 0.005 s. Expect contact on update 77 ± 1, with the body centre 0.340 ± 0.001 m from the centreline until 2 s. Hold S from 2.5 to 3 s and expect a clean retreat of about 0.68 m. The bay keeps 100 CP. Repeat with W released at 0.5 s and expect no contact, because 0.29 + 0.39 + 0.19 m of braking is 0.87 m.
5. Milestone 1 compares forced L0 and automatic detail at P, PS and PW, then square-on at T from 25, 27, 59, 61, 181 and 183 m. Parked cars would hide the pilot beyond 60 m. Repeat with `sky` Rain and `when` 21:00. Every pixel's red, green and blue differ by at most 1 of 255. Cover stays within 0.005 of 0.224 at all six distances. The fence shows no crawling pattern over 120 frames of a 0.5 m/s sideways camera move: the frame-to-frame change in mean cover stays below 0.002.

### Cars, saving and repair

6. Milestone 2 at T builds three 2.9979 m bays with line posts between them. At 0 s the car is touching the middle bay's centre at 19.99 m/s. Expect floor(19.99 × 5) = 99 DP, 1 CP left, a 0.24 m bow and no opening. Reset and use 20 m/s. Expect 100 DP, release, no fence span left in the solver's world on the next step, 19.986 kg of fabric and two 4.996 kg rails. The car leaves the solve at 1,500 × 20 / 1,529.979 = 19.608 m/s. Both posts and both neighbours keep 100 CP. Clear the debris, walk a 0.30 m radius body through at 1 s and require passage. Leave a piece across the gap in a second run and require a stop.
7. Milestone 2 at T centres the car on a line post at 20 m/s. Expect the post, then the two bays, to go on separate steps with 100, 98 and 96 DP and speeds of 19.672, 19.287 and 18.909 m/s. The next post and bay on each side keep 100 CP. At 19.99 m/s expect the post at 1 CP and both bays at 100. Hit an 89 mm terminal post at 20 m/s and expect 75 CP and no release. Hit one bay twice at 10 m/s, 1 s apart, and expect 50 CP with a 0.08 m bow, then release.
8. Milestone 2 at P releases bay 20 at 0 s with a supplied 100 DP contact. At 2 s move beyond the 256 m streaming page, save, reload the browser and return. Expect one opening at the same bay, one fabric body, two rails and no repeated sound or old picket. Hold an older page load until after the return and expect a refusal. Set the owner to municipal and `skip` the game clock by 119 h 59 min, then by 1 min. The work order appears only at the second. Stand in the gap and expect the repair to wait. Leave the view, finish the job and expect a 100 CP bay, one fabric span and no debris from the old bay. Capture P and PW before, during and after.
9. Milestone 2 at T supplies contacts for five punches, a kick, a bat and a 73 mm ball to a bay at 1 s intervals, because the game has no strike that reaches a fence yet. Expect eight rattles and 100 CP. The ball bounces. At TP a listener 10 m away on the far side hears a rattle at the fence line, and one 16 m away does not.

### Gates, tops, backstops and condition

10. Milestone 3 at T opens a 7.32 m powered rolling gate at 0 s. Expect 0.075 m of travel at 0.5 s, 0.075 + 0.30 × 11.95 = 3.66 m at 12.45 s and 7.32 m at 24.9 s. Close it with a 0.30 m radius body on the line. Expect a stop with no overlap, a 0.30 m reversal and a restart 1.0 s after the body leaves. At TP roll the manual one by holding E and walking. It takes at least 9.15 s, and releasing or losing window focus at 3 s stops it by 3.2 s. A closed gate hit at 10 m/s loses its 50 CP latch and keeps 50 CP at the rollers. At 20 m/s the leaf comes off. Ask the yard gate's access rule at 17:59 and at 18:00 on that Tuesday. It answers unlocked, then locked. No yard worker exists yet, so this tests the rule alone.
11. Milestone 3 views each family in turn at T for 1 s. Measure heights of 1.524, 1.219, 3.66, 1.829, 2.134 and 1.289 m within 0.005 m. Waterloo's barbed total is 2.350 m with its lowest strand at 2.206 m. Kitchener's is 2.045 m. Both lean 0.216 m inward. Ask for barbed wire on a school, a walkway, and a 1.829 m Waterloo yard whose lowest strand would be 1.901 m. Expect three refusals. The major backstop's top edge is 4.523 ± 0.005 m up and 0.863 m nearer the plate. The two standard plans have 5 and 6 panels. View them from the plate at 1.7 m and wide with both wings.
12. Milestone 3 at the pilot forces each owner in turn before the ground test for holes. The hash gives these counts out of 66 for sound, sagging, lifted and hole: municipal 53, 6, 5, 2. School 49, 7, 4, 6. Industrial 42, 10, 4, 10. Freight 38, 8, 9, 11. Protected 59, 7, 0, 0. Other 46, 9, 4, 7. The municipal holes are at bays 24 and 59. Bay 20 hashes to 87, so it is sound for municipal, sagging for other and lifted for freight. Then apply the ground test. On the mapped ground every bay of this fence passes it, so no hole becomes a lifted edge here. Raise one side by 0.35 m in a T copy and expect the change with its reason. Send a body 0.60 m wide and 0.85 m high through both municipal holes and expect no hidden barrier. Capture PW for municipal and freight. A person shown both without labels must tell them apart.

### Climbing and replacement

13. Milestone 4 starts at P with the finished fence-climbing action, which does not exist today. Walk to the fence, press Space at 2 s and hold W. Expect one climb, hands and feet on this bay's wire or rails within 0.02 m, no health loss, no CP loss, and feet on the west side at least 0.340 m from the centreline. The duration matches that owner's action within one update. The held point moves 0.030 ± 0.002 m under an 80 kg body. Cancel before the top in a second run and expect a return to the east side. At TP try both barbed tops from both sides and expect a block with a safe way down. Release the bay under a climber and expect `supportLost` first and no body inside a post or debris. Set a bay to 25 CP and to 24 CP: the first can be climbed and the second cannot.
14. Milestone 4 at TP sets a lifted edge, then a hole. The standing player, 0.58 m wide and 1.74 m tall, stops at both. At T a crouching test body 0.60 m wide and 0.85 m high passes the 0.70 × 0.90 m hole and stops at the 0.35 m edge. A crawling one 0.60 m wide and 0.32 m high passes both. A 0.36 m high one stops at the edge. If `crouch-and-sneak` and `prone-crawl` are installed by then, repeat with their actions and record their real shapes. If a real shape does not fit, report both sizes to both owners.
15. Milestone 4 checks today's map. Require 2,814 bays, 11 replaced map lines, 57 unchanged ones and no source drawn twice, both in a full build and in streamed play. Start at the dog park, east 296.189, south 675.059, yaw −0.756, floor −0.054, and hold W for 7 s. The route covers about 13.2 m in a straight line and no barrier crosses it today. It passes both gates and the far side at (301.677, 669.239), 8 m along. Each unlocked leaf must open in turn and let the player through without a stop longer than 0.5 s. See it wide from (308.8, 6.5, 682.0) towards (298.9, 0.6, 672.1). At diamond 0 view its backstop from (614.5, −1.2, 474) towards (613.2, 0.2, 486.6). Walk through the openings at its two ends, 1.86 m wide at (606.78, 480.39) and 2.57 m wide at (622.93, 483.49). Cross the rails at every gap that `railCrossings` lists. Run the tests named in Interfaces.

### Both cities and cost

16. Milestone 5 runs the audit. The 66 tagged ways give 1,599 + 1,723 = 3,322 bays, 295 terminal, 14 straining and 3,053 line posts for this snapshot. Kitchener's diamond split is 14, 7 and 74. All 512 + 346 = 858 untyped fences stay leads unless new evidence is attached. Each source record appears once and every estimate is labelled. Kitchener lies outside today's map, so preview its ways 865731101 with 191 bays and 1575978364 with 164 bays on isolated pages, each with a player view 2.5 m from its first bay, a wide view 15 m above it and one torn bay. Remove one record and duplicate another in test copies and expect exactly one named error each.
17. Milestone 5 measures cost at the densest place. Fix the camera at (820.3, 12, 143.6) looking at (846.6, 1, 115.7), and turn it through a full circle in 12 s. Require at most 682 resident fence bays within 211 m, 53,000 main-view triangles, 53,000 shadow triangles, 12 main and 8 shadow draws and 2.45 MB of fence textures. Outside the harness, record `recordCosts` for 120 updates in each of three runs, beside the milestone 1 baseline. Take rank ceil(0.95 × 120) = 114 of each, then the median. This item must take at most 1 ms. Go away and return 20 times and require equal listeners, bodies, draws and bytes after the first and last return. Repeat check 5's pixel test here in Clear, Rain and at 21:00.

## Out of scope

- Climbing motion, injury and trespass response: `fence-climbing`, `property-access-and-keys` and `crime-catalogue`.
- Damage arithmetic, debris limits and repair records: `breakable-street-props`. Hand motion and door rules: `door-handling`.
- Car wear and handling: the vehicle items. Staff and schedules: each site.
- Wood, vinyl, picket and pool fences: `yard-fences-and-gates`. Iron and stone: `ornamental-and-heritage-fences`.
- Temporary panels, hoarding and barriers: `construction-barriers-and-hoarding`.
- Dugouts, benches, nets and windscreens: `park-sports-fixtures`. Substation equipment and signs: `electrical-substations`.
- Rail crossing arms, track, trail bollard gates, vines, snow, sound recordings and bolt cutters: their own items.
