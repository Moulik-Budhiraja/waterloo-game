# Clothes in closets, dressers and on the floor

## Summary

Open a bedroom closet and the clothes in it belong to the person who sleeps there. A tailored resident has pressed shirts in a row. A student has two flannels and a worn parka.

This item decides where each garment a resident owns is kept, and draws it hung, folded, hooked, draped or dropped. [Personal wardrobes](wardrobe-generator.md) decides which garments exist. [Container contents](container-contents.md) opens stores and runs the check for missing things. [Pick up and hold](pick-up-and-hold.md) lifts one piece.

Every piece is one real Inventory object with one owner and one place. If I steal a jacket, its hanger is empty, its owner wears something else tomorrow and may recognise the jacket on me later.

## References

I read the web sources on 24 December 2026. This computer cannot play video, so nobody counted footage.

- [Bob Vila, closet rod height](https://www.bobvila.com/articles/closet-rod-height/), 18 September 2017, modified 29 October 2024. A single rod sits 66 in (1,676 mm) above the floor. A double sits at 81¾ in (2,076 mm) and 40½ in (1,029 mm), and a child's lower rod at 30 in (762 mm). Rods stand at least 12 in (305 mm) from the back wall, an average closet is 24 in (610 mm) deep, and a shelf clears the rod by at least 2 in (51 mm).
- [IKEA Canada, KOMPLEMENT clothes rail](https://www.ikea.com/ca/en/p/komplement-clothes-rail-dark-gray-80256940/), undated. A 100 cm frame rail holds about 40 shirts on hangers, which is 25 mm each.
- [IKEA, BUMERANG hanger](https://www.ikea.com/gb/en/p/bumerang-hanger-white-70238541), undated. The hanger is 43 cm wide and 12 mm thick.
- [Yahoo News Canada on the "floordrobe"](https://ca.news.yahoo.com/one-10-adults-floordrobe-clean-083246521.html), 30 April 2024. A laundry brand's survey of 2,000 British adults found that 10% kept most clean clothes in a floor pile and 44% threw worn clothes in a heap.
- [Vermeyen, Duyvejonck and Germeys, PLATE 2025](https://journals.aau.dk/index.php/plate2025/article/view/10360), 24 June 2025. Thirty people in Flanders owned 169 garments on average and used 138. Our residents own 25 to 33 pieces, so a real closet is much fuller. Bundles of underwear and socks and empty hangers fill part of that gap, never an unowned garment.
- [University of Waterloo, Village 1](https://uwaterloo.ca/campus-housing/residences/v1), undated. Every room has a closet, a vanity and a dresser.
- [Kitchener-Waterloo monthly temperatures](https://currentresults.com/Weather/Canada/Ontario/Places/kitchener-waterloo-temperatures-by-month-average.php), 2010–2019 averages. The daily high and low are 15 and 4 °C in October, 7 and −2 in November, 4 and −6 in March and 11 and −1 in April.
- [Sims Community, guide to laundry in The Sims 4](https://simscommunity.info/2018/01/17/the-sims-4-complete-guide-to-laundry/), 17 January 2018, modified 28 October 2022. Slob Sims leave piles on the floor even when a hamper is near.
- [Kotaku review of Unpacking](https://kotaku.com/unpacking-the-kotaku-review-1847994273), Luke Plunkett, 4 November 2021. A person's clothes and shelves tell their story with no words.
- Parka weights are from a search summary of shop listings: 1,235 g, 1,650 g and 2,245 g for three models. I chose 1,600 g.

## Player experience

I am in a student's room. I press E and the closet opens. I see two flannel shirts, a white shirt, dark trousers, a wool coat and a big parka with a stitched patch. Two hangers are empty.

I aim at the parka and press E. The parka comes off its hanger as a bundle under my hand.

A couple down the hall share one closet, and I can tell whose half is whose.

A bad version shows the same ten shirts in every home, returns a stolen jacket the next day, lets the owner wear the jacket I am holding, or fills a drawer with a grey block.

Two days later I wear that parka past its owner at the bus stop. She stares at the patch.

## Behaviour and numbers

All sizes, masses, prices, shares, dates and times below are **chosen** unless a source is named. Prices are replacement values in Canadian cents.

### What exists today

Inventory, the resident model, [personality traits](personality-traits.md), Perception, held props, interaction arbitration, character animation, the game clock, localized text, save state, the material library, level of detail and the capture harness are built. Wardrobe, Container contents, Clothing, Furniture, Furnishings and pick up and hold are specs. Beds and bedroom furniture is only a wishlist entry. The game has no modelled bedroom, closet or dresser and no home for me, so milestone 1 supplies a test room. The game loads 10 households with 26 people.

Keep everything that now looks like clothing. The hanging clothes and folded blocks in shops belong to [shop merchandise](shop-merchandise-generator.md). The locker banks in `src/park-club-kit.ts` and `src/icefield.ts` and the coat rail in `src/west-office-lobby.ts` are decoration. The engineering shop's hoodie rail, the shirt in `fold.ts` and the machines in `src/west-laundry.ts` keep their present behaviour. Do not issue any of them.

### Who decides what

| Question | Owner |
|---|---|
| Which garments a person owns, their style, colour and ID | Wardrobe |
| Shape and fit of a garment on a body | Clothing |
| Rails, hooks, drawers, shoe racks, chairs and their fronts | Furniture, Furnishings and later the bedroom and hall items |
| Valuables, sock and underwear bundles, opening, looks and losses | Container contents |
| Where each owned garment is kept, how it lies there and how it is drawn there | This item |
| Dressing and undressing | Clothing, and later `change-clothes` |
| Piles that grow and get washed through real activity | `home-state-follows-life` |

Each person's top dresser drawer stays with Container contents, because its cash is hidden under three bundles and its own check depends on them. This item draws those bundles as rolled socks, underwear, sleepwear and tights. It replaces the bundles in every other clothing drawer. A store issued before this item was installed keeps its bundles, and clothes are fitted around them.

### Draws and tidiness

Each draw is the first value of `geo.random`, seeded with the `seed` export of `src/things/resident-model/index.ts` applied to `JSON.stringify([1, worldSeed, "closet", residentId, ...details, purpose])`. The world seed is the one Container contents saves, chosen as 1. The harness `seed` only changes `Math.random`. For the tier of a unit the details are its category and index, for example `[1,1,"closet","p0003","winter",0,"tier"]`.

Household tidiness runs from 0 to 1 and comes from Furnishings. Without it draw purpose `tidiness` with the household ID. Personal tidiness is household tidiness + (draw `tidy-offset` − 0.5) × 0.3, limited to 0 through 1. Then ask personality traits: `has(id, 'tidy')` raises it to at least 2/3 and `has(id, 'messy')` lowers it to at most 0.33. **Tidy** is 2/3 and over, **ordinary** is 1/3 to below 2/3, and **untidy** is below 1/3.

With world seed 1 the 1,000 generated households split into 335 tidy, 323 ordinary and 342 untidy. With traits their 2,493 people split into 904, 687 and 902. Nora, `p0003`, has neither trait. She lives in `h0002` at 0.6382 and has 0.7233 herself, so she is tidy.

### Sizes, prices and quality

Clothing's packed size and mass win where a pattern supplies them. These defaults serve the rest. Thickness is the length a hung piece takes on the rail. Drop is from the rail to the hem. Folded sizes are width × depth × height.

| Kind | Thickness, mm | Drop, mm | Folded, mm | Mass, g | Reused / standard / premium |
|---|---|---|---|---|---|
| Everyday, school, play or training top | 25 | 780 | 250×200×30 | 180 | 800 / 2,500 / 6,000 |
| Smart top, collared or service top | 25 | 830 | 250×200×35 | 240 | 1,200 / 5,000 / 12,000 |
| Mid: hoodie, knit, cardigan, fleece | 45 | 780 | 300×250×70 | 520 | 2,000 / 6,000 / 14,000 |
| Long or training bottom, smart bottom | 30 | 620, over the bar | 300×250×40 | 600 | 1,500 / 6,000 / 13,000 |
| Shorts | — | — | 250×200×30 | 250 | 800 / 3,000 / 7,000 |
| Snow pants or footed suit | — | — | 300×250×80 | 600 | 1,500 / 5,000 / 12,000 |
| Waterproof jacket | 50 | 850 | 300×250×60 | 450 | 3,000 / 12,000 / 30,000 |
| Coat | 70 | 1,000 | 360×260×80 | 1,200 | 4,000 / 18,000 / 45,000 |
| Parka | 110 | 1,000 | 400×300×180 | 1,600 | 9,000 / 25,000 / 70,000 |
| Long puffer | 120 | 1,000 | 400×300×160 | 1,100 | 7,000 / 20,000 / 50,000 |
| Everyday, dress or training shoes, pair | — | — | 240×310×120 | 900 | 2,500 / 9,000 / 20,000 |
| Winter boots, pair | — | — | 260×320×300 | 1,500 | 3,000 / 13,000 / 28,000 |
| Hat or gloves | — | — | 200×160×60 | 120 | 500 / 2,500 / 6,000 |
| Bag, empty | 120 on a hook | 550 | 320×180×460 | 700 | 2,000 / 8,000 / 25,000 |

Scale thickness, drop and folded width and depth for a child by body height ÷ 1.70 m, never below 0.45. Round up to whole millimetres. Do not scale height or price.

Quality uses draw `tier` and the furnishing cuts: 0.65 and 0.95 at bands 0–1, 0.25 and 0.85 at 2–3, and 0.10 and 0.55 at 4–5. Below the first cut a piece is reused, below the second standard, then premium. Reused cloth uses the material library's `worn` finish, standard `used` and premium `clean`. A real purchase or condition record wins over the draw.

Some pieces carry a personal mark. An outer piece or bag has one when draw `mark` is below 0.60, a mid or pair of shoes below 0.30 and an everyday top below 0.10. Pick from eight by draw `mark-kind`: elbow patch, sleeve patch, pin, sewn name tape, mended cuff, odd zip pull, paint fleck and reflective strip. The mark is part of the garment in every form, worn or stored. A name tape shows the invented resident's given name.

### Hang or fold

Multiply the count of that category by the share and round half up. The first units by index are hung and the rest are folded.

| Style | Everyday tops hung | Mids hung | Long bottoms hung |
|---|---|---|---|
| Casual | 0.4 | 0.3 | 0 |
| Athletic | 0 | 0.2 | 0 |
| Workwear | 0.6 | 0.2 | 0 |
| Classic | 1 | 0 | 1 |
| Outdoors | 0.4 | 0.5 | 0 |
| Street | 0.2 | 1 | 0 |
| Tailored | 1 | 0 | 1 |
| Thrift | 0.8 | 0.5 | 0.4 |

Read the style from Wardrobe and never choose one here. Wardrobe's spec draws one of these eight words, which makes Nora outdoors, Ivo street and Maya thrift. The built `styles(id)` of personality traits begins with classic, casual and classic for them, and its spec expects Wardrobe to use that word. Wardrobe must settle this. Examples and checks here lend the drawn styles.

A style outside this list uses the casual row. The hung or folded choice uses the style of the resident, not of the single unit. Always hang the smart top and bottom, the two role pieces and all three outer pieces. Always fold training clothes, shorts, snow pants, play tops and everything of a child under 2. A wearer's recorded handling rule from Wardrobe, such as a separate clean shelf, comes before every rule here.

Shoes go on the shoe rack or the closet floor, hats and gloves on the closet shelf or in the hall, and the bag on a hook.

For the 2,493 generated people and drawn styles my script gives 27,448 hung, 25,748 folded, 9,972 pairs of shoes, 4,986 hats and gloves and 2,493 bags. The sum is 70,647, Wardrobe's own projection. The trait styles give 26,816 hung and 26,380 folded.

### Whose store

Furnishings gives each sleeper one personal storage allocation. Partners who share a closet split the rail in two equal sections, with the first in canonical resident order on the left. They get separate dresser columns or alternate drawers. Unrelated housemates use only their own rooms. Children use their own room, and a baby's clothes use the drawers of the room where the crib is. Never use another person's section to make a garment fit.

In the hall each member has one coat position and room for two pairs of shoes. The order is again canonical.

### Fill a rail

Place pieces from the left end of the section in this order: everyday tops, smart top, role pieces, mids, long bottoms, smart bottom, jacket, coat, winter outer. A tidy owner sorts by colour inside each group: light neutrals, dark neutrals, then hue. An ordinary owner uses the index. An untidy owner sorts the whole section by draw `rail-order`.

Let L be the clear length of the section, n the number of pieces and T their total thickness. The mean gap is g = min(45, floor((L − T) ÷ (n + 1))). The rail fits only when g is at least 10 mm. A tidy owner has every gap equal to g. For anybody else give gap i the weight w = 0.25 + draw `gap/i` and the length 10 + (g − 10) × (n + 1) × w ÷ (sum of weights), rounded down.

A hanger is 430 mm wide, so a turned one can touch its neighbour. Turn each hanger by its own draw within ±2° for a tidy owner and ±12° for others. Then limit the difference between neighbours to asin(gap ÷ 215 mm). At a 10 mm gap that is 2.7° and at 45 mm it is 12.1°.

Hang a piece only where the space under the rail is its drop + 20 mm. On a double rail at 2,076 and 1,029 mm the space between is 1,047 mm, so a coat fits above with 27 mm to spare. Total hung mass may reach 80% of the rail's rating from Furniture.

A garment that is worn, lent or on the floor keeps its slot, which shows an empty hanger. Each section also has 2 + floor(4 × draw `spare`) empty hangers pushed to its right end, 12 mm each, while space remains. Hangers are wire for reused, plastic for standard and wood for premium, by the tier of the piece. They cannot be taken.

**Worked example.** On 6 October Nora, with the drawn outdoors style, owns five everyday tops, two mids and three long bottoms. She hangs 0.4 × 5 = 2 tops, 0.5 × 2 = 1 mid and no long bottom. Her jacket is in the hall. The rail has 2 tops, a smart top, a mid, smart bottom, coat and parka, so n = 7 and T = 25 + 25 + 25 + 45 + 30 + 70 + 110 = 330 mm. On a 1,800 mm rail g = min(45, floor(1,470 ÷ 8)) = 45 mm. The centres are at 57.5, 127.5, 197.5, 277.5, 360, 455 and 590 mm. She is wearing the first top and the plum pullover, which is her first mid, so those two hangers are empty.

### Fill drawers and shelves

Give the person's remaining drawers one job each, going down the left column and then the right: tops, then bottoms and shorts, then knits, training and snow clothes. With two drawers join the last two jobs. With one join all three. A drawer beyond three keeps the bundles of Container contents.

Sort the pieces of a drawer by footprint, largest first, then by category and index. Start one column for each category from the left front corner while the width allows. Then put each further category on the lowest column whose top piece is at least as wide and deep. Pieces of one category stack in one column until the next would pass the inside height less 5 mm. Keep Container contents' 5 mm gaps, 60% volume limit, 80% load limit and pose format. A tidy stack has a yaw of 0. Others use its 8° and 20° limits.

The 75% drawer travel shows the front 337 mm of a 450 mm drawer, and the deepest folded piece is 300 mm.

If a rail is too short, change pieces to folded in this order: mids, everyday tops from the last index, then long bottoms. If that is not enough, fold the coat and winter outer on the closet shelf. If a drawer is full, use the closet shelf, then the next drawer of the same person. A piece that still has no place stays with Wardrobe as `unplaced` and is reported. It is never drawn, shrunk or given to someone else. With a 760 mm wardrobe rail, 301 of the 2,493 residents need this overflow before the hall takes any coat, or 200 with the trait styles.

### Front hall and seasons

Each coat position holds two outer pieces, one bag, and a hat with gloves in its basket if Furnishings supplies one.

| Set | Hall coat position | Hall shoe place | Goes back to the bedroom |
|---|---|---|---|
| Warm half | Jacket, bag | Everyday shoes, trainers | Coat, winter outer, boots, hat, gloves |
| Cold half | Winter outer in front, coat behind, bag, hat, gloves | Boots, everyday shoes | Jacket, trainers |

A resident changes sets on a personal day. In autumn it is 20 October + floor(22 × draw `swap/autumn/YEAR`) days, so 20 October to 10 November. In spring it is 10 April + floor(21 × draw `swap/spring/YEAR`), so 10 to 30 April. For Nora these are 9 November 2026 and 30 April 2027. An adult in the home does it for children under 13 on that adult's day.

An untouched store simply plans the right set for the current date. If the pieces are already issued, the swap is a real event at 10:00. The person must be home and awake by Container contents' rule, because the game has no service for either, and I must not be in the unit. Wardrobe's `custody` moves all affected pieces of one person in one Inventory commit of kind `move`, with the `expected` revisions of a fresh `preview`. Each child is one more commit. If the commit is stale, preview again on the next update. If the test fails, try again at 10:00 on the next day. When a routine owner exists, that person does it by hand.

A home without a hall, or without a coat position, keeps all outer pieces on the bedroom rail and all shoes on the closet floor.

### Clothes on the floor and chair

These counts apply once, when the bedroom is first prepared, to people aged 5 and over.

| Tidiness | On the chair | On the floor |
|---|---|---|
| Tidy | 0 | 0 |
| Ordinary | 1 + floor(2 × draw `chair`) | 0 |
| Untidy | 2 | 3 + floor(3 × draw `floor`) |

Choose pieces in rounds by index from 0: an everyday top, a long bottom, a mid, a training top, then the next index of each. Skip worn, smart, role, outer and specially handled pieces. Fill the floor first. Without a chair its pieces stay stored.

A floor piece must lie on the same level inside the owner's own room and within 1.2 m of the bed's open side, the chair or the closet's stand area. Test points on a 0.10 m grid, sorted by draw `floor-spot/x/z`. A piece covers a circle of radius 0.25 m, or 0.32 m for bottoms. It must clear walls, furniture, door and drawer sweeps, a 0.60 m stand area in front of each store and Furnishings' 0.90 m walking path. Two circles may overlap by up to 0.10 m. If no point is left, that piece stays in its store.

Clothes on the floor have no collision. Nothing moves them, and they do not slow or trip anybody. Each heap is only 40 to 90 mm high, so it hides a shoe that lands in it.

### Leaving, wearing and coming home

Read `Wardrobe.outfit`. A worn piece is not in the closet, and its hanger is empty. Until Clothing exists, treat the first everyday top, the first long bottom, the everyday shoes and the first mid as worn, or the outer piece named by the old outfit label.

When a resident takes off a piece, the dressing owner asks `destination(unit, reason)` for a place. Outer pieces, shoes, hats and bags return to the hall. For a worn top, bottom or mid compare draw `drop/DATE/unit` with personal tidiness. A draw at or above it sends the piece to the chair, or to the floor when two pieces are already there. A lower draw sends it to the home's hamper when `laundry-and-cleaning-items` supplies one, otherwise to its planned store. At eight loose pieces per person every further piece goes to the store.

Until `home-state-follows-life` exists, all loose pieces of a person go back to their stores each Sunday at 14:00, by the same test and kind of commit as the swap. That item then owns this step.

### Take a piece

I aim directly at a hung sleeve, a folded piece, a pair of shoes, a bag or a heap, and press E. Pick up and hold owns the motion: the hand closes at 0.48 to 0.58 s, the piece is mine at 0.58 s and the move ends at 1.12 s. It lifts within 0.94 m and asks me to come closer up to 1.60 m.

The grasp point of a hung piece is on its near shoulder, 0.23 m below the rail and 0.20 m in front of it. For a folded stack only the top piece can be taken. A heap uses its highest point. A hooked piece is held at its collar, and the front one must go first.

At 0.58 s hide the hung form, show the folded form in the hand and leave the hanger. The hanger swings 12° at first and is still after 1.0 s. Neighbours within 60 mm move by at most 3° and settle in the same time. I hold the actual unit, with the same colour, wear and mark. Held props refuses a kind without a grip profile, and none of its profiles is a garment, so this item registers the folded shapes. Everything in its pockets or in the bag comes with it.

The prompt is "Take" with the colour and garment and never an owner or price, for example "Take plum pullover". For my own clothes it is "Pick up".

Wardrobe issued the unit, so only its command may take it from an owner who has not agreed. Use `hold` for the owner or a permitted member and `take` with a case, place and destination for everybody else. The legal owner does not change. Use Container contents' way of preparing the act for a witness.

I can also put clothes away. With one garment in my hand, aim at an open rail, hook, shoe rack or clothing drawer and press E. At 0.58 s it goes to the nearest free place that fits. A full rail refuses with "No room". This works in any home. Putting a piece somewhere never changes who owns it.

Putting a stolen piece back does not end the theft. Inventory clears that mark only when `recover` places the piece in its owner's hand. When the owner next looks or swaps and finds it, send one commit with `recover` to their hand and then `stow` in its slot.

My own closets start empty except for clothes that `character-creator` or my home's owner places there.

### Notice a missing piece

Container contents runs the look, compares what was there with what is there, and records the memory and fact. This item supplies the clothing rows. A resident looks at the bedroom rail and drawers at 07:30 and at the hall at 08:00 and 18:00, or when a routine actually opens them.

| Group | Pieces | Noticed |
|---|---|---|
| Used now | Hall outer pieces, everyday shoes, bag, declared favourite, role pieces | At the first look |
| Used sometimes | Mids, smart clothes, dress shoes, training shoes, a coat on the bedroom rail in the warm half | On a draw below 0.5 at each look |
| Many alike | Everyday tops, bottoms, shorts, training clothes, hats and gloves | When half or more of that category in that store is gone |
| Asleep | Winter outer and boots in the warm half, jacket in the cold half | Not until the swap, or a day when Wardrobe asks for that piece |

A piece the owner moved, lent, sold, wore or left on the floor is not missing.

Clothing is `reportable` only when the unexplained total reaches 5,000 cents or there was forced entry. This replaces Container contents' Class A rule for clothing. Nora's reused jacket at 3,000 is not reportable. Her reused parka at 9,000 is.

Her next outfit comes from what is left. Wardrobe already excludes a garment held by somebody else, so she wears the coat. If nothing suitable is left, Wardrobe reports the gap. Nothing is replaced.

### Recognise it on somebody

A resident may see a missing garment again, worn or carried by another person. Test only pieces owned by a resident who is loaded, awake and within 6 m of the piece. Use `Perception.probe` with one point of detail `appearance` on the largest visible panel, at most twice a second for each resident. Perception shows that detail up to 20 m × the light reading, so 6 m needs a reading of 0.30. Indoors it reads only the active room's light map, and without one it reads 0. It also reads 0 outdoors at night. Walls and furniture hide a piece, but a body in between does not. Add up clear time, and reset it after 2 s without a clear view.

At 1.0 s compute a score: 2 for a personal mark, 1 for an outer piece or bag, 1 for an accent colour and 1 for premium quality. With 2 or more it is recognised, with 1 it is similar and with 0 nothing happens. Only the owner, a partner or a parent can do this.

Send one `recognised` or `similar` event for each unit, viewer and day. It holds the unit, viewer, holder's visible description, place and minute. It holds no name unless Perception gave one. Recognition also creates the loss if it was not yet known. Conversation, crime and reputation owners choose the reaction. Until one exists, the viewer turns their head to the piece for 1.5 s and keeps the memory. No code turns a head toward a point today, so play a `gaze` layer with the head mask of `src/things/character-animation/layers.ts`. The gossip service carries only the station shove story, so the news does not spread.

The memory is one resident commit at the producer's last serial + 1. It holds an observation with channel `sight`, a null `actor` unless Perception identified the face, and empty `objects`. A fact of provider `closet-and-wardrobe-contents` holds the Inventory ID, because the resident model refuses such an ID in `objects`.

A piece that was sold or given to its wearer is not tested, because Inventory shows a new owner.

## States and edge cases

A garment is planned, stored, loose, worn, held or elsewhere. Only Inventory says where an issued piece is. A picture of a garment without its unit in that place is a fault.

- **Issue.** A drawer or closed closet is issued at the accepted press, before the hand touches the handle. Hall hooks, open rails, chairs and floors have no front, so they are issued before the room is shown. Issue one store at a time, with all its new garments in one batch and any parked ones in one commit after it.
- **Cancel.** Moving away before 0.58 s cancels the take. Nothing has moved, and the hanger does not swing. Holding, repeating or releasing E does nothing more.
- **Two hands on one piece.** Inventory's expected revision picks one. The other gets a normal miss.
- **Owner arrives.** If the owner and I touch the same rail at the same instant, my completed transfer counts first and then the look.
- **Full hands or too heavy.** Pick up and hold refuses with its own words. The garment stays on its hanger.
- **Failure to issue.** Keep the front closed and use Container contents' "It's stuck" and its 1 second retry. If the batch is saved and the commit after it fails, the retry does only the commit. An open rail stays empty with its hangers, and the fault is reported.
- **Missing art.** Use the plain shape for that category from this item's own set, in the right colour. Never use another garment's shape.
- **Late results.** A mesh or texture that arrives after the room, store or feature generation has changed is released without being shown.
- **Doors, walls, glass and floors.** Clothes behind a closed front, wall or floor cannot be aimed at, seen by a resident or taken. Through glass they can be seen and not taken. A closing door freezes the clothes first. Nothing hung passes the plane of a closed door: a 480 mm wide coat centred 305 mm from the back leaves 65 mm in a 610 mm closet.
- **Bodies.** The closet's own block stops a person at its front. Hands may enter only through an open front. Neither body moves for a hanging garment.
- **Damage.** Clothes take cuts, dirt and water from their own owners. Broken furniture spills its garments through Container contents' rule. Fire must destroy or move every piece in one commit.
- **Death, move and break-up.** Title and estate owners decide who gets the clothes. A move carries the issued pieces. Unissued pieces follow the resident to the new home. When a partner leaves, only their own section empties.
- **Growing up or a new job.** Add or remove only what Wardrobe adds or removes. Never reshuffle an issued store because an age, style or income changed.
- **Weather, night and time.** Weather changes only what is worn. Darkness hides detail as Perception decides.
- **Clock.** A skip runs in one call. Process its due swaps, Sunday returns and looks in time order on the next updates, in steps of at most 4 ms. A preview changes nothing. If the clock goes back after a reload, wait until it passes the last finished instant.
- **Save.** Save version 1 with the world seed, finished swaps, last Sunday, the form of each loose piece and event marks as plain JSON. Inventory keeps every place, including the point and turn of a loose piece. `accepts` returns exactly true. After a reload Inventory wins, and a stored pose that no longer fits is planned again in the same store. Keep a corrupt or newer payload untouched, start with planned data and disable new swaps.
- **Teardown.** Remove hooks, meshes and subscriptions once, in reverse order. Restart from saved facts with no second issue.
- **Real people.** All clothes and owners are invented, at no real address.

## Interfaces

Runtime code and tests go in `src/things/closet-and-wardrobe-contents/`, with `thing.ts` and `index.ts`. The recipe script, audit and check driver go in `tools/things/closet-and-wardrobe-contents/`, and models and textures in `public/assets/things/closet-and-wardrobe-contents/`. Export `Closets` through `ctx.get('closet-and-wardrobe-contents')`.

Require `wardrobe-generator`, `container-contents`, `inventory-and-ownership`, `resident-model`, `personality-traits`, `perception`, `character-animation`, `held-props-and-grips`, `interaction-arbitration`, `game-clock`, `localized-text-system`, `save-state`, `material-library` and `level-of-detail`. The first two are built first. Do not require Clothing, Furniture, Furnishings, beds or pick up and hold. `ctx.get` throws for an ID that is not listed, and a listed ID that is missing stops the game. So those five register here when they are installed, and the test room serves until then. Catch every error in `setup`, because one failed setup stops every feature and the map. An error in `update` removes this item and everything that requires it.

- `plan(resident, date)` returns every unit with its store, form, pose or reason, without issuing anything.
- `view(store, observer)` returns only what that observer may see now.
- `destination(unit, reason)` returns one checked place for a piece coming off a body or out of a hand.
- `stow(command)` puts a held piece into a rail, hook, rack or drawer with a producer and consecutive serial.
- `swap(resident, date)` performs a seasonal change on behalf of a routine owner.
- `registerForm(owner, revision, entries)` replaces the stored forms of a garment family. An equal repeat does nothing. A gap, changed repeat, unknown category or unknown form throws.
- `registerShare(owner, revision, rows)` adds a hang share for a new style. A share outside 0 to 1 throws.
- `on(event, listener)` sends issued, taken, stowed, swapped, recognised, similar and failed after commit and returns a remover. It logs a listener's error and goes on.
- `audit(city)` returns residents, stores, forms, overflow, unplaced pieces and missing art.

**Changes this item makes in its dependencies.**

1. Wardrobe has no way to place a garment or to run a take. Milestone 1 adds `materialise(keys, places, expected)`, which registers new units under its next revision with a real place. `Inventory.register` keeps the old place of a known unit, so `materialise` then moves units parked at the offsite anchor with one `move` commit. The store unit must exist first. `register` sends no event and throws `busy` inside a listener, so report from here and retry on the next update. `custody(command)` performs `hold`, `move`, `stow`, `take`, `recover`, `give` and `loan` as the issuing provider, because Inventory refuses these from another producer when the actor is a partner or a stranger. Both return the existing receipt on a repeat.
2. Container contents issues only its own units. Milestone 1 adds an outside line to its role rows. The line names a provider, and at issue it asks that provider to place its units inside the same press. Milestone 3 adds the notice group of a unit and `reportable: 'value'` to those lines.
3. Pick up and hold needs a hung pose with its own grasp point. Supply one through its prop profile and `Grips.register`. Until it is built, the test room adds a `?qa` offer to interaction arbitration and sends the take at the same instants.

Clothing must draw the same personal mark on the worn garment. Until it does, only the stored and held forms show it, and recognition works on those.

Request a rail with clear length, height, depth and load rating, hooks with a load rating, and shoe places from `beds-and-bedroom-furniture`, `bedrooms-generator`, `entries-halls-and-laundry` and `storage-and-shelving-home`. A rail bin uses `separate: true`, so each piece needs its own `position` text: `r`, whole millimetres from the left end, turn in thousandths of a degree and hanger kind. Its capacity check uses the packed size.

The clothing families `winter-outerwear`, `spring-and-fall-layers`, `summer-clothing`, `footwear`, `headwear-and-eyewear`, `cultural-and-religious-dress` and `bags-and-carried-belongings` register better forms later. `clothing-wear-dirt-and-wetness` supplies condition. `home-interior-sounds` may play a hanger scrape and cloth rustle on `taken` and `stowed`. Without it the action is silent. `crime-burglary` listens to Container contents' `missed`.

Add the messages for take, pick up, put away and no room, with 30 garment nouns and 20 colours, to `src/things/localized-text-system/messages.ts` in English and French. Use the pattern "Prendre : pull (prune)" in French, so no colour has to agree with its noun.

## Coverage

Cover every resident with a home in Kitchener and Waterloo, and every rail, clothing drawer, coat position, shoe place, bedroom chair and bedroom floor that Furnishings reports, including student residences and shared houses. Staff lockers keep Container contents' one bundle. Hotels, shops, laundromats, vacant units and unsold display homes get no owned clothes from this item.

Counts come from repository data and named specs. `public/assets/population.json` has 1,000 households with 2,493 people and 70,647 planned pieces. Only `h0001` and `h0002` have a home on the map today. The audit reads the whole file through its own `createResidents(0, town)` and never loads it into the game. The 2021 census figures quoted by Container contents are 99,812 occupied dwellings in Kitchener and 47,040 in Waterloo. Homes far from me are only plans and cost no Inventory units. Today the number of live rails is zero, and the audit must say so.

## Art direction

A stored garment must read as cloth from 1 m: rounded shoulders, a soft fold with a shadow line, a sleeve that hangs by its weight. Follow `person` for cloth and `bench` for hangers. Match the reference colours #AB502D knit, #37465B denim and #293338 canvas. Use the material library's fabric family at 0.128 m a tile and its finish and tint calls.

Model 26 silhouettes with a reproducible Blender recipe: T-shirt, long-sleeve top, flannel shirt, dress shirt, polo, work tunic, hoodie, pullover, cardigan, fleece, jeans, trousers, joggers, shorts, dress, rain shell, short jacket, wool coat, parka, long puffer, snow pants, footed suit, knit hat, gloves, backpack and tote. Shoes add four: trainer, dress shoe, casual shoe and winter boot. Make a hung, folded, heaped, draped or hooked form only where the rules above can use it. That is 72 forms at most.

| Detail | Triangles for one piece | Used to |
|---|---|---|
| Full | 700 | 3 m |
| Medium | 260 | 6 m |
| Low | 90 | 10 m |

A hanger has 120, 60 and 24 triangles.

One open store uses at most two draws: cloth, and everything hard. Merge the pieces of a store into one mesh with a colour per vertex. When a piece leaves, hide its index range and rebuild later off the main thread. A closed opaque store draws nothing.

Opened stores share Container contents' limit of the nearest eight within 8 m, kept to 10 m, 24 draws and 96,000 triangles. The fullest double closet has 2 × 19 = 38 pieces, or 38 × (700 + 120) = 31,160 triangles at full detail. Clothes in the open, meaning hall hooks, chairs and floors, use at most 8 draws and 16,000 triangles for the nearest three rooms. When they are present, opened stores may use only 84,000. The total is then 32 draws and 100,000 triangles, the whole share that the [performance budget](performance-budget.md) gives a new item on a laptop. On a phone the share is 16 draws and 50,000 triangles, so use medium detail and the nearest three stores. Lower the detail of the farthest store first and never remove a piece from view.

The atlas has plaid, stripe, heather, denim, rib, quilted nylon, fleece and plain weave, plus the eight marks. It uses three 1,024 × 1,024 maps in BC7 or ASTC 4×4. That is 3 × 1,024 × 1,024 bytes × 4/3 = 4,194,304 bytes, or 4.2 MB, for every home together, against 32 MiB. Tint makes the 20 colours.

At 3, 6 and 10 m the two neighbouring detail levels must look the same. In a paired picture the mean difference over garment pixels is at most 2 of 255 in each channel, and no outline moves by more than one pixel. Raise the distance or the detail if they do not.

## Milestones

```json
[
  {"title":"Open one closet full of its owner's clothes","goal":"A test bedroom shows one real resident's rail with owned garments, worn pieces absent and correct spacing. One piece can be taken with its hanger left behind, through reload, cancel and failure. Wardrobe and Container contents gain their placement hooks."},
  {"title":"Show style, tidiness, household and season everywhere clothes are kept","goal":"Drawers, shelves, shoes, bags, front hall, chair and floor follow the hang shares, sharing rules, overflow, tidiness and warm or cold half, with all garment forms and marks."},
  {"title":"Live with the clothes and miss a stolen jacket","goal":"Clothes leave and return with their wearer, change with the seasons and can be put away. Owners notice losses by group, wear something else and can recognise a marked piece on another person."},
  {"title":"Fill every closet in both cities","goal":"All residents and stores are placed or reported, detail levels match, and time, memory, draw and save limits hold with many open closets and rooms."}
]
```

## Acceptance checks

No check has been run. Layouts, draws and cameras were worked out from the code by script and need a first run in the game.

**Driver.** Milestone 1 supplies `node tools/things/closet-and-wardrobe-contents/check.mjs --through N --out DIR` and `registerCapture('closet-and-wardrobe-contents', adapter)`. Picture and input checks are cases for `node tools/things/capture-harness/run.mjs record SPEC --case ID --out DIR`, with `?qa` on localhost, 960 × 540 pixels, `when` `2026-10-06T12:00:00-04:00` (minute 720), `sky` Clear and `seed` 421, on Ralph, the Apple silicon Mac mini. For November dates the offset is −05:00. The world seed stays 1. Inputs fall on 60 Hz ticks. Start idle, with empty hands and no duty, and hide unnamed people and traffic. Wait for `game`, `fonts`, `terrain`, `pose` and `closet-and-wardrobe-contents/filled` before time zero. Send inputs at 1.00 s and release at 1.10 s. Fail on a page error, an unlisted missing owner or 90 real seconds without a result. A reload ends a harness take, so such checks open their own `?qa` page, call `walk.things.flush()` first, then stage the same store keys again and adopt the units already there. Reach a later minute with `walk.city.elapse(minutes, reason)`. Log every forced draw and each stand-in for a missing service.

**Test room.** Use the lab method and origin in [second-hand and pawn interiors](second-hand-and-pawn-interiors.md): a real `Room` on a test `Layout`, 40 m above Playing Field 1, one lab open at a time. `Interiors.scan` closes it unless its block has a true `visit`, `holdInside` returns true and its level is not the entrance level. Supply an evenly lit map at `public/assets/lights/ID_LEVEL.webp`, or no resident can recognise anything there. Coordinates are metres east, up and south from the origin at game (−870, −320). The case's `pose` uses game x and z, and the adapter's `prepare` lifts me. Yaw 0 looks north and positive yaw turns left.

`walk.closets.stage(household, options)`, only with `?qa` on localhost, supplies the pieces below, the styles, and who is home and awake. `h0001` and `h0002` are already loaded and their people already have bodies at 308 Lester Street, so lend them the room and do not register them again. Draw a review body and give its pose to `Perception.track`. Other households go through `Residents.register`, are not saved and must be staged again after a reload.

* The bedroom covers east 0 to 4.20 and south 1.60 to −4.80. Its depth lets the indoor camera keep its 3.35 m arm. The ceiling is 4.50 m unless a check says otherwise.
* The closet is behind the north wall, east 0.30 to 2.10 and south −4.80 to −5.41. Its rail is 1,800 mm long at up 1.676 and south −5.105, with a shelf at 1.76. Two 0.90 m leaves open 90° into the room.
* The dresser covers east 2.30 to 4.00 and south −4.30 to −4.80, 0.80 m high, with two columns of three drawers. Each drawer is 760 × 450 × 220 mm inside and holds 10,000 g and 24 units. The second row has its rim at 0.53 m. Travel is 75%.
* The bed covers east 0 to 1.01 and south 1.20 to −0.75. A chair stands at (3.40, 0, −2.90).
* The hall covers east 4.40 to 7.40, same depth. Coat positions are on the north wall at up 1.60 and east 5.00, 5.45, 5.90 and 6.35. A two-shelf shoe rack below covers east 4.90 to 6.50 and south −4.40 to −4.75.

**Views.** The normal view is the game's following camera. Wide views are harness `fixed` cameras with a 56° lens. Their `angles` are the Y rotation below and then the negative of the X rotation. Record both for every picture check.

| Name | Player feet, yaw and pitch, or camera position and YXZ rotation |
|---|---|
| A closet | Feet (1.95, 0, −3.50), yaw 0, pitch 0.12 |
| B parka | Feet (0.80, 0, −4.20), yaw 0.141, pitch 0.12 |
| C drawer | Feet (2.06, 0, −3.50), yaw −0.30, pitch 0.95 |
| D coat | Feet (5.00, 0, −3.95), yaw 0.12, pitch 0.12 |
| E shoes | Feet (5.55, 0, −3.70), yaw 0, pitch 1.00 |
| F floor | Feet (1.60, 0, −1.70), yaw 0, pitch 0.50 |
| G heap | Feet (1.79, 0, −2.20), yaw 0, pitch 1.05 |
| Room wide | Camera (3.90, 2.45, −0.45), rotation (−0.288, 0.495, 0) |
| Hall wide | Camera (7.10, 2.45, −0.60), rotation (−0.344, 0.329, 0) |
| Floor wide | Camera (0.35, 2.45, −0.90), rotation (−0.600, −0.753, 0) |

From A my own body should cover about east 1.5 to 2.0 of the rail, and Nora's parka should be near pixel (376, 250). In Room wide it should be near (430, 217). From B the sight line meets the clothes at east 0.913 and up 1.287, and the parka is centred at east 0.30 + 0.590 = 0.890.

1. Milestone 1 stages Nora's room with the closet open and records A and Room wide. Expect seven slots centred at 57.5, 127.5, 197.5, 277.5, 360, 455 and 590 mm from the left end. The first and fourth hold only a hanger. The other five hold the second everyday top, smart top, smart bottom, coat and parka, each with Nora as owner and the ID given by `itemId("wardrobe-generator",…)`. Expect 2 + floor(4 × 0.5) = 4 spare hangers with that draw forced. No sleeve passes a wall or the closed plane of the doors. The colours match her collection.
2. Milestone 1 tests the gap arithmetic without a picture. With T = 330 and n = 7 use sections of 409, 410, 689, 690 and 1,800 mm. Expect no fit, because floor(79 ÷ 8) = 9, then 10, 44, 45 and 45 mm. With gap draws alternating between 0 and 1 at 610 mm, g is 35 and the sum of gaps is at most 8 × 35 = 280. No two neighbours differ by more than asin(gap ÷ 215).
3. Milestone 1 starts at B and presses E at 1.00 s. Before pick up and hold exists the stage sends the take at the same instant, and only the transfer and hanger are tested. On tick 94 (1.567 s) the parka is on its hanger. On tick 95 (1.583 s) it is in my hand as a folded parka with the same colour and mark, the title is Nora's and one theft is open. Expect the hanger to swing from 12° to rest by 2.60 s and the motion to end by 2.13 s. Record B, A and Room wide before and after. Close, open, reload and open again. The slot stays empty and only one parka with that ID exists.
4. Milestone 1 repeats B with E held, with E pressed twice, and with a backward step at 1.40 s. The first two give one take. The last gives none, and no hanger moves. Then make `materialise` fail once. Expect a closed front, "It's stuck", no units and no picture of an empty closet. After 1 second a new press shows all five garments. Park the coat at the offsite anchor, fail only the `move` commit and expect the same, with no second registration on the retry. Stop after Inventory's save and before this item's, reload, and expect the same five IDs. Last, make this item's `setup` throw and expect the map and all other features to start.
5. Milestone 1 closes the leaves during a held aim at the parka. The target goes at the start of travel, and E does nothing. Repeat from the hall side of the wall at east 4.70. Expect no target, and none for a resident's `probe`. Record A and Room wide with the leaves closed and expect no added draw calls from the closet.
6. Milestone 2 opens Nora's second-row left drawer, with tops, from C and records C and Room wide. She hangs two of five tops, so three are folded in one column at 5 to 255 mm across and 5 to 205 mm deep. Its height is 3 × 30 + 2 × 5 = 100 mm, below 215. The sight line meets the drawer near east 2.465, up 0.398 and south −4.10. Take the top piece with E. The one below can then be aimed at. The upper right drawer holds knits and training clothes. Its mid and training trousers make two columns of 300 mm, and the training top lies on the trousers, because 5 + 300 + 5 + 300 + 5 + 250 = 865 mm would pass 760.
7. Milestone 2 records D, E and Hall wide for `h0002` on 6 October. Nora's position is the first. It holds her jacket and bag. The shoe rack holds her trainers, and her everyday shoes are on her feet. The coat, winter outer and boots are in the bedroom. Take the jacket from D and the trainers from E. Then start fresh cases on 8, 9 and 10 November at 12:00 with untouched stores. On 8 November the warm set shows. On the 9th and 10th the parka is in front of the coat, with hat, gloves and boots, and the jacket is on the bedroom rail. Bea, `p0004`, changes on 7 November, so her position beside Nora's shows the cold set on all three days. Compare the two in Hall wide.
8. Milestone 2 stages fixture N of the furnishing spec, four students at tidiness 0, with the first one's offset draw 0.5, floor draw 0.34 and athletic style. Expect 3 + floor(1.02) = 4 pieces on the floor and 2 on the chair, in the order training top 0, top 1, bottom 1, mid 1, then top 2 and bottom 2. Index 0 of the top, bottom and mid is worn. Force the first spot to (2.00, 0, −3.00). Record F, G and Floor wide. Nothing lies in the leaf sweep, in the stand areas, which reach south −3.30 in front of the closet and −3.36 in front of the open drawers, or on the walking path. Walk and run across the heap, and expect the same speed and height as on bare floor and no change to the heap. Take it from G. Repeat at tidiness 0.332, 0.334, 0.666 and 0.667. Expect floor clothes only in the first, chair clothes in the first three and none in the last.
9. Milestone 2 stages `h0001` and records A and Room wide. Each partner has 900 mm. Ivo, street style, has 9 pieces with T = 400 mm and g = min(45, floor(500 ÷ 10)) = 45. Maya, thrift style, has 14 pieces with T = 515 mm and g = floor(385 ÷ 15) = 25. The used lengths are 850 and 890 mm. No piece crosses 900 mm. Show the two sections to three people who have not seen the plan. They must match all of Ivo, Maya and Nora to style names from the pictures in at least 7 of 9 answers.
10. Milestone 2 tests overflow and children. Use a classic adult at band 5 with a job and a puffer. They hang 7 tops, a smart top, 2 role tops, 5 bottoms, a smart bottom and 3 outer pieces, which is 19 pieces and T = 670 mm. Give them a 760 mm rail in January. The coat and puffer are in the hall, so n = 17, T = 670 − 70 − 120 = 480 mm and g = floor(280 ÷ 18) = 15. Remove the hall. All 19 pieces give g = floor(90 ÷ 20) = 4, which does not fit. Folding three tops gives floor(165 ÷ 17) = 9 and folding four gives floor(190 ÷ 16) = 11, so expect exactly the last four everyday tops in drawers. A child of 6 at 1.15 m has a scale of 0.676, so a coat drops 677 mm and hangs under a 762 mm rod with 85 mm to spare. Remove every store and expect all pieces `unplaced`, a report and nothing drawn. Record A and Room wide of the short rail and the child's rail.
11. Milestone 2 shows all 72 forms in turn on the rail, in the drawer, on the hook, on the chair and on the floor from A, C, D, F and their wide views, then the eight marks at 1.0 m. Every form rests on its support within 5 mm and no triangle passes through a wall, a shelf or a neighbour by more than 5 mm. Replace one art file with a broken one and expect the plain shape in the right colour. Let a second file arrive after the room has closed and expect it to be released unseen.
12. Milestone 3 sends Nora out with her second top through the dressing owner, or the stage until that exists. The second slot becomes an empty hanger in the same sample, and the first top returns. With tidiness 0.7233 and a drop draw of 0.72 it goes to its store. With 0.73 it goes to the chair. With two pieces there already it goes to the floor. Record F and Floor wide. In a fresh case on Sunday 11 October at 13:58 stage the same piece on the chair. After 1 minute it is still there. After 1 more it is back in its store if I am outside and Nora is home. Stand in the bedroom at 14:00 in a second run and expect it to stay until the next check on Monday.
13. Milestone 3 steals the parka from B on 8 November at 12:00, with the bedroom already issued, and the stage puts me back on the grass. After 1,170 minutes, at 07:30 on 9 November, there is no loss, because the parka is asleep. At 10:00 Nora changes sets. Expect one Inventory commit with the coat, hat, gloves and boots in the hall and the jacket on the rail, and one loss of 9,000 cents with `reportable` true and no suspect. Her next cold-day outfit uses the coat. Record D and Hall wide. In a second run put the parka back before 10:00 and expect no loss, and no open theft after the swap. In a third steal the jacket on 6 October. At 18:00 expect a loss of 3,000 with `reportable` false.
14. Milestone 3 tests the groups. Remove two of a five-top test drawer and expect no loss at 07:30. Remove a third and expect one, because 3 ÷ 5 = 0.6. For one mid force look draws of 0.50 and 0.499 and expect notice only at the second. Let a partner borrow a mid and expect no report. Move a shirt to the floor by its owner's own action and expect no loss.
15. Milestone 3 closes the closet, puts me at (2.50, 0, −1.90), yaw 0, with Nora's stolen parka in my hand, and Nora at (2.50, 0, −3.90), yaw π, 2.0 m away and facing me. Print the light reading at the parka and require at least 0.30. Force the mark draw to 0.352, its real value. The score is 2 + 1 = 3. After 1.0 s of clear view expect one `recognised` event, her head turned to the piece for 1.5 s, one observation with a null actor and empty `objects`, a fact with the parka's ID and no second event that day. Expect none at 0.9 s, with a wall or closed door between us, or with the light map removed. Test the range with lent poses and light: seen at 6.0 m with light 0.30, but not with 0.29 or at 6.1 m with 1. Hold the jacket, whose real mark draw is 0.724, and expect `similar` with a score of 1. Hold her fifth everyday top, which is neutral, reused and unmarked, and expect nothing. Give the parka to me legally and expect nothing. Record this pose and Room wide.
16. Milestone 3 puts the parka back. With it in my hand press E at the open rail from B. At 0.58 s it hangs in its old slot, the hand is empty and the title is unchanged. The theft stays open until Nora's next look at the rail, which clears it and leaves the parka in its slot. Fill the rail to a 10 mm gap and expect "No room" with the garment still in my hand. Let the stage make the closet mine, hang a stolen jacket in it and expect it there after a reload with Nora as its owner.
17. Milestone 4 plans all 1,000 households of the town file with drawn styles and every rail long enough. Expect 27,448 hung, 25,748 folded, 9,972 pairs of shoes, 4,986 hats and gloves and 2,493 bags, 70,647 in all, before the hall, the floor and worn pieces are applied. With them applied each unit appears in exactly one place and the sum is the same. With 760 mm rails expect 301 residents with overflow before the hall takes coats. Run it in reverse order and require the same result and no new Inventory unit. Print live stores in both cities, which is zero until the furniture items exist, and list every unplaced piece.
18. Milestone 4 records each form at 3, 6 and 10 m with both neighbouring levels, from the normal and the wide view. Expect a mean difference of at most 2 of 255 in each channel over garment pixels and no outline moved by more than one pixel. Walk from 12 m to 1 m and back at A and look for a visible change.
19. Milestone 4 opens eight stores within 8 m, six of them full double closets, with three rooms of loose clothes. Expect at most 32 added draws and 100,000 added triangles, 4.2 MB of textures and every piece still visible. Issue Nora's rail 100 times in five clean saves outside the harness. Plan, fit and commit take at most 16 ms at the 95th percentile, the limit Container contents uses. This is chosen. That spec measured 3 to 9 ms for 19 units in a fresh save and a median of 64 ms after 200 stores, so its faster Inventory must be in place. Print both cases. Taking a piece adds at most 2 ms of drawing work to one frame. Use `tools/things/performance-budget/pairs.mjs` and require at most 1 ms a frame for this item at the 95th percentile. Skip 30 days over a swap with 100 staged residents and expect no step above 4 ms, apart from the commits. Print those, because each resident commit takes 150 to 300 ms until Container contents mends a slow listener.
20. Milestone 4 lowers the test ceiling to 2.44 m and repeats A, B, C, F and G. The camera arm may shorten, but the aimed piece must stay in view and be reachable. Then open and leave the test room 20 times and expect the geometry, texture and listener counts of the first time. For each milestone also record Lazeez with feet at (264.561834, 7.755, −260.781460), yaw 0.85 and pitch 0.15, and a fixed camera at (267.663454, 10.25, −259.171350), rotation (−0.22, 1.35, 0). Nothing may differ from a build without this item.

## Out of scope

This item does not choose, fit, wash or sell clothes or animate dressing. It does not model closets, dressers, beds, hampers or doors, or fill bags or pockets, except to keep what is already inside. It adds no outfit screen or loot marker. Shop stock, laundromats, theatre costumes and uniforms on duty belong to their own items.
