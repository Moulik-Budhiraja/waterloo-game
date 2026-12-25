# Berlin Vernacular and Attic Gable houses, around 1890 to 1915

## Summary

This kit builds the brick houses that Kitchener put up while it was still called Berlin. It covers two related forms. The Attic Gable house has three decorated gables facing the street, with the highest one set back up the roof. The Berlin Vernacular house has one wide front gable, usually over a full-width verandah. The kit owns their massing, the three-gable roof, the wood trim, the decorative gable shingles, the attic lights and the choice of addresses. It asks the existing kits for walls, roof covering, brick, windows, doors and porches. The heritage register and plans document 58 such properties, 49 of them coded in the Civic Centre district alone.

## References

All pages were read on or before 23 December 2026. Page numbers are PDF pages, with the printed page in brackets.

1. [Civic Centre Neighbourhood Heritage Conservation District Plan](https://www.kitchener.ca/media/5bojvng0/dsd_plan_heritage_plan_civic_centre.pdf), August 2007. This is the main reference.
   - Page 18 (2.4) names both forms and has photographs of each. It describes “traces of decorative Queen Anne elements in the wood trim, gables, eaves and fascias” and an Attic Gable roof line that is “highly articulated and decorative”. Take the massing, proportions and trim from these photographs.
   - Page 22 (2.6) says there are more than a dozen examples. Page 135 (8.9) counts thirty-nine with several gable planes facing the street. It places the top gable over the attic centre, “recessed far beyond the lower gables”, and describes scalloped and other special-edge cedar shingles.
   - Page 137 puts gutters on low eaves and none on gable slopes. Page 138 records later metal and vinyl soffits. Page 139 (8.13) gives buff and Milton red brick with header courses. Page 142 gives stone foundations and limestone sills and lintels. Page 144 (8.18) gives gable clapboard of 4 to 6 inches. Page 148 (8.22) shows that porches run full width or cover only the entrance. Page 150 (8.24) describes the arched front window and leaded transoms.
   - Pages 187 to 191 are the building survey, where “AG” means Attic Gable and “KV” means Kitchener Vernacular.
2. [Victoria Park Area Heritage Conservation District Plan](https://www.kitchener.ca/media/boumhgdy/dsd_plan_heritage_plan_victoria_park.pdf), May 1996. I read its text and did not view its drawings.
   - Page 18 (11) describes 25 Heins Avenue as Decorative Berlin Vernacular, with a shingled gable, an attic window, an ornate trellis at the peak and elaborate eaves brackets.
   - Page 19 (12) describes 26 Schneider Avenue as the plain form, usually one and a half storeys, in red or buff brick with a full-width verandah. It says the style “predominates in the Victoria Park Area”.
   - Pages 29 to 33 (22 to 26) cover peak scrollwork, scalloped shingles, large fascias, boxed eave returns and simple robust chimneys. Page 54 (47) gives doors with a glazed upper half. Page 60 (53) gives dark green, browns and maroons, usually one colour and at most two.
3. [Cultural Heritage Landscape data sheets, Appendix 6](https://www.kitchener.ca/media/dvxhqmnm/dsd_plan_chl_study_appendix_6_chl_data_sheets.pdf). Page 56 describes attic gabled brick houses with porches in Central Frederick, mostly from the 1910s and 1920s. Page 58 describes brick houses of two to two and a half storeys with wood trim in Mount Hope-Breithaupt, from the 1890s to 1920. Take the extent of the two areas.
4. [Azure on 27 Roy Street](https://www.azuremagazine.com/spaces/kitchener-apartments-missing-middle/). It calls the house Berlin Vernacular, dates it to 1912 and describes old cedar gable shingles painted a faded red close to the brick. Take the tone-on-tone finish.
5. [156 Benton Street](https://www.rfbdevelopment.com/156-benton). The owner's page dates it to 1895 and shows decorative brickwork, a stained-glass picture window and ornamental woodwork. Register row 1431 says 1900, so keep both dates.
6. [Cedar wall manual](http://www.cedarbureau.org/cms-assets/documents/140619-259977.wallmanual-nov2013.pdf), November 2013, and [product catalogue 017](https://www.cedarbureau.org/cms-assets/documents/CSSB-product-catalogue-017.pdf). Decorative shingles are 5 inches wide, or 0.127 m, in fish-scale, diamond, octagonal, half-cove and other cuts. Five butts of a 16 inch shingle stack to 2 inches, so each is 10.16 mm thick. The largest single-course exposure is 7 inches, or 0.178 m.
7. The city's heritage register, already imported in [the district data](../../public/assets/things/kitchener-heritage-districts/0.json) and retrieved on 19 December 2026. Take addresses, style codes, years and linked outlines.

The photographs on page 18 of the Civic Centre plan were measured on an enlarged crop. The Attic Gable's front gable had a half span of 287 pixels and a rise of 277, a slope of 0.97. Its top gable measured 0.89 and 0.96, and its third gable 1.0. The projecting bay took 435 of 870 pixels of wall, or 0.50. The Berlin Vernacular gable measured 0.96. These are perspective photographs, so treat each ratio as accurate to about 10 percent.

## Player experience

Walking up Ellen Street West, the player should recognise the older part of Kitchener before reading a sign. Gables step up and back above the trees. The lower gables come forward to the street while the top one sits deep in the roof, with a small fan-shaped window under its peak. Closer in, rows of rounded shingles cast small shadows, dark painted boards edge each slope and scroll brackets hold up the overhanging corners. Two neighbours share a form but differ in brick, side, shingle pattern and trim.

A good result has real depth. Moving sideways makes the top gable slide behind the front ones. Brick meets wood at a clear frieze line, the valleys close cleanly and lit rooms show through actual glass.

A bad result draws three triangles on one flat wall, sets the top gable flush with the front, pastes a shingle picture on the gable or adds a turret. It is also wrong to repeat one house down a street or to turn every old house in Kitchener into this style.

## Behaviour and numbers

### Common frame

Look at the house from the street. The x axis runs from 0 at the left wall to W at the right wall. The z axis runs back from the front wall of the bay. Heights y are above the ground floor. All dimensions are metres. A `hand` value of −1 mirrors x, because both hands occur. W is the outside brick width of the main volume, taken from the matched outline after wings are removed.

Use a roof pitch p of 0.96, rise over run, for every street gable. It is the measured value of the Berlin Vernacular gable and lies inside the Attic Gable range of 0.89 to 1.0. A dated measurement for one address overrides it.

### Heights

| Part | Value | Source |
| --- | --- | --- |
| Ground storey, floor to floor | 3.15 | Chosen for the tall ground windows in the photographs |
| Upper storey, floor to eave | 2.90 | Chosen to sit slightly below the ground storey |
| Two-storey eave | 3.15 + 2.90 = 6.05 | Follows from the two rows above |
| One and a half storey eave | 3.15 + 1.20 = 4.35 | Chosen to leave a usable room inside the gable |
| Ground floor above highest front grade | 0.72 | Chosen as a 0.57 porch deck plus a 0.15 threshold step |

Attics count as the half storey. A register or survey storey count selects between the first two eave heights. Measured eave and ridge heights replace them when they agree with the outline.

### Attic Gable roof

This item defines the three-gable roof that [roof-kit](roof-kit.md) leaves to it. Let s be the bay projection. Use the notch in the outline when there is one of 0.30 to 3.00 m. Otherwise use s = 1.20, chosen to match the shadowed step in the photograph. The recessed front wall stands at z = s. The roof is the upper envelope of these volumes.

1. **Main roof.** A front-to-back ridge runs at x = 0.50W, 0.48W above the eave. A front slope of the same pitch rises from the recessed wall at z = s.
2. **Upper gable.** The front slope stops at a vertical gable wall at z = s + 0.30W. The foot of that wall is 0.96 × 0.30W = 0.288W above the eave. It spans x from 0.30W to 0.70W and is 0.96 × 0.20W = 0.192W high. Its peak meets the main ridge, because 0.288W + 0.192W = 0.48W, and its slopes lie in the main side slopes. Its roof overhangs forward by 0.35, trimmed where it meets the front slope and hips.
3. **Bay gable.** The bay spans x from 0.50W to W with its wall at z = 0. Its ridge is at x = 0.75W, 0.24W above the eave. Its outer slope lies in the main side slope. Its inner valley runs from (0.50W, s) to (0.75W, s + 0.25W), where the ridge ends on the main hip. That point is 0.05W in front of the upper gable wall.
4. **Third gable.** It is centred on x = 0.25W, with a half width of 0.12W and its face flush with the wall at z = s. It rises 0.1152W and its ridge dies into the front slope at z = s + 0.12W.

The three foot widths come from the measured photograph. The 0.30W setback is chosen so that the upper gable clears the bay ridge and its peak stays on the main ridge.

At W = 9.00 this gives a main ridge 4.32 above the eave, or 10.37 above the floor. The bay ridge is 2.16 above the eave. The upper gable wall is 2.70 behind the recessed wall, with its foot at 2.592, a half width of 1.80 and a height of 1.728. The third gable has a half width of 1.08 and rises 1.037.

The upper overhang needs 0.20W + 0.35 ≤ 0.25W, so W must be at least 7.00. Accept W from 7.00 to 13.00. The upper limit is chosen because the ridge is then 6.24 above the eave, about the height of the walls. Give any wider part of an outline to a side wing with a lower ridge. The formula also closes at s = 0, where the bay is only a wall gable. I checked the height envelope numerically at W = 7, 9 and 13, and at W = 9 with s = 0. The only vertical step behind the front walls was the upper gable wall, at 0.30W behind s.

### Berlin Vernacular roof

Use one rectangle with a single full-width gable facing the street. Accept W from 6.50 to 10.00, which contains all 13 register examples at 7.36 to 9.74. The ridge is 0.48W above the eave, or 3.79 at W = 7.90. Allow three observed options, which are the one and a half storey eave, one or two smaller side gables and a side-gabled main roof as at 156 Benton Street. Add a side gable only from evidence.

Finish the gable foot with a horizontal skirt across the full front. Box the eaves back across the front by 0.10W at each end, as measured in the photograph.

### Wood trim

Let k be the smaller of 1 and W/9. Multiply the trim and attic-light sizes below by k, so that narrow gables do not crowd. Do not scale shingles, clapboards, the four-light window or structural clearances. All sizes are chosen from the proportions of the photographs, because neither plan gives dimensions.

| Part | Size at k = 1 | Rule |
| --- | --- | --- |
| Bargeboard | 0.25 deep, 0.035 thick | Follows each street gable slope, with a 0.06 crown moulding |
| Gable overhang | 0.35 | Boxed soffit, with no gutter on the slope |
| Frieze | 0.30 high, 0.03 thick | Between brick and the gable foot on every street face |
| Skirt | 0.30 projection, 0.20 fall | Shingled strip over the frieze, on the bay and full-width gables |
| Eave return | 0.10W long, 0.35 deep, 0.30 high | Full-width gable, and half that length on the bay gable |
| Scroll bracket | 0.45 out, 0.60 high, 0.09 thick | Under a cutaway corner or at a frieze end |
| Drop pendant | 0.09 diameter, 0.22 long | Turned, below a scroll bracket |
| Peak ornament | 0.70 wide, 0.67 high | Scrollwork, trellis or a sunburst, 0.03 thick |

The peak ornament follows the slopes for 0.35 × 0.96 = 0.336 of its height. The remaining 0.334 is a central turned drop. Cut the scrollwork through the wood so that light passes.

A cutaway corner chamfers both exposed corners of the brick bay by 0.60 at 45 degrees while the gable above stays square. Fill each triangular gap below the soffit with one scroll bracket, a pendant, a square lattice panel with 0.10 openings and two curved braces with pierced leaves. The remaining flat front must hold the bay window and 0.15 of brick on each side. That needs 0.50W ≥ 2.40 + 1.20 + 0.30, so W ≥ 7.80. Use square corners below that width.

### Gable cladding

Define these finishes here. The `shingle` finish in [facade-material-palettes](facade-material-palettes.md) is asbestos cement and must not stand in for cedar.

- Cedar shingles are 0.127 wide and 0.01016 thick at the butt, with a 0.003 gap. Use an exposure of 0.14, chosen below the 0.178 maximum. Offset alternate courses by half a shingle.
- Cuts are square, fish-scale, diamond and octagonal. Rounded and pointed butts are real edges in the near level.
- Clapboard has a 0.127 exposure, the middle of the plan's 4 to 6 inches, and a 0.012 butt.
- A banded gable uses three courses of one decorative cut between square shingles, repeated every six courses.

When an address has no evidence, draw fish-scale 35, square shingle 25, clapboard 25 and banded 15 out of 100. These weights are chosen because the plan calls scalloped cuts frequent but its photographs also show plain boards. All three gables on one house use the same cladding. Add vinyl or aluminium only when an address record shows it.

The total street gable area of the Attic Gable form is 0.96 × (0.25² + 0.20² + 0.12²) × W² = 0.112224W². At W = 9 that is 9.09 m². One shingle shows 0.127 × 0.14 = 0.01778 m², so about 511 shingles cover it before openings are cut. The largest single gable, at W = 10, has 24.0 m² and about 1,350 shingles.

### Openings

Use [residential-window-family](residential-window-family.md) for all ordinary windows and [exterior-door-family](exterior-door-family.md) for doors. A fitted opening from [per-house-facade-fitting](per-house-facade-fitting.md) always wins over these defaults.

| Opening | Default |
| --- | --- |
| Bay, ground floor | Bay window 2.40 × 1.50, sill 0.65, projection 0.346, centred at x = 0.75W, with transoms |
| Bay, upper floor | Two sashes 0.90 × 1.50, centres 0.55 either side of x = 0.75W, sill 0.75 |
| Recess, ground floor | Door centred at x = 0.36W, upper half glazed, with a leaded transom |
| Recess, upper floor | One sash 0.70 × 1.50 centred at x = 0.25W, sill 0.75 |
| Upper gable | Semicircular fan light, radius 0.45k, sill 0.35k above the foot, four radial panes |
| Bay gable | Two square lights 0.55k, centres 0.40k either side of the ridge, sill 0.45k, crossed bars |
| Full-width gable | One four-light window 1.05 × 0.80, sill 0.60 above the eave |
| Full-width front, upper, two storeys | Two pairs, each 1.50 × 1.50, centred at 0.27W and 0.73W, sill 0.75 |
| Full-width gable, one and a half storeys | One pair 1.50 × 1.50 centred on the ridge, sill 0.25 above the eave. It replaces the two pairs and the four-light window |
| Full-width front, ground | Arched picture window 1.60 × 1.70 centred at 0.68W, sill 0.65, door centred at 0.25W |

At W = 9 the fan light's centre is 1.378 below the peak, which is 1.378 / √(1 + 0.96²) = 0.994 from each slope. After its 0.45 radius and the 0.25 bargeboard, 0.294 of cladding remains. At W = 7 k is 0.778, the same distance is 0.773 and 0.229 remains. Each square light's top outer corner at W = 9 is 0.369 from the slope, leaving 0.119 beside the bargeboard. Its casing is 0.09k, so it fits at both widths.

The four-light window's top outer corner is 0.525 from the centre and 1.40 above the eave. At W = 6.50 the slope there is (3.12 − 1.40) / 0.96 = 1.79 from the centre, so it fits at every accepted width.

A one and a half storey house has only 1.20 of wall above its upper floor, so two pairs of 1.50 windows would cut the eave, frieze and skirt. The single pair clears the 0.20 skirt by 0.05. Its top outer corner is 0.75 from the centre and 1.75 above the eave. At W = 6.50 the slope there is (3.12 − 1.75) / 0.96 = 1.43 from the centre, so it fits.

Brick arches rise 0.10 above a 1.00 window as the window family defines. Give decorated houses a projecting hood of two header rings, 0.24 high and 0.04 proud. Use 0.12 limestone sills and lintels where an opening has a square head. These masonry sizes are chosen to follow the 0.075 brick course.

The upper recess opening is a window by default. Turn it into a balcony door only when the porch owner returns a walkable second deck and guard. Never draw a door that opens onto air.

### Porch request

[Porches and stoops](porches-steps-and-stoops.md) owns the porch and has no code yet. This kit sends the front frame, floor, door, face width, trim colour and preferred form.

- An Attic Gable house requests an entry porch on the recess, 2.40 wide and 1.80 deep. Those are the porch owner's largest entry sizes. At W = 7.00 the recess is 3.50 wide, or 3.20 after the owner's 0.15 margins, so it fits.
- A Berlin Vernacular house requests a verandah as wide as the free wall, up to the owner's 9.00 limit, and 2.10 deep. It has brick piers, tapered wood columns and a shingled handrail.
- A two-storey form is requested only from evidence.

The porch spec's `planPorch(record, terrain)` describes no input for a form, a trim colour, a depth or a separate step at the door. It draws its own form and one of four paints, and it puts the deck at the door sill. This kit therefore needs four optional record fields from that item, `form`, `depth`, `trim` and `deckBelowFloor`. Until it accepts them, use the porch it returns, list the difference in the review report and do not count its paint in the two-colour rule.

With the porch deck at −0.15, the upper sill is at 3.15 + 0.75 = 3.90. A porch roof whose highest contact is below 3.75 leaves at least 0.15 of flashing. The owner's steepest covered form starts about 2.52 above its deck and rises 2.10 / 3 = 0.70, so it reaches about 3.07 and fits. Reject a taller porch roof and request a lower pitch.

### Brick, roof and colour

Draw 40 buff and 60 red out of 100, as the facade palette assigns to this family, unless the register or a photograph names the colour. Buff is #C49C62 and red is #994F39. Use common bond with a header course after five stretcher courses, on 0.24 walls. Foundations are coursed rubble stone to the porch deck line.

Use the roof kit's grey, brown and black shingles, because page 133 of the Civic Centre plan says these best copy the original cedar roof. Place one brick stack of 0.80 × 0.60 on the main side slope at the opposite hand from the bay, 0.60 of the depth back. Its cap foot is 0.90 above the highest roof contact.

Draw the trim colour from dark green #2F4034, brown #4A3328 and maroon #5B2A2A with weights 35, 35 and 30. The weights and hex values are chosen from the plan's named colours. A second colour appears on 25 of 100 houses and only on shingles. It is cream #E8E1CF or a red 12 percent darker than the brick. Sash is cream or the trim colour. Never use more than two paint colours on one house.

Make every draw with 32-bit FNV-1a over the UTF-8 text `berlin|CITY|ID|1|FIELD`, divided by 4,294,967,296 and multiplied by 100. `ID` is the register ID, or the outline ID for a house without a register row. `1` is the recipe version. `FIELD` is `hand`, `brick`, `cladding`, `trim` or `second`. Walk each weighted list in the order printed here. A `hand` draw below 50 gives 1, otherwise −1, and a `second` draw below 25 gives a second colour. Do not include array order, so that adding an address never repaints another.

If two adjacent addresses match in hand, brick, cladding and trim colour, move the higher ID to the next trim colour in the list green, brown, maroon, then green again. If its trim is documented, move its cladding to the next kind instead. Process pairs in ascending ID. Do not draw again with a longer key, because FNV-1a hardly changes when only the last character does. Change only undocumented fields.

### Detail levels and cost

The table covers only parts this item adds. Shell, roof, windows, doors and porch keep their own limits.

| Level | Triangles | Draws | Content |
| --- | --- | --- | --- |
| L0 | 40,000 | 6 | Each shingle edge, cut scrollwork and real bars |
| L1 | 10,000 | 3 | Course strips with shaped lower edges, simplified scrolls |
| L2 | 2,000 | 2 | Correct gable planes, trim depth and normal-mapped cladding |

An L0 shingle face and its exposed edges take about 20 triangles, built into one strip per course. The largest gable needs 1,350 × 20 = 27,000, leaving 13,000 for trim. These budgets are chosen to hold that case.

Give the export the asset pipeline's `body` category, whose limits are 48,000, 16,000 and 4,000 triangles, 24, 12 and 6 draws and 2,048 pixel textures. The `section` category allows only 32,000 triangles at L0. A manifest needs exactly three levels, and part IDs use lower case letters, digits and single hyphens. The pipeline counts each part as at least one draw, so dozens of removable trim parts cannot be separate meshes within 6 draws. Merge the attached trim into one mesh per material, give each removable part its own index range, and leave out the range when that part is missing. Load a freed part's own mesh only when physics takes it.

The existing `level-of-detail` service does not use fixed distances. It picks a level from the house's projected size in pixels, a pixel limit for each level and a `proof` function. It returns to L0 when the parts of one batch disagree. Register each house as its own batch, and set each limit from the largest size that passes check 8.

For cost planning only, assume L0 to 74 m, L1 to 160 m and L2 to 250 m. A search of player positions every 4 m found at most 9 documented address points within 74 m, 17 within 160 m and 30 within 250 m. These maxima are in different places, so together they give a safe envelope of 9 houses at L0, 8 at L1 and 13 at L2. That is 9 × 40,000 + 8 × 10,000 + 13 × 2,000 = 466,000 triangles and 9 × 6 + 8 × 3 + 13 × 2 = 104 draws. One shadow pass doubles both, to 932,000 triangles and 208 draws. The envelope covers only documented houses. Observed and inferred houses can add more, so `select` must repeat the search with every published house and print the new totals.

Add one colour texture and one normal and height texture for painted cedar, each 1,024 square. In BC7 or ASTC 4×4 with mipmaps they take 2 × 1.398 = 2.796 MB in total. The RGBA8 fallback takes 11.185 MB. All houses share them. The shared material set adds 6.991 MB once. These are calculated sizes, and nothing has been measured in the game. The pipeline's `loadLevel` has no KTX2 decoder, so keep these two textures out of the GLB and load them through this item's own finish.

## States and edge cases

- **Intact state.** Revision 0 is the complete house. Paint wear, wetness and snow come from their owners as finish data and never change the shape.
- **Trim damage.** Each bargeboard, bracket, pendant, peak ornament, lattice panel, attic pane and 1 m² cladding patch has a stable ID, its own transform and a convex shape or box set. Removing a patch shows board sheathing. Removing a pane leaves an open hole. Removing the bay's wall supports is resolved by the shell owner, which sends the resulting absences for the gable above.
- **Contacts.** Intact trim is fixed. It blocks the moving body and does not move itself. When destruction frees a part, physics owns its motion and this kit hides the attached copy in the same commit. Give wood 450 kg/m³, chosen for old pine, so a scroll bracket's mass is its exported volume times 450.
- **Partial loading.** Decode every required part before publishing. If trim, a roof plane, a window or a door fails, keep the previous house drawn and solid. Report the item, address and missing part. Never publish a bare gable.
- **Cancelled and late results.** A cancelled request frees its buffers and emits cancelled once. A result with an old generation number is discarded.
- **Restart and reload.** Recreate the design from the address and recipe version, then apply the saved damage patch once. No random state is saved. The Thing's `save()` returns, for each damaged house, its ID, recipe version, revision and sorted absent part IDs, and `accepts` checks them. Call `ctx.checkpoint()` after each committed patch. The host passes the data back as `ctx.saved`. Keep saved rows for houses that are not loaded, and never save the fixture's rows into a normal game.
- **Startup.** The feature host stops every feature and the map when one `setup` fails. This item's `setup` must catch its own load errors, record them, return a service with no houses and never throw. An error in `update` releases this feature and those that require it, so catch errors per house there too.
- **Unsuitable outline.** If W is outside the accepted range after wings are removed, if the bay notch exceeds 3.00 m or if the front cannot be resolved, return a review record and keep the current building. Never stretch the roof.
- **Corner lots.** Use the address frontage for the three gables. The heritage service's `frontages` always returns an empty list today, so take the frontage from the street in the address and a dated photograph, and store it in this item's address file. Trim the second street face with the frieze, bargeboard and any observed side gable. 154 Queen Street North is described with two facades.
- **Conflicting records.** Keep both values and use the newest dated observation. The outlines of 27 Roy Street and of 28 and 30 Lancaster Street East say one storey, so send their heights to review.
- **Wrong outline.** Row 1924 is registered as 56 Ellen Street West and 239 Victoria Street North. Its only linked outline, 2009042, is a one-storey commercial building at 239 Victoria Street North. Never replace that building. Send the row to review until the house's own outline is found.
- **Attached or altered buildings.** Rear additions stay plain wings. Do not decorate a modern addition.
- **Interiors.** Attic rooms appear through the attic lights. The upper gable wall and the front slope are real surfaces, so an interior must not cross them. If no room is ready, use the shell's prepared-room fallback and never opaque paint.
- **Snow and water.** Valleys are drainage edges for the roof kit. Put gutters on the side eaves only and downspouts at rear corners. Never cross a brace or window with a downspout.

## Interfaces

### Files and entry points

Put runtime code and tests in `src/things/house-berlin-vernacular-attic-gable/`. Put the Blender script, address selector and check command in `tools/things/house-berlin-vernacular-attic-gable/`. Put exports in `public/assets/things/house-berlin-vernacular-attic-gable/`. Build every mesh from the script and export GLB on Ralph. Add a `thing.ts` whose `id` is `house-berlin-vernacular-attic-gable`, because the feature host finds Things through that file. List only built items in `requires`. The host refuses to start the whole game when a required ID is absent, and `ctx.get(id)` throws for an ID that is not listed.

In code today are `asset-pipeline`, `material-library`, `exterior-door-family`, `level-of-detail`, `building-classification`, `placement-data`, `world-streaming`, `capture-harness`, `kitchener-heritage-districts`, `physics-and-ragdoll`, `damage-model` and `save-state`. Only specs exist for `roof-kit`, `building-shell-generator`, `residential-window-family`, `porches-steps-and-stoops`, `facade-material-palettes`, `per-house-facade-fitting`, `art-reference-set` and `building-destruction-layers`. Check for each of those again when building starts.

1. `planBerlinHouse(record, front, options)` returns an immutable plan or a list of field errors. The plan contains form, hand, W, s, heights, volumes, roof facets, openings, trim runs, finishes, porch request, seed and a source with date for each field.
2. `berlinKit(plan)` returns the kit input for `planShell(record, terrain, kit)` in [building-shell-generator](building-shell-generator.md), the volumes for `planRoof(record, volume, options)` and the requests for `planWindow`, `ExteriorDoors.bind` and `planPorch`. Of these only `ExteriorDoors.bind` exists. The `planShell` already exported by `src/things/interior-shell-kit` is a different function for rooms, so do not import it here.
3. `stageBerlinHouse(manifest, instance, state, signal)` returns a batch with publish, rollback, snapshot and dispose. It joins the shell's transaction, so the whole house appears in one frame.
4. `berlinHouse(id)` returns the committed snapshot or null. `applyBerlinState(id, revision, patch)` accepts only the next revision. `onBerlinHouse(listener)` returns an unsubscribe function and sends ready, changed, failed, cancelled and removed with ID, generation and revision.
5. `node tools/things/house-berlin-vernacular-attic-gable/house.mjs select --out DIR` writes the address list and review queue. The `build --input FILE --out DIR` and `check --case N --out DIR` commands build and verify.

Use the asset pipeline's `readAsset`, `loadLevel`, `partsFor`, `shapesFor`, `socketsFor` and `costFor`. Register paint and cedar with `registerFinish(id, parent, overrides)`. It throws on a repeated ID and returns an unregister function, so register once and call that function on disposal. Bind brick with `openFacades`, `resolveFacade` and `bindFacade` once the facade palette item has built them.

`ExteriorDoors.bind(owner, revision, records, options)` returns `{ready, release}`. It throws at once for an empty or bad record, a revision that does not rise or an opening another owner holds, and it rejects `ready` when a model fails to load. Handle both paths, and pass `{fixture: true}` only in the private fixture.

Register breakable trim through the damage model's `registerPart`. Supply `frontages`, trim attachment runs and free facade patches to holiday lights, painting and climbing. Return empty lists when those features are absent.

### Address data

Read the register offline through `readDistricts(read, signal)`. At runtime use `property(registerId)`, `byAddress('Kitchener', address)` and `forBuilding(outlineId)` from the existing heritage service. Await its `ready()` first, because before that every query returns `{available: false}`. `property` returns null for an unknown ID and the other two return arrays.

Take footprints offline from the city outline files `Building_Outlines*.gz` in `tools/things/kitchener-heritage-districts/`. [Building-classification](building-classification.md) cannot supply them today. Its export has 2,392 records with only one east of x = 2,000 m and none near Ellen Street, and its service offers `get(id)` and `inArea(key)` for loaded pages but no list of a whole city. When it covers Kitchener, use its IDs, but do not select by its era field. The current export labels 2,391 of its records 1961 to 1980.

### Missing dependencies

- With no shell or roof service, Milestone 1 uses a local adapter with the same plan and exports. It is a labelled preview and never replaces a mapped house.
- With no window or porch export, keep the current building at real addresses. In the fixture, draw a labelled plain frame or an empty porch reservation. The door family is built, so use it, and draw a labelled closed door only when its model fails to load in the fixture.
- With no facade service, use the hex values above on ordinary standard materials in the fixture only.
- With no streamed Kitchener page, write the placement data and stage nothing. Pages alone are not enough. `insideWorld` in `src/geo.ts` is a circle of 1,300 m around (−21.24, 30.51), and `walk.go` throws outside it. Ellen Street is about 4,750 m from that centre. The item that brings in Kitchener must extend this boundary, its terrain and its walls together.

### Existing code

Keep [city homes](../../src/city-homes.ts), [city skin](../../src/city-skin.ts), [city roofs](../../src/city-roofs.ts), [buildings](../../src/buildings.ts), [skyline](../../src/city-skyline.ts), [aerial](../../src/aerial.ts) and [city windows](../../src/city-windows.ts), with their callers and tests. Delete nothing. Unadopted buildings must stay byte-identical in their plans.

The game has no way to hide one building today, so Milestone 1 adds a set of adopted building IDs that these owners read. On publication, suppress every old copy in the same frame, and restore all of them on rollback.

- **Close drawing.** `Architecture.update` in `src/buildings.ts` draws every layout within 440 m. Skip adopted IDs there and release any copy already in its `live` map.
- **Colliders.** Wall barriers in `src/physics.ts` carry `owner` and `breached`. Set `breached` to true on the adopted owner's barriers, remember the earlier values and put those back on rollback.
- **Skyline.** `CitySkyline` leaves out city buildings lower than 12 m. The fixture building is 5.72 m, so it has no skyline copy. Add the skip for taller adopted buildings.
- **Aerial.** `Aerial` draws every block in its flight data. Skip adopted IDs there and draw this kit's L2 volume in its place during flight, or the house would be a gap from the air.

Search these users of the old drawing before changing it. In `src/` they are `graphics.ts`, `main.ts`, `city-facades.ts`, `city-portico.ts`, `city-residence.ts`, `city-store-walls.ts`, `city-lester-front.ts`, `city-albert-towers.ts` and `city-icon.ts`. Among Things they are `flight.ts` in `sky-and-atmosphere` and in `time-of-day-lighting`, and `rig.ts` in `surface-weather-layer`. The world tools are `city-map`, `city-profiles`, `city-verify`, `city-skyline-check`, `city-access`, `city-address`, `city-courts` and `city-pitch`. The tests are `city*.test.mjs`, `household*.mjs` and `west-houses.test.mjs`. All keep working because the set is empty until a house is published.

## Coverage

### Documented houses

Use this fixed evidence set, with 58 register rows and 62 linked outlines. A query of the imported register for STYLE equal to AG or KV returned 36 and 13 rows, 49 in total, with 56 different outlines. All 49 are brick except 21 Ellen Street West, which is stucco. Their years run from 1895 to 1920, and 47 of the 49 fall between 1890 and 1915. Keep the two later houses because the plan codes their style.

- **Attic Gable, 36 rows.** 350, 1730, 1733, 1822, 1825, 1841, 1851, 1903, 1907, 1908, 1911 to 1929 inclusive, 1951 to 1955 inclusive, 1969 and 1971.
- **Berlin or Kitchener Vernacular, 13 rows.** 212, 213, 252, 320, 1788, 1814, 1818, 1831, 1891, 1901, 1933, 1935 and 1936.
- **Named in other register rows, 6 rows.** 204 at 23 Richmond, 556 at 6 Gordon, 886 at 265 Frederick, 1262 at 58 Louisa, 1431 at 156 Benton and 1712 at 86 Victoria South. Rows 886, 1262 and 1712 have no linked outline.
- **Drawn in the Victoria Park plan, 2 rows.** 504 at 25 Heins and 679 at 26 Schneider.
- **Named by the Azure article, 1 row.** 1758 at 27 Roy. The register calls it Vernacular from 1895 and the article says 1912, so keep both dates.

The outline count is 56 + 3 + 2 + 1 = 62. When a row has several outlines, use the largest linked one as the house and leave the others alone. Rows 1814, 1912, 1913, 1916, 1922, 1953 and 1969 also link a shed, garage or other small outline. Row 1924 is the exception, because its only outline is the wrong building. At most 54 rows can therefore be published until its own outline is found. The plan text counts 39 houses with several gables while the register codes 36. Report that difference and do not invent three addresses.

Taking the largest linked outline of each row, the coded Attic Gable outlines have a short side of 7.43 to 16.45 m, with a median of 9.49. The Vernacular outlines run from 7.36 to 9.74 m, with a median of 8.63. These rectangles can include porches and additions, so they are starting widths and not proof of wall width.

### Review and exclusion

Send row 1710, a row house at 10 Arthur Place, and row 1723, an industrial building at 72 Victoria South, to review. Neither has a linked outline. Send row 1924 there for its wrong outline. Leave 654, 1909 and 1910 with [the Italianate and Queen Anne kit](../wishlist/buildings-generic.json), although their notes mention attic gables.

### Other old streets

Victoria Park has 199 houses with an outline year from 1890 to 1915, a linked outline, no recorded style and a present use of house. Without the filter on use the count is 229. The plan says this style predominates there but does not say which houses have it. Central Frederick and Mount Hope-Breithaupt have area descriptions and few coded rows.

For each such house, take a street photograph or dated survey first. Assign this kit when a brick front shows either the three-gable arrangement or a decorated full-width front gable, and no evidence points to another style. Where nobody can see the front, mark it `inferred` and use the plain Berlin Vernacular form only if all of these hold.

- The house is inside Victoria Park, where the plan supports the style.
- Its year is 1890 to 1915 and its outline has one or two storeys.
- Its W is 6.50 to 10.00 and its mapped roof has a street-facing gable.

Never infer the Attic Gable form. Later evidence replaces an inferred assignment without changing neighbours. Outside Victoria Park, an unseen house goes to the review queue. The final list gives every candidate exactly one result of documented, observed, inferred, other style or review.

Include both cities in the search. Waterloo houses of this kind need the same photographic evidence, since the reviewed plans cover only Kitchener. The kit adds no building that has no mapped outline.

## Art direction

The Attic Gable photograph on page 18 of the Civic Centre plan is the main visual target. The large lower gable leads, the small third gable answers it and the top gable sits back in shade. Trim is dark and heavy against pale brick. The Berlin Vernacular photograph is calmer, with one broad pale gable, deep eave returns and a shaded verandah.

Give wood soft 0.003 m edges, visible board joints and a slight paint thickness. Shingles vary in tone by up to 4 percent and in lower edge by up to 0.003 m, both chosen to look hand-laid but well kept. Paint is worn most at sills, bargeboard feet and pendants. Avoid gingerbread on every edge. Each house gets one main ornament at its peak and one bracket type.

At night, attic lights are dark unless a real room behind them is lit. Rain darkens bare wood and brick, and leaves paint with only a slight sheen.

Compare the material quality with the approved bay from `referenceFor(item, 'bay')` in the art reference set. If it is not approved, use the asset pipeline's labelled calibration bench and report the comparison as pending.

Use these four build references. They are 34 Mansion Street for the ordinary Attic Gable, 33 Mansion Street for braces, 25 Heins Avenue for the decorated single gable and 26 Schneider Avenue for the plain one. Obtain a current street photograph of each before final approval, because the reviewed plan photographs are not all captioned by address.

## Milestones

```json
[
  {"title":"Massing and the three-gable roof","goal":"Build the brick volumes, both roof forms and their openings from scripted Blender assets, and show either form in a private fixture through the shell and roof kits or their labelled adapters. Add the berlinProbe, the check command and the adopted-building set that hides one old building in every place that draws or blocks with it."},
  {"title":"Complete decorated house","goal":"Add gable cladding, trim, attic lights, windows, doors, porch requests, seeded finishes, separate damageable parts, atomic loading and detail levels that look identical."},
  {"title":"Berlin houses across both cities","goal":"Publish the documented addresses, review every other old-street candidate, protect unrelated buildings and complete map coverage within the stated cost. The address list and review queue can be finished now. Publishing at real addresses waits for the item that extends the world boundary and streams Kitchener pages."}
]
```

## Acceptance checks

### Common setup

Milestone 1 provides `check --case N --out DIR` and a private `berlinProbe` with reset, stage, ready, snapshot, plan, ray, sweep, observe, restore and dispose. Milestone 2 adds state, fault, hold, release and forceLevel. Milestone 3 adds address and audit. None of these exists today. Register the probe with `registerCapture('house-berlin-vernacular-attic-gable', adapter)` from `src/things/capture-harness/thing.ts`, which exists. Its adapter methods are `prepare(params, seed)`, `ready(name)`, `target(name)`, `observe(tick)` and `dispose()`.

Checks 1 to 5 and 8 run as cases of the capture harness in `tools/things/capture-harness/run.mjs`. Give each case `device` `desktop`, `viewport` [1440, 900], `pose` [−252.72, 569.02, −0.625, −0.08], `when` `2026-10-06T13:00:00-04:00`, `sky` `Clear`, `seed` 37, `video` false, and `wait` with `game`, `fonts`, `terrain`, `pose` and `house-berlin-vernacular-attic-gable/ready`. The harness rejects a `when` that ends in Z. It sets the date, minute 13 × 60 = 780, the random seed and `/conditions` itself. Positions are metres east and south, and angles are radians.

A case accepts only keys, mouse, touch, look and wheel as inputs, so it cannot call the probe part way. Pass the timed operations as a list of tick and operation in `fixtures`. `prepare` loads every asset the list needs, and `observe(tick)` applies each operation at its tick, before that tick is drawn. There are 60 ticks in a second.

The harness stops on any page reload, failed request or gap of 90 seconds in progress. Checks 6 and 7 need a reload or a failed file, so `house.mjs check` drives its own Playwright page for them. Reuse `prime` and `settle` from `src/things/capture-harness/browser.mjs` so that date, sky, seed and pose are the same. Check 12 must not use `prime`, because `prime` replaces `performance.now`.

No Kitchener street is loaded in the inspected game. Checks 1 to 8 therefore put a labelled fixture on Waterloo lot 222365343, at 134 Iroquois Place, with only that building suppressed. Its front edge has its midpoint at (−239.85, 551.18). Its outward normal is (−0.585, 0.811) and its rightward direction from the street is (0.811, 0.585). Put the bay front on this edge, centred on the midpoint. At W = 9.00, x = 0 is at (−243.50, 548.55) and x = W is at (−236.20, 553.82). Use a depth of 12.00 m and a floor at 5.52 m, which is the highest front grade of 4.80, at x = 0, plus 0.72. The ground is 4.78 at the midpoint and 4.75 at x = W. The two-storey eave is then 5.52 + 6.05 = 11.57 m and the Attic Gable ridge is 11.57 + 4.32 = 15.89 m.

Use three views. P has the game's own 55 degree vertical field. The harness gives every fixed camera 56 degrees.

- **P, the player view,** is a `player` camera, 22 m from the front edge.
- **V, the wide view,** is a `fixed` camera at (−260, 27, 566) in east, height and south, with yaw −0.8770 and pitch 0.5285.
- **F, the overhead view,** is a `fixed` camera at (−236.34, 60, 546.31), above the middle of the house, with yaw 0 and pitch π/2. North is up, and one metre is about 17 pixels at the eave.

Running the game's `Chase` code offline puts P's eye at (−255.55, 5.71, 572.94), 4.85 m behind the player. It looks up 11.05 degrees and sees from 16.4 degrees below level to 38.6 above. The ridge and the wall feet both fall inside that range. The player's body hides a strip about 2.8 m wide in the middle of the front, so judge the door in V or a close camera. The player stands on Iroquois Place at a ground height of 4.72, the spot is clear by collision data, and no other building or mapped tree crosses the sight lines of P or V. Parked cars were not checked. The checker must stop with a setup error if a ray from P or V to the front meets anything before the fixture. The recording cameras never move with the player's aim.

Take every camera at each still. Capture the original building at tick 0. Stage the case at tick 60 and capture at tick 120. Run the named operations from tick 300, one every 60 ticks, and capture 30 ticks after each. Save the frames outside source. Residents, vehicles and clouds move during a take, so the probe hides residents and vehicles in all frames. Compare images only between two takes at the same tick. After the last operation restore the original building, and require the frame to match a control take that staged nothing.

1. **Milestone 1. Three-gable shape.** Stage the Attic Gable form with W = 9.00, s = 1.20, hand 1, buff brick and grey roof. P must show three separate gables, with the top one behind the others. V must show the front slope between them, and F one closed roof. From the exported planes require these values within 0.002 m. The main ridge is 4.32 above the eave. The bay ridge is 2.16. The upper wall is at z = 1.20 + 2.70 = 3.90 with its foot at 2.592 and height 1.728. The third gable rises 1.037. The bay ridge ends at z = 1.20 + 2.25 = 3.45, which is 0.45 in front of the upper wall. Require no open edge and no coplanar duplicate face.

2. **Milestone 1. Size limits and hand.** Stage W values 7.00, 9.00 and 13.00, first at hand 1 and then at hand −1, one every 60 ticks. Main ridges must rise 3.36, 4.32 and 6.24 above the eave. At W = 7.00 the overhang half width is 1.40 + 0.35 = 1.75, exactly 0.25W. Mirrored vertices must match within 0.001 m. Repeat W = 9.00 with s = 0 and require a closed roof. Request 6.99 and 13.01 and require a named width error while the last valid view remains.

3. **Milestone 1. Single gable form.** Stage W = 7.90 with two storeys. P and V must show one full-width gable rising 0.48 × 7.90 = 3.792 above the 6.05 eave. Switch to one and a half storeys and require the ridge at 4.35 + 3.792 = 8.142 above the floor. The two upper pairs and the four-light window must be gone, replaced by one 1.50 × 1.50 pair with its sill at 4.35 + 0.25 = 4.60. Send rays through the centre of every opening. Each must cross the wall with no brick face, and a ray 0.20 m outside each frame must hit brick or gable backing. Sweep a capsule 1.74 m high and 0.29 m in radius against the closed front at 2 m/s for 2 s. It must stop outside the wall with no more than 0.005 m of overlap, and the wall must not move.

4. **Milestone 2. Decoration and openings.** Stage check 1's house with fish-scale shingles, brown trim, cutaway corners and an entry porch. In P the shingle rows, dark bargeboards, fan light and bay lights must be readable. Add a close recording camera 4 m in front of the bay gable's centre and level with it, and confirm rounded butts, crossed bars and shadowed soffits. Before openings, the generated cladding region must measure 0.112224 × 81 = 9.090 m² within 0.02 m². Shingle pitch must be 0.130 m, made of 0.127 plus a 0.003 gap, and course exposure 0.140 m, each within 0.001 m. The fan light must keep 0.294 m to the bargeboard within 0.005 m. No bracket, downspout or porch roof may cross a window. Repeat at W = 7.79 and 7.80 and require square corners in the first and cutaway corners in the second.

5. **Milestone 2. Variation.** Plan 1,000 synthetic register IDs, 1 to 1,000, in city `Kitchener`, with no documented finishes, before the neighbour rule. The draw rule run in Node gives these exact counts, and the planner must match them. Brick is 383 buff and 617 red. Cladding is 371 fish-scale, 259 square, 240 clapboard and 130 banded. Trim is 332 green, 368 brown and 300 maroon. A second colour appears on 243, and each hand on 500. No house may have more than two paint colours. Reverse the input order and require identical plans for each ID. Then stage the full-width form in dark green with cream shingles and capture P and V. Mark IDs 58 and 59 as neighbours in the planner. Both draw hand 1, red brick, fish-scale and green trim, so 59 must become brown and nothing else may change.

6. **Milestone 2. Damage and contact.** Stage check 4 at revision 0. At 5 s send revision 1, which removes one scroll bracket. At 6 s revision 2 removes the fan-light pane. At 7 s revision 3 removes one 1 m² cladding patch. P and a close camera must show only those parts missing, with sheathing behind the patch. A ray must pass the empty fan light but still hit its frame. A swept 0.10 m sphere must hit an intact bracket and pass through the removed one's space. The struck intact bracket must not move. Send revision 5 and require rejection with a request for a snapshot. Then take the value returned by the Thing's `save()`, reload the page, pass that value to the probe's restore and require the same absent IDs once each at revision 3. Also require that the game's own save holds no fixture row. Give `accepts` a row with an unknown part ID and require it to be refused.

7. **Milestone 2. Loading and failure.** Hold the trim file, cancel the request, then stage a clean replacement. Release the first file after the replacement is ready. Require one cancelled event, one ready event and one house. Next fail the trim, window and door files one at a time. After each failure P, V, ray hits and draw counts must equal the last good house. Tell the probe to treat the shell, roof, window, door, porch and facade services as absent, one at a time, and require the fixture fallback named under Interfaces. Do not remove an entry from `requires` or a Thing from the build, because the host would then refuse to start the game. Make this item's own setup load fail and require the map and every other feature to keep running with no Berlin houses. Dispose twice and require one removed event and no remaining item-owned geometry or textures.

8. **Milestone 2. Detail levels.** Make two takes with the same case and compare them at the same tick, one with L0 forced and one with each reduced level forced in turn. Use fixed cameras 30, 74, 160 and 250 m from the front midpoint, along the front normal and at 45 degrees to each side, 1.7 m above the local ground and aimed at the bay ridge. That is 12 positions, so split them into two cases, because a case holds at most 8 cameras. By map data none of the 12 is inside a building. Hide unrelated objects that block the house in both frames of a pair. Repeat for both forms, both brick colours, Clear at minute 780 and a lit night with `when` `2026-10-06T22:00:00-04:00`, which is minute 1,320. Every pixel may differ by at most 2 of 255 in any sRGB channel, including shadows, and the house outline masks must be identical. Any visible change fails. Item-owned costs must stay within 40,000, 10,000 and 2,000 triangles and 6, 3 and 2 draws. The service selects by projected pixels, so record the house's projected size at each distance and set each level's pixel limit to the largest size that passed. A level that fails at a size must not be selected at that size or larger.

9. **Milestone 3. Address data.** Run `select` twice from clean folders and require identical bytes. Require 36 AG rows, 13 KV rows and 58 documented rows in all, with 62 different linked outlines. Rows 886, 1262 and 1712 must be in review for a missing outline, leaving 55 rows with outlines. Row 1924 must also be in review for a wrong outline, leaving at most 54 that can be published. Rows 654, 1710, 1723, 1909 and 1910 must not be published as this kit. Remove one KV row in a scratch copy and require 57 documented rows with every other design unchanged. No inferred row may use the Attic Gable form.

10. **Milestone 3. Real street.** This check cannot be set up today. The harness rejects a pose outside `insideWorld`, and no Kitchener page exists. It stays blocked until the world boundary, terrain and pages reach Ellen Street, and it cannot pass from the fixture. Then load the streamed page containing 42 Ellen Street West, near (4,495.99, 1,497.96) m. Put the player on the public sidewalk opposite the front, 18 to 24 m away, facing it at pitch −0.08, and save the exact pose. At 0 s capture the player view. At 1 s capture a wide camera 60 m back and 30 m high, aimed at the bay ridge. At 2 s capture from 55 m above the ground over the middle of the house, looking straight down with north up. Compare gable arrangement, hand, brick, porch and window positions with the saved dated photograph. Repeat at 25 Heins, 26 Schneider and corner address 154 Queen North. Each must have one owner, no old skyline or aerial copy and supported ground contact. A missing page blocks only the houses on it, and the report names them.

11. **Milestone 3. Coverage and protection.** The offline audit can run now. The page crossing is blocked like check 10. Audit all candidates in both cities from the outline files. Each must have exactly one result of documented, observed, inferred, other style or review, with its source. Published outlines plus review plus other style must equal the candidate count. Compare the plans of all unadopted buildings before and after and require zero changes. Cross a streaming page boundary away from and back to 42 Ellen Street West three times and require one ready house each time, with the same design. Capture the player and wide views before and after the third return.

12. **Milestone 3. Performance.** On Ralph, use the same browser and size with `?qa`, outside the capture harness. First stage the 30-house envelope of 9 L0, 8 L1 and 13 L2 in the fixture area, beside an otherwise equal scene with this item's parts hidden. Require no more than 466,000 item triangles and 104 item draws in the main pass, and no more than 932,000 and 208 including one shadow pass. Record the hidden scene first as the baseline. Call `walk.render()` directly for 300 warm-up frames, then 1,200 measured frames for each scene, alternating their order three times. Time each call with `performance.now()`, and finish the graphics work before stopping the timer. Do not use `walk.info().ms`, which is a rounded rolling average and does not update while the game is frozen. The item may add at most 1.5 ms to median frame time and 2.5 ms to the 95th percentile. Both limits are chosen, and no baseline has been measured. Added texture memory must be at most 2.80 MB compressed or 11.19 MB as RGBA8. Then unfreeze the game, walk past the staged houses at 1.4 m/s for 60 s in the player view, and repeat past the real houses once check 10 is unblocked. Record any frame over 33.3 ms with its cause.

## Out of scope

- Towers, turrets, wraparound verandahs and full Queen Anne or Italianate houses belong to `house-victorian-italianate-queen-anne`.
- Plain worker houses and rows belong to `house-factory-worker-houses`. Square hipped houses belong to `house-edwardian-foursquare`.
- Porch structure, furniture and steps belong to `porches-steps-and-stoops`.
- Room layouts belong to the interior generators. This kit supplies only the volumes, openings and attic boundaries.
- Meters, vents, wires and address numbers belong to `house-exterior-services`.
- Collapse, fire and debris motion belong to destruction and physics.
- Individual landmark interiors, heritage permits and modern additions need their own records.
