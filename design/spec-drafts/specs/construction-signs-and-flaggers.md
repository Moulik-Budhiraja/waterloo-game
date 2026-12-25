# Temporary condition signs, arrow boards and flagging

## Summary

This adds the orange signs, flaggers, flashing arrow trailers, message trailers, project boards and future park signs that stand around road and trail work in Waterloo and Kitchener. Each makes a claim about a zone, and the game checks it. When the crew goes home, the crew sign is laid face down. When a lane reopens, its sign is covered or gone. No sign guesses which lane is closed. A flagger holds one lane of traffic with a stop and slow paddle, and the two ends of a one-lane section can never both show SLOW. The first place is the Laurel Trail, closed in December 2026.

## References

I read these on 24 December 2026, without the running game, a browser or Blender. Results marked Node come from the project's own code.

- [Ontario Traffic Manual Book 7, Temporary Conditions, office edition](https://www.publications.gov.on.ca/store/20170501121/Free_Download_Files/300958.pdf), April 2022, is the main source. Printed page n is PDF page n + 24. See page 83 for materials, 84 to 87 for mounting and covering, 88 to 145 for signs, 146 to 154 for message boards, 155 to 159 for arrow boards, 169 to 177 for flaggers, and layouts TS-14, 15, 20, 21 and 23.
- [City of Waterloo CW-901, Typical Capital Project Sign Board](https://www.waterloo.ca/media/flsa3eeb/901-typical-capital-project-sign-board.pdf), revision 1, May 2023, shows the board, its text rows, 19 mm plywood and 100 mm posts.
- [City of Waterloo CW-601, Typical Temporary Pre-construction Park Sign](https://www.waterloo.ca/media/ohlgzmwi/600-signage.pdf), page 1, revision 1, May 2023, shows the 600 mm panel, its fields, and a post 1,200 mm clear and 900 mm driven.
- [Waterloo traffic closures](https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Traffic_Closures/FeatureServer/0), 3 rows, edited 24 December 2026, and [Kitchener traffic closures](https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Traffic_Closures/FeatureServer/0), 76 rows, edited 8 December 2026. They never say which signs stand there.
- [Beaver Creek Road and Conservation Drive Reconstruction](https://www.engagewr.ca/beaver-creek-road-and-conservation-drive-reconstruction), © 2026, gives the limits and the consultant. The [tender page](https://waterloo.bidsandtenders.ca/Module/Tenders/en/Tender/Detail/44449de4-8962-4237-9e06-1c8951a5afe1) gives RFT25-04, awarded 9 July 2025. No contractor is named.
- [Trans-Supply arrow board trailer sheet](https://trans-supply.com/docs/ArrowBoardTrailerNextGen.pdf), undated, gives a 1,219 by 2,438 mm panel, a trailer 2,413 mm long, 2,438 mm wide and 3,454 mm high in use, 490 kg, and 5 inch amber lamps.
- [Ver-Mac PCMS-1210 sheet](https://www.ver-mac.com/media/uploads/product/technical_sheet/bvermac_pcms-1210-pro-series-product-sheet_en_v4_web.pdf), © 2024, gives a 1,917 by 3,343 mm display, 4,179 mm high in use, a trailer 4,637 mm long and 2,197 mm wide, 790 kg, and a head that turns through 360° in 6° steps.
- [IHSA traffic safety guide](https://ohsguide.ihsa.ca/topic/traffic_safety.html). A search result quoted a paddle 450 mm across on a pole 1.2 m long. The page would not open, so the pole length is second-hand.
- [Ontario amendment on traffic control signs](https://www.ontario.ca/laws/docs/R06063_e.doc), 2006, gives the two faces, which the generator's existing paddle matches.

No gameplay footage was timed, since nothing here copies a reference game.

## Player experience

On the Laurel Trail in December, a small orange plate in front of three barrels says TRAIL CLOSED. It names no detour, because the city gives none. In January both go on the same day.

At a road job I meet a diamond with a digging worker, then a sign showing which lane really ends, then amber lamps blinking towards the open lane. At a smaller job a person in an orange vest holds up a red STOP. Three cars come the other way. The paddle turns to yellow-green SLOW and they wave me on. At lunch nobody is there, and the sign that promised a flagger lies face down.

If I drive into a sign, the bags drop near the spot and the frame clatters off. A fallen sign warns nobody.

In a bad version a detour arrow points nowhere, an arrow board pushes traffic into the closed lane, or signs appear while I watch.

## Behaviour and numbers

Values marked **chosen** have no outside source.

### The truth rule

A zone owner supplies one zone record. Each sign planned from it stores its claim, zone ID and revision, and re-tests the claim when the revision, clock boundary or crew changes.

| Claim | Signs | True while |
|---|---|---|
| Work ahead | TC-1, TC-1A, TC-1B | The zone is inside its dates, and the distance printed is within 25% of the real one (chosen) |
| Crew present | TC-2A, TC-2B | `crew` is above zero |
| Lane ending | TC-3L/R, TC-4L/R | That numbered lane is closed on that side |
| Detour ahead, detour leg | TC-5, TC-10 series, TC-67 | The record holds a route, every leg joins the next, and none crosses an active closure |
| Closed | TC-7L/R, TC-7tA, Rb-92 | The whole carriageway is closed to that approach |
| Local traffic | TC-7tB | The record allows access |
| Flagger ahead | TC-20, TC-21 | A flagger is on duty at the point it serves |
| Uneven lanes | TC-24 | The record gives a height difference between neighbouring lanes of 25 mm or more (chosen) |
| No exit | TC-39 | The road's far end is shut and no other way out exists |
| Sidewalk | TC-40L/R, TC-40t | The sidewalk is closed, and an arrow only if the record names an open path on that side |
| Trail | TRAIL CLOSED plate | The trail is closed |
| Notice | TC-65 | The start is still ahead of the clock |
| Lane arrow | TC-12, the arrow board | The arrow points from the closed lane to an open one |
| Project | CW-901 board | Project name, limits, contract number and one public contact are all sourced |
| Future park | CW-601 sign | The park is planned, named, and not yet open |

A sign has exactly one display state.

- `shown`: the claim is true and the face can be read.
- `covered`: the claim is false for less than 24 hours (chosen). A dark grey fabric bag, knotted behind, hides the face, as Book 7, page 86, asks.
- `down`: TC-2A and TC-21 on portable stands are laid flat, face down, beside their stand.
- `absent`: the claim is false for 24 hours or longer, or the zone ended.
- `fallen`: something knocked it over. It makes no claim.

`readSign(id).claim` is empty from the same update in which the claim became false. The visible change follows the rule under States. An eye can read words out to 0.5 m for each millimetre of capital height, a symbol or paddle out to 150 m, and either within 60° of the face's normal (all chosen). Light is not tested.

### What a record must hold

```ts
type Zone = {
  id: string, revision: number, owner: string, source: string, inferred: boolean,
  kind: 'road' | 'lane' | 'sidewalk' | 'trail' | 'uneven' | 'flagged',
  start: string, end: string, posted: 40 | 50 | 60 | 70 | 80 | 90,
  stay: 'mobile' | 'short' | 'long', crew: number,
  approaches: Approach[], closedLanes: number[], openPath?: 'left' | 'right',
  detour?: {label: string, legs: {road: string, turn: 'left' | 'right' | 'straight'}[]},
  unevenMm?: number, localAccess?: boolean, radios?: boolean
}
```

An `Approach` has a centreline that runs towards the zone, a width, a lane count, whether a median divides it, the clear sight distance in metres, the stop bars of working signals, and the station of the first device. An unknown fact is left out, never defaulted. An unsupported kind or speed is refused by name. A lane closure without a lane number, or a detour without a joined route, produces fewer signs and one named note, such as `lane-unknown`.

### Where signs stand

Book 7 calls the step between signs F.

| Posted speed, km/h | 50 or less | 60 | 70 | 80 | 90 |
|---|---:|---:|---:|---:|---:|
| F, mobile and very short work, Table A | 30 m | 30 m | 60 m | 60 m | 80 m |
| F, short and long work, Table B | 50 m | 90 m | 120 m | 140 m | 150 m |
| Flagger taper | 15 m | 20 m | 25 m | 30 m | 30 m |
| Lane taper, Table B | 60 m | 85 m | 155 m | 180 m | 200 m |

Above 90 km/h, or on a freeway, the planner refuses with `freeway-not-supported`.

Station 0 is the first device and minus is upstream. These layouts use F = 50 m.

- **Lane closed**, more than one lane each way: project board −150, TC-1 at −100, TC-3 at −50, TC-4 at 0, arrow board at the end of the taper, +60.
- **Flagged lane**: TC-1 at −160, TC-2A at −110, TC-21 at −60, flagger at −10, first cone at 0, end of taper +15. The flagger stays 10 m before the first cone at every speed, with TC-21 F before the flagger.
- **Detour**, with the turn at station −P: TC-1 at −P − 200, TC-5 at −P − 150, TC-67 with its TC-10 at −P − 100, TC-10A at −P − 50, TC-10B at −P, then TC-7 with its tabs at −P + 50, and Rb-92 at 0 on the barricade. A P under 60 m drops TC-7, which would crowd Rb-92 (chosen).
- **Detour legs**: TC-10A F before each later turn, TC-10B at the turn, TC-10C after every junction that goes straight on, TC-10D 30 m after rejoining (chosen).
- **Uneven lanes**: TC-1 at −100 and TC-24 at −50. **Notice**: TC-65 at −50 until the start (chosen).
- **Sidewalk**: one TC-40L or TC-40R with a TC-40t at the last crossing before each end, and one TC-40t at each end.
- **Trail**: one TRAIL CLOSED plate at each end, 1.0 m upstream of the middle barrel, on the point kept by [traffic cones and drums](traffic-cones-and-drums.md).

If a driveway, crossing, tree, pole or existing sign blocks a station, search upstream in 1 m steps for up to F / 2 (chosen). If nothing is clear, report `no-clear-point` and leave the sign out. Never move a turn arrow.

A sign stands on the right of its approach. On a divided road each sign except the paddle also stands in the median. The sideways place is road edge + 0.5 m + half the cut width. The 0.5 m is chosen inside Book 7's 0.3 to 2.0 m. For a TC-21 with the lane edge at 5.125 m that is 6.075 m. Turn the face 4° away from the road (chosen from Book 7's 3 to 5°).

Heights to the lower edge are 1.5 m on posts and stands, 1.2 m for TC-7, and 1.2 m for project boards and park signs. A TC-2A or TC-21 on a stand carries two orange flags, 450 mm square, with lower edges at 1.5 m or more.

Use driven posts when the zone lasts 14 days or longer (chosen) and the ground is soft. Use portable stands otherwise, and always on pavement or a trail surface, as on the Laurel Trail.

### Sizes and faces

| Sign | Drawing size | Cut width and height, from Node | Regions |
|---|---|---|---|
| TC-1, 2B, 4L/R, 5 | 900 square, turned 45° | 1,231.3 mm | orange, black |
| TC-3L/R, 20 | 900 square, turned 45° | 1,233.1 mm | orange, black |
| TC-24 | 750 square, turned 45° | 1,027.6 mm | orange, black |
| TC-2A, 21 | 900 square | 900 mm | orange, black |
| TC-7L/R | 1,200 square | 1,200 mm | orange, black |
| TC-7tA, 7tB | 250 high, 1,200 wide | same | orange, black |
| TC-10AL to 10D, 39 | 450 square | 450 mm | orange, black |
| TC-40L/R | 450 square, turned 45° | 603.3 mm | orange, black |
| TC-40t | 300 high, 450 wide | same | orange, black |
| TC-22 | 450 across the flats | 450 mm | red and white, reverse chartreuse and black |
| TC-65 | 1,200 square | 1,200 mm | as drawn |
| TC-67 | 1,200 high, 2,100 wide | same | white, black |
| Rb-92 | 900 wide, 1,200 high | same | white, black, red |

In Node the generator's `ontario()` and `compileFace()` compiled every row. Only TC-1, TC-1A, TC-1B and TC-22 are in its published [catalogue](../../public/assets/things/sign-face-generator/catalogue.json) today. Milestones 1 and 2 add the rest and rebuild it.

- **Signs whose drawing holds sample words.** TC-10 prints `D-1`, TC-65 and TC-67 print sample text, and `ontario()` ignores its `value` argument for every code except Rb-1. Author these as `profile` entries with the real words. Refuse sample words.
- **Rb-92.** The generator gives Book 5 signs to `regulatory-signs` and refuses other owners. Add one entry to its `panels` list, `rb-92-work-en-900-1200`, with the same drawing and this item as owner.
- **TRAIL CLOSED.** Book 7 has a sidewalk tab but no trail one, and SIDEWALK CLOSED would be false here. Use a 450 by 300 mm orange `profile` with two lines of 70 mm black capitals in `inter-600`, baselines at 165 and 65 mm, and an 8 mm border set in 10 mm. It is chosen and recorded as inferred, and compiles in Node.

Faces are compiled and exported at build time only, so publish each real label with the feed. Unpublished words are refused as `no-face`. If a label does not fit, the publisher shrinks its capitals in 1 mm steps to three quarters of the drawing's size, then reports `does-not-fit`. Never cut a name.

### Stands and posts

| Stand | Leg | Edge from centre | Frame | Bags | Used for |
|---|---:|---:|---:|---|---|
| Small | 0.60 m | 0.424 m | 8 kg | two of 12 kg | Plates up to 0.65 m wide |
| Large | 0.78 m | 0.55 m | 12 kg | four of 12 kg | Everything wider |

Masses and legs are chosen, inside Book 7's 12 kg limit for a bag. The legs lie at 45° to the face, so the edge is leg × cos 45°. Set each foot at its own ground height and keep the mast plumb, because the ground differs by 0.10 m between the feet at Seagram Drive.

For collision, one `hull` 0.30 m high over the four feet stands for legs and bags, with a box each for mast and plate, all in the `hard` material (chosen). On the Laurel Trail it stops 1.0 − 0.4415 − 0.424 = 0.135 m short of the barrel's ring. The drawn feet are √(0.424² + 0.576²) − 0.4415 = 0.274 m from it.

A plate weighs 8.1 kg per square metre, from the [hardware spec](sign-posts-and-hardware.md). Wind tips a stand when `0.6 × area × v² × height` exceeds `mass × 9.81 × edge`. 

| Case | Area | Centre height | Mass | Tips at |
|---|---:|---:|---:|---:|
| Trail plate, bagged | 0.135 m² | 1.65 m | 33.1 kg | 32.1 m/s |
| Trail plate, no bags | 0.135 m² | 1.65 m | 9.1 kg | 16.8 m/s |
| 900 diamond, bagged | 0.81 m² | 2.116 m | 66.6 kg | 18.7 m/s |

Test wind once a second for stands within 120 m of the player. Below 90% of the tipping speed the drawn mast leans up to 8° and springs back (chosen). The wind field never exceeds 25 m/s, so in play the bagged trail plate stays up and the other two can fall.

Posts, bolts and breakage follow the hardware spec. The project board uses two 100 mm posts 1,200 mm apart.

### Knocking a sign over

A stand, plate and bags are one body. A contact above 120 N·s on a small stand or 240 N·s on a large one splits it into the frame with its plate, and one body per bag (both chosen). The barrel's 60 N·s is too low, because the walker has unlimited mass in the physics. A walk into the small stand gives 33.1 × 1.93 × 1.1 = 70 N·s, and into the large one 141 N·s. A run at 5.8 m/s gives 211 and 425 N·s and splits both.

Queue the split in the physics listener and do it in `update`. Remove the body, register the frame, then `launch` each bag with the frame as its `thrower`. If any body is refused, restore the whole stand.

A central strike by a 1,480 kg car at 13.9 m/s with restitution 0.14 and locked rotation gives an impulse of `1.14 × (M m / (M + m)) × 13.9`.

| Struck body | Impulse | It leaves at | Car after |
|---|---:|---:|---:|
| Small stand, 33.1 kg | 513 N·s | 15.50 m/s | 13.55 m/s |
| Large stand, 66.6 kg | 1,009 N·s | 15.16 m/s | 13.22 m/s |
| Arrow trailer, 490 kg | 5,833 N·s | 11.90 m/s | 9.96 m/s |
| Message trailer, 790 kg | 8,162 N·s | 10.33 m/s | 8.39 m/s |

On the split each bag keeps 25% of the stand's speed (chosen, for drag on the road) and the frame keeps all of it. Return the bags' lost momentum to the striker with one `impulseAt`, if it is a free body. The small stand's bags lose 24 × 0.75 × 15.50 = 279 N·s, so the car ends at 13.74 m/s. The large stand's lose 48 × 0.75 × 15.16 = 546 N·s, so it ends at 13.59 m/s. A sign counts as `fallen` when its mast leans more than 30° for 0.5 s (chosen).

By the [damage model](../../src/things/damage-model/thing.ts) the car above gives floor(13.9 × √(1,480 / 60)) = 69 damage points. Only the part that is touched loses condition. The saloon's body tops out at 1.493 m, just under a plate at 1.5 m, so it meets the frame. Steel divides by 4 and loses 17 of 100. Two taller bodies, 1.603 and 1.812 m, can also meet the plate. Sheet metal divides by 2 and loses 34.

A walker who keeps pushing slides a stand upright. A sign moved more than 2 m from its point or turned more than 45° counts as `fallen` (both chosen). The player cannot carry signs.

### Arrow board trailer

The trailer uses the Trans-Supply sizes. Its orange panel has a fixed black bar and two black arrowheads on hinged leaves. Book 7, page 157, requires both.

Lamps are 127 mm across. Seven lie on the bar at x = −900, −600, −300, 0, 300, 600 and 900 mm. Four more make each head, at |x| = 750 with y = ±150 and |x| = 600 with y = ±300. That makes 15 lamps, Book 7's freeway minimum. The spacing is chosen.

| Mode | Lamps lit | Allowed |
|---|---:|---|
| `left` or `right` | 11 | Roads with two or more lanes in that direction |
| `both` | 15 | The same, and only at 60 km/h or less, with an open lane on both sides |
| `bar` | 7 | Anywhere, and the only mode on a road with one lane each way |
| `off` | 0 | Towed, stored or broken |

- **Flash.** All lit lamps go on and off together, 45 times a minute and lit for half of each cycle. That is 1.3333 s with 0.6667 s on, inside Book 7's range. Take the phase from simulation time, so two boards flash together.
- **Brightness.** 600 candela a lamp by day, taken from the daytime beacon in [crossover signs](crossover-signs-and-beacons.md), and 180 at night (chosen). The night light service's `twilight`, 0 by day and 1 by night, stands in for Book 7's 110 lux switch: dim at 0.50 and rising, bright at 0.45 and falling (chosen).
- **Changing mode.** The lamps go out at 0 s. The leaves turn from 0 to 6.0 s. The new lamps light at the next flash start after 6.0 s, so within 7.34 s and below Book 7's limit of 10 s. A new request before then turns the leaves back from where they are.
- **Conflicts.** `setMode` refuses an arrow or both arrows within 150 m of a flagger on duty, and any mode where the board stands between a driver's eye and that flagger. It also refuses an arrow within 30 m of an operating signal.
- **Direction.** The arrow names the side drivers move towards. With the right lane closed it is `left`.

### Message board trailer

The trailer uses the Ver-Mac sizes. The display has Book 7's full matrix of 56 by 30 amber pixels. At 58 mm across and 62 mm down it fits the face. Letters are 5 by 7 pixels in cells of 7 by 10, giving 56 / 7 = 8 characters and 30 / 10 = 3 lines. A letter is 7 × 62 = 434 mm high.

A page is centred. A word of n letters is 7n − 2 pixels wide and starts at column floor((56 − (7n − 2)) / 2). CLOSED starts at 8 and RIGHT LN at 1. Line tops are at rows 1, 11 and 21.

| Claim | Page 1 | Page 2 |
|---|---|---|
| Road closed, with detour | ROAD / CLOSED / AHEAD | USE / DETOUR / D-n |
| Road closed, no detour | ROAD / CLOSED / AHEAD | none |
| Lane closed | RIGHT LN or LEFT LN / CLOSED / AHEAD | none |
| Uneven lanes | UNEVEN / LANES / AHEAD | none |
| Closing soon | ROAD / CLOSES / month and day, as JUL 06 | none |

Each page holds for 3.0 s (chosen) and changes in one frame. Book 7 forbids blinking and scrolling and allows two pages at most. A message repeats a claim of a standing orange sign. If none is `shown`, the board goes blank.

A blank board turns parallel to the road, 90° in 6° steps, so 15 steps at 0.2 s each take 3.0 s (chosen). It turns back before it lights.

Book 7 accepts a character while 90% of its pixels work. Each is 35 pixels. Three dead leave 91.4% and pass. Four leave 88.6%, so the board blanks, turns and reports `pixels`.

Place it 600 to 1,000 m before the decision point on an arterial road, 150 m or more from another board, with its lower edge at 1.5 m or higher. Shorter roads get none.

### Flaggers

**Clothing.** Fluorescent orange vest with two 50 mm yellow stripes, 225 mm apart in front and crossed behind. White hard hat, safety boots and clear glasses. From dusk, silver bands on arms and legs and a flashlight with an orange cone.

**Paddle.** The existing two-sided TC-22 on a pole 1.2 m long and 28 mm thick (thickness chosen). The octagon weighs 1.36 kg. With a 0.40 kg pole (chosen) the paddle is 1.76 kg and 1.65 m long. The pole's foot is 0.75 m above the ground and the hand holds it at 1.15 m, so the face spans 1.95 to 2.40 m (chosen).

**Place.** 10 m before the first cone, 0.5 m outside the lane edge, facing traffic, alone, with 150 m of clear sight. Allowed at 60 km/h or less for any length of time, and at 70 to 90 km/h for one short day only. Refuse a place within 30 m of the stop bar of a working signal. An escape path 3 m long, away from the road, must be clear (length chosen).

**Turning the paddle.** One timeline serves both directions. All times are chosen.

| Time after the decision | Event |
|---:|---|
| 0 s | `turnStarted`. The old face still counts, unless it was SLOW |
| 0.15 s | The wrist begins to turn the pole |
| 0.425 s | The paddle is edge-on. Neither face can be read |
| 0.70 s | The new face is square to traffic. `faceShown` fires and it counts |
| 0.80 s | For STOP the arm is out towards the lane and the free palm is up. For SLOW the free hand starts its wave |

- A SLOW stops counting at 0 s, so drivers never get a late SLOW. A STOP counts until 0.425 s.
- A cancel before 0.425 s returns along the same path and takes as long as it had already turned. A cancel at 0.425 s or later is ignored, the turn finishes, and the reverse change is queued.
- For STOP the flagger stays off the road until the first vehicle has stopped, then may step 0.8 m along the shoulder to be seen (chosen).
- For SLOW the paddle sways 0.10 m to each side every 2.0 s, and the free hand moves palm down through 0.15 m (chosen).

**Two ends, one lane.** One controller owns the section. Its states are `hold`, `clearA`, `flowA`, `clearB` and `flowB`.

1. Both ends start with STOP in `hold`.
2. The end whose first vehicle has waited longest gets the flow. A tie goes to end A.
3. A flow lasts at least 15 s and at most 60 s. After 15 s it ends once no vehicle has entered for 4 s. All three are chosen.
4. The flowing end shows STOP. The section is `clear` when the last vehicle that entered has passed the far flagger, never on a timer.
5. After `clear`, the other flagger waits 0.5 s (chosen) and then turns to SLOW.

If a vehicle inside has not left after 45 s (chosen), both ends keep STOP and the controller reports `blocked`. An emergency vehicle ends the current flow at once and gets the next one.

One flagger alone is allowed only when the closed length is 50 m or less, the speed is 60 km/h or less and it is daylight. The side of the paddle facing the far end is then covered.

If the two cannot see each other, the record must supply `radios`.

**A driver ignores STOP.** The flagger moves 3 m along the escape path when the vehicle is within 25 m, faster than 5 m/s and still not slowing at 2 m/s² or more (all chosen). At 4 m/s that takes 0.75 s. The far end stays on STOP. The event is `ranStop`.

### Project board and park sign

The board's face is a `profile` of 2,400 by 1,200 mm in black on white. The compiler accepts only a 3 mm face, so mount it on 16 mm of painted plywood for the drawing's 19 mm.

| Row | Capitals | Baseline above the lower edge |
|---|---:|---:|
| City wordmark | in the top 230 mm | |
| INTEGRATED PLANNING & PUBLIC WORKS | 70 mm | 870 mm |
| ENGINEERING SERVICES | 50 mm | 790 mm |
| 519-886-2310 | 50 mm | 710 mm |
| Project name | 80 mm | 520 mm |
| Project limits | 50 mm | 440 mm |
| Contract number | 50 mm | 340 mm |
| Four contact rows | 40 mm | 280, 220, 160, 100 mm |

The first real content is the Beaver Creek Road and Conservation Drive project, contract RFT25-04, consultant Stantec Consultants Ltd. At 80 mm its name is too wide and is refused. At 66 mm it compiles, above the floor of 60 mm.

Never print a person's name or email (chosen). Leave out a row with no source, label included. So this record says `partial: contractor`.

The park sign is the 600 mm CW-601 panel with FUTURE, the kind of place, up to four description lines, the enquiries line, NO DUMPING BY-LAW 74-65, 83-137, and THIS PARK IS CLOSED UNTIL COMPLETION. The kind is PARK, TRAIL or SWM POND, and the closing line uses the same word. The existing `future-park` face belongs to `park-and-trail-signs`, so add new entries.

## States and edge cases

- **Zone boundary.** Signs are live from the start minute, inclusive, to the end minute, exclusive. A missing, reversed or invalid date creates nothing and is listed.
- **Change in view.** A sign never appears, vanishes or gains a cover while on screen within 120 m. The claim still ends at once in code. A crew member from the zone owner may make the change in view. Otherwise wait until the player looks away.
- **Order of work.** Signs go up from the farthest upstream to the zone. The advance signs leave last, in the direction of traffic. A lane arrow or flagger may not start before TC-1 is `shown`. A returning crew continues with the next missing sign.
- **Revision race.** A plan, face or model that arrives for an old zone revision is released and ignored. Until the new face is ready the old one stays only if its claim is still true. Otherwise the sign is covered.
- **Face service.** The generator drops the old plate as soon as `update` receives new content. So validate the new content first, and use a fresh handle with a new `instance` name, because a repeated name is refused. `move` and `condition` throw until the handle is ready. A load has 8 s and a bind another 8 s. On failure keep a plain orange blank, make no claim, and try once more when the place next loads.
- **Two owners.** A second claim is refused with the first owner's ID.
- **Conflicting permanent signs.** Ask their owner to cover them. A flagger does not start until a STOP sign on that approach is covered.
- **Hidden sign.** `readSign` gives `behind`, `blocked` or `covered`, and no advice. A truck or wall that blocks all three sight lines hides a sign or paddle. Clear glass does not.
- **Fallen flagger.** The paddle drops as an ordinary body. That end counts as STOP in the controller but shows nobody. The far flagger shows STOP within 1.0 s (chosen) by sight or radio. TC-21 stops being true.
- **Break.** The flow ends, the section clears and both show STOP. They leave, and TC-21 goes down, only once the zone owner reopens the lane.
- **Dead arrow board.** Below the 11, 15 or 7 lamps its mode needs, a board goes dark, and its black shape on orange still shows. Trailers run on batteries, so a city power cut changes nothing.
- **Trailer struck.** Lamps go out above 34 damage points (chosen, half of the test car's 69). The trailer's claim ends.
- **Snow.** It comes from `surface-weather-layer`. It keeps no snow on an upright face, so snow never hides a standing plate. A plate lying flat makes no claim anyway.
- **Save and restart.** Save only a sign's condition, fallen pose and owner receipt. Work out the rest again. After a reload both ends begin on STOP.
- **Upkeep.** At 07:00 a fallen or bent sign of an active zone is replaced if the player is over 120 m away.

## Interfaces

### Files

Code goes in `src/things/construction-signs-and-flaggers/`, tools and exports under the same name in `tools/things/` and `public/assets/things/`, and tests in `tests/construction-signs-and-flaggers.test.mjs`. Follow the [feature module rules](feature-modules.md).

Milestone 1 requires `sign-face-generator`, `physics-and-ragdoll`, `damage-model`, `game-clock`, `save-state`, `world-streaming`, `wind-field`, `perception` and `material-library`. Milestone 3 adds `night-light-rendering`. Milestone 4 adds `character-animation`, `held-props-and-grips`, `inventory-and-ownership` and `resident-model`. Never list an ID that has not shipped, because an unknown one stops every feature. An error from `setup` also stops them all, and one from `update` releases this item and every item that needs it, so catch both. A streaming `stage` that throws cancels its page for every provider, so return an empty batch instead.

### Service

- `register(owner, zone)` returns `{signs, notes}` or a named refusal. `revise(zone)` replaces an older revision. `end(id, revision)` removes the zone's signs.
- `planSigns(zone)` is pure and returns `{signs, notes}`. A sign has a code, claim, station, point, normal, height and support.
- `readSign(id, eye?)` returns a frozen `{state, claim, revision, condition}`. With an eye point it adds the visibility result.
- `cueFor(path, eye, time)` returns the claims a driver or walker can see now, nearest first. It is only advice.
- `trailer(id)` gives `setMode`, `setPages` and `read`.
- `flag(section, crews)` starts the two-ended controller. It gives `requestStop`, `release`, `entered(vehicle, end)`, `passed(vehicle, end)`, `read` and `dispose`.
- `observe(fn)` sends `signShown`, `signCovered`, `signDown`, `signFallen`, `modeChanged`, `pageChanged`, `turnStarted`, `faceShown`, `sectionClear`, `blocked`, `ranStop` and `refused`. Each has an ID, revision, cause and time. They go out once per update, in that order. A listener that throws is reported and skipped. A slow one delays the update, so each must only queue its work.

### What it uses

- **Faces.** `acquireFace` with an adoption whose owner is `construction-signs-and-flaggers`. The zone ID goes in `restrictionId`. Set the wear `seed` from the zone ID, since the default differs by sign. `support` holds the stand's true triangles at three levels. The service throws if face plus support is over its limit at any of them.
- **Sight.** `perception` answers for people and stops at 40 m, less for print, so it cannot serve drivers. Use the `hits(a, b)` of `liveScene` in [scene.ts](../../src/things/perception/scene.ts), aimed 0.05 m in front of the face at its centre and two side edges.
- **Residents.** No code makes a flagger today. The milestone 4 fixture holds two people from `crowd.selected`. The fall service needs a body that is some resident's `actor.person`.
- **Hardware.** `sign-posts-and-hardware` has no code. Until it ships, a local adapter draws the posts, stand and clamps and registers their bodies. Its record uses the field names of that spec's `assemble`. When it ships, hand over records and remove the local parts together.
- **Cones.** `traffic-cones-and-drums` has no code. Coverage lists the trail plates' points, so they can stand first.
- **Traffic.** `traffic-driver-ai` has no code. The flagger controller will call its planned `request` with `hold`, `follow` and `setSpeed`. Until then none of these is placed on a road with resident traffic, and checks use scripted cars.
- **Lights.** Register one rectangle fixture per trailer head, 0.10 m in front of it, with `gate: 'owner'` and `linearRGB` (1, 0.3515, 0). Every `patch` sorts and stages all the city's fixed lights again, so never patch for a flash. Only the lens material flashes. The fixture holds the mean, half the lit lamps' total, or 1 candela per lit message pixel by day and 0.3 by night (chosen). Patch it when the mode, page or dimming changes.
- **Grip.** Add a `pole` mode to the list in [profiles.ts](../../src/things/held-props-and-grips/profiles.ts) with its carrying angle, and a profile `stop-slow-paddle` with one hand at 0.40 m above the pole's foot.
- **Inventory.** [graph.ts](../../src/things/inventory-and-ownership/graph.ts) refuses any held item longer than 1,200 mm, and asks for two hands above 600 mm. A paddle is 1,650 mm. Add an optional `pole: true` to a unit definition. It allows up to 1,800 mm in one hand at 2,000 g or less (both chosen).

### Code that stays

`buildingSite` in [construction.ts](../../src/construction.ts) puts yellow CONSTRUCTION boards on the Mathematics 4 fences, and [city-lot-a.ts](../../src/city-lot-a.ts) does the same for the new residence. Leave them for `construction-barriers-and-hoarding`. No current code places an orange road work sign or stop paddle.

### Who builds on this

`road-work-zones` creates zones and claims the Laurel Trail by its feed ID. `construction-projects-and-detours` supplies projects and detours. `job-construction-flagger` drives `flag` and the paddle from player input, with 0 s of the turn at the press.

## Coverage

`node tools/things/construction-signs-and-flaggers/publish.mjs` turns a saved copy of both feeds into a dated file. The game ships that file and never calls the feeds. Drop rows that match once record numbers, update stamps and status dates are ignored.

At noon on 24 December 2026 my copies, which are not in the repository, gave these counts. Lock fresh copies in milestone 5.

| Count | Value |
|---|---:|
| Waterloo rows, Kitchener rows | 3, 76 |
| Unique closures | 3 + 38 = 41 |
| With both dates and active that day | 4 |
| With both dates and already over | 16 |
| Without both dates | 21 |
| Inside the playable circle | 1 |

Conservation Drive, the Park Street sidewalk, the Laurel Trail and King Street East are active.

| Status in the feed | Unique Kitchener rows | Signs it can support |
|---|---:|---|
| Closed | 24 | TC-7, TC-7tA, Rb-92, and a detour if the route joins |
| Local Access Only | 6 | TC-7 with TC-7tB |
| No Through Traffic | 4 | TC-7 with TC-7tB |
| Lane Reduced, Partially Closed | 2 | TC-1 only, because no row says which lane |
| Open | 1 | None |
| Empty | 1 | None |

Only 3 of those 38 rows name a detour. Resolve road names against the street data and require every leg to join. King Street West says "Weber St OR Charles St", which is not a route, so it gives no arrows.

**Placed now.** Two TRAIL CLOSED plates, from 07:00 on 10 December 2026 to 17:00 on 6 January 2027, Toronto time. The feed gives the dates, the cones spec chose the hours, and the plate is inferred.

| End | Point | Ground, from the map data | Front faces |
|---|---|---:|---|
| Seagram Drive | (558.940, 95.870) | 0.098 m | (0.8, 0.6) |
| University Avenue West | (336.264, −75.924) | 2.948 m | (−0.846, −0.534) |

The nearest obstacle in the collision data is 3.54 m from the first point, and the nearest tree is 4.89 m from the second.

**Published but not placed.** The other 40 closures are kept with their signs, status and reason. So is the Beaver Creek board, about 4 to 5 km from the campus.

**Not evidenced.** I found no dated record of a CW-601 sign at a named future park, so none is placed. A test specimen proves the asset.

## Art direction

Match the approved STOP face for plates, and the approved blue-capped hydrant for the trailers' castings and paint.

- **Orange plates.** The generator's orange `#F77916`, black `#15191C` and roughness 0.33. Book 7 asks for fluorescent film on TC-1 to TC-4, 9, 16, 18, 21 and 22. Lift those by 12% in linear light by day only (chosen).
- **Stands.** An X of dull 32 mm galvanized tube, a visible coil spring, two clamp knobs, rubber feet. Faded orange woven bags sag over the legs.
- **Wood.** Greenish treated posts with split grain, and ply showing at the board's worn corners.
- **Trailers.** Safety orange frame with chipped drawbar, two wheels, four jacks, battery box, tilted solar panel and mast. Hooded amber lenses look brown when off. The message display is a black louvred face behind a scuffed clear sheet.
- **Paddle and vest.** Taped foam grip and a scuffed, slightly bent rim. The vest is this item's own mesh and follows the body, since no clothing layer exists.
- **Wear.** Use the generator's shares of 20% clean, 65% used and 15% worn, drawn once per zone.

| Assembly | Full, middle, low triangles | Notes |
|---|---|---|
| Plate over 500 mm, with support | 3,600 / 2,000 / 500 | Support 1,300 / 300 / 80. TC-1B, the heaviest published face, is 2,218 / 1,696 / 418 |
| Plate up to 500 mm, with support | 2,000 / 500 / 100 | Support 700 / 80 / 60. A similar trail plate, `shared-path`, is 842 / 414 / 34 |
| Paddle | 1,400 / 480 / 90 | Its face is 1,052 / 396 / 56 today |
| Project board, two posts | 8,000 / 2,000 / 500 | The generator's own limit |
| Arrow trailer | 12,000 / 3,500 / 900 | Lamps included |
| Message trailer | 12,000 / 5,000 / 900 | 1,680 pixels take 3,360 at full detail, and one textured quad at low |

The generator refuses a plate above 8,000 / 2,000 / 500, or 2,000 / 500 / 100 up to 500 mm. The new faces' counts are unknown until exported. Measure each and cut the support to fit.

The stands, trailers and bags share one set of three 512 px maps. Uncompressed with mipmaps that is 4,194,300 bytes, or 1.05 MB as BC7 or ASTC 4×4 once the asset pipeline supports them.

The hardest desktop view holds eight signs, two arrow trailers and one message trailer. Colour is 8 × 3,600 + 3 × 12,000 = 64,800 triangles and shadows are 8 × 3,600 + 3 × 900 = 31,500. The total is 96,300, below the 100,000 first share. Colour draws are 8 plates, 2 support batches, 2 trailer batches, 1 lamp batch and 1 display, so 14. Shadows add 12, for 26, below 32.

The hardest touch view holds four signs and one arrow trailer: 4 × 3,600 × 2 + 12,000 + 900 = 41,700 triangles, below 50,000. Draws are 7 in colour and 6 in shadow, so 13, below 16. Two paddles in place of the trailer cost 5,600 triangles and 4 draws. The planner reports a zone that would exceed this in one 200 m view.

Play draws the full plate until check 16 proves a lower level.

## Milestones

```json
[
  {
    "title": "The Laurel Trail says it is closed, and means it",
    "goal": "Stand one TRAIL CLOSED plate on a weighted stand at each end of the real closure, driven by a zone record whose claim appears, ends, falls and returns with the dates and the sign's own state."
  },
  {
    "title": "Every orange sign in its right place",
    "goal": "Publish all listed temporary faces with real words and plan lane, detour, sidewalk, uneven and flagged layouts by Book 7's distances, with covers, flags, face-down signs, wind and car strikes."
  },
  {
    "title": "Arrow and message trailers",
    "goal": "Add the two solar trailers with working arrow leaves, 45 flashes a minute, dimming, a fixed list of truthful pages, refusal of unsafe modes, failures and collisions."
  },
  {
    "title": "A flagger holds the lane",
    "goal": "Give a resident the paddle, vest, stance and signals, and run a two-ended one-lane section that never shows SLOW at both ends and recovers from cancels, breaks, falls and drivers who do not stop."
  },
  {
    "title": "Project boards, park signs, coverage and cost",
    "goal": "Build the CW-901 board and CW-601 sign from sourced records, publish both city feeds with a status for every closure, and prove reduced detail, streaming and cost."
  }
]
```

## Acceptance checks

### Setup for every check

Nothing here is built, so no check has been run. The poses come from map data and have not been seen.

Milestone 1 supplies `node tools/things/construction-signs-and-flaggers/check.mjs --case N --out DIR`, a capture-harness adapter, and the local-only controls `signsQA.reset`, `zone`, `stage`, `clock`, `advance`, `strike`, `wind`, `fault`, `view`, `restart`, `trace` and `dispose`. Milestone 3 adds `lamps`, `pixels` and `twilight`. Milestone 4 adds `car`, `section` and `fall`. Milestone 5 adds `forceLevel` and `stress`. Fixtures use production code and an isolated store.

The harness pins the minute, so time never passes in a case. `clock` crosses a boundary with the game clock's own `pin`. `wind` and `twilight` replace this item's reading only, since the real wind stops at 25 m/s. `strike` uses a box of the saloon chassis' size in the `road` material, 0.16 m off the ground. The solver cannot lock rotation, so a locked fixture uses boxes of the same mass and material with aligned centres and no gravity.

Run local Chrome at 1280 × 720, pixel ratio 1, 56° vertical lens, `?qa`, seed 17, Clear, zero wind. Unless a check says otherwise the harness field `when` is `2026-12-15T13:00:00-05:00`. Wait for `walk.things.ready`, `body.ready`, `construction-signs-and-flaggers/ready` and `walk.materialQA.settled()`. Simulation runs at 60 updates and 120 physics steps a second. Time starts at 0 s after those waits. Hold other traffic and residents, and leave out barrels unless a check names them.

Poses give east, south, yaw and pitch. Forward is (−sin yaw, −cos yaw).

- **L**, Seagram Drive: (562.14, 98.27, 0.9265, 0.18), ground 0.242 m. The plate is 4.0 m ahead. Wide camera (566, 7, 106) towards (558.1, 0.4, 95.3).
- **M**, University Avenue West: (332.88, −78.06, −2.134, 0.18), ground 2.981 m. The plate is 4.0 m ahead. Wide camera (329, 9.5, −84) towards (337.1, 3.3, −75.4).
- **D**, a reading view: 1.5 m in front of a plate's centre, on its normal. The focal length is 360 / tan 28° = 677 pixels, so 70 mm capitals are 677 × 0.070 / 1.5 = 31.6 pixels high.
- **T**, Frank Tompa Drive: station s runs from (−781.30, −675.74) along (0.902445, −0.430806). Offset o is positive to the right along (0.430806, 0.902445). The road is straight for 111.674 m and 10.25 m wide, so a lane edge is at o = ±5.125. No resident lane uses it. It is too short for 150 m of sight, so its fixtures declare that distance. The wide camera is (−783.37, 25.4, −684.72) towards (−732.09, 15.5, −698.01).
- **T22**, a player pose on T at station 22, offset 4: (−759.723, −681.608, −1.1254, 0.10), ground 15.235 m.

### Checks

1. Milestone 1. At L exactly one orange plate stands at (558.940, 95.870) within 0.02 m, its lower edge 1.500 m above the ground within 0.01 m and its front normal (0.8, 0.6) within 0.01. D shows TRAIL above CLOSED, whole, 31 to 33 pixels high, and nothing else. The wide camera shows four legs, two bags, a mast plumb within 0.5° and no foot more than 0.01 m off or in the ground. The back is bare metal. Repeat at M with (336.264, −75.924). If the barrels are installed, the nearest foot is 0.274 m from the ring within 0.02 m.

2. Milestone 1. Use the same two poses for dates, with the player more than 120 m away at each change. At 06:59 and 07:00 on 10 December 2026 the plates are absent and present. At 16:59 and 17:00 on 6 January 2027 they are present and absent. Then face the plate at L and move `clock` from 16:59 to 17:00. `readSign` loses its claim in that update, while the plate stays drawn. Turn away by 180° and back: it is gone. Reverse the record's dates: no plate, and one note `bad-dates`.

3. Milestone 1. At L press W at 0 s and release at 2.2 s. The stand's hull and the student's 0.29 m body meet after about 4.0 − 0.424 − 0.29 = 3.29 m, at 3.29 / 1.93 + 0.15 = 1.85 s, within 0.10 s. The impulse is near 70 N·s, so nothing splits. The stand slides less than 1.2 m (chosen, with 0.68 m of it pushed). It leans at most 10° and stays `shown`, and the player never passes through it. Next, `strike` it at T, station 45, offset 0, with a 1,480 kg box at 13.9 m/s that starts 4.17 m from its hull. Contact is at 4.17 / 13.9 = 0.300 s within one step. In the locked fixture the stand leaves at 15.50 m/s and the box at 13.55 m/s. After the split the frame has 15.50, each bag 3.88 and the box 13.74 m/s, each within 0.02, and total momentum matches within 0.1%. In the free run there are one frame and two bags, all asleep within 8 s. `signFallen` fires once, and the claim is empty 0.5 s after the mast passes 30°. A locked box at 3.1 m/s gives 1.14 × 32.38 × 3.1 = 114 N·s and the stand stays whole. At 3.4 m/s it gives 125 N·s and splits it. Refuse one bag with `fault`: the whole stand returns.

4. Milestone 1. Hold `wind` across the plate at T. Bagged, it stands at 31 m/s and tips at 33 m/s, around 32.1. With bags removed by `fault`, it stands at 16 and tips at 18, around 16.8. Allow 1 s to read the wind and 3 s to fall. Checkpoint the fallen sign, restart, and find it in the same pose within 0.005 m and 0.5°. Move the player 121 m away and `clock` past 07:00: one upright plate, and one record. Reject the face once: a plain orange blank stands, makes no claim, and is replaced after travel to L and back. Deliver a face for revision 1 after revision 2 is active: it is released and never drawn. Make one listener throw: the next still receives its event.

5. Milestone 2. At T, station 45, offset 6.24, which is (−738.002, −689.495), ground 15.423 m, show each row of the size table for one second. Capture T22, D at 3.0 m, and the back. Cut sizes match within 1 mm. Codes, hands and colours match the pinned drawings. With fixture faces for `D-1` and `D-7` published, TC-10 changes to `D-7` when the record says 7. Ask for `D-9`, which is not published: `no-face`, and the previous plate stays while its claim is true. No frame contains JEFFERSON. Run the publisher on a TC-67 with a 60-letter street name: `does-not-fit`. Ask for SIDEWALK CLOSED on a trail zone: refused.

6. Milestone 2. Run `planSigns` on a straight, level fixture road at 50 km/h with F = 50. A right lane closed on a road with two lanes each way gives TC-1 at −100, TC-3R at −50, TC-4R at 0 and a `left` arrow at +60. A flagged lane gives −160, −110, −60 and a flagger at −10. A detour with P = 200 gives −400, −350, −300, −250, −200, −150 and Rb-92 at 0. With P = 50, TC-7 is dropped. For the lane closure at 60, 70, 80 and 90 km/h TC-1 stands at −180, −240, −280 and −300. At 100 km/h it is refused. With `stay: 'mobile'` at 50 km/h TC-3R is at −30. Block −50 to −74: TC-3R moves to −75. Block −50 to −75: it is left out with `no-clear-point`. Remove the lane number: only TC-1 remains, with `lane-unknown`. A height difference of 24 mm gives no TC-24 and 25 mm gives one.

7. Milestone 2. At T stage a flagged zone with `stay: 'mobile'`, so F = 30, its first cone at station 104 and a flagger declared on duty. TC-1 stands at station 4, TC-2A at 34 and TC-21 at 64, offset 6.075, (−720.926, −697.829), ground 15.570 m, with two flags. Capture the wide view and one from station −3, offset 2. Set `crew` to 0 while the player is 121 m away: TC-21 and TC-2A lie face down beside their stands, and `cueFor` returns only TC-1. If the player watches from 20 m, they change only once the player looks away. Return the crew after 23 h: the same signs stand up, with no new IDs. Cover a TC-5 when a second zone closes one detour leg, and show the cover from front and back. Stop a set-up after its first sign: only TC-1 is `shown`. Resume: no sign is doubled. Strike a bagged 900 diamond with the check 3 box: it leaves at 15.16 m/s within 0.02 when locked, and its frame loses 17 condition points at that contact. Raise the box to meet only the plate: the plate loses 34. It stands at 18 m/s of wind and tips at 19.5, around 18.7.

8. Milestone 3. Put an arrow trailer at T, station 60, offset 4, (−725.430, −697.979), facing T22, which is 38 m away. The fixture declares two lanes each way with the right one closed. The board shows `left`: 11 lamps, tip on the viewer's left. Over 60 s of simulation the lamps start 45 times, each lit for 0.667 s within one update. Two trailers never differ in phase, and the light service gets no patch. Capture T22, the wide view and the back, by day and at 21:00. At night the lamps and the fixture are at 0.30 of the day value and the lens shape is still visible. Move twilight through 0.44, 0.50, 0.46 and 0.45: bright, dim, dim, bright.

9. Milestone 3. Change `left` to `bar` at 0 s. No arrow lamp is lit from the first update, the leaves finish at 6.0 s within one update, and 7 lamps light by 7.34 s. In a new run ask again for `left` at 3.0 s: the leaves are back at 6.0 s. Require refusals for an arrow on a road with one lane each way, `both` at 70 km/h, an arrow with a flagger 149 m away, and an arrow 29 m from a working signal. At 60 km/h, 150 m and 30 m they pass. Kill one lamp of the 11: the board goes dark, and the black arrow on orange still reads in D at 10 m.

10. Milestone 3. Put a message trailer in the same place. Show RIGHT LN / CLOSED / AHEAD. In a pixel dump RIGHT LN starts at column 1 and CLOSED at column 8, on rows 1 and 11. The detour message alternates every 3.0 s with no blank or mixed frame. Every listed line has 8 characters or fewer. Kill 3 pixels in one letter: it stays. Kill a fourth: the display blanks and the head turns 90° in 3.0 s, in 15 steps. Knock down the matching orange sign: the display blanks. Strike each trailer with the check 3 box. Locked, the arrow trailer leaves at 11.90 and the box at 9.96 m/s, and the message trailer at 10.33 and the box at 8.39 m/s, each within 0.02. Lamps go out and the claim ends. In the free run no wheel or jack sinks more than 0.02 m.

11. Milestone 4. Stage flagger A at T, station 32, offset 5.6, (−750.009, −684.472), ground 15.323 m, facing T22, which is 10 m back along the road. Ask for STOP to SLOW at 0 s. Capture T22, a side view and D at the paddle at 0, 0.15, 0.425, 0.70 and 0.80 s. `faceShown` fires at 0.70 s within one update. At 0.425 s neither face has readable text. The face spans 1.95 to 2.40 m above the feet within 0.03 m. The palm always touches the grip. Cancel at 0.40 s: the old face is square again after the 0.25 s already turned. Cancel at 0.43 s: SLOW completes at 0.70 s, then STOP is shown 0.70 s later. Check the vest: stripe centres 225 mm apart within 5 mm on the front, an X on the back, silver bands only after dusk.

12. Milestone 4. Add flagger B at station 77, offset −5.6, (−714.224, −713.966). The section is 77 − 32 = 45 m long. Scripted cars drive at 5.56 m/s. Both ends start on STOP. A car waits at A from 1 s and one at B from 2 s, so A gets SLOW. Send one car in from A and no more: the flow ends 15 s after it began. In a new run send a car in one update before A is told to stop: `sectionClear` comes when it passes B, 45 / 5.56 = 8.09 s after it passed A, within 0.05 s. B's SLOW counts 0.5 + 0.70 = 1.20 s later. Stop a car inside the section: both ends hold STOP, and `blocked` fires at 45 s. Capture the wide T view, then record both ends in every update of a 10 minute run with 40 cars from seed 17. No update has SLOW counting at both ends, or SLOW counting while an opposing car is inside.

13. Milestone 4. Drive a car at A on STOP at 13.9 m/s without braking. When it is 25 m away the flagger starts to move, and is 3 m further from the road before the car, which needs 25 / 13.9 = 1.80 s, reaches them. `ranStop` fires once and B stays on STOP. In a second run the car slows at 3 m/s² from 40 m, stops in 13.9² / 6 = 32.2 m and the flagger stays. Knock flagger B down: the paddle is a loose body, A shows STOP within 1.0 s, and TC-21 for B loses its claim. Start a break during a flow: SLOW ends, the section clears, and TC-21 goes down only after the zone owner reopens the lane. Refuse a flagger 29 m from a working signal and one with 149 m of declared sight. A single flagger is accepted for a 50 m closure by day and refused at 51 m or at night. With the `pole` flag the paddle is held in one hand. An ordinary unit of 1,201 mm is still refused.

14. Milestone 5. At T, station 30, offset 7.1, (−751.168, −682.257), ground 15.341 m, stage the Beaver Creek board. D at 4.0 m shows each row at its listed baseline within 2 mm on the compiled layout, the name at 66 mm, RFT25-04 and Stantec. No CONTRACTOR label or person's name appears. The lower edge is at 1.200 m and the posts are 1.200 m apart. Capture the wide view and the back with its plywood and rails. Remove one post with `fault`: the board hangs on the other. Remove both: it falls once. Change the published park specimen from PARK to TRAIL: both the title and the closing line change. Records with a missing contract number, a missing contact or the words PROJECT NAME are refused.

15. Milestone 5. Run the publisher on the locked feeds. Explain every difference from the Coverage tables by row. Every closure has one status and reason. King Street West yields no arrows. Reversed rows give an identical file. Rename the last column of one row: the build fails and keeps the previous file. In the game, travel from L to T and back ten times. A short walk would not unload L's page. Plates, bodies and listeners return to the first counts.

16. Milestone 5. Reduced detail. From L, M and T22, and from cameras 60 and 120 m along the same lines, compare the automatic view with forced full detail for every assembly in the budget table. The outline is identical and each colour channel differs by at most 1 of 255. Repeat at 21:00 with lamps on. A level that fails is not used.

17. Milestone 5. Performance. With `stress`, build the hardest desktop view on T, then the hardest touch view at 844 × 390, and that view with two flaggers in place of the trailer. Follow the [performance budget](performance-budget.md) procedure with three runs and a control without this item. Limits are 32 draws and 100,000 triangles on desktop, 16 draws and 50,000 triangles on touch, and 2 MB of this item's compressed textures, or 5 MB while maps are uncompressed. The item adds at most 1 ms on desktop and 2 ms on touch at the 95th percentile (chosen and not timed). In milestone 3 first time one `patch` with the city's lights loaded.

At every milestone run `npm test` and the sign generator's own tests. Milestone 4 also runs the inventory and held prop tests.

## Out of scope

- `road-work-zones` owns zones, dates, crews and temporary signals. `construction-projects-and-detours` owns the city's programme and routing.
- `traffic-cones-and-drums` owns cones, barrels and tapers. `construction-barriers-and-hoarding` owns barricades, fences and fence boards.
- `job-construction-flagger` owns player input, pay and scoring. `traffic-driver-ai` owns how drivers respond. `rules-of-the-road` and `traffic-enforcement` own duties and penalties.
- `regulatory-signs` owns permanent road signs, and covering them. `park-and-trail-signs` owns signs at open parks. `transit-disruptions` owns bus detour markers.
- `sign-posts-and-hardware` owns the final posts, bolts and breakage. `sign-face-generator` owns film, wear and stickers.
- Automated flagging, freeway layouts, French faces and pilot vehicles are not built.
