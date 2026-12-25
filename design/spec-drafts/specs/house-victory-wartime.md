# Wartime and veterans' houses, 1940 to 1960

## Summary

These are the small, steep-roofed houses built for war workers and returning veterans. From the sidewalk I see a plain side gable with almost no eaves, more wall than window, and a front door sheltered where the main roof runs on over a corner of the house. St. Mary's in Kitchener has whole streets of them in six plans, including hip-roofed bungalows, block houses and pairs on Lorne Crescent. Waterloo has scattered survivors near Hazel and Hickory Streets. Later siding, awnings, windows and rear additions never hide the first shape.

## References

I read these pages and documents on or before 19 December 2026. I did not see the game running.

1. [St. Mary's Heritage Conservation District Plan](https://www.kitchener.ca/media/patjepvz/dsd_plan_heritage_plan_st_marys.pdf), City of Kitchener, August 2001. PDF page numbers follow. Pages 4 and 5 describe the two subdivisions, with four basic Housing Enterprises designs and two Wartime Housing types. They list side gables without front dormers, little or no eaves, hip roofs on one-storey houses, block walls with quoins, duplexes on Lorne Crescent, and porch roofs that extend the main roofline on trellis or two squared posts. Page 11 covers siding and says facades have two or three bays with more wall than window. Pages 13 to 22 give ten case studies with floor areas and additions. Pages 8, 9, 23, 28, 31, 32, 34, 36, 38, 40 and 41 cover additions, alterations, block size, roof and trim colours, chimneys and setbacks. Take the forms, floor areas, alterations and colours. The drawings are scans I could not open, so I used only the text.
2. [St. Mary's Neighbourhood, Docomomo Ontario](https://docomomo-ontario.ca/gallery/st-marys-neighbourhood/), undated. It gives construction in 1947, houses under 93 m², one model as small as 45 m², and entrance porches with square timber posts and open trellis. Take the size range and the porch.
3. [The Hidden Gems of Waterloo: Our Residential Architecture](https://waterlooheritage.com/2018/09/28/the-hidden-gems-of-waterloo-our-residential-architecture/), 28 September 2018. The text places Veterans' Green between today's University Avenue and Hickory Street, announced in September 1946. I viewed its Fir Street photograph and its Victory housing sheet. The photograph shows three houses with roofs near 45 degrees, one entry set back under the continuous roof edge, striped metal awnings, a rock-faced block foundation and small brick chimneys. The sheet shows clapboard, a nine-light half-glazed door, a three-part front window and a small gable over an entry that is central or to one side. Take the entry kinds, awnings and window rhythm.
4. [Welcome Home: The Story of Veterans' Green](https://www.waterloo.ca/museum/explore-our-virtual-exhibits/welcome-home-the-story-of-veterans-green/), City of Waterloo Museum, undated. It names families at 20 and 22 Fir, 262 Hazel and 20, 30 and 32 Hickory in one-and-a-half-storey houses with three bedrooms, and says these homes have become rental properties. Take the streets and the later history.5. [Carlington veterans' housing history](https://www.carlingtoncommunity.org/wp-content/uploads/2022/05/2022-veteran-heritage-study-Doc-02-History-compressed.pdf), Ottawa, 2022, pages 9 to 11. It shows the same national programmes with six-over-six windows, entrances flipped between centre, right and left, porches under the extended main roof, one bedroom down and two up, coal furnaces in basements and a milk chute beside the door. Use these only for undocumented parts.
6. [Jill Wade's thesis on Wartime Housing Limited](https://willbreckenridge.ca/wp-content/uploads/2024/07/UBC_1984_A8-W33_3.pdf), University of British Columbia, 1984, PDF page 122. One small house has 615 sq ft on the ground floor and 342 above. Take the ratio of 342 / 615 = 0.56 as a check on the usable upper floor.
7. Kitchener's heritage register and building outlines, already imported by [Kitchener heritage districts](kitchener-heritage-districts.md) and retrieved 19 December 2026. I computed the counts and sizes below from them by script.
8. Waterloo's current `public/assets/campus.json`, dated 13 December 2026, and `public/assets/ground.bin`. I computed the candidate houses, grades and camera positions below from them by script.

## Player experience

I turn onto a street of these houses and know the place before reading a sign. The roofs are tall against low walls. Eaves stop almost flush, so the roof looks cut with scissors. One entry sits in a dark notch at the corner with a square post. The next house is the same plan mirrored, with green trim and a striped awning. Through the front sash I see a real room.

A bad version gives every house a dormer, a deep suburban eave or a full front verandah. It scales one model to every lot or repeats one white house until the street looks copied. It carries a steep porch roof out until I would hit my head, or shows a flat wall where the porch notch should be.

## Behaviour and numbers

### Common frame

All dimensions are metres. Look at the house from the street. W runs left to right along the ridge and D runs front to back. Heights are above the ground floor unless a value is called an elevation. E is the height at which the outer roof surface meets the front wall line. `hand` 1 puts an offset entry at the right and −1 mirrors the plan.

The mapped outline is the wall line. Only the 0.10 eave, the porch extension, steps, awnings and an evidenced or drawn entry gablet may cross it. Never add a room outside it.

### Six plans

The heritage plan counts four Housing Enterprises designs and two Wartime Housing types but, in the text I read, does not print their names. The codes and the assignment of case studies to a company are therefore inferred. Replace them when the district's Heritage Assessment Report or an original drawing is found.

| Code | Form | Plan evidence | Floor area | Outside W × D | E | Slope |
| --- | --- | --- | --- | --- | --- | --- |
| HE-1 | One storey, side gable, frame | Page 13 | 480 sq ft = 44.59 m² | 7.80 × 6.60 | 2.60 | 0.50 |
| HE-2 | One storey, hip, block with quoins | Page 14 | 570 sq ft = 52.95 m² | 7.92 × 7.62 | 2.60 | 1/3 |
| HE-3 | One and a half storeys, side gable | Pages 16, 17 | 700 sq ft = 65.03 m² | 9.30 × 7.85 | 2.75 | 1.00 |
| HE-4 | One and a half storeys, semi pair or duplex, brick veneer | Page 21 | 700 sq ft per unit | 18.32 × 7.85 for a pair | 2.75 | 1.00 |
| WH-1 | One and a half storeys, side gable, centred or offset entry | Pages 5, 19 | 700 sq ft | 9.60 × 7.60 | 2.75 | 1.00 |
| WH-2 | One and a half storeys, narrow, side entry | Pages 5, 20 | 570 sq ft | 7.90 × 7.62 | 2.75 | 1.00 |

I read each stated floor area as the ground floor inside the walls, which is an inference. Walls are 0.24 thick. The inside areas are then 7.32 × 6.12 = 44.80, 7.44 × 7.14 = 53.12, 8.82 × 7.37 = 65.00, 9.12 × 7.12 = 64.93 and 7.42 × 7.14 = 52.98 m². For HE-4 each half has one 0.24 outer wall, 8.82 of room and half of a 0.20 party wall, so the pair is 2 × (0.24 + 8.82 + 0.10) = 18.32 wide.

These sizes agree with the mapped houses. The 40 plain four-sided St. Mary's outlines dated 1945 to 1949 have a median of 9.58 × 7.82, and smaller ones cluster near 8.0 × 7.7. E values are chosen so that a full 1.50 front window fits under the roof. The 1.00 slope is the roof kit's Victory slope and agrees with the Fir Street photograph. The 0.50 slope of HE-1 is chosen from the plan's lower one-storey description, and the hip uses the roof kit's ordinary 1 in 3.

Subtypes keep the same principal plan.

- HE-1 has a mirrored plan.
- HE-2 has a frame version with a 3.00 wide front gable projecting 0.60, from page 15. The width and projection are chosen.
- HE-3 has frame, block and corner-lot versions, and a brick veneer version of 720 sq ft, or 66.89 m², at 9.50 × 7.90 from page 18.
- HE-4 has a mirrored pair with one owner per half, and a duplex with two entries under one owner.
- WH-1 has centred and offset entries. WH-2 has left and right entries.

Mapped outlines and measured roofs always win over this table. The table supplies the arrangement and any dimension the map lacks. Choose the plan whose W and D together differ least from the front core, after filtering by recorded wall, roof and attachment evidence. When the two best differ by less than 0.30 in total, record both and mark the plan `inferred`.

### Fitting a mapped house

1. Take the front from the street in the address. On a corner lot use the dated photograph.
2. Find the front core. It is the largest rectangle that starts at the front wall and has the measured ridge above its middle. Accept W from 6.50 to 13.50 and D from 6.20 to 10.80. These chosen limits contain the 202 dated St. Mary's short sides from the tenth percentile, 7.41, to the ninetieth, 9.52.
3. Put any remaining outline behind or beside the core in extension volumes. If no measured roof exists, set the extension ridge 0.30 below the core's and use the main slope. The plan asks for a slightly lower ridge, and 0.30 is chosen. Do not step a mapped wall in to match new-building advice.
4. Set the floor 0.45 above the highest ground at the outline corners. This is three 0.15 risers. If E would be over 3.20, raise the floor by the difference, up to 0.90 above that ground. The plan's page 9 sets 0.90 as the limit for a new foundation.
5. Return a review record if E is outside 2.31 to 3.20 after that step, or if W or D is outside its range. Never stretch a wall, and never move a measured eave or ridge.

At the lower limit a 2.044 door, 0.10 of bearing and the 0.16 roof deck need 2.304, so 2.31 closes. The upper limit is chosen to keep the low-wall look.

### Upper half storey

The upper floor surface is 2.741 above the ground floor, the shell's default storey. Clear height at the ridge is E + slope × D / 2 − 0.16 − 2.741. Build a usable half storey when this is at least 2.50 and the strip with at least 1.90 of headroom is at least 2.40 wide. Both limits are chosen to allow a hall and a door. Otherwise the attic is storage reached by a hatch, and the house counts as one storey.

HE-3 gives 2.75 + 3.925 − 2.901 = 3.774 at the ridge. The 1.90 strip is 2 × (3.774 − 1.90) / 1.00 = 3.748 wide. Put knee walls where headroom is 1.20, which gives a room zone 2 × 2.574 = 5.148 deep. That is 5.148 / 7.37 = 0.70 of the ground-floor depth before stairs and closets, a reasonable match to the thesis ratio of 0.56 for finished area.

The upper slab stops at the inner face of the roof deck. It must never show at the eave or cross the plane of the roof.

### Entries

A steep roof extended over a full porch would drop too low. For an extension p beyond the front wall, clear height at the outer beam is E − 0.20 − slope × p, with a 0.20 deep beam. It must be at least 2.05. So p is the smaller of 0.30 and (E − 2.25) / slope, and never below 0. At E = 2.75 and slope 1.00, p is 0.30 and the clear height is 2.25. At the lower limit E = 2.31 it is 0.06 and the clear height is 2.05. This is why the shelter comes mainly from a recess, as in the Fir Street photograph.

Support three entry kinds. The share applies only when no photograph, plan or outline settles the kind.

| Kind | Shape | Share |
| --- | --- | --- |
| Recessed side | A notch 2.10 wide and 1.20 deep at one front corner, open to the front and the gable side, under the continuous roof | 50 |
| Recessed centre | The same notch centred in the front, open only to the front | 20 |
| Gablet | No notch. A small gable roof 1.80 wide projects 1.00 over the door, at the centre or one side | 30 |

All shares and sizes are chosen. The notch leaves 2.10 − 2 × 0.14 = 1.82 between posts and seats the door family's 0.9204 opening with 0.59 on each side. Its ceiling is flat at 2.54 or just below the roof deck, whichever is lower. The gablet uses the main slope, so its ridge rises 0.90 × slope above E and meets the main roof 0.90 behind the wall. It has no window and is not a dormer. Its beam clears E − 0.20, which is 2.11 at the lowest E. A one-storey hip or slope 0.50 house uses the same three kinds.

Use two 0.14 square posts, or trellis panels 0.60 wide on 0.09 square frames with 0.03 strips at 0.15 centres. Trellis is chosen for 40 of 100 undocumented entries, because both reference texts name it. For the corner notch one post stands at the free corner and the other against the end of the front wall.

`planPorch` owns the deck, steps and railing. The roof kit owns the roof plane and its extension. This item owns the notch, posts or trellis, beam trim and gablet trim. Ask the porch planner for a deck over the notch, or a deck 1.20 deep in front of a gablet, and one straight run of steps to the front. The [porch spec](porches-steps-and-stoops.md) rejects any deck point inside a building and `planPorch(record, terrain)` takes no deck request. So it must first gain a recessed form that accepts the notch outline as open ground. Until then this item's labelled fixture deck fills the notch.

### Openings

Use the [residential window family](residential-window-family.md)'s parts. It names no three-part window, so request a fixed centre 1.20 wide and two 0.60 sashes as one joined group, or ask its owner to add that form. The split is chosen. Keep at least 0.40 of wall between any two openings and at any corner.

- **Front window height.** The sill is 0.75 above the floor. Height is the smaller of 1.50 and E − 1.01, which leaves 0.10 of bearing under the 0.16 deck. At E = 2.31 it is 1.30, still a readable multi-pane sash.
- **Side entry.** The front wall left beside the notch is W − 2.10 wide. Place one of three arrangements in it. The first is a pair of 1.20 wide double-hung windows with equal gaps of (W − 4.50) / 3. The second is one 2.40 wide three-part window in the middle. The third is one picture window, 2.40 wide and at most 1.35 high. At W = 7.88 the pair has 1.127 gaps. At W = 6.50 it has 0.667.
- **Centre entry.** Each side is (W − 2.10) / 2 wide and takes one 1.20 window. At W = 6.50 the margins are 0.50.
- **Gable ends.** The ground floor has two 0.80 × 1.20 double-hung windows, centred D / 4 either side of the ridge line. On a gable side with the corner notch, omit the front one if it falls within 0.40 of the notch. The upper floor has one 1.00 × 1.20 six-over-six with its sill 0.60 above the upper floor. Where two-over-two sash is chosen, use a joined pair 1.60 wide. Each top corner must keep 0.15 to the roof deck. HE-3's pair corner has 3.774 − 0.80 − 1.80 = 1.174. A storage attic takes a 0.45 square louvred vent instead.
- **Rear.** Use one kitchen window 0.80 × 1.20 and one back door unless a survey shows others.
- **Door.** Request a wood door with upper lights from the door family. If it has no nine-light half-glazed style, use its four-panel wood style and record the missing style. An aluminium storm door follows the family's own rule.
- **Milk chute.** Put a 0.30 × 0.36 wood or metal door 0.90 above the outside grade beside a side or back door on 30 of 100 houses with a full basement. Size, height and share are chosen, and the evidence is from Ottawa. It opens to an empty 0.15 deep box, through no more than the outer wall.
- **Basement.** Use a hopper window with its well when the foundation shows at least 0.70. Houses recorded with a crawl space have a vent instead.

Never add a front dormer unless a dated photograph shows one. The plan's page 23 says a few exist. Put undocumented dormers nowhere.

### Walls, trim and chimney

The facade palettes choose the original wall. St. Mary's uses shingle, clapboard, block and batten at 35/30/20/15 and other places use clapboard, shingle and batten at 55/30/15. A recorded block, brick or hip-block house always keeps its wall. Pass the wall runs, the date and the evidence, and do not draw the material again here.

- **Block houses.** Add quoins at front corners from alternating 0.40 and 0.20 rock-faced block, each 0.20 high and projecting 0.015. The 0.40 × 0.20 module is from the plan's page 28 and the projection is chosen. Paint is allowed and never fills the joints flat.
- **Foundations.** A frame house shows block with a rock-faced finish on 50 of 100 houses, and smooth painted block otherwise. The share is chosen because the plan says some have it.
- **Trim.** Use 0.09 corner boards, 0.12 rake boards and 0.09 flat window casing. Nothing is carved. White, dark green and dark brown have shares 50/30/20, chosen from the plan's three named colours.
- **Roof.** Use the roof kit's asphalt shingles. When no colour is recorded, use its seeded greys and browns. A photographed red, green or black roof overrides them.
- **Chimney.** Request a 0.55 square brick stack behind the ridge at one third of W from the gable opposite the entry, with a thin projecting cap. The size and place are chosen from the photograph. If the roof kit cannot accept a size, use its 0.80 × 0.60 stack.

### Later changes

A change covers only its recorded or drawn part. It never edits the original plan underneath.

- **Re-siding.** Undocumented frame houses draw original walls, aluminium or vinyl at 30/28/42. The shares are chosen because the plan calls siding the most altered feature. Aluminium stands for work before 1980. Cover all four walls and wrap the corner boards. Leave the foundation, porch posts and gablet cheeks.
- **Windows.** Draw the front and gable sash as six-over-six, flat two-over-two, slider or vinyl casement at 30/25/15/30. All openings on one front use the same sash. The slider and casement keep the original hole unless evidence shows a new one. When the front arrangement is a picture window, only the gable windows use the draw.
- **Front arrangement.** Draw pair, three-part or picture at 40/30/30.
- **Awnings.** Give 40 of 100 houses a striped aluminium awning over each front ground-floor window. It projects 0.75 at 30 degrees, so the front edge drops 0.75 × tan 30° = 0.433. Mount it 0.10 above the window head, or just under the roof deck when that is lower. A 1.50 window then has its awning edge at 2.25 + 0.10 − 0.433 = 1.917 above the floor, which is 2.367 above the highest grade. Omit it where the clear height over a path is under 2.05. Fit a door awning only from a photograph, and mount it so that its edge clears 2.05. Stripes are 0.10 wide. All sizes and the share are chosen from the look of the Fir Street photograph.
- **Rear additions.** Build one only from an outline or dated photograph. Use board-and-batten when it is unclad and undocumented, because the plan names it especially for additions.

Mark drawn changes and evidenced changes differently in the plan's source field, so that later evidence can remove a drawn one.

### Repeatable choices

Draw with 32-bit FNV-1a over the UTF-8 text `victory|CITY|ID|1|FIELD`, divided by 4,294,967,296 and multiplied by 100. `ID` is the building outline ID, `1` is the recipe version and `FIELD` is `hand`, `entry`, `support`, `front`, `sash`, `reclad`, `awning`, `trim`, `foundation` or `chute`. Walk each list in the order printed above. For `entry` the order is recessed side, recessed centre, gablet. For `support` it is posts, trellis. A `hand` draw below 50 gives 1.

If adjacent houses match in plan, hand, entry, reclad and trim, move the higher ID to the next trim in the order white, green, brown, then white. Process pairs once in ascending ID and change only undocumented fields. Mirrored neighbours of one plan are correct and must not be forced apart in shape.

### Detail levels and cost

These limits cover only this item's trim, posts, trellis, awnings, quoins, gablet trim and chute. The shell, roof, windows, doors and porch keep their own.

| Level | Triangles | Draws | Content |
| --- | --- | --- | --- |
| L0 | 6,000 | 4 | Real trellis strips, awning ribs, quoin edges, separate boards |
| L1 | 1,500 | 2 | Trellis strips as flat bars, folded awning, bevel-free quoins |
| L2 | 300 | 1 | Correct silhouettes and stripe colours in one shared material |

Register each house with the [level of detail service](level-of-detail.md), which selects by projected size after the proof in check 7. It needs an L0 and a `proof` for every lower level. Give each house its own `batch` key, because houses that share a key all go to L0 together. This item owns the L2 geometry merged by page and shows only the houses whose selected level is L2. For cost planning only, use L0 to 40 m, L1 to 74 m and L2 to 250 m. A search centred on each dated St. Mary's register point found at most 11 houses within 40 m, 28 within 74 m and 202 within 250 m, counting the centre house. Use those maxima together as 11 L0, 17 L1 and 174 L2.

- Item triangles are 11 × 6,000 + 17 × 1,500 + 174 × 300 = 143,700.
- L2 must be batched by 256 m streamed page. At most nine pages meet the area, each with one opaque and one cut-out draw. Item draws are 11 × 4 + 17 × 2 + 9 × 2 = 96.
- With the shell and roof caps for one bay each, triangles are 143,700 + 11 × 44,000 + 17 × 11,000 + 174 × 2,600 = 1,267,100.
- Shell and roof draws are 11 × 24 + 17 × 12 + 9 × 6 = 522 when L2 is batched. With this item that is 618. Unbatched L2 alone would be 174 × 6 = 1,044 draws, so St. Mary's must not be switched on before those two owners batch by page.
- The phone ceiling is 1,200 calls, which leaves 1,200 − 618 = 582 for windows, doors, porches and everything else before shadows. A shadow pass is extra and must be measured.
- That is not proof that the street fits. At the busiest places measured for the [performance budget](performance-budget.md), a phone has only 241 calls and 684,837 triangles left, and a desktop 469 and 1,326,631. The phone could not take these totals there. St. Mary's is not loaded, so its own load has never been measured. Measure it without the houses before Milestone 4, then reduce the L0 and L1 distances if the sum passes a ceiling.

This item adds zero texture bytes. It uses the shared facade arrays, which cost 6.991 MB once in BC7 or ASTC 4×4, or 27.962 MB as RGBA8. Awning stripes and trellis are geometry and vertex colour. All costs are calculated, not measured.

## States and edge cases

- **Intact.** Revision 0 is the finished house, including its later changes. Weather and dirt come from their owners and never change shape.
- **Damage.** Each post, trellis panel, beam, awning, corner board, rake board, quoin, chute door and 1 m² cladding patch has a stable ID, its own transform and convex shapes. A missing cladding patch over re-siding shows the original wall below it, then sheathing if that is missing too. Losing one post leaves the roof standing. Losing both removes the porch beam's support. The shell spec names no event for that, so add a `supportLost(id, partIds)` call to the shell owner when that service is built. Until then the roof stays up and the probe reports the lost support.
- **Contacts.** Intact parts are fixed. They stop or deflect the moving body and do not move. An awning is the exception. A person or thrown object over 5 kg that lands on it at more than 2 m/s detaches it, both values chosen for thin aluminium. Physics then moves the awning and the body and exchanges momentum between them. This kit hides the attached copy in the same commit. Listen for the solver's `impact` event, which gives both handles, the part IDs and `closing` in metres per second. It carries no mass, so read that from the body's handle. The solver has already resolved the hit against a fixed awning when the event arrives. The awning therefore starts as a free body on the next step with the momentum taken from the event's `impulse`.
- **Loading.** Decode all required parts before publishing. If any fails, keep the previous building drawn and solid and report the address and part. Never show a notch without its roof or a roof without its walls.
- **Cancelled and late results.** Cancelling frees buffers and sends `cancelled` once. Discard a result with an old generation number.
- **Reload.** Rebuild from address and recipe, then apply the saved damage once. The damage model already saves the condition of every registered part, so it alone decides which parts are missing. This item saves only the building ID, recipe version and revision, and derives the absent list from the damage model. Use the feature host's `version`, `accepts`, `save()`, `ctx.saved` and `ctx.checkpoint()`. Keep rows for houses that are not loaded. Never write a fixture into the normal save.
- **Startup.** The feature host stops every feature when any `setup` throws or a `requires` entry is missing. Catch this item's own load errors, return a service with no houses and leave the old buildings in place. A later error in `update` releases this feature and those that depend on it, so its cleanup must restore the old buildings.
- **Semi pairs.** Each half has its own outline, owner, entry and damage. The smaller building ID owns the one 0.20 party wall. If only one half can be built, publish neither, because the shared roof would be cut open. Different siding on the halves is allowed and stops at the party line.
- **Duplex.** One outline has two entries and two unit records under one owner.
- **Extension higher than the core.** Keep the measured roof. Mark the core `altered` and do not force the lower ridge.
- **Steep lots.** The foundation follows the ground at the rear. Add no invented walkout door. A drop of over 2.00 between front and rear corners needs a photograph before a basement door is placed.
- **Conflicting evidence.** Keep both records and use the newest dated observation. The outline of 52 Lorne Crescent says 2004 while its neighbours are from the 1940s, so review it before publishing. All 233 register rows lack a style and year, so those empty fields prove nothing.
- **Replacement.** When a dated permit, outline or photograph shows that a Waterloo house is gone, release its record and publish the replacement from [student lodging houses](student-lodging-houses.md) in the same frame. A half-built state belongs to `renovation-and-construction-states`. A random draw must never demolish a house. St. Mary's houses cannot be replaced by variety or lodging rules at all.
- **Snow and rain.** The roof kit owns snow and gutters. It puts a trough on every free draining eave, so the entry edge has one too. Ask it to put the downspout at the gable corner away from the notch, never across the opening. If the trough is lost, water falls about 0.40 in front of the wall, onto the top steps.

## Interfaces

### Files and entry points

Put runtime code and tests in `src/things/house-victory-wartime/`. Put the Blender script, selector and check command in `tools/things/house-victory-wartime/`. Put exports in `public/assets/things/house-victory-wartime/`. Build every mesh from the script and export GLB on Ralph. Add a `thing.ts` with the ID `house-victory-wartime`. List only built items in `requires`, because the host refuses to start when a required ID is absent.

1. `planVictoryHouse(record, front, options)` returns an immutable plan or a list of field errors. The plan holds the code, subtype, hand, core and extension volumes, floor, E, slope, entry, openings, wall runs, later changes, seed, and a source with date for every field.
2. `victoryKit(plan)` returns the kit input for `planShell(record, terrain, kit)` in [building shell generator](building-shell-generator.md), volumes for `planRoof(record, volume, options)` in [roof kit](roof-kit.md), and requests for `planWindow`, `ExteriorDoors.bind` and `planPorch(record, terrain)`. The `planShell` exported today by `src/things/interior-shell-kit` is for rooms, so do not use it here.
3. `stageVictoryHouse(manifest, instance, state, signal)` returns a batch with publish, rollback, snapshot and dispose. It joins the shell's transaction, so the whole house appears in one frame.
4. `victoryHouse(id)` returns the committed snapshot or null. `applyVictoryState(id, revision, patch)` accepts only the next revision and asks for a snapshot otherwise. `onVictoryHouse(listener)` returns an unsubscribe function and sends ready, changed, failed, cancelled and removed with the ID, generation and revision.
5. `node tools/things/house-victory-wartime/house.mjs select --out DIR` writes the address list and review queue. `build --input FILE --out DIR` and `check --case N --out DIR` build and verify.

Use the asset pipeline's `readAsset`, `loadLevel`, `partsFor`, `shapesFor`, `socketsFor` and `costFor`. Give the export its `body` category. The pipeline counts each part as at least one draw, so merge attached trim by material and give each removable part an index range. Load a freed part's own mesh only when physics takes it. Register breakable parts through the damage model's `registerPart`.

`ExteriorDoors.bind(owner, revision, records, options)` exists and returns `ready` and `release`. It throws on a bad record or a revision that is not above the last one, starting at 1, so pass the house revision plus 1. It rejects `ready` when a model fails. Handle both, and pass `fixture: true` from the probe so its doors are not saved.

`registerPart` is a method of the damage model service. Each row needs `key`, `owner`, `kind`, `profile` and `source`. Use kind `fixture` with profile `wood` for posts, trellis, beams, boards and a wood chute door, and `metal` for awnings. Use kind `wall` with `wood`, `plastic`, `metal` or `masonry` for cladding, and `masonry` for quoins. An unknown profile only warns and becomes masonry, so test every name. The binding needs `handle`, `part`, `local`, `clear` and `project`.

Supply frontages, eave runs and free wall patches to holiday lights, painting and climbing, and return empty lists when those features are absent. Send the interior generator the volumes, openings, headroom surface and a programme. For a half storey the programme is living room, kitchen, bath and one bedroom below, with two bedrooms above. For one storey it is living room, kitchen, bath and two bedrooms. Rooms are visible through every clear window under the existing connected-interior rules.

### Address data

Read St. Mary's offline through `readDistricts(read, signal)`. At runtime use `property(registerId)`, `byAddress('Kitchener', address)` and `forBuilding(outlineId)`, and await the heritage service's `ready()` first. Before it loads, every lookup returns `{available:false}`, and `ready()` rejects after a failed load. In both cases publish nothing. Its `frontages` list is empty today, so this item's address file stores the front. Take Waterloo houses from `campus.json` and the city outline layer. Do not select by the `era` field in building classification. That export labels 2,391 of 2,392 records 1961 to 1980.

### Missing dependencies

At the time of writing `exterior-door-family` is built. The shell, roof, window, porch, facade, interior generator, art reference and student lodging items have specs only. `neighbourhood-variety-control`, `house-exterior-services` and `renovation-and-construction-states` are wishlist entries without a spec. Check again before starting.

- With no shell or roof service, Milestone 1 uses a local adapter with the same plan and labels it as a preview. It never replaces a mapped house in normal play.
- With no window or porch export, keep the current building at real addresses. In the fixture draw a labelled plain frame or an empty deck area. Draw a labelled closed door only if a door model fails.
- With no interior generator, put one labelled fixture room 4 m wide, 3 m deep and 2.55 m high behind the front windows. These are the window family's preview room sizes. It never appears at a real address.
- With no variety, lodging or renovation service, this item's own replacement function refuses every caller whose record lacks dated evidence.
- With no facade service, the fixture may use ordinary standard materials. Use #E3DAC5 clapboard, #C2C1AD asbestos shingle, #B5AA92 batten and #A6A297 block.
- With no streamed Kitchener page, write placement data and stage nothing. `insideWorld` in `src/geo.ts` also limits walking to about 1,300 m around (−21.24, 30.51), so the item that adds Kitchener must extend that boundary, terrain and collision together.

### Existing code

Keep [city homes](../../src/city-homes.ts), [city skin](../../src/city-skin.ts), [city roofs](../../src/city-roofs.ts), [buildings](../../src/buildings.ts), [skyline](../../src/city-skyline.ts), [aerial](../../src/aerial.ts) and [city windows](../../src/city-windows.ts), with their callers and tests. Delete nothing.

The game cannot hide one building today. [The Berlin house spec](house-berlin-vernacular-attic-gable.md) asks for a shared set of adopted building IDs. Use that set if it exists when this work starts, and otherwise add it here in the same form. Keep one shared set, because the capture harness makes a second `Architecture` for distant cameras. Change these places in one frame, restore every earlier value on rollback, and keep unadopted buildings' plans byte-identical.

- **Drawing.** Skip the ID in `Architecture.update` and release its copy from `live`. Attach the new house under `arch.group`. The rain cover test draws only the terrain, building and site groups that `src/main.ts` passes to `Atmosphere`, so a house elsewhere in the scene would shelter nothing. `CitySkyline` holds only buildings of 12 m or more, so none of these low houses needs a skip there.
- **Walls.** Remove the old owner's barriers from `physics.walls` and `physics.headers`. Setting `breached` is not enough. Only `Bounds.blocked` and `Bounds.adjust` in `src/physics.ts` test it. The physics solver's `liveWorld`, aiming, night light, sound and indoor navigation read the same grid without testing it, so thrown objects and light would still meet the old wall. Call the solver's `replaceWorld` for faces already in use.
- **Streaming.** `src/things/world-streaming/local.ts` rebuilds these barriers with `shells` whenever a page attaches, and again in `query`. Both must skip adopted IDs, or the old walls return with the page.
- **Flight.** `Aerial` builds its own scene from flight data. Skip the block there, add this kit's L2 to that scene and keep the painted shadow. Still consume the skipped block's `rnd()` calls, so no other building changes.
- **Notch.** `Plan.at` uses the mapped outline, so the notch still counts as building for grass, travel and residents. `Plan.floor` returns the terrain there because these blocks lack `visit`. The deck therefore needs its own height in `Physics.height`.

For the probe, copy the mask in `src/things/exterior-door-family/qa.ts`. It hides one mapped house's model and grass, filters its walls, lowers terrain, overrides `physics.height` and restores all of it.

## Coverage

Give every candidate exactly one result, with source and date. The results are documented, observed, inferred, other style, replaced or review.

### Waterloo

The current map has 71 homes on Hazel, Beech, Fir, Hickory West, State, Larch, Balsam and Hemlock Streets. I kept one-level side gables with a slope of at least 0.55, an outline of at most 110 m² and an eave no higher than 3.80. Six remain. E, slope and clear ridge height follow from the rules above.

| Block | Street | W × D | E | Slope | Ridge headroom | Start as |
| --- | --- | --- | --- | --- | --- | --- |
| 219963674 | 76 Hickory West | 7.88 × 8.62 | 2.836 | 0.715 | 3.015 | Inferred, named street |
| 219957245 | Hazel | 7.83 × 10.67 | 2.682 | 0.757 | 3.821 | Inferred, named street |
| 253517933 | Hazel | 7.70 × 9.07 | 2.672 | 0.750 | 3.171 | Inferred, named street |
| 253517934 | Hazel | 8.62 × 8.79 | 2.786 | 0.701 | 2.965 | Inferred, named street |
| 253515562 | State | 8.56 × 7.58 | 3.026 | 0.559 | 2.245 | Review, storage attic by rule |
| 253517943 | State | 7.09 × 9.04 | 2.985 | 0.681 | 3.164 | Review |

A named street is one the museum lists for these houses. State Street is listed only for terraces, so its two blocks need a photograph. Four of the six, all but the first two, lie outside the walkable circle although the game draws them. They can be published but cannot be used for a street-level check until the boundary moves.

Send these to review as well.

- 219960315 on Hickory has a steep front gable, 220676223 on State has an eave of 4.03, and 253517925 on Hazel may be an extended house.
- 638265192 at 147 Albert Street is called a Victory house in the 2006 heritage plan. Its mapped shape is 20.78 × 8.09 with a hipped end and two levels. The [porch spec](porches-steps-and-stoops.md) already expects two square posts and the main roof carried down. Obtain a photograph before choosing the form, and keep the measured roof.
- Fir Street has one mapped home, 220676225, which is two-storey and hipped, so it is another style. Check 20 and 22 Fir and the three photographed houses against current outlines. Mark each as replaced or add its missing outline through the map owner.
- Check 262 Hazel and 20, 30 and 32 Hickory in the same way.
- The Beech Street homes have no candidate by shape. Colonial Acres is outside the loaded map, and the museum page names it only for Colonial Revival. Review both with dated street photographs and the city outlines.

The same shape test without the street rule finds 20 steep side gables on the whole map, or 31 with front gables. The 14 other side gables stand on older streets such as Dawson, Roslin and Beverley. They need a photograph. Never infer this style from shape alone.

### Kitchener

St. Mary's has 233 register rows. Of these 221 are homes, made of 208 detached houses, 11 semi-detached halves, one semi-detached duplex and one duplex. The other 12 are ten parks and open spaces and two rows marked as potential additions. The rows link to 239 outlines, of which 221 are over 40 m². Most of the rest are sheds. Twelve rows have no outline.

Use the largest linked outline as the house. Of the 221 larger outlines, 202 are dated 1945 to 1949. Their median is 82.45 m², 10 percent are under 66.99 and 67 exceed the reference limit of 93 m², which suggests later additions. The outlines call 197 of them one level, so that field does not show half storeys. Use a photograph or measured height to choose between one and one and a half storeys, and never use the level field alone.

- The semi-detached halves are 47, 49, 50, 52, 103, 105 and 108 Lorne, 43 and 45 St. Clair, and 24 and 26 Seneca. The semi-detached duplex is 110 Lorne and the duplex is 100 Lorne.
- Outlines dated outside 1945 to 1949 go to review.
- With a photograph a house is `observed`. With only a matching outline and date it is `inferred`, because the district plan supports the style there.
- Put wartime houses elsewhere in Kitchener in the review queue until a photograph or dated plan supports them.

The kit adds no house without a mapped outline or dated evidence.

## Art direction

The Fir Street photograph is the main target. Keep the hard roof edge, plain pale wall, single dark notch and small chimney. The one-storey block hip is the second target.

Asbestos shingles have straight or gently wavy lower edges, visible nails and a dry chalky surface. Clapboard has thin shadows. Vinyl is slightly too smooth, with a seam every 3.66 m, a chosen common panel length. Awning paint fades on top and stays bright below. Bevel painted wood by 0.003 m. Keep dirt light, near the ground and under sills.

By night the porch notch is lit only by a real porch light or a real room. In rain the back wall of the notch stays dry while the steps in front darken. The weather layer tests cover straight up from each point and has no wind-driven rain, so do not promise a wet line on the wall.

Compare the material quality with the approved bay from `referenceFor(item, 'bay')` in the [art reference set](art-reference-set.md). If it is not approved, use the labelled calibration bench and report the comparison as pending. Before final approval obtain dated photographs of 76 Hickory West, one block hip, one Lorne semi pair and 59 Lorne Crescent.

## Milestones

```json
[
  {"title":"Steep-roofed house with a sheltered entry","goal":"Build the one-and-a-half-storey side gable from scripted Blender parts, with all three entry kinds, true wall openings and collision. Fit it to 76 Hickory Street West and to a private fixture lot through the shell and roof kits or their labelled adapters. Add the victoryProbe, the check command and, if absent, the adopted-building set."},
  {"title":"Finished house that breaks, loads and holds its look","goal":"Add windows, doors, porch, siding, trim, chimney, awnings and seeded variation. Add separate damage, atomic loading, saved state and three detail levels that look identical."},
  {"title":"All six St. Mary's plans and their later changes","goal":"Add the one-storey gable, block hip with quoins, brick and block versions, semi pair, duplex, re-siding and rear extensions, each with its own owners and boundaries."},
  {"title":"Wartime houses across both cities","goal":"Publish every supported address, finish the review queue, protect St. Mary's houses and unrelated buildings, and complete map coverage within the stated cost. Kitchener publication waits for its streamed pages, terrain and extended boundary."}
]
```

## Acceptance checks

### Common setup

No check has been run. All positions come from map, terrain and code data. Milestone 1 provides `check --case N --out DIR` and a private `victoryProbe` with reset, stage, ready, snapshot, plan, ray, sweep, observe, restore and dispose. Milestone 2 adds state, fault, hold, release and forceLevel. Milestone 4 adds address and audit. Register the probe with `registerCapture('house-victory-wartime', adapter)`, whose adapter methods are `prepare`, `ready`, `target`, `observe` and `dispose`.

Checks 1 to 5, 7, 8 and 9 are capture-harness cases with `device` `desktop`, `viewport` [1440, 900], `when` `2026-10-06T13:00:00-04:00`, `sky` `Clear`, `seed` 37 and `video` false. They wait for `game`, `fonts`, `terrain`, `pose` and `house-victory-wartime/ready`. That time is minute 780. A case cannot call the probe part way, so pass timed operations as ticks in `fixtures` and let `observe(tick)` apply them. `prepare(params, seed)` may be async, so load and decode every asset there. `observe` must be synchronous. It publishes the prepared batch and returns plain JSON. There are 60 ticks in a second. Positions are metres east and south, heights are elevations, and angles are radians.

**Lot H** is block 219963674 at 76 Hickory Street West. Its front wall runs from (787.28, −809.80) to (794.31, −813.35), with its midpoint at (790.80, −811.58). The outward normal is (0.4526, 0.8917) and the viewer's right is (0.8917, −0.4526). Corner grades are 6.911, 6.934, 6.766 and 6.706, so the floor is 6.934 + 0.45 = 7.384. The eave is 6.92 + 3.30 = 10.22 and the ridge is 13.30.

- **P-H, player view.** The pose is [794.42, −804.44, 0.4696, −0.08], 8 m from the front at grade 6.746. The chase camera should stand 4.85 m behind the player.
- **V-H, wide view.** A `fixed` camera at (786.46, 18, −789.19) has yaw −0.0909 and pitch 0.3123, looking at the house centre at height 9.50.
- **F-H, overhead view.** A `fixed` camera at (788.85, 60, −815.41) has yaw 0 and pitch π/2.

**Lot K** stands in for St. Mary's, because no Kitchener street is loaded. It is Waterloo lot 222365343 at 134 Iroquois Place, labelled as a fixture. Centre each front on (−239.85, 551.18), with outward normal (−0.585, 0.811) and right (0.811, 0.585). Front grades are 4.80 left and 4.75 right for a 9.30 wide house, and 4.86 and 4.74 for the 18.32 wide pair. By the floor rule the 9.30 house stands at 5.25 and the pair at 5.31. Fix the other single plans at 5.25 as a labelled fixture value, so that their heights compare.

- **P-K.** The pose is [−252.72, 569.02, −0.625, −0.08], 22 m from the front.
- **V-K.** A `fixed` camera at (−260, 27, 566) has yaw −0.8770 and pitch 0.5285.
- **F-K.** A `fixed` camera at (−236.34, 60, 546.31) has yaw 0 and pitch π/2.

By map data no building stands between these cameras and either front. Three trees may cover part of a view, which nobody has seen. One 11.7 m tall at (798.0, −810.0) is about 5.7 m right of H's centre and 4.7 in front. One 6.1 m tall at (794, −798) is about 3.3 m from the P-H sight line. One 12.6 m tall at (−254.88, 553.73) is about 2 m from the V-K line to the pair's left corner. The probe hides these three trees, residents and vehicles, lists what it hid in the report and restores them. After that, stop with a setup error if a ray from a camera to any front corner meets another object. Fixed cameras never move with the player.

Capture the original building at tick 0, stage at tick 60 and capture at tick 120. Run named operations from tick 300, one every 60 ticks, and capture 30 ticks after each. Restore the original at the end, and require that frame to match a control take at the same tick that staged nothing.

Checks 6 and 11 need reloads or failed files, so `house.mjs check` drives its own page and reuses `prime` and `settle` from the harness. Check 12 must not use `prime`, because it replaces `performance.now`.

1. **Milestone 1. Fitted house on Hickory.** Stage lot H with the entry set to recessed side and hand 1. P-H must show one plain front slope, a thin eave, no dormer and a dark notch at the right corner with one free post. V-H must show the front and left gable, and F-H one closed two-plane roof. Within 0.005 m require E = 10.22 − 7.384 = 2.836, slope 3.08 / 4.31 = 0.7146 and a ridge at 13.30. Upper headroom must be 13.30 − 0.16 − 7.384 − 2.741 = 3.015. The extension p must be 0.30, with clear height 2.836 − 0.20 − 0.7146 × 0.30 = 2.422 at the beam. Require no open edge, no duplicate coplanar face and no upper slab outside the roof.

2. **Milestone 1. Entry kinds and limits.** On lot K stage HE-3 at 9.30 × 7.85 as recessed side, recessed centre and gablet, first at hand 1 and then at −1. The ridge must be at 5.25 + 2.75 + 3.925 = 11.925. The beam must clear 2.25 for both recesses. The gablet ridge must be 0.90 above E and meet the main roof 0.90 behind the wall. Mirrored vertices must agree within 0.001 m. Then plan E = 2.31 at slope 1.00 and require p = 0.06, clear height 2.05 and window height 1.30. Requests at E = 2.30, E = 3.21, W = 6.49 and W = 13.51 must return named errors while the last valid house stays visible in P-K, V-K and F-K.

3. **Milestone 1. Openings and collision.** Use check 2's recessed side house, hand 1. The two front windows must have three equal gaps of (9.30 − 4.50) / 3 = 1.60. A ray through each opening's centre must pass the wall, and one 0.20 outside each opening must hit it. Doors arrive in Milestone 2, so close the 0.9204 × 2.044 door opening with a labelled fixed panel. Use the solver's static `ray` and `sweep`, which take no speed, and pass a filter for this house. At tick 300 sweep a capsule 1.74 high and 0.29 in radius from the front edge of the notch floor through the notch to the panel. It must pass between the posts and stop at the panel with at most 0.005 m of overlap. At tick 480 sweep it at the free post, which must stop it. Repeat both sweeps without the filter. A hit on an Iroquois Place wall then means the old building was not removed from the collision grid. Record both from P-K and from a fixed close camera 4 m in front of the notch. Test the notch from its open gable side as well.

4. **Milestone 2. Finished house.** Stage lot H with its own seeded plan. The rule computed in Node gives hand 1, gablet, posts, a front pair, casement sash, vinyl, no awning and white trim. Then stage a second plan with recessed side, trellis, three-part six-over-six window, original clapboard, green trim and an awning. In P-H and V-H the siding exposure, sash bars, trim and small chimney must read clearly, and the lit fixture room must be visible behind clear glass. A fixed close camera 4 m from the front must show trellis strips at 0.15 centres and the awning edge 0.433 below its mount. No awning edge over a path may be under 2.05. The gable window's top corners must keep at least 0.15 to the roof deck. Repeat the second plan with `sky` `Rain`. Sample the weather layer on the notch's back wall 0.50 and 1.50 m below the roof surface, with the wall's normal and part. Both must read `covered`. A deck or step point 0.60 beyond the eave must read `open` and be wetter than both. Points less than 0.35 below a roof read `open` in today's cover test, so do not sample there.

5. **Milestone 2. Variation.** Plan synthetic IDs 1 to 1,000 in city `Kitchener` with no evidence and before the neighbour rule. The planner must match these counts, which I computed with the stated hash. Hand 1 is 477. Entries are 508 side, 188 centre and 304 gablet. Supports are 565 posts and 435 trellis. Front windows are 403 pair, 296 three-part and 301 picture. Sashes are 345 six-over-six, 261 two-over-two, 143 slider and 251 casement. Walls are 280 original, 295 aluminium and 425 vinyl. Awnings are 387. Trim is 497 white, 313 green and 190 brown. Rock-faced foundations are 488 and chutes 284 before the wall and basement rules remove any. Reverse the input and require identical plans. Then stage IDs 1 to 8 one at a time on lot K and capture P-K, V-K and F-K. Set two identical neighbours and require only the higher ID's trim to change. A plan with a photographed trim must never change.

6. **Milestone 2. Damage, loading and saving.** On lot K stage check 4's second plan at revision 0. From 5 s, one second apart, remove one trellis panel, one awning and one cladding patch as revisions 1 to 3. P-K, V-K and a close camera must show only those losses. Drop a 10 kg sphere of 0.15 radius on an intact awning so that its `impact` event reports `closing` of 3 m/s. The awning must detach on the next physics step, both bodies must move, and no attached copy may remain. Repeat with 1 kg at 3 m/s and require the awning to hold. Send revision 5 in place of the next one and require a request for a snapshot. Fixtures never enter the normal save. So the check command must write the damage model's rows and this item's row to its own scratch store, reload the page, stage the same fixture and pass both back. Require the same missing IDs once each, all read from the damage model, and an unchanged normal save. Next hold the trim file, cancel, stage a replacement and release the late file. Require one cancelled event, one ready event and one house. Fail each required file in turn and require the last good house in every view, ray and draw count. Make this item's own setup load fail and require the rest of the game to run.

7. **Milestone 2. Detail levels.** On lot H take one capture with L0 forced and one with each lower level forced, at the same tick. Use fixed cameras 30, 74, 160 and 250 m from the front midpoint, along the normal and 45 degrees to each side, 1.7 m above local ground and aimed at the ridge. Split the 12 positions into two cases, because a case holds at most eight cameras. By map data none is inside a building and all are inside the world boundary. From 74 m outward seven mapped buildings cross the sight lines. Hide 729397106, 729397108, 219960299, 438272567, 438272569, 627465175 and 219957279, and any tree in the way, in both frames. Test the trellis with awning plan and the seeded plan, at minute 780 and again with `when` `2026-10-06T22:00:00-04:00`. Every pixel may differ by at most 2 of 255 in any sRGB channel and the outline masks must be identical. Item costs must stay within 6,000, 1,500 and 300 triangles and 4, 2 and 1 draws. A level that fails must not be selected at that size.

8. **Milestone 3. Six plans.** On lot K stage HE-1, HE-2, HE-3, HE-4, WH-1 and WH-2 one after another. P-K, V-K and F-K must show a low side gable, a hip, three steep gables of different width and entry, and one long pair. Inside ground areas must be 44.80, 53.12, 65.00, 65.00 per half, 64.93 and 52.98 m² within 0.05. HE-1 must rise 0.50 × 3.30 = 1.65. HE-2 must rise 3.81 / 3 = 1.27, with a ridge 7.92 − 7.62 = 0.30 long. Its front corners must show quoins 0.20 high that alternate 0.40 and 0.20 and project 0.015. Repeat HE-2 as frame with its front gable, HE-3 as block and brick, and HE-4 as a duplex. None may show a dormer.

9. **Milestone 3. Pairs and later changes.** Stage HE-4 as two owners. V-K must show one unbroken roof, two entries and one party wall 0.20 thick. Give the halves clapboard and vinyl and require the change exactly on the party line. Reject one half's plan and require the original building, not half a roof. Then stage HE-3 with a rear extension 5.49 wide and 4.88 deep, from the 18 × 16 ft case on page 22. It reaches 12.73 behind the front, 0.62 past the old outline, where the ground is 2.88 to 2.81. Its rear foundation must meet that ground without a gap. Its ridge must be 0.30 below the main ridge, and its roof must join without a hole in F-K. P-K must keep the original front. Remove one vinyl patch and require the original shingle behind it, then remove that and require sheathing. The two walls must never flicker or share a plane.

10. **Milestone 4. Addresses and protection.** Run `select` twice from clean folders and require identical bytes. On today's data it must report 71 homes on the eight Waterloo streets, the six candidates above, 233 St. Mary's rows, 221 residential rows and 12 rows without an outline. It must list 11 semi-detached rows, 110 Lorne and 100 Lorne separately. 220676225 must be another style, and 147 Albert and 52 Lorne must be in review until dated evidence arrives. Every candidate must have one result, and the results must add up to the candidate count. The variety and lodging rules do not exist yet. Call this item's own replacement function for a St. Mary's house, once labelled as each of those callers, and require a named refusal. Repeat through each real service when it is built. Mark one Waterloo candidate as replaced in a scratch copy and require one published replacement, no old copy and every other plan unchanged.

11. **Milestone 4. Real streets.** In normal play at lot H, wait for `ready`, then capture P-H, V-H and F-H at 2, 3 and 4 s. Compare the shape, entry side and openings with the dated photograph. Repeat at 219957245 on Hazel with the pose `walk.go(1100.66, -592.67, 2.0246, -0.08)`, which needs `?qa` in the address, 8 m from its front, and a wide camera at (1115.78, 14, −584.47) aimed at (1088.68, 6, −586.83). A mapped tree at (1097.70, −592.90) stands in front of that player view, so judge the right half of this front from the wide camera. Walk a page boundary away and back three times and require one ready house with the same design each time. A player cannot fly at a chosen height, because a trip sets its own height of at least 370 m. So put a `fixed` harness camera 60 m above each of the four unreachable candidates and require one roof each, with no old copy and no gap. Then make one ordinary trip from lot H to the Hazel pose and require the same roofs in the flight scene. When Kitchener pages are loaded, repeat the player, wide and overhead views at 59 Lorne Crescent, near (3930.59, 3624.40), at a block hip and at 47 and 49 Lorne. Until then the Kitchener part is blocked and cannot pass from the fixture.

12. **Milestone 4. Performance.** On Ralph, build a private scene with 11 L0, 17 L1 and 174 L2 houses at the relative positions of the densest St. Mary's area. Use the P-K camera angle at its centre, a wide view and the overhead view. The item may use at most 143,700 triangles and 96 draws in the main pass, and twice each with one shadow pass. Shell, roof and item together may use at most 1,267,100 triangles and 618 draws in the main pass. Render 300 warm-up frames and 1,200 measured frames with and without this item, alternating the order three times. It may add at most 1.5 ms to the median frame and 2.5 ms at the 95th percentile. Both limits are chosen, because no baseline has been measured. The whole frame must also meet the [performance budget](performance-budget.md) ceilings for laptop and phone. Require zero new texture bytes from this item. Then walk past lot H at 1.4 m/s for 60 s in the normal view and record every frame over 33.3 ms with its cause.

## Out of scope

- Terraces such as Maple and State Courts belong to a row-house item. Low 1950s houses with deep eaves belong to `house-postwar-bungalow`.
- Student rooms, locks, licences and purpose-built replacements belong to `student-lodging-houses`.
- Deck, steps and railings belong to `porches-steps-and-stoops`. Main roof planes, dormers, gutters and snow belong to `roof-kit`.
- Room layouts and furniture belong to the interior generators.
- Meters, vents, wires, house numbers and porch lights belong to `house-exterior-services`.
- Detached garages, driveways, fences and gardens belong to their own items.
- Demolition and building work belong to `renovation-and-construction-states`. Falling debris and fire belong to physics.
- Street-wide control of repeats belongs to `neighbourhood-variety-control`, which may not change evidence, shape or heritage protection.
