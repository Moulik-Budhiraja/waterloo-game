# Plaques, dedications and donor walls

## Summary

Give the University of Waterloo campus the small lettered objects that say who built it, who paid for it and who is remembered there. Build cast bronze dedication plaques, cut cornerstones, four donor walls, memorial bench and tree plaques, and the number line of constants in the north stairwell of the Mathematics & Computer Building (MC). Every letter is raised from the metal or cut into the surface, so it catches light and shadow and never floats in front of the object.

The MC stairwell comes first because it is real, well documented and already half built. The game shows 19 of the 26 real plaques as flat printed labels, spaces the line's ticks too closely, hangs the line about 0.12 m off the wall and hangs each floor number in an open passage. This item corrects the wording, puts the line and the numbers on walls and turns the labels into metal plates.

Where a real plaque and its wording are published, the game uses them. Where a location, a size or a donor list is not published, this spec says so and gives a chosen value. All donor names and all private memorial wording are invented.

## References

All pages were read on 24 December 2026 unless a photograph date is given. Web search was refused during this research because its budget was used up, so the sources are known pages that I fetched directly.

**MC stairway constants**

- [Stairway constants series](https://www.justinxu.me/blog/series/stairway-constants), Justin Xu's April 2026 repost of mathNEWS articles from January 2020 to March 2024. Take the 26 plaques, their titles and printed digits, the black painted line with hundredth ticks, the pink leaders and pink numbers from 0 to 7 in halves, the 148 steps, and a tick spacing of about 22 cm at floor 3.
- [Part 1](https://www.justinxu.me/blog/post/stairway-constants-1) places the first plaques. [The people behind the line](https://www.justinxu.me/blog/post/stairway-people) says an outside company made the plaques and a painter drew the line by hand. [The Shallit plaque](https://www.justinxu.me/blog/post/stairway-constants-shallit) was added later and looks newer.

**Photographs of real campus plaques**

- [University of Waterloo Founders plaque](https://commons.wikimedia.org/wiki/File:Waterloo_ontario_uw_founders.jpg), 14 February 2006, CC BY-SA 3.0. Take the dark leather-textured field, polished raised border and serif letters, four name columns, and the plaque set into a recess in board-formed concrete with round tie holes.
- [Haldimand Tract land acknowledgement plaque](https://commons.wikimedia.org/wiki/File:UWaterlooLandPlaque.jpg), 30 September 2018, CC BY-SA 4.0. Take the raised sans letters, the narrow border, the hard shadow each letter throws and the flush fit on red brick.
- [University 50th anniversary panel](https://commons.wikimedia.org/wiki/Category:Plaques_at_the_University_of_Waterloo), 16 May 2010, CC BY-SA 4.0. Take the flat black panel held between two round black posts on grass.
- [Provincial plaque, The University of Waterloo](https://commons.wikimedia.org/wiki/File:Waterloo_ontario_uw_history.jpg), 14 February 2006, CC BY-SA 3.0. This one marks the boundary. `heritage-plaques-and-markers` builds it.

**University rules and dates**

- [Interior signage guidelines](https://uwaterloo.ca/plant-operations/policies-guidelines/interior-signage), endorsed 9 January 2008. Signage "will permit appropriate donor recognition", and signs may be wood, steel, plastic and other materials.
- [Policy 10, Naming](https://uwaterloo.ca/secretariat/policies-procedures-guidelines/policy-10), 4 February 2011 with title changes on 28 February 2020. Take the kinds of space that carry names: foyers, lounges, classrooms, laboratories and lecture theatres.
- [Pearl Sullivan Engineering announcement](https://uwaterloo.ca/news/eweal-honouring-legacy-pearl-sullivan-future-education), 4 November 2025. Take the building's current name and the naming year.
- [Dana Porter Library history](https://uwaterloohistory.wordpress.com/dana-porter-library-dp/). It was built in 1965 and gained six storeys by 1970.
- [A look back at the construction of Waterloo math](https://uwaterloo.ca/math/news/historical-additions-look-back-construction-waterloo-math), 28 October 2025. MC was completed in May 1968, ground was broken for the Davis Centre in 1985, and Mathematics 3 opened fourteen years before the article, which gives 2011.
- [Peter Russell Rock Garden](https://uwaterloo.ca/earth-sciences-museum/peter-russell-rock-garden), opened 29 May 1987. Use it as a setting for a memorial bench and a tree plaque.
- [Memorial bench, OpenStreetMap node 10937923966](https://www.openstreetmap.org/node/10937923966), edited 26 October 2026. It is the only memorial bench mapped on the main campus. Its inscription names a private person, so the game must not copy the name, the dates or the wording.

**Facts I could not source.** No page I could reach gives the location, layout or names of a real donor wall, the existence or position of any cornerstone, the location of any memorial tree plaque, the size, metal or fixings of the MC plates, or the locations of the four photographed plaques. Values for these are marked "chosen" or "inferred" below.

**Game sources.** [The present number line](../../src/math-constants.ts), [the MC plan](../../src/math-plan.ts), [the stairs](../../src/math-floors.ts), [close view](../../src/close-view.ts), [the campus bench](../../src/site.ts) and [its survey test](../../tests/math-survey.test.mjs). Follow the [asset pipeline](asset-pipeline.md), [material library](material-library.md) and [campus building registry](campus-building-registry.md).

## Player experience

A player climbing the MC north stairs sees a black line rise beside them on the wall, with a tick every hundredth. Pink leaders join metal plates to exact points on the line. They pass √2 near the half landing at 1.5, and at floor 3 they find π and 22/7 only 22.5 mm apart on the line. Pressing E on a plate brings the camera to it. The digits are cut into the metal and filled with black, so the light slides over the plate but not over the letters.

Outside, a bronze plaque beside a main door names the building. Low sun throws a shadow from each raised letter. At noon under cloud the same letters flatten and the bright worn edges do the work. On a library corner a pale stone carries a cut year. On some campus benches a small brass strip crosses the top slat, and a few trees have a bronze plate on a short stake at their base.

In four lobbies a donor wall fills one bay of the room. From the door it reads as a pattern of material and light. From two metres it becomes names.

Nothing glows, pulses or asks for attention. The plaques reward people who stop.

## Behaviour and numbers

### Catalogue

One checked file, `src/things/campus-plaques-donor-walls/catalogue.json`, lists every object. The final count is 26 + 3 + 38 + 3 + 8 + 8 + 4 = 90 records.

| Kind | Records | Placed now | Basis |
| --- | ---: | ---: | --- |
| MC constants | 26 | 19 | Published list and positions |
| Named campus plaques | 3 | 3 | Photographs, chosen locations |
| Building dedications | 38 | 38 | Inferred, one per qualifying building |
| Cornerstones | 3 | 3 | Inferred, sourced years |
| Memorial benches | 8 | 8 | 1 mapped, 7 chosen |
| Tree plaques | 8 | 8 | Chosen |
| Donor walls | 4 | 4 | Chosen |

So 90 − 7 = 83 are placed. The seven waiting records are the MC plates on flights that the game does not have yet.

### MC number line

The stair is `mcStairs[1]`. Work in its local axes: `u` is room x minus 24.081 and `v` is room z minus −35.926, both in metres. The lower run is on the positive `v` side and the upper run on the negative side.

**What stands there now.** Offline ray and walking scans of the built rooms on 24 December 2026 gave these facts. They are not a view of the game.

- The present line hangs at `v` = ±2.15. The block wall behind it is at ±2.27 to 2.29, where there is one.
- The floor number panels stand across the landing at `u` = −2.24, from `v` = 0.41 to 1.69. The nearest wall behind them is 1.0 to 1.3 m further on, and a player can walk through the panel. There is no end wall for a line to follow.
- On the positive side the wall is complete on floors 1, 2 and 5. On floors 3 and 4 it is a walkable opening from `u` = −2.24 to −1.58. On floor 6 the wall starts at −1.30.
- On the negative side there is no wall above the parapet on the whole upper run of floors 1 to 3, nor from `u` = 2.62 to 4.52 on floors 4 and 5.
- On the negative side of the landing, floor 3 is one walkable opening from −2.24 to −0.02. Floors 2 and 4 have a gap from −0.70 to −0.02 that a body of 0.29 m radius cannot pass. Floors 5 and 6 are walled.

**Lining.** Build a fixed painted lining with its face at `v` = ±2.15, up to 2.75 m above the tread or landing below it. Beside a run, where `u` is 0 or more, it starts at the parapet top. On a landing, where `u` is below 0 and there is no parapet, it starts at the floor. Its back meets the block wall, or stands 0.12 m behind the face where there is no wall. It may bridge the two 0.68 m gaps. It must stop at the edge of every walkable opening, and nothing may cross one. The 2.75 m height is chosen to clear the upper plates, whose tops reach 2.035 + 0.442 + 0.173 = 2.65 m.

**Numbers.** Move each floor number from the open passage to the positive side wall. Its panel stays 1.273 m wide. Centre it at `u` = −1.60 on floors 1, 2 and 5, at −0.94 on floors 3 and 4, and at −0.66 on floor 6. Keep the half-floor panels at `u` = 4.521. The ticks now cross both kinds of panel, so the pink figures must stay under them: floor figures 0.88 m high centred 1.40 m above the landing, and half-floor figures 0.72 m high centred 1.47 m above it (chosen). Their tops are 1.84 and 1.83 m, below the longest tick's foot at 2.035 − 0.149 = 1.886 m.

**Route.** The line follows the walls round the stair. Each half floor has its own straight mapping.

- Lower half, fraction 0 to 0.5: from the landing corner at `u` = −2.24 along the positive side, then to the centre of the half-floor panel.
- Upper half, fraction 0.5 to 1: from the centre of the half-floor panel, then along the negative side to the landing corner at `u` = −2.24.

Each half is 6.761 + 2.15 = 8.911 m, so a tick is 8.911 ÷ 50 = 0.1782 m. The published spacing is about 0.22 m at floor 3. The present line gives 6.761 ÷ 50 = 0.1352 m. The line never crosses the end of the landing, because the way to the floor is open there. That break is a chosen difference from the real wall.

For a value `x`, take `n = floor(x)` and `f = x − n`. The distance along the lower half is `d = 2f × 8.911`, and along the upper half `d = 2(f − 0.5) × 8.911`. On the lower half `u = d − 2.24` until `d` = 6.761, then `v = 2.15 − (d − 6.761)`. On the upper half `v = −d` until `d` = 2.15, then `u = 4.521 − (d − 2.15)`. At `f` = 0 the distance is 0. Exactly 0.5 starts the upper half at 0. A value outside 0 to 7 is rejected.

**Ticks.** Five floors have 101 hundredths each, counting both ends and the shared half once, so 5 × 101 = 505. The openings remove 21: ticks 0 to 3 on floors 3 and 4, which is 2 × 4 = 8, and the 13 from 2.88 to 3.00 at the opening on floor 3. That leaves 505 − 21 = 484. The line breaks at the same edges. No constant falls in a break.

**Paint.** The line is 28 mm wide, as now. Its centre is 2.035 m above a landing and rises evenly over each 2.789 m run. Ticks are 11 mm wide and hang 49 mm, or 91 mm at every fifth and 149 mm at every tenth, as now. Paint thickness is 0.3 mm (chosen, thin enough to read as paint). Ticks, line, leaders and pink numbers are one paint mesh on the lining. Paint has a slight hand-drawn edge of at most 0.8 mm (chosen), because the source says a painter drew it.

**Plates.** Each plate is 548 × 345 × 6 mm brushed aluminium, keeping the game's present face size because no source gives one. Four 18 mm standoffs hold its back 10 mm off the lining, so the front is 16 mm from the wall at `v` = 2.134. The present assembly reaches about 69 mm. Text is cut 0.4 mm deep and filled with black enamel (process inferred from the silvery plates in the articles). Symbol, title and value sit on separate lines. A title that does not fit in one 24 mm line takes two, and the size may fall to 22 mm. Lehmer's title needs two lines. The older 25 plates use the library's used finish at 12 percent worn area. The Shallit plate uses clean, because the source calls it newer.

A plate's centre is 0.445 m below its line point, or 0.442 m above it for e, SC and 22/7, as now, so that neighbours stay clear. Along the sides keep the present limits of `u` = −1.942 to 4.167 for a plate's centre. On the half-floor wall the centre must be between 1.18 and 1.85 m from the middle, clear of the 1.71 m wide pink number and the corner. The line climbs up to 0.75 m per metre, so the lower edge of the line comes within about 0.07 m of a plate's downhill corner and the plate hides the foot of a long tick there. A pink leader 22 mm wide joins the true line point to the plate. The longest sideways shift is Freiman's: 1.18 − 0.496 = 0.684 m. The limit is 0.80 m (chosen, so that a plate still reads as belonging to its point).

**Wording.** Print exactly these titles and digits. Two values contain errors on the real plates, and the game keeps them.

| ID | Symbol | Title | Printed value | Floor | Place in game |
| --- | --- | --- | --- | ---: | --- |
| epsilon | ϵ | An arbitrarily small positive number | none | 0 | waiting |
| liouville | L | Liouville's constant | 0.11000100000… | 0 | waiting |
| prime | P | Prime constant | 0.4146825098… | 0 | waiting |
| euler-mascheroni | γ | Euler-Mascheroni constant | 0.5772156649… | 0 | waiting |
| gauss | G | Gauss's constant | 0.8346268416… | 0 | waiting |
| smarandache | S₁ | First Smarandache constant | 1.09317… | 1 | lower, `u` −0.580 |
| salem | σ₁ | Smallest known Salem number (Root of Lehmer's polynomial) | 1.1762808183… | 1 | lower, `u` 0.902 |
| plastic | P | Plastic number | 1.324717957… | 1 | lower, `u` 3.547 |
| shallit | SC | Shallit Constant | 1.3694514039937700584355279242 | 1 | lower, `u` 4.167, shifted 0.177 |
| root-two | √2 | Square root of 2 | 1.4142135623… | 1 | half wall, `v` 1.529 |
| golden-ratio | ϕ | Golden Ratio | 1.6180339887… | 1 | half wall, `v` −1.850 |
| golden-angle | none | Golden Angle | 2.3999632297… | 2 | half wall, `v` 1.783 |
| khinchin | K | Khinchin's constant | 2.685452001… | 2 | upper, `u` 3.366 |
| napier | e | Napier's constant (Euler's number) | 2.71828182845… | 2 | upper, `u` 2.781 |
| fransen-robinson | F | Fransén-Robinson constant | 2.8077702420… | 2 | upper, `u` 1.186 |
| pi | π | Pi | 3.1415926535… | 3 | lower, `u` 0.283 |
| twenty-two-sevenths | 22/7 | none | 3.142857143… | 3 | lower, `u` 0.306 |
| silver | S | Silver constant (Seventh Beraha constant) | 3.2469796037… | 3 | lower, `u` 2.162 |
| reciprocal-fibonacci | Ψ | Reciprocal Fibonacci constant | 3.3598856662… | 3 | lower, `u` 4.167 |
| root-tau-e | √(τe) = √(2πe) | Square root of (τ × e) | 4.13273135412… | 4 | lower, `u` 0.126 |
| freiman | F | Freiman's constant | 4.5278295661… | 4 | half wall, `v` −1.180 |
| feigenbaum | δ | Feigenbaum constant | 4.66920160910… | 4 | upper, `u` 3.655 |
| six-ball | π³/6 | Volume of the unit sphere in R⁶ | 5.16771278300… | 5 | lower, `u` 0.749 |
| five-ball | 8π²/15 | Volume of the unit sphere in R⁵ | 5.263789015… | 5 | lower, `u` 2.461 |
| tau | τ | Tau | 6.2831853071… | 6 | waiting |
| froda | 2^e | Froda constant | 6.5808859910… | 6 | waiting |

Per floor the placed plates are 6 + 4 + 4 + 3 + 2 = 19. The waiting plates are 5 + 2 = 7. The true value of π³/6 begins 5.16771278004, so the real plate is wrong from the ninth decimal place. Place ϵ at 0.01, one tick from zero (chosen, because the source says only "slightly right"). The game prints α for the Golden Angle today. Remove it, because the real plate has no symbol.

π and 22/7 differ by 0.00126449. On the line that is 0.00126449 × 2 × 8.911 = 0.0225 m, which is still about the article's "width of a finger".

### Cast bronze and cut stone

| Part | Size | Letters | Source or reason |
| --- | --- | --- | --- |
| Founders | 1,200 × 900 × 20 mm | 17 mm capitals raised 2.5 mm | Proportion from photograph, size inferred |
| Land acknowledgement | 610 × 305 × 15 mm | 19 mm capitals raised 2.5 mm | Brick course measure, below |
| Anniversary panel | 900 × 950 mm panel between two 90 mm posts, top at 1.75 m | cut 0.4 mm and filled gold | Proportion from photograph, size chosen |
| Dedication | 600 × 450 × 12 mm | 32 mm name on up to three lines, never under 24 mm, 16 mm lines, raised 2.5 mm | Chosen to match the family |
| Cornerstone | 700 × 450 mm face, 12 mm proud | 90 mm year, V-cut 5 mm deep | Chosen, two block courses high |
| Bench plate | 150 × 55 × 2 mm | 7 mm, cut 0.3 mm | Fits the 78 mm slat |
| Tree plate | 150 × 100 × 6 mm, top 0.35 m above soil, stake 0.12 m into it, tilted 30° | 8 mm raised 1 mm | Chosen, readable standing at the bed edge |

In the land acknowledgement photograph the plaque spans about 1,620 pixels and one long brick with its joint about 515. A modular brick with its joint is 200 mm, so the plaque is about 1,620 ÷ 515 × 200 = 629 mm. It covers about 820 ÷ 167 = 4.9 courses of 67 mm, or 329 mm. The nearest common casting size is 24 × 12 inches, so use 610 × 305 mm.

Bronze casts have a 7 mm bright border, a leather-grain dark field, 4 degree letter sides and rounded letter edges of 0.3 mm. Wall plaques have four hidden studs. Bench plates have two dome screws. Mount wall plaque centres 1.50 m above the walking surface (chosen, near standing eye height).

**Founders wording.** Print "University of Waterloo Founders", the 47 names and the secretary line as they appear in the photograph. They are holders of a public office between 1957 and 1962. The columns hold 12 + 12 + 12 + 11 = 47 names. Replace the introductory sentence with "These people governed the University from 1957 to 1962 and set its direction." Replace the university arms with an original ring of eight leaves.

**Land acknowledgement wording.** Print the two sentences exactly as photographed in 2018. Do not paraphrase them, because small changes can make the statement wrong.

**Anniversary wording.** Print "1957 | 2007" and "Fifty years of asking why not". Leave out the mace drawing and the anniversary logo.

**Dedication wording.** Print the registry's current name, "University of Waterloo", and at most one dated line. The registry's names are full ones, such as "William M. Tatham Centre for Co-operative and Experiential Education", so wrap and shrink within the limits in the table. Fail the build if a name still does not fit. Only three buildings have a sourced line: Dana Porter Library (registry name "Dana Porter Arts Library") "Built 1965", Mathematics 3 "Opened 2011" and Pearl Sullivan Engineering "Named in 2025 in honour of Pearl Sullivan". All other plaques leave the line out. Never invent a year.

**Cornerstones.** Use 1965 on Dana Porter Library, 1968 on MC and 1985 on the Davis Centre. The first two are completion years and the last is the ground-breaking year. The years are sourced. The stones themselves are inferred.

### Placing building plaques

On 24 December 2026 the registry held 356 places and 492 entrances. It listed 42 open, coded main-campus buildings that the university owns and that are not residences. Four of them, COM, CSB, ERC and GSC, have no public door with a modelled opening. That leaves 42 − 4 = 38 dedication plaques. The registry has no residence field, so keep the excluded residence codes in the checked list.

Choose the sites offline and bake them as placement data. At run time the registry answers only for areas that are streamed in, so it cannot be searched as a whole.

For each building:

1. Take entrances whose key begins `entry-` (the full ID is `campus-building-registry/entrances/entry-…`), that have a portal and an outside point, on level 1 or higher.
2. Sort by the mapped main entrance tag, `attributes.osm.tags.entrance` equal to `main`, then width from widest, then ID. Take the first.
3. Search outside from 0.30 m beyond the door frame to 4 m in 0.10 m steps, first to the reader's right and then the left. Require opaque masonry, stone, concrete, metal or plaster at the centre and four corners within 5 mm of one plane.
4. If nothing fits, search the lobby walls within 8 m inside the door by the same test.
5. If nothing fits there, place the dedication on a pair of posts like the anniversary panel, on open ground 1.5 to 6 m from the door and at least 0.8 m clear of the walking route.

The builder must write this wall probe. The one in `src/things/room-plates/support.ts` reads only a loaded room's mesh, in a slice from 1.02 to 1.90 m high, so it cannot test an outside wall or a stone at 0.60 m.

Reject a site that overlaps a room plate, sign, window, door swing, fire device or another plaque with a 0.10 m margin. Step 5 makes sure that a glass-fronted building still gets its plaque.

The three cornerstones use the same outside search, at 0.60 m to the stone's centre, at `entry-43250626-1`, `entry-43250630-3` and `entry-43250595-1`. The dedications on those buildings use `entry-43250626-0`, `entry-43250630-0` and `entry-43250595-0`. Two of these pairs are close: the doors are 3.0 m apart at Dana Porter and 4.8 m apart at MC, and both searches reach 4 m. Place the dedications first. The stones then search again under the overlap rule and move on if a site is taken.

Place the Founders plaque at Needles Hall `entry-43250620-1`, because the building houses administration. Place the land acknowledgement at South Campus Hall `entry-43250637-1`, which the map gives as brick. Put the anniversary panel at (22.08, −5.60), 6.5 m from the South Court anchor. The anchor itself is on the Two Row Path. The offline scan found this point clear of solids and 1.44 m from the nearest path. The builder must confirm grass there. All three locations are chosen.

### Memorial benches and tree plaques

Attach a plate to the top backrest slat of these existing `bench` props, in game metres east and south. The first is the mapped memorial bench. The rest are the nearest suitable benches to named campus gardens. All eight are in the live bench list and all eight trees are rows in the plan with a solid trunk. The benches the plan holds at (26.83, 80.17) and (25.33, 20.06) are not in the game, because `src/arts-furniture.ts` replaces them. So the Arts Quad and South Court plates go on the nearest live benches of the same model, beside Dana Porter Library and the Physics building.

| ID | Bench | Tree plaque |
| --- | --- | --- |
| Engineering 2 Courtyard | 125.10, −56.60 | none |
| Arts Quad | 10.06, 47.44 | 14.81, 78.03 |
| Mathematics 3 Green | −190.11, −343.43 | −226.36, −337.89 |
| Peter Russell Rock Garden | −119.50, −167.96 | −122.00, −168.00 |
| Science Quad | −15.49, −95.53 | −4.15, −80.99 |
| The Dorney Ecology Garden | −65.86, 174.53 | −70.00, 176.00 |
| Zen Garden | −26.22, 269.39 | none |
| South Court | 4.60, −36.47 | 8.00, 4.00 |
| Graduate House Green | none | 70.29, 19.71 |
| Davis Centre Quad | none | −82.00, −260.00 |

This gives 8 benches and 8 trees. In the bench's local axes, the top slat centre is 0.602 + 3 × 0.092 = 0.878 m high. Its front is at −0.192 − 3 × 0.014 + 0.017 = −0.217 m. Put the plate there, centred, facing the seat. A 55 mm plate leaves (78 − 55) ÷ 2 = 11.5 mm of timber above and below.

Put a tree plate on the side nearest a path, 0.45 m from the trunk surface. Move it round the trunk in 15 degree steps if the soil slopes more than 20 degrees or a path, bench or wall is within 0.30 m.

Wording is invented and short, at most four lines of 28 characters. Use forms such as "For everyone who waited here between classes" or "Planted by the class of 1994". Never use a private person's real name. Do not state or hint that the mapped bench's plate is the real inscription.

### Donor walls

The four sites below came from an offline scan of the built rooms on 24 December 2026. The scan required an opaque flat wall at heights of 0.75, 1.40, 2.05 and 2.25 m, and it checked barriers and sight lines in front. It could not see notices, chairs or signs that other features add in play. The one known case is DC, where `src/things/room-plates/floor.ts` puts a directory 0.9 m wide at room x 41.91. The bronze roll is centred 2.0 m from it, which leaves 2.0 − 0.9 − 0.45 = 0.65 m between them.

| Wall | Room point, normal | Flat wall | Design | Names |
| --- | --- | ---: | --- | ---: |
| PSE level 1 | (−32.822, −3.884), −x | 6.18 m | 3.6 × 1.5 m, oak fins with 96 engraved steel blades in 3 bays | 96 |
| QNC level 1 | (42.612, 29.030), +x | 3.86 m | 3.2 × 1.2 m, 4 glass panels on standoffs, names etched into the back face | 64 |
| M3 level 1 | (−14.883, −14.278), −x | 7.24 m | 3.6 × 1.2 m, grid of 48 folded aluminium tiles in 3 bays | 48 |
| DC level 1 | (39.910, −36.905), −z | 10.66 m | 1.8 × 1.2 m cast bronze roll, one bay | 40 |

At QNC the wall is only 3.86 m wide, so the glass has (3.86 − 3.2) ÷ 2 = 0.33 m on each side. At PSE a low barrier crosses the room 2.4 m or so in front of the wall, with a gap opposite its middle.

This makes 96 + 64 + 48 + 40 = 248 names. The real walls, if any, may look different and be elsewhere. Capitals are 22 mm so that they read from 2 m. Lower edges are 0.75 m and upper edges at most 2.25 m above the floor. At PSE keep the names in the lower 1.2 m of the wall and the heading above, so that one bay view is 1.2 m high like the others.

Each wall has a heading, one sentence and three groups called Founding gifts, Major gifts and Gifts. Show no amounts. The game has no list of family names: `firstName` in `src/city-state.ts` gives 32 first names with an initial. So write a checked list of at least 40 common first and 60 common family names in this item's tools folder, and generate the names once with seed 12345. That gives 40 × 60 = 2,400 pairs for 248 names. Store the result in the catalogue. Reject a duplicate, a name in the campus registry, a name on the Founders plaque or the name of a real company. Generation never happens during play.

### Reading

Pressing E uses the existing close view. The trigger is a floor point 0.9 m in front of a wall plaque with a radius of 1.6 m, or 0.6 m in front of a tree plate with 1.2 m. The MC plates keep the present 1.156 m radius. The view lasts `clamp(6 + 0.35 × words, 8, 45)` seconds and ends early when the player moves more than 0.105 m, turns the camera or zooms, as now. A blank or two-word plate gives the lower bound of 8 seconds. Any plaque over (45 − 6) ÷ 0.35 = 111 words gives 45. A donor wall opens the bay nearest the player, not the whole wall.

In a landscape window the close view shows 1.36 times the height of its target. In a window 900 pixels high a 1.2 m donor bay is drawn at 900 ÷ (1.36 × 1.2) = 551 pixels per metre, so a 22 mm capital is 12 pixels high. Founders gives 735 pixels per metre and 12.5 pixels. Keep every reading view at 11 pixels or more there (chosen).

**Benches.** Arbitration ranks an inspect action at 130 and a seat at 120, so a Read point on the seat would take Sit away. Put the Read trigger to one side at bench-local (0.85, 1.10) with a radius of 0.60 m. A player standing centrally 1.2 m in front is √(0.85² + 0.10²) = 0.856 m from it and still gets Sit. The offline scan found that point free at all eight benches. A seated player is offered only Stand, so they cannot read.

A completed look, meaning one second at full blend, emits one `read` event. `CloseView` reaches full blend 1 ÷ 2.95 = 0.34 s after the press. The one-second delay is chosen so that a passing key press does not count.

## States and edge cases

- **Loading.** Show the plaque body, border and mean letter tone first. Publish the relief only after its map has decoded. Until then set the action's radius to −1, which `life.ts` skips. Never show unlit text on a blank plate.
- **Failure.** Give one attempt 8 seconds, wait 2 seconds and try once more. After a second failure keep the plain body, offer no Read action and try again on the next visit to the floor or cell.
- **Late results.** Each site has a generation number. A result from an unloaded room, an older catalogue or a cancelled request is dropped and its memory released.
- **Several floors loaded.** All six MC rooms load together. Each room draws the lower half of its own floor and the upper half that arrives at it, so every half is already drawn once. Keep that split for the line, lining, plates and actions.
- **Support removed.** If a wall's owner reports the backing gone at any mount point, hide the plaque and withdraw its action. Restore both on repair. No system reports wall damage today, so until one does only the test adapter calls `support`.
- **Registry unavailable.** Keep the last good name for the session. With no earlier result, leave the plaque out. Do not print an ID or a code as a name.
- **A changed building name.** Update the current name after the next room or cell load. Keep dated historical text as written.
- **Bench or tree missing.** If the owner reports the parent gone, remove the plate. Benches send no such event today, so `support` serves here too. If a parent moves, follow it. If it moves more than 2 m from the recorded point, report the record for review.
- **Bench in use.** The seat action wins in front of the seat. Offer Read only from the side trigger, and never from a seated pose that would turn the camera into the sitter.
- **Weather and night.** Rain darkens the bronze field and leaves drops, and snow can cover a tree plate. Letters have no light of their own.
- **Collision.** Wall plaques and MC plates add no solid, because they stand 12 to 20 mm proud. Beside a run the lining takes no floor space, since the parapet below it already stops a body. On a landing it stands 0.12 m in front of the block wall, so give it a solid there. Where no wall stood behind it, the lining also stops the camera and thrown objects. A donor wall is 90 mm deep at most and has one box solid for people. Posts are solid to people and cars. A tree stake is below knee height and stops neither. It sinks out of view when a car covers it and returns after the car leaves.
- **Restart.** Stopping the feature removes its meshes, actions, listeners and timers. Starting it again gives the same IDs and places.
- **Saving.** This item saves nothing. The future collection quest saves what has been read.
- **Touch and controller.** They use the existing interact control and dismiss text.

## Interfaces

Code is in `src/things/campus-plaques-donor-walls/`, model sources in `tools/things/campus-plaques-donor-walls/` and exports in `public/assets/things/campus-plaques-donor-walls/`.

```ts
export type PlaqueKind='constant'|'named'|'dedication'|'cornerstone'|'bench'|'tree'|'donor-wall'
export type Plaque=Readonly<{
  id:string                 // campus-plaques-donor-walls/KIND/KEY, never reused
  kind:PlaqueKind
  title:string
  lines:readonly string[]   // exact visible text in reading order
  date?:string              // only when sourced
  placeId?:string           // campus building registry ID
  position?:readonly [number,number,number] // game metres; absent while waiting
  level?:string
  status:'placed'|'waiting'|'unavailable'
  basis:'sourced'|'inferred'|'chosen'
  invented:boolean
}>
export interface Plaques {
  readonly revision:string
  all():readonly Plaque[]   // sorted by ID
  get(id:string):Plaque|undefined
  attachFloor(room:Room,signal:AbortSignal):Promise<void>
  support(id:string,removed:boolean):void // throws on an unknown ID
  // clock is game-clock's now().instant in milliseconds
  on(event:'read',run:(value:Readonly<{id:string,plaque:Plaque,clock:number}>)=>void):()=>void
}
```

- `collect-heritage-plaques` consumes `all`, `get` and `read`. IDs stay stable if the text is corrected. `collections-log` may count the same events. An invented record has `invented: true`, so a quest can avoid presenting it as history.
- `get` returns `undefined` for an unknown ID and `on` throws for an unknown event. Call each listener in its own microtask and catch its error, so one bad listener cannot stop another or delay the camera.
- `inspect-and-read` will own the camera and prompt. Until it exists, call `activity.interact` on the room indoors and on `ctx.physics.streetActivity` outdoors, and set the point's `inspect` value. Keep both calls in one adapter file. `Activity` cannot remove a point, so withdraw one by setting its radius to −1.
- The feature context has no access to the close view. Milestone 1 adds an optional `seen` callback to `Inspection` in `src/actions.ts`. `CloseView.view` calls it once when a target has been at full blend for one second. The `read` event comes from that.
- The asset pipeline builds every model with a recipe and three detail levels. Its loader reads plain GLB files only, so this item must load its own compressed relief maps. The material library supplies `metals`, `concrete`, `wood` and `glass`. Register `cast-bronze`, `brass-plate` and `enamel-fill` from `metals`, and `cut-limestone` from `concrete`, because the library has no bronze or stone family.
- The registry supplies names, entrance points and place IDs. Read names with the asynchronous `lookup(id)`. Bake checked placements with the placement-data tool, in centimetres, on layers `plaques`, `cornerstones`, `benches`, `trees` and `donor-walls`.
- Room plates keep every room number and directory. Follow the way `src/things/room-plates/index.ts` attaches to rooms: handle every room in `ctx.rooms.live`, add a callback to `ctx.rooms.rendered` and register removal in `room.cleanup`.
- `benches` will own bench bodies and seating. This item owns only the plate, its text and the list of benches that carry one. When that item ships, use its backrest socket and drop the measured offset.
- `heritage-plaques-and-markers` owns the provincial plaque, city plaques and trail plaques, including OpenStreetMap node 9998095494. This item owns university plaques on university land.
- `mathematics-and-computer` owns MC walls and the missing flights from floor 0 to 1 and 6 to 7. When a flight appears in `mcStairs`, its waiting plates become placed through the same formula. If that item builds a real wall behind the line, remove this item's lining there.
- `breakable-street-props` may later take over the posts. Export them with fixed parts, base sockets and mass 0.

**Replacing the present code.** Move the data and geometry out of `src/math-constants.ts` into pure functions in the new module. Its only caller is `src/math-floors.ts`. Keep `numberLine` there. A room's mesh is merged when it is built, so `numberLine` must still draw the lining, panels, line, ticks, leaders, pink numbers and plain plates at that moment, and add the 19 actions. This also keeps the offline tests and the baked light working. The feature then adds the engraved faces through `attachFloor`.

Keep `math-constants.action.plaque` in the text catalogue, passing the title when a plate has no symbol. Add `campus-plaques.action.read` in English and French. Update `tests/math-survey.test.mjs`, which today expects 19 constants and one action each: expect 26 catalogue rows, 19 placed plates and the same 19 actions, with Golden Angle in place of α. Run `tests/math.test.mjs` and `tests/math-camera.test.mjs` unchanged. The old labels are in the shared sign atlas, so run `npm run signs`, and run `npm run lights` because the stair geometry changes. Leave `buildingPlate`, the Victorian Garden board, the museum captions and the M3 room plates alone. They are not dedications.

**Feature start.** Depend on `material-library`, `campus-building-registry`, `placement-data`, `world-streaming` and `game-clock`. The asset pipeline is a library, not a service, so do not list it. Catch and report a bad record inside setup, because an error thrown there stops every feature and the map.

## Coverage

| Wanted | Delivered |
| --- | --- |
| Building dedication plaques | 38 dedications and 3 named plaques |
| Cornerstones | 3 stones with sourced years |
| Donor recognition walls | 4 walls in four constructions |
| Memorial benches | 8 plates, one on the mapped memorial bench |
| Tree plaques | 8 staked plates |
| Stairway constants plaques in MC | 26 records, 19 placed on the present flights |
| Text cast or engraved into the object | Raised or cut relief on every record |

The 38 dedication buildings are AL, B1, B2, BMH, C2, CPH, DC, DWE, E2, E3, E5, E6, EIT, ESC, EV1, EV2, EV3, EXP, FED, GH, HH, HS, LHI, LIB, M3, MC, ML, NH, PAC, PAS, PHY, PSE, QNC, RCH, SCH, STC, TC and UC. The list is computed from the registry, and the build fails if the computed set differs from the checked list.

The residences, the Student Life Centre and the four affiliated colleges get no dedication here. The interior signage guidelines exclude the residences and the Student Life Centre, and the colleges run their own buildings. Off-campus university sites are also left out. A later building joins by appearing in the registry with a public entrance and being added to the checked list.

## Art direction

The Founders plaque is the reference for cast bronze. Look at its three tones: a near-black field with a fine leather grain, warm bright borders and letters, and a soft brown where a hand cannot polish. Match the way the letter edges, not the letter faces, carry the light. Use base colour `#3a2d22` for the field and `#b08a55` for polished metal (chosen by eye from the photograph and checked beside it in review).

Age by place. A plaque beside a busy door has brighter letters at hand height and dust along the top edge. An exposed one has faint green in the lower corners and a pale run below two studs. Keep the library's worn area at 12 percent for most objects and 36 percent for the two oldest cornerstones. Bench plates have a few fine scratches and tarnish around the screws.

Donor walls should look designed, each by a different hand. PSE is warm oak and dark steel, QNC is clear glass with a soft shadow of the names on the wall behind, M3 is folded aluminium that changes tone across the grid, and DC is a formal bronze roll in keeping with 1980s brick and concrete. Allow small gaps for future names. Real walls keep them.

In MC, keep the pink `#ce216f`, the near-black line and the plain painted wall. The plates are modest, a little dusty along the top, and not perfectly level, within 0.4 degrees (chosen). Set letters with real type: a serif for bronze, a clean sans for MC and for glass. Kern the large lines by hand.

Do not use the university arms, wordmark, mace or anniversary logo. Do not use texture text that is only dark paint on a flat face.

**Letters.** Model symbols and any letter over 60 mm as geometry at the first detail level. Smaller letters use a normal map and a height mask baked from modelled letters, with the border and plate edges always modelled. The smallest capital must span at least 20 texels. Bake 0.60 mm per texel for bronze, so a 17 mm Founders capital spans 17 ÷ 0.60 = 28 texels and a 16 mm dedication line 26. Founders covers 1,200 × 900 mm, which is three pages of 600 × 600 mm, each 1,000 texels and 12 of padding on a side of 1,024. An MC title at 24 mm on a 512 page spans 24 ÷ (548 ÷ 512) = 22, and 22 mm spans 20.6. Pack donor names as an atlas at 0.9 mm per texel, so 22 mm spans 24.

**Maps.** The pipeline allows a prop at most three full 1,024 maps, counting layers and extra sets. So each page is one map with four channels: two for the normal, one for height and one for occlusion. Colour and wear come from the material library. No plaque uses more than three pages.

**Reference asset.** Compare build quality, edges, contact and timber against the approved `court-bench` asset. The first calibrated MC plate and the first bronze plaque become the approved references for later pieces after review.

**Budgets.** Use the pipeline's prop limits of 8,000, 2,000 and 500 triangles and 8, 4 and 2 draws. Use its small limits of 2,000, 500 and 100 triangles for bench and tree plates. Those need a longest side of 0.5 m or less, and the tree plate with its stake is 0.35 + 0.12 = 0.47 m.

| Visible group | Triangles | Draws with shadows | Compressed maps, BC7 or ASTC 4 × 4 |
| --- | ---: | ---: | ---: |
| MC stair, all 19 plates | 19 × 600 + 8,600 line, panels and lining = 20,000 | 8 | 19 × 0.349552 = 6.641 MB |
| Founders | 8,000 | 8 | 3 × 1.398128 = 4.194 MB |
| One dedication | 3,000 | 4 | 1.398 MB |
| Largest donor wall | 8,000 | 8 | at most 3 × 1.398128 = 4.194 MB |

These are chosen limits. Nothing has been measured. The feature's caps are 32 draws, 100,000 triangles, 32 MiB and 1 ms on the laptop, and 16 draws, 50,000 triangles, 16 MiB and 2 ms on the phone, which are the new-item limits in the [performance budget](performance-budget.md). Hold relief maps to 10.486 MB (10 MiB) on both devices, which leaves room for geometry. Evict the least recently visible set when it is more than 60 m away or on an unloaded floor. Never evict a visible set. The worst planned group is the MC plates with one dedication, 6.641 + 1.398 = 8.040 MB. Needles Hall can show Founders with one dedication, 4.194 + 1.398 = 5.593 MB and 8 + 4 = 12 draws. Cornerstone years are over 60 mm, so they are geometry and need no map. Plates of one kind share a mesh and a texture array. Register the cost with `registerCost`.

## Milestones

```json
[
  {
    "title": "MC number line and nineteen engraved constants",
    "goal": "Correct the 26-row list, put the line and floor numbers on lined walls with the longer route, and replace the 19 flat labels with engraved plates that can be read in close view."
  },
  {
    "title": "Cast bronze plaques and cut cornerstones",
    "goal": "Build the bronze, post panel and stone models with relief letters. Place the three named plaques, dedications at NH, SCH and PSE, and three cornerstones."
  },
  {
    "title": "Memorial bench and tree plaques",
    "goal": "Attach eight engraved plates to existing campus benches and stake eight bronze plates beside campus trees, all with invented wording."
  },
  {
    "title": "Four donor recognition walls",
    "goal": "Build and place the oak and steel, etched glass, folded aluminium and cast bronze walls with 248 invented names and readable bays."
  },
  {
    "title": "Dedications across campus, catalogue and final audit",
    "goal": "Place all 38 dedications, finish the 90-row catalogue and read events for the collection quest, and pass the campus-wide coverage and performance audit."
  }
]
```

## Acceptance checks

### Repeatable setup

These checks have not been run. The numbers come from source code, the placement data and offline geometry scripts. I had no game view while writing or correcting this draft, so every pose must first be confirmed in the running game.

Use the [capture harness](../../src/things/capture-harness/thing.ts) in desktop Chrome at 1,440 × 900, device scale 1 and empty storage. Give each case `when: 2026-10-06T13:00:00-04:00`, `seed: 12345`, `sky: Clear`, its `pose` and `level`, and a fixture for `campus-plaques-donor-walls`. The harness replaces `Date`, `Math.random`, `performance.now` and `setTimeout`, so do not patch them again. Move time with its `advance`. Read `walk.info().calls` and `.triangles` directly after the render.

Milestone 1 registers a capture adapter with `registerCapture('campus-plaques-donor-walls', …)`. Its `target` gives each plaque's point and its `observe` lists placed objects, actions, events, map bytes and the detail level. Its fixtures can hold, fail or complete a load, select a detail level, turn the relief off, set an eye pose and call `support`. Loads use a test clock like the one in `src/things/room-plates/index.ts`. Later milestones extend the adapter.

| View | Place | Player or eye point | Target |
| --- | --- | --- | --- |
| Stair normal | MC level 1 | player at room (23.501, −35.026), world (−146.272, −271.447) | S₁ plate, height 1.59 m |
| Stair wide | MC level 1 | eye at room (27.981, 3.546 m, −35.926), 78° field | room (22.606, 1.60 m, −34.30) |
| Stair edge | MC level 3 | eye at room (23.381, 2.035 m, −34.176), 55° field | the line at π and 22/7, room (24.375, 2.14 m, −33.776) |
| Bronze normal | Needles Hall | player 1.6 m in front of Founders | Founders centre |
| Bronze wide | PSE main door | player at (161.746, −362.607) | the PSE dedication |
| Bronze edge | South Campus Hall | eye 0.5 m from the wall, 1.2 m along it | land acknowledgement, grazing |
| Bench normal | Engineering 2 Courtyard | player at (124.576, −57.680) | bench plate, 0.878 m high |
| Bench wide | Engineering 2 Courtyard | player 8 m in front of the same bench | bench centre |
| Tree edge | Arts Quad | player 1.0 m from the plate at (14.81, 78.03) | tree plate |
| Donor normal | PSE level 1 | player at room (−34.822, −3.884), 2 m away | wall centre, 1.50 m high |
| Donor wide | PSE level 1 | player at room (−36.222, −4.484), 3.4 m away | wall centre |
| Donor edge | QNC level 1 | player at room (44.612, 27.030), 45° to the glass | wall centre |

The bench player point is 1.2 m along the bench's facing direction: 125.1 − 1.2 × 0.436 = 124.577 and −56.6 − 1.2 × 0.900 = −57.680, with the table rounded to about 1 mm. The offline scan found every indoor player point above, both bench points and the PSE door point clear of solids, and clear sight in the MC and PSE views. The room barrier at PSE blocks points 2.5 and 6 m straight in front of the wall.

Each check compares lossless captures from the milestone's normal, wide and edge views.

### Checks

1. **Milestone 1.** Compare the catalogue with the table in this spec. Expect 26 rows, 19 placed and 7 waiting. Expect 6, 4, 4, 3 and 2 plates starting on floors 1 to 5. Expect no α on the Golden Angle plate, a two-line title for Lehmer's number, 28 decimals and no ellipsis on SC, and the printed value 5.16771278300… for π³/6.
2. **Milestone 1.** Measure the paint mesh. Expect 8.911 m for each complete half, 484 ticks in the five floors and a spacing of 0.1782 m within 1 mm. Expect breaks only at the walkable openings on floors 3 and 4. Expect π and 22/7 to be 22.5 mm apart within 0.5 mm. Every plate must be within 1 mm of its table position. Leaders must shift by no more than 0.80 m, and no plate outline may cross another plate or a pink number. No tick may cross a pink number.
3. **Milestone 1.** Cast rays into the wall at every tick and at the four standoffs of each plate. Expect support within 0.5 mm of `v` = ±2.15 on side walls and within 0.5 mm of the panel on half-floor walls. Expect a wall or lining directly behind all six floor numbers, and no box in the passage at `u` = −2.24. In Stair wide no line, plate or lining may appear to float. Walk through each opening listed under What stands there now and expect it still open. The existing `walkReturns('MC')`, `publicUse` and camera tests must still pass, with the changed expectations described in Interfaces.
4. **Milestone 1.** In Stair normal press the interact control. The S₁ plate must fill the close view and all of its text must be legible. Expect no event 1.2 s after the press. Expect one `read` event by 1.5 s, since 0.34 + 1 = 1.34 s, with ID `campus-plaques-donor-walls/constant/smarandache`. Walk 0.2 m away and expect the camera to start its return. Repeat, move 1.3 m and expect the usual view at once. In Stair edge both plates must show their thickness and the shadow gap behind them, and their leaders must meet the line at two separate points.
5. **Milestone 1, Milestone 2, Milestone 3, Milestone 4 and Milestone 5** each run this load test on one of their own objects. Stall the first map request at 3 seconds on the test clock. Expect a timeout at 3 + 8 = 11, a retry at 13 and a final failure at 13 + 8 = 21. The plain body stays, the Read action is absent and nothing else stops. Then unload the area, complete the old request and expect no change. Reload with good data and expect one object, one action and the same ID. Stop and start the feature twice and expect no extra meshes, actions or bytes.
6. **Milestone 2.** In Bronze normal compare the Founders plaque with its photograph. Expect 47 names in columns of 12, 12, 12 and 11, the secretary line, the new sentence and the leaf ring in place of the arms. In Bronze edge move the sun to minute 1,020 and back to 780. Letter shadows must move and shorten. With the relief map disabled as a control, the image must visibly lose its relief.
7. **Milestone 2.** List the building objects. Expect 3 named plaques, 3 dedications and 3 cornerstones, so 3 + 3 + 3 = 9. Each wall-mounted object must have its centre and four corners supported within 5 mm, and none may overlap a door, window or sign. The years must be 1965, 1968 and 1985. The PSE plaque must use the registry's current name and must not say E7. Walk into the anniversary panel's posts and expect the body to stop. In an offline test like `tests/tatham-drive.test.mjs`, drive a car into them at 5 m/s with `src/driving.ts` and expect it to stop or bounce without passing through.
8. **Milestone 3.** Expect 8 bench plates and 8 tree plates at the listed parents. In Bench normal the plate must sit on the top slat with 11.5 mm of timber above and below and no gap or overlap over 1 mm. Centrally 1.2 m in front of every bench expect Sit, and at its side trigger expect Read. In Bench wide it must read as a small bright strip and not as a floating label. In Tree edge the plate must touch its stake and the stake must enter the soil. Report one bench gone with the fixture's `support` call and expect its plate and action to go, then restore it and expect both back.
9. **Milestone 3.** Compare every memorial line with the inscription on the mapped OpenStreetMap node. Do this in a private run that prints only pass or fail and saves nothing. Expect no shared name or date and no shared run of four words. Expect at most four lines of 28 characters on each plate.
10. **Milestone 4.** Expect four walls and 96 + 64 + 48 + 40 = 248 unique names, none on the registry or Founders lists. In Donor normal the 22 mm names in the nearest bay must be readable in close view. In Donor wide the wall must read as one design. Expect both PSE player points still free and the room's routes open. Expect at least 0.6 m between the DC roll and the floor directory. In Donor edge the etched names must sit on the back face of the glass, with their shadow on the wall behind and no flicker. Walk along each wall and expect the body to stop at its solid. Test the final sites against all furniture and signs in the loaded room.
11. **Milestone 5.** Recompute the building list from the registry. Load the registry's placement files offline. Expect 42 candidates, 4 without a public modelled door and 42 − 4 = 38 dedications, matching the checked codes. Expect 90 catalogue rows and 83 placed. In private copies remove one entrance, rename one building and duplicate one ID. The first and third must fail and name the record. The second must change the current name and leave the dated line alone. Capture each dedication from 1.6 m, and repeat Bronze normal, Bronze wide and Stair edge.
12. **Milestone 5.** Subscribe a test collection to `read`, then read one object of each of the seven kinds. Expect seven different IDs, each found by `get`, with text identical to the visible text. Read the same plate twice and expect two events with one ID. Add a listener that throws and expect the next one to run. Ask for an unknown ID and expect `undefined`. Reload the page and expect no saved plaque state from this item.
13. **Milestone 1, Milestone 2, Milestone 3, Milestone 4 and Milestone 5** each run this image test at their normal, wide and edge views. Capture full detail and automatic detail with identical camera, light and actors. Object coverage must be identical and no channel of any pixel may differ by more than 2 of 255. Force each reduced level at the closest distance where the game would choose it. A level that fails must not be chosen at that distance. Move from normal to wide and back and expect no visible change of level.
14. **Milestone 1, Milestone 2, Milestone 3, Milestone 4 and Milestone 5** each run this performance test at their three views with the feature on and off. The feature may add at most 32 draws and 100,000 triangles in any view on the laptop, 16 and 50,000 on the phone, and at most 8 draws and 20,000 triangles in the MC stair. Relief maps must stay at or below 10.486 MB, with 6.641 MB expected for the 19 MC plates. Time it with `node tools/things/performance-budget/run.mjs check --build PATH --out DIR`, and expect at most 1 ms on the laptop and 2 ms on the phone. The frozen `ms` value from `walk.info()` is not a timing.

## Out of scope

- The provincial plaque, city and trail heritage plaques, cemeteries, cenotaphs and war memorials.
- Bench bodies, seats, trees, garden beds and the design of the Valentine O'Donovan Memorial Garden.
- Room numbers, directories, building name signs, museum captions and poster boards.
- The missing MC flights and the final MC wall design.
- The displays near the stairs that the mathNEWS article mentions, such as the William Tutte display, the Slide Rule Display and the faculty founders' images. The MC and M3 building items own them.
- The logbook, quest rewards, saved reading history and a new reading camera.
- Residences, the Student Life Centre, affiliated colleges and off-campus sites.
- A survey of real donor walls. If photographs become available, replace the chosen layouts under the same IDs, and keep the names invented.
