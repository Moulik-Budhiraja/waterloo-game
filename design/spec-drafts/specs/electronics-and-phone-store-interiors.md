# Electronics, phone and computer stores

## Summary

Phone, electronics and computer shops in Waterloo and Kitchener have interiors that match what they sell. Customers lift working phones from tables on real tethers, compare televisions on a lit wall, browse accessories on pegs and ask staff for boxed phones kept under lock. A tether that is pulled too far sounds a siren, and a cheap tether tears loose while a steel one drags the phone back. The most valuable small goods sit in the brightest light, so the player can see at a glance what is worth taking and what protects it. Six room recipes serve 52 mapped shops, and six more shops with a repair room receive fixtures from this item. University Wireless, the one phone shop in today's map, keeps its room and gains real goods.

## References

Web pages were read as text on 24 December 2026. No interior photograph, video or game footage could be viewed on the computer used for this spec. Room layouts are therefore inferred, and no timing here is taken from footage.

- [OpenStreetMap](https://www.openstreetmap.org/copyright), through an Overpass extract with base time 2026-12-24T10:39:16Z, under the ODbL. It supplies the shop rows and their positions. Most rows have no check date. The Mobile Klinik row n7926265325 was checked on 1 November 2026.
- [Tocvue T20 phone stand](https://tocvue.com/t20.html), undated. It gives a 59.5 × 61.5 mm base, a 122 mm height, a 2.0 mm steel wire that winds itself in, a 90 dB siren, and sensors on the device, the mount and the base. Take the stand's size, siren and sensing points.
- [DETA phone stand](https://www.szdeta.com/products/10-mobile-phone-security-stand.html), undated. It is 43 mm across and 80 mm high, charges the phone, and stops its alarm after about 4 minutes. Take the second stand shape and the alarm's length.
- [InVue OnePOD comparison chart](https://invue.com/products/onepod-comparison-chart), undated. It lists lift lengths of 15 to 32 inches (381 to 813 mm) and both standard and steel tethers. Take the lift length and the two tether types.
- [InVue Zips](https://invue.com/products/zips), undated. It states that a backup battery keeps the alarm working for up to 36 hours without power. Take that duration.
- [RTdisplay phone tables](https://rtdisplay.com/apple-store-tables-mobile-phone-display-tables/), undated. The search summary gives tables 900 to 1,800 mm long and 750 to 850 mm high. The page itself refused to load, so treat this as weak evidence.
- [Global News on a Conestoga Mall robbery](https://globalnews.ca/news/10017422/waterloo-cell-phone-store-heist-contestoga-mall/), about 10 October 2023. Eight masked people smashed display cases at about 20:30 and left with stock. Take the local evidence for glass display cases that hold goods.
- [CP24 on an Etobicoke robbery](https://www.cp24.com/local/toronto/2025/06/26/video-shows-three-suspects-robbing-cellphone-store-in-etobicoke/), 26 June 2025. Robbers broke the back-room door, failed to open a safe and took phones from a cabinet. Take the locked back room with a cabinet.
- [CP24 on a Scarborough robbery](https://www.cp24.com/news/2025/02/06/smash-and-grab-robbery-at-scarborough-cellphone-store-caught-on-camera/), 6 February 2025. Hammers broke display cases, and phones, tablets, headphones and wires worth $40,000 were taken. Take the mix of goods in the cases.
- [Waterloo Cell Phones & Electronics](https://waterloocellphones.com/), copyright year 2024. It buys, sells and repairs phones and laptops at 251 Hemlock Street, unit 111. Take the mixed trade of an independent shop.
- [Shop layout generator](shop-layout-generator.md), [shop merchandise generator](shop-merchandise-generator.md), [retail shelving and displays](retail-shelving-and-displays.md), [home electronics](home-electronics.md) and [service shop interiors](service-shop-interiors.md) are game specs. None is built yet.

## Player experience

The player walks in from the street and first sees two pale tables with lit phones standing on them. Accessories hang on pegs along the wall. Behind the counter is a door to the stock room. A glass case at the side holds sealed boxes under a bright strip.

E on a phone lifts it off its stand. The screen wakes, and a thin cable pays out behind it with a soft ratchet. The player can turn the phone and look at it, and E again puts it back. Walking away draws the cable tight and drags the arm back towards the table. If the player keeps walking, a shrill siren starts. In a small independent shop the plastic mount then tears off, and the phone is in the player's hand with its siren still sounding behind them. In a carrier shop the steel cable wins, and the phone slips free and whips back to its stand.

Boxed phones are visible but closed off by glass. The player can ask a clerk, who unlocks the sliding door, or can break the pane and reach in. Chargers and cases hang free for anyone to take. An electronics shop adds a wall of televisions playing the same moving picture. The big sets are worth a great deal but need two people, so the phones and laptops remain the obvious prize.

After closing, the tables still hold their phones with dark screens. The boxed stock has moved to a steel cabinet in the back room.

In a good version every phone sits on its stand, every cable runs from the stand to the device, and hands, cable and siren agree. The player can tell a tethered, locked or free item by looking at it. In a bad version phones are painted boxes, cables pass through the table, a prompt explains the lock, and every shop repeats one room.

## Behaviour and numbers

Sizes are width × depth × height in millimetres unless a unit is given. A plan point `u` is metres from the west wall and `v` is metres in from the front glass. Every value without a source below is **chosen**, for the reason beside it.

### Fixtures made by this item

| Fixture | Size | Rules and reason |
|---|---|---|
|Demo table|1,800 × 900 × 900|The height is chosen just above the 850 mm source range so a standing hand reaches the phone without bending. Mass 75 kg, four floor bolts.|
|Upright stand|59.5 × 61.5 × 122|From the T20. Used with a steel tether.|
|Round stand|43 diameter × 80|From the DETA stand. Used with a coil tether.|
|Laptop tether|40 × 40 × 15 puck|Chosen to fit behind a 320 mm laptop. The cable reaches the laptop's hinge edge.|
|Stock cabinet|900 × 450 × 1,950|Steel, two leaves, four usable shelves with 360 mm clear. Chosen to pass a 900 mm staff door on its 450 mm side.|
|Stock cage|3,000 × 3,000 × 2,400|Steel mesh with a 900 mm door, for the large recipe only. Chosen to hold televisions as well as boxes.|
|TV wall panel|6,500 × 140 × 3,000|Holds nine sets, described below.|
|Repair counter|1,200 × 750 × 950|The customer side only: a drop-off mat, a quote card and a lamp.|

A phone table holds six phones, three on each long side at 500 mm spacing. The outer stands are (1,800 − 2 × 500) ÷ 2 = 400 mm from the ends. Stand centres are 150 mm in from the edge. A laptop table holds four, two on each side at 800 mm spacing. The ends are then (1,800 − 800) ÷ 2 = 500 mm from the laptop centres, and a 320 mm laptop leaves 340 mm at each end.

A 75 kg person running at 5 m/s brings 375 N·s. The four bolts release at 400 N·s, so a person cannot move a table. A 1,500 kg car at 3 m/s brings 4,500 N·s and does.

Showcases, peg panels, gondolas, end caps and gates come from `RetailDisplays`. Tills come from `Checkouts`. Television and laptop models come from `home-electronics`.

### Goods, and what protects each

| Goods | Mass | Price | Cents per gram | Protection |
|---|---|---|---|---|
|Phone, bare demonstrator|177 g|59,999|339.0|Tether|
|Phone, boxed, 170 × 95 × 40|420 g|59,999|142.9|Locked showcase or cabinet|
|laptop-14|1,400 g|90,000|64.3|Tether, or boxed in the cabinet|
|Phone case|40 g|2,499|62.5|Peg|
|Earbuds|60 g|2,999|50.0|Peg with a gate tag|
|USB cable|30 g|1,299|43.3|Peg|
|tv-75|21,600 g|130,000|6.0|Wall bracket|
|tv-55|11,000 g|55,000|5.0|Wall bracket|
|tv-24|2,800 g|13,000|4.6|Wall bracket|

Phone and accessory prices come from `shop-stock-and-assortment`. Laptop and television values come from `home-electronics`. When Stock publishes a different price, Stock decides. Boxed size and accessory masses are chosen as plausible retail packs. The computer recipe uses Stock's 89,999-cent laptop.

**The prize rule.** Goods are a prize when one person can carry them and they are worth at least 100 cents per gram or at least 50,000 cents each. Phones pass the first test and laptops pass the second. Earbuds at 50.0 and 2,999 cents pass neither. The tv-55 and larger are worth enough but need two people, so they do not qualify. A prize is never placed loose on a peg or open shelf.

**The light rule.** General light on the floor is 500 lux at 4,000 K. Light on a prize is 1,000 lux, a ratio of 2 to 1, chosen so prizes stand out without glare. No other goods receive more than 600 lux. Light from the television wall is extra.

A demonstrator is a separate Inventory unit with a real owner and zero sale offers. A boxed phone is ordinary Stock. The clerk never sells the table's phone.

### Lifting and returning a demonstrator

The player stands 0.45 m out from the table edge, so the stand is 0.45 + 0.15 = 0.60 m away horizontally. The phone's grip is at 0.900 + 0.122 = 1.022 m, and the shoulder is at 1.374 m. The reach is √(0.60² + 0.352²) = 0.696 m, inside the 1.20 m limit.

| Time after the press | Event |
|---|---|
|0 ms|E is accepted. The stand is reserved for this person.|
|0 to 300 ms|The hand approaches. Moving away or losing sight of the phone cancels.|
|450 ms|Contact. The phone joins the hand, the cable starts to pay out and the screen wakes.|
|600 ms|The hand reaches its viewing pose. Other input is accepted.|

These are the approach and contact times that `home-electronics` already uses. Its rule needs a prepared stance. If the player starts elsewhere, the walk to the stance comes first and time zero is arrival.

- **How it connects.** The offer has no hold `policy`. `begin` returns `'pending'`, and this item reports `contact` and `commit` at 450 ms and `finish` at 600 ms. Arbitration rechecks an uncommitted press as the player moves and cancels it when it stops being valid.
- **Hold and release.** Holding E does nothing more. Without a `policy`, arbitration never reports the release, so releasing E early does not cancel.
- **Return.** While a phone is held, this item offers the return with `continuation: true`, so it outranks nearby offers even when the stand is behind the player. A second press seats the phone at 450 ms.
- **Buffered input.** Arbitration refuses a second press until the first commits at 450 ms. This item keeps one press made between 450 and 600 ms and runs it at 600 ms.
- **Miss.** If the phone is gone or another person holds the stand at contact, the hand returns in 150 ms and nothing changes.
- **Left click.** With a tethered phone in hand it does what a held phone does under its own item. It never detaches the tether.
- **Occupied hand.** The phone uses the right hand. If Inventory has anything in the player's `right` slot, E offers nothing.

A laptop is not lifted. E opens its demonstration page, and the laptop stays on the table. Its cable is 800 mm long too. The player can move it only by the general pickup action, which then follows the tether rules below.

While a phone is attached, its Inventory place stays at the stand. Only its visible pose follows the hand. Lifting a phone is therefore browsing, never taking. Inventory still sees that hand as empty, so another feature can fill it. If that happens, the phone winds back at once.

### The tether

The cable is 800 mm long, chosen within the 381 to 813 mm source range. The hand's viewing pose is 1.150 m high, which is 0.128 m above the grip on the stand. The cable is tight when the phone is √(0.800² − 0.128²) = 0.790 m away horizontally. The arm can trail 0.35 m behind its usual pose, so the body is stopped when the feet are 0.790 + 0.35 = 1.14 m from the stand.

From the normal stance the player can step back 1.14 − 0.60 = 0.54 m. At the limit, outward movement stops and sideways movement slides around a circle. The cable is a drawn curve that hangs between two points and collides with the table top. It never pushes another person. Anyone crossing it makes the holder let go, and the phone winds back.

The pull timer runs while the body is at the limit and movement input points at least 0.5 of full strength away from the stand. It returns to zero as soon as that stops.

| Pull time | Coil tether | Steel tether |
|---|---|---|
|0 to 150 ms|The arm is drawn back and the cable creaks.|The same.|
|150 ms|The siren starts.|The siren starts.|
|600 ms|The mount tears off the phone. The phone is loose in the hand.|The phone slips from the hand and winds back.|

The 600 ms is chosen to be long enough that nobody steals by accident and short enough to act on. A steel cable rewinds at 1.5 m/s, so a full 0.800 m takes 0.533 s and the phone is seated 1.133 s after the pull began.

A steel tether opens only when its stand reaches 0 CP, a cutting tool reports a cut, or a staff member releases it. Register the stand with `DamageModel.registerPart` as a `fixture` with the `plastic` profile. It starts at 100 CP and loses 1 CP for each point of dose. The damage model decides each blow's dose.

An attached demonstrator is registered as `fixed`, which stops every other feature from taking it. At detachment, one Inventory request holds two changes for the same ID, `detach` and then `take`. The `take` puts it in `{actor:'player',slot:'right'}` and carries a `case` and a `location`. Its owner, the shop, becomes the victim. Inventory accepts a `take` only from the producer that registered the item, so this item registers and takes its demonstrators under one source name. Preview the request first and pass the `expected` revisions back. Never commit from inside an Inventory listener, which is refused as `busy`: queue it for the next update. If Inventory refuses, the phone goes back to the stand and the siren continues.

### The siren

The siren sounds from the stand at 90 dB at 1 m, from the T20. Without walls it falls by 6 dB each time the distance doubles, so at 8 m it is 90 − 20 × log₁₀(8) = 71.9 dB. The audio system has no decibel unit. It takes a gain, a near radius `r` and an end radius `R`, and its gain is r ÷ distance until 0.75 × R, then falls to 0 at `R`. Use gain 1, `r: 1` and `R: 64`. At 8 m the gain is 0.125, or −18.1 dB, which is the same fall. `R` is chosen. The audio system reduces the siren through closed doors and glass.

It starts when a cable has been pulled for 150 ms, is cut, or loses its stand. It stops after 240 s of play, or when staff turn a key at the stand. The stand's light flashes red at 2 Hz for the same time. Losing power does not silence it for 36 hours. Each stand sounds once per event, and at most three sirens play together, chosen because more cannot be told apart. This item enforces the three, because the mixer's own limit is 48 voices.

Playing a sound does not make residents hear it. This item must also call `Perception.begin` with `world: 'waterloo'`, `revision: 0`, an empty `points` list, a sound of kind `siren` at the stand, and its own `owner` with serials that rise by one. It calls `end` when the siren stops. That kind carries 128 m, less 8 m for each closed door and 16 m for each wall in the way. A resident who hears it learns of a siren, not who caused it. Gossip today carries only the station shove story, so nobody spreads the theft. The siren does not call the police. The shop's intrusion alarm, its silent mode and the door gates belong to `alarm-and-security-hardware`.

### Showcases and the cabinet

A showcase displays boxed phones, tablets and laptops in cradles behind glass. Its lock, 560 ms slide and breakage follow `retail-shelving-and-displays`. A customer who presses E at the glass asks the clerk. The clerk walks over, unlocks it, opens it and puts one box on the counter. If no clerk is on duty, the case offers nothing and its lock is visible. University Wireless has no clerk today, only a customer standing at reception. Until `Employers` supplies staff, this item draws its own clerk. Such a body has no numeric city ID and is never in `crowd.selected`, so the player can ask at the glass but cannot open a conversation.

Broken glass exposes only the boxes that a reach can meet through the missing pane. Each take reaches contact at 450 ms and frees the hand at 600 ms. The next press can therefore reach contact at 600 + 450 = 1,050 ms, which is 600 ms after the last contact. The 8 boxes on show are split as evenly as possible, so a carrier shop has 4 in each showcase. Four boxes take at least 450 + 3 × 600 = 2,250 ms.

Each box goes straight into the backpack that the player already owns, the Inventory unit `pack` of `city-property`. It must be on the player's back. It holds at most 12 items and 10,000 g in 400 × 260 × 150 mm, and items already inside count. All 8 boxes weigh 3,360 g, use 5,168,000 of its 15,600,000 mm³ and are worth 8 × 59,999 = 479,992 cents. Twelve boxes weigh 5,040 g and use 7,752,000 mm³, so the count is the limit. Satchels belong to residents and are not used here. A boxed phone is 40 mm thick and does not fit a 35 mm pocket. A bare phone does.

A small shop keeps 24 boxed phones and 4 laptops in total. During opening hours 8 phones are in showcases and the rest are in the cabinet. The game clock runs at the speed of real time, so staff have 10 minutes of play after closing to move all boxes to the cabinet. If the player skips time past that point, they are moved at once. The demonstrators stay out with dark screens, so there is always something to see from the street.

One cabinet shelf takes 8 boxes across (8 × 100 = 800 of 840 mm), 2 deep (350 of 400 mm) and 5 high (200 of 360 mm), or 80. Laptops stand on the lowest shelf. The cabinet needs a staff key and then waits 120 s of play time before it opens, with a visible countdown. Skipping the game clock does not shorten the wait. The wait is chosen so that a raid must choose between waiting for the cabinet and leaving with the demonstrators. Breaking the steel doors follows the damage model and skips the wait.

### The television wall

Three columns are 1.75 m apart. Each has a tv-65 centred 1.150 m above the floor and a tv-55 centred at 2.100 m. The lower set spans 0.7345 to 1.5655 m and the upper 1.7465 to 2.4535 m, which leaves 181 mm between them. Three columns span 2 × 1.75 + 1.449 = 4.949 m of a 5.400 m field.

A fourth column, in a field 1.100 m wide, has a tv-43 centred at 1.150 m, a tv-32 at 1.700 m and a tv-24 at 2.150 m. Their gaps are 61.5 mm and 79.5 mm. The two fields total 6.500 m. A 300 mm deep shelf with soundbars runs at 0.550 m, below the lowest screen.

All nine sets show one programme, `shop-reel`, on the one shared canvas that `home-electronics` allows. It is a 60 s loop of original scenes: water, leaves, traffic lights and coloured fruit. One set plays sound at 55 dB at 1 m. The others are silent. Sets turn on at opening and off at closing.

A wall bracket takes 2,400 ms to release before contact, from `home-electronics`. The tv-43 and smaller can be carried by one person, and larger sets are refused with “Needs two people”.

### Room recipes

All rooms use the layout generator's rules: a 1.50 m arrival square, 1.20 m main routes, 0.90 m staff paths and a till with 1.20 m clear in front and 0.90 m behind. Room sizes are chosen to hold the listed pieces with those paths. The real units have not been measured. Ceilings are 3.00 m high, except in the large shell, whose walls are 6.40 m.

| Recipe | Size (m) | Main pieces |
|---|---|---|
|`carrier`|7.0 × 13.0|2 phone tables, 6 peg panels, 2 showcases, 2 till stations, 1 cabinet|
|`independent-phone`|6.0 × 10.0|1 phone table, 4 peg panels, 3 showcases, till, repair counter, 1 cabinet|
|`device-showroom`|12.0 × 16.4|5 phone tables, 4 laptop tables, 6 peg panels, 4 showcases, 2 tills, 2 cabinets|
|`electronics`|10.0 × 18.0|TV wall, 2 phone tables, 2 laptop tables, 2 gondolas, 8 peg panels, 4 showcases, till, 1 cabinet|
|`computer`|7.0 × 12.6|1 laptop table, 1 desktop table, 4 peg panels, 2 showcases, till, repair counter, 1 cabinet|
|`electronics-large`|58.0 × 54.5 shell|4 TV walls, 14 phone tables, 10 laptop tables, 30 gondolas, 40 peg panels, 20 showcases, 1 cage|

**Carrier.** Both tables are centred at u 3.50, at v 3.40 and 6.40, with their long side along v. They span v 2.50 to 4.30 and 5.50 to 7.30, so the cross aisle is 1.20 m. The west wall has four peg panels from v 2.20 to 5.80. The east wall has two showcases from v 2.20 to 4.60 and two peg panels from v 4.80 to 6.60. The aisles are 3.05 − 0.30 = 2.75 m and 7.00 − 0.55 − 3.95 = 2.50 m. The till line covers u 1.70 to 5.30 and v 8.50 to 9.25, which leaves 1.20 m after the second table and 0.95 m to the partition at v 10.20. The west gap has a 0.80 m panel and a 0.90 m staff gate. The back room is 2.70 m deep.

**Independent phone.** One table spans v 2.40 to 4.20 at u 3.00. The counter line starts at v 5.85, 1.65 m beyond it. From the west it is a 0.60 m panel, a 0.90 m gate, a 1.80 m till, a 1.20 m repair counter, a 1.20 m showcase and a 0.30 m panel, which totals 6.00 m. The showcase's doors face the staff. The partition is at v 7.50. Four peg panels are on the west wall and two showcases on the east, from v 2.00.

**Electronics.** The television wall is on the partition at v 14.40, centred at u 5.00. The 2.40 m in front of it stays clear. Two columns of pieces are centred at u 2.75 and 5.65, at v 3.50, 6.70 and 9.90. The front four are tables and the last two are gondolas. Peg panels line the west wall from v 2.40 to 9.60. The till is on the east side at v 2.40 to 4.20, and the four showcases follow from v 5.40 to 10.20. An eye at 1.60 m, 1.00 m inside the door, looks over a 1.70 m gondola end at v 10.80. Its sight line meets the wall at 1.60 + 0.10 × 13.40 ÷ 9.80 = 1.737 m, below the upper sets' 1.7465 m edge. The top row is always visible.

**Device showroom.** Nine tables stand in three columns centred at u 3.00, 6.00 and 9.00 and three rows centred at v 3.50, 6.70 and 9.90. The aisles between columns are 2.10 m. The till line starts at v 12.00 and the partition is at v 13.65.

**Computer.** The laptop and desktop tables are centred at u 3.50, at v 3.30 and 6.30. The counter line starts at v 8.40, and holds a 1.80 m till beside the 1.20 m repair counter. The partition is at v 10.05. The desktop table has three monitors, with their towers bolted to a rail under it.

**Large.** `big-box-stores` owns the shell, entrance, tills, pickup door and docks. This item supplies the department plan inside it, with 2.00 m aisles. Televisions line the back wall, phones are next to the entrance and boxed large sets are in the cage.

**Smaller rooms.** Remove pieces in this order until every path passes: gondolas, the second row of tables, showcases beyond one, peg panels beyond two, then the last table. In a room 4.0 m wide, a table with pegs on one wall leaves (4.0 − 0.3 − 0.9) ÷ 2 = 1.40 m per side and fits. At 3.0 m it leaves 0.90 m and is removed. The shop then has tethered phones on its counter. A room under 3.9 m wide has no showcase, and one from 3.9 to 5.0 m wide puts its single showcase in the counter line, where 1.80 + 0.90 + 1.20 = 3.90 m. One table, the counter and a back room need 2.50 + 1.80 + 1.20 + 0.75 + 0.95 + 2.40 = 9.60 m of depth. A shallower room loses its back room first and keeps the cabinet behind the counter. Below 3.0 × 6.0 m the recipe returns `equipment-unmet` and names the missing piece.

**Tether type.** `carrier`, `device-showroom` and `electronics-large` use steel. The other three use coil. This is chosen so that the player can learn the difference by looking: the steel stand is tall and square, and the coil stand is short and round with a curled cable.

### Shop life

A browsing customer stays at one demonstrator for 20 to 90 s, drawn evenly from the branch's seed, then returns it. At most half of the demonstrators, rounded down, are in use by residents at once. In a carrier shop that is 6 of 12. Both values are chosen to keep a phone free for the player. Nothing in today's game sends residents to a demonstrator, and interaction arbitration serves only the player. Until a planner does it, this item draws its own browsing bodies and moves them through `command`. They cannot be talked to, for the same reason as the clerk.

A stolen or broken demonstrator leaves an empty stand with a loose cable. Its Inventory ID is never reused: a removed ID can never return, and removing a stolen unit would delete it from the thief's hand. The replacement is therefore a new unit with a new key, registered in the branch's next revision. It arrives at 10:00 on the second day the shop opens after the loss. Two open days is chosen so that the player sees the loss on a return visit.

## States and edge cases

**Demonstrator.** The states are `seated`, `reserved`, `held`, `taut`, `rewinding`, `detached`, `missing` and `broken`. A detached phone never returns to `seated` unless staff put the same Inventory unit back.

**Tether.** The states are `attached`, `taut`, `torn`, `cut` and `released`. Its siren is separately `quiet`, `sounding` or `silenced`.

| Situation | Result |
|---|---|
|Player falls, is hit or is arrested while holding a phone|The hand opens. The phone rewinds at 1.5 m/s.|
|Table is overturned|Attached phones stay with their stands. Each stand whose base leaves the table sounds.|
|Two people reach for one phone in the same frame|This item's `command` decides, because arbitration knows only the player. The earlier reservation wins, then the lower actor ID. The other hand never moves.|
|Phone is held when the shop closes|The clerk's closing step waits 30 s, then the phone rewinds.|
|Power fails|Screens and televisions go dark. Tethers, locks and sirens keep working.|
|Showcase breaks while a clerk reaches inside|The clerk's reach cancels. Glass damage belongs to the breakage owner.|
|Player leaves with an unpaid peg item|`RetailDisplays.crossing` reports it. This item does nothing more.|
|Cabinet countdown running at a reload|It restarts at 120 s if the door had not opened.|
|Tenant changes|Old fixtures, reservations and sirens end before the new room is shown.|
|Fire or water damage|Phones and televisions stop working by the damage model's rules. Their prices stay with Stock.|

**Walls, glass, doors and floors.** A press needs a clear line from the shoulder to the control. A phone cannot be lifted through glass, from behind the counter's locked gate or from another floor. A table is placed only where the floor varies by 5 mm or less under it.

**Two bodies.** A person and a table both keep their shape: the person stops or slides, and the table stays. A thrown object that hits a phone moves it only within its cable. The phone and the object both take their damage.

**Weather, season and time.** Weather does not change the room. After dark the shop's light and televisions are visible through the glass. After closing, one night light remains at 50 lux.

**Failure, restart and late results.** If one model fails to load, only the fixtures that use it are missing, and the audit names them. If a room load is cancelled, its models, light records, sounds and offers are released. Inventory has no way to undo a registration, and it replays every registration at the next start. So register a branch's units only after its room is ready and shown, and keep them after it unloads. A cancelled load has then registered nothing. Each load has a generation number, and a result from an older generation is discarded. A command repeated with the same serial returns its first result. An unknown command throws an error that names it.

**Saved state.** Version 1 saves only differences from the seeded room: missing or broken demonstrators with their return dates, torn or cut tethers, seconds left on each siren, open or broken locks, the last Inventory revision of each branch and the minute stock was moved to the cabinet. Phones in a hand are saved as seated. Leave a field out when it has no value, because the store refuses `undefined`.

The host's `accepts` judges the whole record. If it returns false, the record is protected and this item can never save again. So `accepts` checks only the version and the outer shape. `setup` then checks each branch in `ctx.saved` and resets a damaged branch alone.

## Interfaces

Code goes in `src/things/electronics-and-phone-store-interiors/`, Blender sources in `tools/things/electronics-and-phone-store-interiors/` and exports in `public/assets/things/electronics-and-phone-store-interiors/`. List only built features in `requires`. A missing ID or an error thrown in `setup` stops every feature and the map, so `setup` must catch this item's own failures. An error thrown in `update` releases this feature and everything that requires it, so catch those too. `ctx.get` works only for an ID in `requires`, so a service cannot be looked up later. When a service in the table below is built, add its ID to `requires` in the same change that uses it.

Milestone 1 requires `capture-harness`, `level-of-detail`, `material-library` and `night-light-rendering`. Milestone 2 adds `interaction-arbitration`, `inventory-and-ownership`, `perception`, `damage-model`, `audio-system` and `save-state`. Milestone 3 adds `game-clock`. Check each ID against its folder's `thing.ts`.

### Provided

```ts
type DeviceTrade = 'carrier'|'independent-phone'|'device-showroom'|'electronics'|'computer'|'electronics-large'
interface DeviceShops {
  recipe(trade: DeviceTrade, unit: string): ShopRecipe
  fixtures(kind: 'phone-table'|'laptop-table'|'counter-tether'|'tv-wall'|'repair-counter'|'cabinet'|'cage'): FixtureDefinition
  demos(branch: string): readonly DemoView[]
  prizes(branch: string, observer: string): readonly PrizeView[]
  command(request: DemoCommand): DemoResult
  cut(tether: string, actor: string, tool: string, serial: number): DemoResult
  audit(city: 'Waterloo'|'Kitchener'): DeviceShopAudit
  provideRepairs(source: RepairSource): () => void
  subscribe(listener: (change: DeviceShopChange) => void): () => void
}
```

- `command` accepts `lift`, `return`, `ask`, `unlock`, `silence` and `replace`. Results are `committed`, `duplicate`, `stale`, `reserved`, `blocked`, `closed`, `no-staff` or `broken`. An unknown kind throws an error that names it.
- `prizes` returns position, value, mass, protection and whether the observer can see each prize. It never reveals boxes inside a closed cabinet. For a resident, `observer` is the resident-model ID and sight comes from `Perception.probe`. Perception does not track the player, so for `player` pass `probe` a pose built from the camera. Put each test point 20 mm in front of the goods with detail `appearance`, which can be seen to 20 m in full light. Indoors, Perception reads brightness from the room's baked light map, not from this item's lights. A room without a map reads 0, and nothing in it is seen.
- `provideRepairs` lets `service-shop-interiors` supply repair quotes. That item lists this one in its `requires` for `fixtures`, so requiring it back would be a cycle that stops the host. It calls `provideRepairs` from its own `setup`. The returned function removes the source.
- Events are `lifted`, `returned`, `taut`, `siren`, `detached`, `case-opened`, `cabinet-opened`, `emptied` and `restocked`. They are sent after the state is committed. A listener that throws is logged and does not stop the rest. A listener may only mark work for its own next update, so a slow one cannot delay a command.

### Used

| Need | Service | Until it is built |
|---|---|---|
|Room plan and routes|`ShopLayouts.prepare`, `publish`, `station`, `validate`|The test hall and University Wireless only. The recipes' fixed positions are used, with a local path check.|
|Pegs, showcases, gondolas and gates|`RetailDisplays.propose`, `fit`, `bind`, `begin`, `contact`, `crossing`|Plain fixtures of the documented size from this item. Locks open by the test control. No gate reports.|
|Goods on fixtures|`Merchandise.registerFixture`, `ready`, `view`, `contact`|A fixed set of drawn packs in the same slots. Only prizes can be taken.|
|Stock and price|Stock `pick`, `take`, `fill`, `quote`|The prices in this spec|
|Tills|`Checkouts.bind`, `attach`, `begin`, `points`|The existing counter model with no new sale|
|Televisions, laptops and monitors|`home-electronics` `definitions`, `registerProgramme`, `setSupply`, `operate`|Plain models of the listed sizes, and one shared 512 × 288 canvas|
|Hours and staff|`BusinessHours.status`, `Employers.coverage`|10:00 to 18:00 from Monday to Saturday, marked assumed|
|Lifting with E|An interaction-arbitration provider with `query`, `begin` and `cancel`, and `report` on its handle|Built. A `query` that throws is removed for good, so catch errors inside it.|
|Taking and carrying|Inventory `register`, `serial`, `preview` and `commit`; `pick-up-and-hold` for general pickup|Inventory is built. Today's grips already carry a phone. Boxes and laptops use this item's test grip.|
|Boxes from Stock|Inventory `take` through Stock, which registered them|This item registers the boxes itself. When Stock is built it registers all later boxes, and existing ones keep their first producer.|
|Repair work|`ServiceShops.quote` through `provideRepairs`|The mat and card are visible and the clerk offers no repair.|
|Hearing and seeing|`Perception.begin` and `probe`|Built|
|Damage, sound, light, text, detail, time and save|The built features of those names|Built|

When a tethered phone and a loose item are both in reach, arbitration picks the one the player aims at directly. If neither or both are aimed at, higher `priority` wins, then the smaller distance from the crosshair on screen, then the nearer one. Give a lift priority 160, the same as today's `operate` actions. While a tether is attached, this item decides whether the phone can leave. After detachment, Inventory and the pickup owner decide everything.

### Hooks for dependents

- **`heist-electronics-store`** uses `prizes`, the cabinet's 120 s wait, `cut`, `emptied` and the after-hours stock rule. It owns the plan, the crew and the silent alarm's clock. Each demonstrator taken sends its own `detached` event.
- **`phone-handset-variety`** replaces the demonstrator model by registering a model for each stand position. Every model must fit 80 × 165 × 12 mm and expose one tether point on its back. Until then, use a copy of `Mobile` from `public/assets/device-models.glb`, which is 75 × 151 × 11 mm. It has 752 triangles, so this item exports a copy reduced to 600 at L0.
- **`shoplifting-and-loss-prevention`** reads `taut`, `siren` and `detached`. It decides how staff react.
- **`alarm-and-security-hardware`** receives broken glass, forced cabinet doors and gate crossings. It decides whether the shop's alarm sounds.
- **`crime-store-robbery`** may command `unlock` through a clerk who has given in. The cabinet's wait still applies.

### Existing game

- **Keep** `wireless` in `src/city-lester-service.ts`, its shell, lights, reception desk, counters, racks and waiting seats. Keep the name `Ringing phone`, the text key `city-lester-service.action.try-the-demo-ringtone` and its one interaction, because `tests/city-retail.test.mjs` runs that action and requires a sound and a changed pose within 0.227 s.
- **Move** the 20 other painted phones into a separate assembly named `Display phones`, with the same shapes and positions. There are 6 above reception and 2 × 7 on the side counters. Move the 2 × 4 × 23 = 184 painted cases, with their 184 black inserts, into one named `Display cases`. Give each `assembly` its own name, as `Ringing phone` has, so the feature can find it in the room's group and hide it once its replacement is ready. The room is rebuilt on each visit, so do this again each time. If this item catches a failure of its own, it shows them again.
- **Replace**, in the running game, the 14 counter phones with boxed phones behind the existing glass, the 6 phones above reception with unlit samples, the demo phone with a coil-tethered demonstrator, and the painted cases with instanced packs. Lifting the demonstrator plays the old ringtone once at contact. While the feature is running, its E action replaces the old one. Find the old `ActionPoint` in the room's `activity.points` and set its `radius` to −1, which `src/life.ts` already skips, then restore 1.938 when the fallback returns. The old point stays registered, so there is never a second offer and the shop test still finds one service point.
- **Keep** `src/device-market.ts`, `src/device-services.ts`, `tools/device-models.py` and `public/assets/device-models.glb`. Used-device listings and the player's own phone are unchanged.
- **Keep** the shop's icon in `src/things/map-icon-set/campus.ts` and its sign in `tools/city-marks.mjs`. Keep its entries in `src/things/phone-network-and-numbers/v1.ts` and `src/things/localized-text-system/messages.ts`. **Delete** no file. No saved value needs migration.

`service-shop-interiors` says University Wireless stays unchanged because no source shows a repair counter there. This spec agrees about repairs and adds none. Its painted “REPAIRS” label stays as it is.

## Coverage

The extract was counted by script after rows outside latitude 43.3 to 43.6 and longitude −80.7 to −80.3 were removed. The output was `mobile_phone: 37, telecommunication: 3, electronics: 14, computer: 4, hifi: 1`, or 59 rows. The wishlist's older estimate was 22 + 12 + 5 = 39.

| Use | Waterloo | Kitchener | Total |
|---|---|---|---|
|`carrier`|12|18|30|
|`independent-phone`|4|2|6|
|`device-showroom`|1|1|2|
|`electronics`|4|5|9|
|`electronics-large`|1|1|2|
|`computer`|1|2|3|
|Room published by `service-shop-interiors`|2|4|6|
|Left out|1|0|1|
|Total|26|33|59|

The first six rows total 52 rooms. The trade assigned to each name is inferred from the name and tag, except where a source is listed above. The builder records each as `inferred`.

- **`carrier`, Waterloo.** n4526546254, n6647070013, n6647070014, n6647078842, n6647078844, n6647114030, n6647114032, n6647114040, n6647114047, n6647114062, n6647114063 and n7926265315.
- **`carrier`, Kitchener.** n1136693046, n1616144214, n7926265328, n14362891101, n1136693115, n2451245636, n7873462067, n7926436835, n1136693149, n6644326646, n6644355538, n6644355539, n6644355540, n6644355541, n6644389706, n9885832660, n1136693287 and n7926436851.
- **`independent-phone`.** n5368660997 (University Wireless), n6647070015, n6647152054 and n11950598309 in Waterloo; n1136693093 and n6644355537 in Kitchener.
- **`device-showroom`.** n6647152042 and n6644355546.
- **`electronics`.** n4826287768, n6647069996, n6647114026 and w133940771 in Waterloo; n924217254, n1136693378, n7065493163, w67792408 and w67792383 in Kitchener.
- **`electronics-large`.** w133561387 and w40451455.
- **`computer`.** n2351713903, n2127975052 and w205014622.
- **Published by the service shops.** n12279430619, n6647069986, n1136693178, n7926265325, n6644326647 and n5775909416. That spec already claims them. It keeps the room, bench and tickets, and takes tables, tethers and pegs from `fixtures`.
- **Left out.** n12590375101 is an electronics recycler, not a shop.

Seven rows tagged `electronics_repair` belong to `service-shop-interiors`. Five game shops and four appliance shops also have other owners.

**Today's map.** Only University Wireless, block 2100280103, exists as a room. It is at 7.30 × 15.26 m on the ground floor. Waterloo Cell Phones, at 251 Hemlock Street, is about 1,004 m from the map's centre and so inside its 1,300 m radius, but the map data has no shop block for it. The audit lists it as `waiting: no unit` until tenancy supplies one. All other rows wait for their city tiles.

**Variation.** Each branch seed picks one of four table tops, three floors, three accent colours and two peg finishes, or 4 × 3 × 3 × 2 = 72 looks, each equally likely. Two neighbouring shops with the same recipe must differ in at least two of the four. The audit prints ID, name, trade, evidence, unit, room size, placed pieces, unmet pieces and status. Its placed, waiting, neighbour-owned and left-out rows must total 59.

## Art direction

The rooms are clean, bright and a little anonymous. Tables are light ash or white laminate, walls are off-white, and one accent colour marks each shop. Carrier shops look tidy and spare. Independent shops look fuller, with more hanging stock, handwritten price cards and a worn counter edge. Computer shops add cables, stickers and visible dust on tower vents.

Use the material library's wood, laminate, steel, clear glass, plastic, rubber and painted board. Tethers are matte black rubber or bright steel. The table edge has a 2 mm rounded corner. Cable holes, screw heads, a charging light, screen reflections and fingerprints are visible at 1 m. Wear is limited to table edges, peg paint and the floor at the till.

Every brand, phone screen, poster and television scene is original. A real shop's name may appear as plain text where tenancy allows it. No carrier colours, logos or uniforms are copied. Price cards have 6 mm capitals. No floating labels are used.

Render the tables, stands and cabinet beside the approved indoor asset in [the art reference set](art-reference-set.md). Until one is approved, use the interior shell kit's bay.

### Detail with distance

| Piece | L0 | L1 | L2 |
|---|---|---|---|
|Demo table|1,200|400|60|
|Stand and cable|300|90|12|
|Phone|600|120|12|
|Cabinet|1,500|400|60|
|TV bracket|120|24|0|

Choose a level by projected size through `level-of-detail`. L1 begins when a table is under 220 pixels wide and L2 when it is under 70, both chosen as starting points. Move a change farther away if it fails the pixel check. Cables remain at every level where a phone is wider than 4 pixels.

### Budgets

These limits are chosen from the sums below. Nothing has been timed.

The `electronics` room at full detail has 4 tables (4,800), 20 stands (6,000), 12 phones (7,200), 8 laptops at 1,500 (12,000), 8 peg panels at 8,000 (64,000), 4 showcases (32,000), 2 gondolas (16,000), 9 televisions at 400 and their brackets (4,680), 224 pegs with 2 visible packs at 60 (26,880) and 10,000 for the till and fittings. The total is 183,560 triangles. The limit is 185,000.

The large store shows one such room at full detail and the rest reduced: 15,000 for three more television walls, 30 gondolas and 40 peg panels and 20 showcases at 500 (45,000), 24 tables with stands and phones at 825 (19,800) and distant packs (26,880). That is 185,000 + 106,680 = 291,680. The limit is 295,000.

| Limit | One shop | Large store |
|---|---|---|
|Triangles|185,000|295,000|
|Colour draws|26|40|
|Texture memory owned by this item|4.2 MB|4.2 MB|
|Sirens at once|3|3|

This item shares three 1,024-pixel maps for colour, normal and packed surface detail, in BC7 or ASTC 4 × 4. Each uses 1,398,128 bytes with mips, so three use 4,194,384 bytes. Phone screens use a 4 × 4 grid of 256-pixel cells in the colour map: 4 × 256 = 1,024. Each cell has 8 pixels of border, which leaves 240 usable. Goods, showcases and televisions are charged to their own items.

## Milestones

```json
[
  {"title":"Build the test hall and a furnished carrier shop","goal":"Deliver the test hall, demo table, both stands and tethers, stock cabinet and the carrier recipe, with real aisles, collision, lighting and the smaller-room rules."},
  {"title":"Lift, return and pull tethered phones","goal":"Let the player and residents lift and return a demonstrator, feel the cable reach its limit, set off the siren, tear a coil tether and lose a phone back to a steel one."},
  {"title":"Lock, sell, break and restock the valuable goods","goal":"Fill showcases and the cabinet, serve a customer through a clerk, take boxes through broken glass, run the cabinet wait, and carry losses through closing, reload and restocking."},
  {"title":"Add television walls, showrooms and computer shops","goal":"Build the nine-set television wall on one shared programme and the electronics, device-showroom and computer recipes, each recognisable from the street."},
  {"title":"Open independent shops and University Wireless","goal":"Build the independent recipe with its customer-side repair counter, and give University Wireless real goods and one tethered phone while its room and old fallback keep working."},
  {"title":"Serve both cities at every distance","goal":"Add the large-store department, supply recipes for all 52 rooms and fixtures for six more, report every waiting row, and prove reduced detail, cost and clean unloading."}
]
```

## Acceptance checks

None of these checks has been run. The expected values were worked out from this spec, the map data and the code.

**Setup.** Use capture-harness cases in Chrome on Ralph, the Mac mini, at 1,440 × 900 and scale 1. Set `when: "2026-10-06T13:00:00-04:00"`, a Tuesday, `seed: 37` and sky Clear. Wait for `game`, `fonts`, `terrain`, `pose` and `electronics-and-phone-store-interiors/ready`. One tick is 1/60 s, so times are allowed one tick of error. Reload and performance checks run on an ordinary `?qa` page, because the harness replaces timers. Use `walk.freeze()`, then `walk.step(1/60)`. Before a reload, make sure that at least one change has been saved, then wait until the save snapshot reads `durable`. A feature that has never saved reads `empty`. After a reload, call `open` again for the same branch.

The `ready` name exists only after `registerCapture` is called with this item's `ready` function, which milestone 1 adds. Give every case the pose x 56.90, z 86.60, because the harness fails if the player ends more than 0.1 m from the pose after `prepare`. On today's map that point is open ground, 2.6 m from Tatham Centre. `prepare` lifts the player to the hall at the same x and z. Harness cameras take angles and a fixed 56° lens, so they cannot make the views below. A page script in the harness browser calls `stand` and `camera`, steps the game, and captures the canvas itself.

**Test hall.** Milestone 1 delivers `walk.electronicsQA`, on localhost with `?qa` only. The hall floor is at y = 100.00 m, above every building on the map, whose highest recorded top is 87.68 m. Its front glass is on z = 90.00 and faces south, with an 8 m apron. A room of width `w` puts plan point (`u`, `v`) at x = 57.80 + u − w ÷ 2, z = 90.00 − v. The hall registers its own floor, walls, camera and sight solids, and shows one room at a time.

Milestone 1 provides `open(recipe, options)`, `close()`, `stand(name)`, `camera(position, target, fov)`, `read()`, `level(n)`, `obstacle(box)` and `stats()`. The recording camera is set after `walk.update` and before `walk.render`, so it does not move the player or their aim. Milestone 2 adds `press(key, at, up)`, `move(direction, from, to)`, `resident(name, action, at)`, `trace()`, `knock()`, `refuse(change)` and `damage(part, points)`. Milestone 3 adds `clerk(on)`, `date(iso)`, `advance(minutes)`, `power(on)`, `save()` and `restore()`. Milestone 4 adds `fail(model)`, which makes one model load fail. Milestone 5 adds `repairs(on)`, which installs a test repair source quoting 4,500 cents, and `fallback(on)`, which makes this item act as if its own University Wireless models had failed. Milestone 6 adds `audit(city)` and `stress(count)`. Hall residents and clerks are this item's own bodies. They stay still unless commanded, and every draw uses seed 37. `date` and `advance` change the hall's clock only, so the light stays fixed.

1. Milestone 1. Normal view. Call `open('carrier')` and `stand('demo-2')`. The feet are at u 2.60, v 3.40, which is x 56.90, z 86.60, facing east at 0.45 m from the table. Use the player camera at pitch 0.15 rad. Expect three phones on the near side, each on an upright stand with a cable, readable price cards and no part through the table. Render the table beside the reference asset.
2. Milestone 1. Wide view. Use `camera([57.8,101.7,97.0],[57.8,101.3,81.0],80)`. Expect both tables, the peg wall, the showcases and the till line to be told apart through the glass. `read()` gives 2 tables, 12 phones, 6 peg panels with 6 × 28 = 168 hooks, 2 showcases, 2 till stations and 1 cabinet.
3. Milestone 1. Placement and light. The table centres are at (57.80, 86.60) and (57.80, 83.60), within 5 mm. The stand of `demo-2` is at (57.50, 86.60). Walk a body of 0.30 m radius both ways through each aisle and expect no contact with fixtures. The night-light service's `at(point, normal)`, with the normal pointing up, reads a `lux` of 500 on the floor and 1,000 on the table, within 10%. Set each lamp's candela in this hall until it does.
4. Milestone 1. Edge cases. Open `carrier` at 4.0 × 10.0 m and expect one table and every remaining customer path to be at least 1.20 m wide. Open it at 3.0 × 6.0 m and expect no table and at least one tethered phone on the counter. Open it at 2.8 × 5.0 m and expect `equipment-unmet` with the missing piece named. Put a 1.0 m box in the west aisle and expect the path check to name it.
5. Milestone 2. Normal action. At `demo-2`, press E at 0 and release it at 50 ms. Expect the hand to meet the phone at 450 ms, the screen to be lit, and input to return at 600 ms. Inventory still places the phone at its stand. Press E at 2,000 ms and expect it seated at 2,450 ms. In another run, press again at 500 ms and expect the return to begin at 600 ms and seat the phone at 1,050 ms.
6. Milestone 2. Steel tether. Lift `demo-2`, then move west at full input from 1,000 ms. The feet stop 1.14 m from the stand, at x 57.50 − 1.14 = 56.36. Call the first tick at the limit T. Expect the siren at T + 150 ms, the phone to leave the hand at T + 600 ms, and the phone seated by T + 1,133 ms. Inventory has no `take`. Stop pushing at T + 100 ms in another run and expect no siren.
7. Milestone 2. Coil tether. Repeat with `options.tether: 'coil'`. At T + 600 ms expect the phone loose in the hand, one `take` that names the shop as victim, an empty stand and a torn cable. The audio system's `observe` cue gives the stand's position, not the player's. The audio `transfer` function, called for a listener 8 m away with `r` 1 and `R` 64, returns a gain of 0.125, which is 71.9 dB from a 90 dB source. The siren stops 240 s after it began. An observer pinned with `track` 100 m south, through the front glass, hears kind `siren`, and one pinned 130 m away hears nothing.
8. Milestone 2. Wide view. Use `camera([54.9,102.6,82.0],[57.6,101.0,86.6],60)` during check 6. In every frame from 450 ms to T + 1,133 ms, the cable joins the stand and the phone, stays above the table top and is no longer than 800 mm.
9. Milestone 2. Edge cases. Let the player press E and the hall's `resident` control lift the same phone in the same tick. Exactly one hand moves. Try to lift a phone through the front glass and expect no offer. Knock the player down while holding a phone and expect it to rewind. Force Inventory to refuse in check 7 and expect the phone back on its stand. Bring a steel stand to 0 CP with `damage` and expect a siren and a free phone. Send one command twice and expect `duplicate`, and an unknown command and expect a named error.
10. Milestone 3. Normal sale. Call `clerk(true)`, then press E at a showcase. The clerk unlocks it, the leaf travels 560 mm in 560 ms, and one box is placed on the counter. The case then holds one box fewer and is locked. With no clerk, expect no offer and no change.
11. Milestone 3. Broken glass. Bring one showcase's pane to 0 CP. With an empty `city-property` pack on the player's back, press E again as soon as input returns. Its 4 boxes are contacted at 450, 1,050, 1,650 and 2,250 ms, and each becomes one `take` into the pack. In another run, open with `options.boxes: 13`, a test stock that puts 13 boxes in one half as 2 layers of 5 and one of 3. They weigh 13 × 420 = 5,460 g, under the half's 8,000 g limit. Expect the twelfth contact at 450 + 11 × 600 = 7,050 ms and the thirteenth box refused, because the pack holds 12 items. An intact pane beside the broken one still blocks the hand.
12. Milestone 3. Wide view, before and after closing. Use the camera of check 2 at 17:50 and at 18:10. At 17:50 expect 8 boxed phones in the showcases and 16 in the cabinet. At 18:10 expect 0 and 24, with 12 dark demonstrators still on the tables. `prizes` does not list the boxes in the closed cabinet.
13. Milestone 3. Cabinet and reload. Use the staff key and expect the door to open 120 s later. Reload after 60 s and expect a new 120 s wait. Cut the power and expect the wait and siren to work and the screens to be dark. Tear off one demonstrator on Tuesday 6 October 2026, reload, and expect its stand empty on Wednesday and Thursday before 10:00. The replacement appears on Thursday 8 October at 10:00, the second open day after the loss. The new phone has a new Inventory ID, and the stolen one is still in the player's hand. Corrupt one branch's data inside this item's save record, reload, and expect only that branch to reset and later changes to save.
14. Milestone 4. Normal view. Open `electronics` and stand at u 5.00, v 12.30, facing the television wall. Expect nine sets with the same picture, gaps of 181, 61.5 and 79.5 mm, and lower edges no lower than 0.7345 m. One set has sound. Try to take a tv-55 and expect “Needs two people”. A tv-43 leaves its bracket no earlier than 2,400 ms after the hand arrives.
15. Milestone 4. Wide views. Open `electronics`, `device-showroom` and `computer` in turn, and use `camera([57.8,101.7,98.0],[57.8,101.3,78.0],80)`. The three must be told apart without signs. `read()` gives 9, 0 and 0 televisions, and 12, 30 and 0 demo phones. It gives 8, 16 and 4 demo laptops.
16. Milestone 4. Edge cases. Stand at u 4.20, v 1.00 with the recording eye at 1.60 m and expect every upper television to be fully visible above the gondolas. Remove power and expect all nine sets to go dark in one tick. Fail the television model's load and expect the rest of the shop to work and the audit to name the wall. In `stats()`, the nine sets use one programme canvas.
17. Milestone 5. Normal view. Open `independent-phone` and stand on the customer side of the repair counter. Expect a mat, lamp, quote card and round coil stands. With no repair source, the clerk offers no repair and nothing is charged. Call `repairs(true)` and expect the card to show 45.00. `ServiceShops` is not built, so this proves only the connection. `service-shop-interiors` must repeat the check with its own quote.
18. Milestone 5. University Wireless. Travel to the entry at (518.61, −585.57), enter, and stand at `room.world(0.672, 2.95)`, which is near (523.89, −585.66), facing the counter. Do not stand on the old action point at (0.661, 2.661): it is only 0.08 m from the counter's front at 2.585, so a 0.30 m body does not fit. The phone is near (524.53, −586.01), 0.73 m away. Both points are calculated from the block's outline; the fixture's named target gives the exact one. Expect one E offer. The phone lifts at 450 ms and its ringtone plays once. The 14 counter phones are behind glass and cannot be taken until it breaks.
19. Milestone 5. Wide view and fallback. Record from just inside the University Wireless door towards the back wall. Expect its counters, racks, seats and signs in their old places, with no painted phone overlapping a new one. The game has no control that turns one feature off, so call `fallback(true)`, enter again, and expect 21 old phones, 184 old cases and the old ringtone action. The rest of the game keeps running. Run `tests/city-retail.test.mjs` and expect it to pass without changes to its shop checks.
20. Milestone 6. Coverage. Run `audit` for both cities. Expect 26 and 33 rows, 59 in all: 52 recipes, 6 rooms owned by the service shops and 1 left out. The recipe totals are 30 + 6 + 2 + 9 + 2 + 3 = 52. On today's map exactly one room is placed. Waterloo Cell Phones is `waiting: no unit`. No ID appears twice.
21. Milestone 6. Player and street views. For each recipe, record the till from 1.5 m, the room from the door and the front from the apron, at 13:00 and 21:00. Expect lit rooms at 13:00 and one night light with visible demonstrators at 21:00. For `electronics-large`, use a plain 58.0 × 54.5 m hall until `big-box-stores` supplies its shell, and record the result as a hall result.
22. Milestone 6. Reduced detail. Place the recording camera 5, 10, 25 and 60 m south of the glass, at y 101.70, aimed at (57.80, 101.30, 84.00) with a 55° lens. At each pose, capture `level(0)` and the automatic level at the same instant, at 13:00 and 21:00. Object outlines may move by at most 0.5 pixel. Outside a one-pixel band along edges, no channel may differ by more than 2 of 255. If one does, move that change farther away.
23. Milestone 6. Performance. On an ordinary `?qa` page, record the empty hall from the camera of check 15, then the full `electronics` room. After 120 warm-up frames, time 600 frames of each with `performance.now()` around `walk.render()` and a one-pixel read. Read triangles and draws straight after the render. The room may add at most 185,000 triangles, 26 colour draws, 1.0 ms at the median and 2.0 ms at the 95th percentile. The large hall may add 295,000 triangles and 40 draws. This item may own at most 4.2 MB of textures.
24. Milestone 6. Edge case, unloading. Start 100 loads and cancel every second one before it finishes. Expect no late object to appear. After the last close, mesh, texture, light, sound, listener, reservation and body counts equal their starting values. Inventory gained units only for branches that finished loading, and opening them again adds none. Then sound four sirens at once and expect three audible ones.

## Out of scope

- The repair bench, repair tickets and prices belong to `service-shop-interiors`.
- Television, laptop, monitor and console models belong to `home-electronics`. The range of phone models and cases belongs to `phone-handset-variety`.
- Showcase, peg, gondola and gate hardware belongs to `retail-shelving-and-displays`. Tills belong to `checkout-counters-and-tills`.
- The large store's shell, doors and loading docks belong to `big-box-stores`. Signs and fronts belong to `business-signage-family` and `storefront-kit`.
- Shop alarms, silent alarms and door gates' reactions belong to `alarm-and-security-hardware`. Cameras belong to `security-cameras`.
- Staff reactions to theft and bans belong to `shoplifting-and-loss-prevention`. Robbery belongs to `crime-store-robbery`, and the after-hours raid to `heist-electronics-store`.
- Selling stolen or used devices belongs to `second-hand-and-pawn-interiors` and the existing device market.
- Phone plans, phone numbers and the phone's own screens belong to their phone items.
- Game shops, appliance shops and electronics recyclers are not included.
