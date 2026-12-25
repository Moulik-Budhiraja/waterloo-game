# Bank branches and ATM vestibules

## Summary

Every bank and credit union branch in Waterloo and Kitchener gets a real interior under one of our own bank names. A glazed ATM vestibule faces the street and opens by bank card after hours. Behind it are a belt-and-post line, teller stations behind glass, glass-fronted offices and, in larger branches, a working vault door in view of customers. A teller passes real notes under the glass, and [banking and cards](banking-and-cards.md) decides the money. A robbery is rare, stops service and takes only the cash in the drawer. The one bank the player can already enter, in the Student Life Centre (SLC), is refitted.

## References

All pages were read on 2026-12-24 and are undated unless a date is given. "Summary" means only a search extract was read. No game footage was timed.

- [OpenStreetMap through Overpass](https://overpass-api.de/api/interpreter), © OpenStreetMap contributors, ODbL, data of 2026-12-24 10:32 UTC: 72 bank features, one tagged disused, and 32 separate ATMs. Take the branch rows and flags.
- [Kindred, Waterloo branch](https://www.kindredcu.com/locations/waterloo-branch): open 9:30 to 17:00, Thursday to 18:00, closed at weekends, 24-hour ATM. Machines keep longer hours.
- [Parabit, ATM vestibules](https://www.parabit.com/post/securing-atm-vestibules-after-hours-without-restricting-customer-access): card entry after hours, which does not stop tailgating.
- [Tensabarrier 890](https://www.tensabarrieronline.com/shop/890-slimline-tensabarrier-stanchion/): post 38 in high and 2 in thick, base 14 in, about 24 lb, belts of 7.5 or 13 ft.
- [Branch design standards](https://constructionmethodology.com/construction-guides/bank-branch-construction/bank-branch-design-standards-and-requirements-a-comprehensive-guide/), summary: stations 60 to 72 in long and 24 to 30 in deep, counters 42 in high, accessible part 36 in or lower.
- [Ballistic barriers](https://www.tssbulletproof.com/blog/ballistic-barriers-for-banks), summary: glass 36 to 42 in high above the counter and a secure staff door.
- [Ontario Regulation 191/11, sections 80.41 and 80.42](https://www.ontario.ca/laws/regulation/110191), summary: with one line, every new counter must fit a mobility aid. With several, one marked counter must. Hence two lines where stations stand.
- [NCR SelfServ 84](https://www.rmcatmsolutions.com/wp-content/uploads/NCR-SelfServ-84-Drive-up-Datasheet-English-US.pdf), summary: through-wall machine size and mass.
- [NCR SelfServ 22](https://ncr.co.il/wp-content/uploads/2018/04/17fin8593_d_us_ncr_selfserv_22_ds.pdf), 2017 or 2018 from the file name, summary: lobby machine size.
- [CIMA AST9000](https://cima-america.com/products/teller-cash-recyclers/ast9000/), summary: cash recycler 455 W × 1,020 D × 857 H mm.
- [Hamilton Class I vault door](https://www.safeandvaultstore.com/products/hamilton-ul1-montgomery-class-i-vault-door-ul1), summary: 36 × 78 in, 9 1/16 in thick, 2,910 lb.
- [History of Safes](https://historyofsafes.com/bank-vault-doors/): a 1951 door with one lever, twenty 2 in bolts, a 120-hour time lock, glass over the bolts and a day gate.
- [Time-delay locks](https://en.wikipedia.org/wiki/Time-delay_combination_locks), summary: typically 10 to 20 minutes between code and opening.
- [Deposit box sizes](https://safedepositguide.com/guides/safe-deposit-box-sizes), summary: 3 × 10, 5 × 10 and 10 × 10 in, about 22 in deep.
- [Bank Robbery in Calgary](https://crpr.icaap.org/index.php/crpr/article/view/39/52/index.html), incidents of 1996 to 2002: 60.6% used a note, and most happened from 11:00 to 15:00.
- [Statistics Canada](https://www150.statcan.gc.ca/n1/pub/85-002-x/2010001/article/11115-eng.htm), 2010, summary: 1,240 bank robberies in Canada in 2008.
- [The Paleto Score guide](https://www.igrandtheftauto.com/gta5/guides/the-paleto-score-and-set-up): the order of a GTA V bank job. No timing is taken.

## Player experience

At night the bank is dark, but its glass corner is lit and three machines glow on the back wall. The door is locked. I tap my card on the reader, its lamp turns green, the strike clicks and the door opens. Inside I hear the machines' fans. The inner door stays locked, and through it I see the empty tellers' line.

By day both doors are open. People wait between the belts, and the first walks to a teller when a lamp lights over a free station. I ask for forty dollars through a clear pane with a narrow gap along the bottom. The teller types, opens a drawer, counts two twenties and slides them under the glass. I pick them up, and only then is the money mine.

Behind the tellers stands the open vault door, thick and grey, with a barred gate across it. After closing time it is shut. An advisor talks with a couple in a glass office. Nothing on screen says "rob".

If somebody threatens a teller, she raises her hands, then passes out the notes from her drawer until it is empty. Service stops and the police are called silently.

In a good version, notes, drawers and the wallet agree to the cent, nobody walks through a belt, and the glass really separates people. A bad version has a painted vault door, tellers at an unlit counter all night, an unlocked vestibule, money that no hand touches, or a real bank's colours.

The card tap exists only when the door is locked, as in a real vestibule.

## Behaviour and numbers

All plans use `u` metres from the west wall and `v` metres inward from the inside of the front glass, with the entrance facing south. Other units are rotated, and a corner unit may be mirrored to put the vestibule at the street corner. "Chosen" means no source gave the value.

### Branch sizes

The clear inside width and depth of the unit pick the largest recipe that fits. Try both the plan and its mirror. A unit exactly on a limit gets the larger recipe.

- `atm-room`, from 3.00 × 3.60 m: 1 `atm-lobby`, or 2 from 4.20 m wide.
- `campus`, from 10.40 × 7.10 m: 2 low stations, 1 office and a cash safe. Its machines stay outside.
- `small`, from 8.00 × 13.00 m: 2 `atm-lobby`, 2 low stations, 1 office and a cash room.
- `standard`, from 11.60 × 18.00 m: 3 `atm-wall`, 3 standing stations and 1 low, 2 offices and a vault.
- `large`, from 16.00 × 22.00 m: 4 `atm-wall`, 5 standing stations and 1 low, 3 offices and a vault.

These sizes are chosen to keep the aisle widths of the [shop layout generator](shop-layout-generator.md). `campus` applies only to the SLC branch. A confirmed branch in a unit smaller than `small` gets `atm-room`, with the audit reason `counter-unmet`. Extra depth goes to the staff area and extra width to the hall. No recipe is scaled.

### Standard branch plan

The plan is drawn at 12.00 × 18.00 m. Pieces on the east side are measured from the east wall, so an 11.60 m unit takes 0.40 m from the aisle in front of the offices.

Each line gives u, then v.

- **Vestibule:** 0–5.40, 0–3.60. Glass on the street and east sides.
- **Street door:** centre 4.50, 0. Clear width 0.95.
- **Inner door:** 5.40, centre 1.80. Clear width 0.95, in the east partition.
- **Three machines:** centres 0.80, 2.00 and 3.20, faces at 3.60, facing the street.
- **Machine closet:** 0–5.40, 3.60–5.70. Door centre u 4.60 at v 5.70, opening into the closet.
- **Front hall:** 5.40–12.00, 0–3.80. Four seats against the east wall, one `writing-stand` at 7.20, 0.60.
- **Banking hall:** 0–9.00, 5.70–11.00. Queue and counter.
- **Offices:** 9.00–12.00, 3.80–7.40 and 7.40–11.00. Glass on the west side.
- **Counter:** 0.119–5.800, 11.000–11.762. Closing panel from 0 to 0.119.
- **Secure staff partition:** 5.80–12.00, 11.00. Door centre u 7.40, clear width 0.95.
- **Staff area:** 0–12.00, 11.762–14.00. One cash recycler at u 1.60, v 12.98–14.00.
- **Staff room and washroom:** 0–2.80, 14.00–18.00. Filled by back-of-house rooms.
- **Vault, outside:** 2.80–7.20, 14.00–18.00. Walls 0.30, inside 3.80 × 3.40.
- **Vault door:** centre 4.60, 14.00. Hinged on the east, swinging into the staff area.
- **Workroom and rear exit:** 7.20–12.00, 14.00–18.00. The exit opens outward.

A 1.50 m turning circle fits in front of any machine. Behind the counter, the recycler leaves 1.218 m and the open vault door, which reaches v 12.90, leaves 1.138 m. Both exceed the 0.90 m staff route. A customer at u 4.00, v 9.90 sees the vault opening through the pane of station 3: the sight lines to its edges, u 4.143 and 5.057, cross the pane plane at u 4.04 and 4.28, inside the pane's 3.129 to 4.329, and pass between the tellers. The staff partition and the open leaf hide it from the aisle at u 7.20.

Ceilings are 3.00 m in customer areas, 2.70 m in the vestibule and staff rooms and 2.50 m in the vault, chosen.

### Other plans

**Small, drawn at 8.00 × 13.00 m.** The vestibule is u 0–3.80, v 0–2.80, with the street door at u 3.10 and the inner door at v 1.00 in the east partition. Two `atm-lobby` machines stand at u 0.80 and 2.00, from v 1.935 to 2.80, which leaves 1.935 m in front. The counter front is at v 8.00 with two low stations centred at u 0.569 and 1.750. The run ends at 2.481 and a 0.319 m panel joins it to the staff partition at u 2.80. The staff door is centred at u 3.80. The office is u 5.00–8.00, v 4.00–7.60. The cash room is u 4.60–8.00, v 10.40–13.00, with a plain steel door 0.95 m wide, never a vault door, and one `safe-tall` from [back-of-house rooms](back-of-house-rooms.md).

**Large, drawn at 16.00 × 22.00 m.** The vestibule is u 0–6.60, v 0–3.60, with the street door at u 5.70 and machines at u 0.80, 2.00, 3.20 and 4.40. The closet runs to v 5.70. The counter front is at v 15.00, with standing stations at u 0.729 + 1.50 × n for n from 0 to 4 and the low station at u 8.069. The run ends at u 8.800. The staff door is centred at u 10.40. Three offices fill u 13.00–16.00 from v 3.80 to 14.60. The standard vault and queue move 4.00 m deeper.

**Campus, for the existing SLC room.** The code's 10.623 × 7.313 m is measured between the centre lines of walls 0.14 m thick, so the clear size is 10.483 × 7.173 m. The west face is at room x −22.0425 and the inside of the front wall at room z −10.6445. The front door stays where it is, centred at room x −19.627, or u 2.416. The counter front is at v 4.40 with two low stations at u 0.569 and 1.750, and the staff partition runs from u 2.80 to the east wall with its door at u 3.80. The space behind the counter is 2.011 m deep. The office is u 7.483–10.483, v 0–3.60. Three people wait at u 5.50, at v 2.95, 2.05 and 1.15, on floor dots without belts. There is one `safe-tall` and no vestibule.

**ATM room.** One room with a street door, a reader and one or two lobby machines on the back wall.

**Drive-through.** A branch tagged with a drive-through also gets one `atm-drive` on the wall beside its lane, which `drive-through-lanes` owns.

### Teller stations

A standing station is one `service-counter` from [office furniture](office-furniture.md), 1.219 m wide, 1.067 m high and 0.762 m deep, plus this item's cash pedestal, 0.281 m wide. The 1.500 m pitch, just under the guide's 60 in, is chosen so that four stations and a staff door fit. A low station is one `service-low`, 0.900 m wide and 0.760 m high, plus the same pedestal, for a pitch of 1.181 m. Standard station centres are u 0.729, 2.229, 3.729 and 5.069.

**Glass.** A 9.5 mm clear laminated pane stands on two clamps above a 40 mm gap. The standing pane is 1.200 × 0.900 m, from 1.107 to 2.007 m high, and weighs 25.65 kg at 2,500 kg/m³. The low pane is 0.880 × 1.207 m, from 0.800 to 2.007 m, and weighs 25.23 kg. Both are below the 40 kg clamp limit. The gap passes notes, cards and paper up to 35 mm thick and stops a hand beyond the knuckles. A frosted panel on each pedestal closes the space between panes, up to the same height.

**Pedestal.** It holds one cash drawer 0.24 W × 0.10 H × 0.45 D m, a note counter, a receipt slot, a customer display 0.18 × 0.11 m tilted 20° back, a card reader on the public side at 0.90 m, a call lamp on top at 2.05 m and a hold-up button under the staff ledge at 0.65 m. On a low station the public reader is at 0.80 m. These sizes are chosen.

**Staff.** A teller stands 0.45 m behind the counter, or uses a `task-stool`, only while [tenancy](commercial-unit-tenancy.md) reports the public counter open. Tellers on duty are 1 in `small` and `campus`, 2 in `standard` and 3 in `large`. Between 11:00 and 14:00, `standard` and `large` add one, chosen for lunch-hour demand. An unstaffed station has its lamp off, its drawer locked empty and a printed "Next teller please" card behind the glass. The low station is always staffed first.

### Lines and stanchions

Posts are 0.965 m high and 0.051 m thick, on a 0.356 m base, and weigh 10.9 kg. Belts are 48 mm wide, with their centre at 0.91 m, and at most 2.286 m long. A second belt at 0.20 m, chosen, can be found by cane.

The standard queue has nine posts and seven belt spans:

- Outer lines at v 6.60 and v 8.80, each with posts at u 1.80, 4.00 and 6.20.
- A middle line at v 7.70 with posts at u 2.90, 4.55 and 6.20.
- One span joining the two west posts, 2.20 m long.

This makes two lanes of 1.10 m. People enter at the east end of the south lane, turn round the west end and stop at the head, u 5.95 and v 8.25. Queue points follow the lane's 8.40 m centre line every 0.90 m. Points 0 to 9 fit, with the last at 8.10 m, u 5.75 and v 7.15.

A second line serves the low station, which carries the accessibility sign. Its three floor dots are at u 7.60 and v 8.20, 7.30 and 6.40, or in the large plan at u 9.60 and v 12.20, 11.30 and 10.40. The low station calls the main line only when its own is empty. Recipes with only low stations use one line. The small plan's line has four posts, at u 1.00 and 3.20 and v 5.10 and 6.20, two spans, and three points from its head at u 1.25, v 5.65.

A free teller lights the call lamp and looks at the first person, who starts 0.6 s later, chosen. From the head to station 2 the route goes by (6.65, 8.25), (6.65, 9.70) and (2.229, 9.70) to (2.229, 10.55). It is 7.421 m, or 5.30 s at 1.40 m/s. If the person has not moved after 6 s, the teller calls the next one. An eleventh person waits in the front hall by the seats. The line never extends through a door.

With no one at the head, the player is served at any free station. If the player steps ahead of waiting people, the teller points to the line once and serves the next person. `queues-and-waiting` owns how others react.

E on a post's belt head releases that span, which winds back in 0.8 s. A belt stops a walker, but running into it above 3 m/s tips the lighter post. These values are chosen.

**Demand.** A standard branch gets 18 customers an hour, 36 from 11:00 to 14:00. Small and campus branches get half and large ones 1.5 times. The average service takes 150 game seconds, drawn between 60 and 240 from the visit's seed, so one teller serves 24 an hour. The busiest load is 36 ÷ 72 = 50% in a standard branch, 54 ÷ 96 = 56% in a large one and 18 ÷ 24 = 75% in a small one. All are chosen.

### Teller withdrawal

One press of E at a served station starts a withdrawal. [Banking and cards](banking-and-cards.md) owns the choice of amount. The customer display opens on the last amount, or $40 at first, and scrolling changes it by $20. Pressing E again confirms the chosen amount.

Times run in seconds from the confirming press. `n` is the number of notes. Nothing is final before the commit.

- **0.00:** the station, teller and player's free hand are reserved. Banking gives a quote.
- **0.35:** the card touches the reader, with the lamp and beep.
- **1.20:** the teller's hand touches the keyboard and the display shows the amount.
- **2.00:** the drawer opens 0.35 m.
- **2.60:** counting starts, at 0.12 s for each note.
- **2.60 + 0.12n:** the notes lie on the ledge under the pane.
- **2.90 + 0.12n:** the player's hand touches the notes and banking commits.
- **3.30 + 0.12n:** the notes reach the wallet, the drawer shuts and the receipt appears.

The commit is at 3.02 s for one note, 3.14 s for $40 and 8.90 s for the largest amount, the drawer's 100,000 cents or 50 twenties. All times are chosen, except the 0.35 s card contact, which door handling's `admission.ts` already uses.

- **Aim:** at the public card reader. Interaction arbitration needs a clear line from the lens and the shoulder, so an aim behind the pane is refused.
- **Hold, release and buffer:** holding and releasing do nothing more. A press during the service is refused, not buffered.
- **Cancel:** moving more than 1.00 m from the station before the commit cancels. Arbitration does not cancel on movement, so this item tests the distance every tick. The teller puts the notes back within 1.5 s, and no money moves.
- **Miss:** if something blocks the hand for 1.0 s, the notes stay on the ledge for 10 s and then return to the drawer. No money moves until they are taken.
- **Recovery:** the hand is free 0.40 s after the commit.

A deposit runs in reverse. The player's hand puts the notes under the pane at 0.60 s, the teller counts them, and banking commits when the last note enters the drawer at 2.00 + 0.12n. Until then the notes can be taken back. If the drawer cannot give the exact amount, banking refuses the quote and the display shows "SEE NEXT TELLER". The notes in view always equal the committed amount, with at most 50 note models and one band per further 50.

### ATM vestibule

**Machines.** This item supplies the body, fascia, closet and mounting. `in-world-atm-and-bank-screens` supplies the screen pictures and the key sequence. Named nodes are `screen`, `cardReader`, `pinPad`, `cashSlot`, `depositSlot`, `receiptSlot`, `camera` and `lamp`.

- `atm-wall`, in standard and large branches, and `atm-drive`, in drive-through walls: 1,513 H × 770 W × 1,134 D mm, 855 kg.
- `atm-lobby`, in small branches, ATM rooms and other hosts: 1,538 H × 487 W × 865 D mm, 500 kg, chosen.

Heights to the centre are 1.30 m for the screen, 1.05 m for the card reader, 0.95 m for the PIN pad and 0.85 m for the cash slot, chosen. A privacy fin 0.30 m deep stands between neighbouring machines. Each fascia has a 0.20 m convex mirror strip. The next person waits on a floor line 1.50 m behind the user, chosen. Wall machines are refilled from the locked closet behind.

**Doors by time.** Tenancy's `counter` and `atm` hours decide.

- Counter open: both doors are unlocked. If the ATM channel is closed, the screens show "CLOSED".
- Counter closed, ATM open: a card opens the street door, and the inner door is locked from the vestibule.
- Both closed: both doors are locked and cards are refused.

Both doors always open from the side that leads out, by a push bar, with no card. The inner door locks 5 minutes after closing time and people still in the hall are served first. Use a branch's published ATM hours, such as Kindred's 24 hours. Otherwise the vestibule doors work from 06:00 to 23:00, chosen as "open late". Tenancy accepts no assumed hours, so this item keeps the value in its own table, marks the row `assumed`, and drops it when tenancy knows the hours. Banking gives machines 24 hours where independent outside access is confirmed and host hours otherwise. This item offers the vestibule's street door as that evidence. If banking refuses it, the machines show "CLOSED" outside host hours while the doors still work.

**Card entry.** The street door is hinged on the west and opens outward. The reader is on the street side, 1.05 m high, at u 5.225, 0.25 m east of the latch. Door handling's `admission.ts` and `card.ts` already have a card tap, used by two PAC pads: verb "Tap card", 1.2 m reach, contact and decision at 0.35 s and the hand free at 0.70 s. Reuse its motion and timing. Its `reachCard` is fixed to level `SLC/1` and its credentials to the WatCard, so milestone 2 makes both parameters without changing the PAC pads. E at the locked door taps a card, and the lamp lights at contact. For a valid card the strike releases at 0.55 s and stays free for 5.0 s. The door then opens with E or by walking into it, as [door handling](door-handling.md) decides. Any bank card works, frozen or not. Without a card, E tries the handle, which rattles at 0.30 s. A failed read shows red for 0.8 s.

Door handling's fixed leaf timing applies: the door opens in 0.48 s, rests 2.0 s and returns in 1.6 s, so it is shut 3.6 s after it comes to rest open. A body stops the leaf, and the 2.0 s rest starts again when it has gone. The door locks when latched. Anyone may follow another person in or hold the door. A tap is recorded with its time and card ID, and a tailgater only as a face.

**Light.** The vestibule stays at 300 lux and 4,000 K whenever the ATM channel is open, and 30 lux otherwise. After closing, the inner hall has one 10 lux night light over the tellers. These are chosen.

### Advisor offices

Each office has an `l-desk`, a `task-mesh` chair, two `guest-sled` chairs, a `lateral-low` cabinet, a computer and a door 0.90 m clear in the glass front. A frosted band covers the glass from 1.00 to 1.50 m. Each office has an advisor for 60% of open hours, drawn per day. Appointments last 30 to 60 game minutes, with the door shut and speech outside 15 dB quieter. These are chosen. Accounts and loans use banking's own operations. Until banking is built, the advisor works at the computer and offers no action.

### Vault

**Door.** The clear opening is 0.914 × 1.981 m. The leaf is 1.060 m wide, 2.120 m high and 0.230 m thick, and weighs 1,320 kg. It has a spoked wheel 0.40 m wide, one lever, two dials and twenty bolts 51 mm thick: eight on each side and two each at the top and bottom. A window over the bolt work shows them move. Behind the door is a barred day gate with 16 mm bars at 110 mm centres and its own key lock.

**Contents.** The west wall holds 160 deposit boxes in ten columns at a 0.28 m pitch, 2.80 m in all. A column has two 10 × 10 in, four 5 × 10 in and ten 3 × 10 in doors, 1.778 m high in all. The boxes are 0.56 m deep. 60% are rented, chosen, and `container-contents` owns what is in them. The rest is one cash cabinet, one trolley and a table.

**Cash.** The cabinet holds up to 40 straps of 100 twenties, $2,000 each. Standard branches ask banking to fund 20 straps, or $40,000, and large branches 40, or $80,000, chosen. The cabinet shows exactly the straps in the reserve, so it is empty until banking funds it.

**Daily schedule.** It follows the counter's opening time `O` and closing time `C`.

- **O − 30 min:** the time lock releases. No code works earlier.
- **O − 25 min:** two staff enter two codes and the 10-minute delay begins.
- **O − 15 min:** the door opens. The day gate stays locked, and opens for at most 60 s for a drawer or box visit.
- **C + 15 min:** gate and door shut, the bolts go in and the time lock is set to the next O − 30 min.

The delay is the low end of the sourced range. The other offsets are chosen. For a branch open from 9:30 to 17:00, the vault shuts at 17:15 and releases at 09:00, 15.75 h later. Check 13 gives a holiday weekend. If the next opening is more than 120 h away, the lock runs 120 h and the delay still guards the door.

**Opening motion.** The hand touches the wheel at 0.30 s, the wheel turns 270° until 2.10 s, the bolts slide 60 mm between 1.20 and 2.10 s, the lever drops at 2.50 s and the leaf swings 100° from 2.80 to 10.80 s. Door handling's `Leaf` has fixed speeds, so this item moves the vault leaf itself as a `driven` physics body. The swing eases in and out, with a peak of 18.75° per second, or 0.35 m/s at the outer edge. Closing runs in reverse. The timing is chosen.

### Robbery

This item runs the teller, the drawer and the room, but does not decide that a robbery happens. `crime-store-robbery`, `heist-uptown-bank` or an offscreen crime model calls `threat`. None is built, so for now only the test hall calls it.

**Rarity.** For residents, the offered rate is four robberies in a game year across both cities. With 71 branches open about 250 weekdays, that is 4 ÷ (71 × 250) = 0.000225 for each branch-day. 60% fall between 11:00 and 15:00 and the rest in the other open hours. 60.6% are by note. The rate is chosen and the split follows the Calgary study. One branch never has two random robberies within 60 days. The player's own acts are not limited.

**Teller timeline.** Zero is when the teller understands the threat, from a note or a weapon aimed at a person inside the bank.

- **0.00 s:** the station stops serving and any uncommitted service is cancelled.
- **0.40 s:** the teller raises both hands to shoulder height.
- **1.50 s:** her knee presses the hold-up button, and this item sends banking `incident(start)`.
- **2.00 s:** the drawer opens.
- **3.50, 5.00 and 6.50 s:** three bundles pass under the pane, with 40% of the drawer, 36% and the rest. The drawer stays open and empty.

Each share is rounded down to 5 cents, so 100,000 cents gives 40,000, 36,000 and 24,000, and 5 cents gives 0, 0 and 5. With an empty drawer the teller shows it at 2.00 s, and the alarm still goes out. A bundle becomes stolen when the robber's hand takes it, and only then does this item send `incident(take)` for that amount. Bundles left on the ledge return to the drawer.

If the teller is hit, killed or knocked away before 1.50 s, she presses nothing. Any other staff member who sees the threat presses a button at 4.0 s, or on reaching one. If nobody does, the first `take` starts the incident. Banking then suspends the whole branch, asks for two police units and decides when the branch reopens. No bell rings in the hall, chosen.

Customers raise their hands or crouch, and those nearer than 4 m to an unlocked exit leave. Staff do not chase anyone.

**Vault.** Two code holders, the time lock and the delay all apply. By day a robber can pass the open vault door but meets the gate, which staff with the key can open. Any other way in belongs to `heist-uptown-bank`, which calls `breach`.

### Bank designs

The 72 rows carry 13 different institutions. [Banking and cards](banking-and-cards.md) assigns each one a public name, and this item a design kit, listed with its field colour, accent, counter front and floor.

- `laurel`, Laurel Ledger Bank: olive `#5B6236`, brass `#B08D4A`, walnut slats, cream terrazzo.
- `millwright`, Millwright Credit Union: slate `#35506B`, oak `#B98A55`, oak boards, grey carpet tile.
- `foundry`, 3rd, 7th and 11th names: charcoal `#33363A`, copper `#A8653C`, dark metal panel, polished concrete.
- `clay`, 4th, 8th and 12th names: terracotta `#9A5138`, sand `#D9C6A0`, fluted plaster, sand tile.
- `thresher`, 5th, 9th and 13th names: plum `#5A3A55`, straw `#D8BE6A`, pale ash, warm grey carpet.
- `kiln`, 6th and 10th names: deep teal `#1F5558`, bone `#E8E1D2`, ribbed tile, speckled vinyl.

Names are in the banking spec's order. The colours are chosen. If a kit's main colour or symbol could be mistaken for the current sign of the institution it replaces, give that bank the next kit.

A sign has the bank's name and one flat mark drawn for this item: a leaf, a gear, a bell, a brick, a sheaf and a flame, in the kits' order. No sign uses a real name, slogan, letter shape or symbol.

The fit-out period is `nineties` or `current`, from the date tenancy gives. Without a date, the branch ID picks `current` for 70% and `nineties` for 30%, chosen. `nineties` has beige laminate and small ceiling tiles. The vault door is the same in both.

## States and edge cases

**Branch.** A branch is `absent`, `preparing`, `ready`, `closed`, `suspended` or `retired`. Prepare the whole room off screen and publish it once. If a model fails, retry once after 2 s, then publish without it and report it. A plain steel panel replaces a missing vault door, and a missing pane closes its station.

**Late and repeated results.** Every command carries an actor, a serial and the branch revision. An old revision returns `stale` and changes nothing. A repeated serial returns the first result. A room that loads after the player has left is released. If tenancy retires the branch, open services are cancelled and the pieces leave unseen.

- **Closing time, player in line:** the player is served. New people cannot enter the hall.
- **Closing time, player idle inside:** a teller asks once. After 5 minutes the lights drop. The way out stays free.
- **Vestibule closes with someone inside:** the way out still opens.
- **Power fails:** machines, readers and call lamps go dark. Doors stay locked outside and free inside. An uncommitted service is cancelled. Bolts do not move. One emergency lamp lasts 90 minutes, chosen.
- **Drawer cannot give the amount:** nothing moves. The teller refills from the recycler if banking commits a transfer.
- **Reload or death during a service:** before the commit nothing moved. After it, banking's receipt wins.
- **Hands full:** the display shows "PLEASE FREE A HAND" and nothing starts.
- **Two people reach one station in one frame:** the earlier queue ticket goes first, then the lower resident ID. The player also has a ticket.
- **A robber leaves after two bundles:** taken amounts stay taken. The third returns to the drawer.
- **Clock jump:** schedules are worked out again. No missed motion or sound is replayed.

**Two bodies.** A hinged door stops at contact, with a gap of at most 1 mm, as door handling does today. The vault leaf stops 20 mm away and reports `blocked`, chosen. In a 1.10 m lane the second body waits. A body thrown into a post tips it, and the belt pulls the next post by at most 0.30 m before the belt head lets go. A body thrown into a pane stops at it and does no damage, because `impacts.ts` in the damage model skips a player or resident striking a fixed part.

**Walls, glass, doors and floors.** Reaches are tested from the shoulder. The pane blocks a hand except through the 40 mm gap, so nobody can reach the drawer from the public side. [Perception](perception.md) treats clear glass as solid today, so `threat` itself tells the teller until that changes. The pane top is 2.007 m, so the counter can be climbed only where a pane is broken. The office glass blocks bodies.

**Damage.** Panes use kind `glass` and profile `laminated`, whose damage the model multiplies by 5 ÷ 2. For teller and vestibule panes this item ignores single contacts under 50 damage points (DP) and passes on half of the rest. The model has no filter for one part: a pane registered with its physics handle takes full damage from fists, and floor(20 × 5 ÷ 2) = 50 would break it in two punches. So register each pane without `handle` and `part`, and send filtered contacts through `applyBatch`, each with the next serial and the pane's current revision. A 20 DP contact leaves only a smear. A 50 DP blow becomes floor(25 × 5 ÷ 2) = 62 points, so the second reaches 124 of 100 and breaks the pane. No player tool swing exists for rooms yet, so until one calls this item, only the hall's `damage` control does. Broken laminated glass falls as one sagging sheet and small crumbs.

Counters, posts, pedestals and machines use kind `fixture` or `furniture` with profile `steel`, `metal`, `plastic` or `wood`. An unknown profile becomes masonry with only a console warning. A machine's fascia can break and its screen go dark, but its safe, the vault door and the vault walls only mark under ordinary hits. These open through `breach`, which `heist-uptown-bank` or a theft item calls with a cause and evidence. Then the door hangs open, or a hole of the given size appears, and the branch is `suspended` until repaired.

**Weather and season.** Wet or snowy shoes wet the 1.50 × 0.90 m vestibule mat, using the surface weather layer. From November to March a second mat lies at the inner door.

**Saving.** Save version 1 holds only differences from the schedule: moved pieces, unclipped belts, bundles on a ledge, a delay in progress, a breached vault, the suspension reason, each branch's last random robbery date and the branches whose vault schedule the player knows. The damage model saves broken pieces, door handling its doors, and banking money, receipts and cases. `accepts` checks the outer shape only, and `setup` returns one damaged branch record to its default without touching others. A change is safe to reload when the save snapshot reads `durable`. A reload during a door motion returns to the last completed state.

## Interfaces

Code goes in `src/things/bank-branch-interiors/` with a default `thing.ts`. Tools and Blender sources go in `tools/things/bank-branch-interiors/` and exports in `public/assets/things/bank-branch-interiors/`. The feature registers as `bank-branch-interiors`.

`requires` may list only items that are built. One missing ID, or an error thrown in `setup`, stops every feature and the map. So `setup` catches its own errors, marks the branch unavailable and returns. An error thrown in `update` permanently releases this feature and everything that requires it, so `update` catches errors for each branch and closes only that one.

### What it provides

```ts
interface BankBranches {
  recipe(unit: string): BranchRecipe
  branch(id: string): BranchView | undefined
  station(branch: string, role: 'teller'|'advisor'|'machine'|'vault', index: number): Station | undefined
  command(request: BankCommand): BankResult
  threat(request: ThreatRequest): BankResult
  breach(request: BreachRequest): BankResult
  schedule(branch: string, observer: string): VaultSchedule | undefined
  audit(city: 'Waterloo'|'Kitchener'): BranchAudit
  subscribe(listener: (change: BranchChange) => void): () => void
}
```

- `command` accepts `join-line`, `leave-line`, `serve`, `cancel`, `tap-door`, `belt`, `vault-code`, `vault-door`, `gate`, `refill` and `learn-schedule`. It returns `committed`, `pending`, `duplicate`, `stale`, `closed`, `blocked`, `refused`, `reserved` or `broken`. An unknown kind throws an error naming it.
- `subscribe` sends `opened`, `closed`, `called`, `served`, `bundle`, `alarm`, `suspended`, `vault-moved`, `glass-broken` and `retired`, once each and after the change is final. Each listener runs in its own `try` and may only queue work, because a slow one would delay every commit.
- `schedule` returns `undefined` to an observer who does not know the times. A resident knows them through the resident-model `fact(id, 'bank-branch-interiors', 'vault/' + branch)`, which this item commits as its own provider with a version above 0. That model accepts only resident IDs, so the player's knowledge is in this item's own save.

Its dependents get these hooks:

- **`job-bank-teller`:** `station('teller')` for the staff place, drawer, note counter and customer slot, and `command` with `serve` and, after one worked shift, `learn-schedule`, which records that the actor knows the vault schedule.
- **`heist-uptown-bank`:** `threat`, `breach`, `schedule`, the station poses and the exits.
- **`in-world-atm-and-bank-screens`:** the `screen`, reader, keypad, slot and `camera` nodes.
- **`armoured-cash-trucks`:** the rear exit, vault trolley, closet doors and `refill`.
- **`security-cameras`:** a mounting pose over each machine, station, street door and vault door. Until it is built the cameras are models only.

### What it uses

**Not built, with the fallback until it is:**

- **Tenancy:** `CommercialTenancy.branch`, `hours(branch, channel, instant)`, `staff` and `subscribe`. Use a dated table of the Coverage rows. Its spec names the channels only in words, so agree the keys `counter` and `atm`.
- **Shop layouts:** `prepare`, `publish`, `station` and `validate`, with these recipes as the `programme`. Use the test hall and the SLC room, and write no second solver.
- **Office furniture:** `offer`, `counterRun` and `place`. Use plain pieces of the same outside size. Request each counter module singly, because a pedestal stands between them.
- **Banking:** `register`, `quote`, `commit` and `incident`. The hall has a fixture bank. Elsewhere a station shows "CLOSED" and offers nothing.
- **Back-of-house rooms:** leave the room empty with its door locked.
- **Building access and locks:** this item answers for its own doors, as below.

**Built:**

- **Interaction arbitration.** A `query` that throws is removed for good, so catch errors inside it.
- **Talking.** The player can talk only to bodies in `crowd.selected`, such as room patrons, so not to staff made by this item until the crowd offers a hook. In the SLC, keep the existing counter patron as the first teller.
- **Door handling.** `mounts.ts` exports `attach`, `install` and `roomMount`, with a `Room` or `ctx.physics` as host. Nothing detaches a mount, so remove this item's entries from `mounts(host)` on cleanup. The service's `access(read)` keeps one private function, which a second caller would silently replace. Nothing calls it today. Milestone 2 changes it in `district.ts` to a list where the first defined answer wins and each call returns a remover. This item answers only for its own door keys and uses `side` to keep the way out free.
- **Held props and grips.** Add profiles for a note, a bundle and a card. The modes in `profiles.ts` are a closed list, so use `pages`.
- **Economy.** An account opened above 0 creates money, so this item never opens one outside the hall.
- **Damage model:** `bindOwner`, `registerPart` and `applyBatch`. A second `bindOwner` for one owner throws.
- **Level of detail:** `registerPart` with a `proof`. The live game does not choose levels by main camera yet, so the hall calls `select`.
- **Interior shell kit, night-light rendering, audio system, inventory, character animation and localized text.**

**Who decides.** Tenancy decides hours. Banking decides money, limits, police alarms and reopening. This item decides its own locks, the line and the poses. A street door that refuses cards also keeps an open machine out of reach. A fire alarm frees every door from the inside, except the vault.

### Existing code

- **`atm()` in `src/student-rooms.ts`**, called three times at x −9.471 + 1.431i, z −11.088. Keep the poses, bodies and `block`. Replace the "CIBC" label and the red with the `laurel` kit.
- **`storefront(r,-16.801,-14.231,10.623,7.313,0,'CIBC',0x941630)`** in the same file. Replace this one call with the `campus` recipe in the same four walls and door gap, still built inside `basement()`. The interior shell kit throws "legacy room" there. Keep `storefront()` itself for the four other shops that call it.
- **ATM bay in `src/city-linden.ts`.** Keep it, and offer it to the screen owner as a host.
- **Block and shop 150152313, King and Erb, in `campus.json`.** Keep the outside, which nobody can enter today. Change the shown name to Laurel Ledger Bank.
- **Row 150152313 in `src/things/phone-network-and-numbers/v1.ts`.** Change only the shown name, because the row's place decides phone numbers.
- **`banking()` in `src/davis-halls.ts` and Fast Cash ATM in `tools/shop-art.mjs`** are unrelated. Leave both.

The old SLC room creates walls, a carpet, three benches, one plant, a sign and a zone title. Its `desk()` call adds a counter patron, a display, chairs and a hanging sign. Removing them affects the rest of the floor in four ways:

- The damage model keys fixtures and seats by creation order. Keep the removed numbers reserved, so that saved damage does not move to another object.
- `plant()` draws from the floor's shared `r.rnd()`. Make the same number of draws, so that later random details stay the same.
- A patron's crowd ID contains its index. Keep the counter patron's index and add new patrons last.
- The room-plates inventory in `tools/things/room-plates/` records this door and sign. Rebuild it and run `campus.test.mjs` there.

Rename the zone title with the sign. On 24 December 2026 `CIBC` appeared in TypeScript under `src/` only in `student-rooms.ts` and the phone directory. Search again first.

## Coverage

The rows come from the query `nwr["amenity"~"^(bank|atm)$"]` over 43.34 to 43.54 north and 80.64 to 80.35 west, tested against the Region's two municipal boundaries.

- Waterloo has 30 bank features: 21 with `atm=yes`, 15 with hours and 3 with a drive-through. It has 13 separate ATMs, 2 of them crypto.
- Kitchener has 42 (20, 18 and 6) and 19 separate ATMs, 2 of them crypto.

The 72 rows replace the wishlist's 59. Kitchener node 503048787 carries `disused:amenity=bank`, so the target is 71 branches: 30 in Waterloo and 41 in Kitchener. Nodes 11961617723 (Manulife Financial), 7198086966 (ecu) and 12623507255 (ICICI Bank) are `unconfirmed` and get no teller line until a public counter is confirmed.

**Machines outside branches.** Of the 32 − 4 = 28 conventional ATMs, five lie within 60 m of a branch. Nodes 308706710, 1334076851, 11920261046 and 12922031901 carry the bank's own name and are that branch's machine. Node 1940853284 has no name and lies 13.8 m from a CIBC, so it is `unconfirmed`. The other 23 hosts get the `atm-lobby` model, placed by each host room's owner. Crypto machines are not built.

**What today's map can hold.** The playable map has a radius of 1,300 m, with a reach of up to 1,520 m toward Silver Lake. Node 1666625112, the SLC, at 338 m from the centre, is the only branch inside, and milestone 6 refits it. Way 150152313, King and Erb, at 1,631 m, is drawn but lies outside the playable edge. It and the other 69 branches, at 1,599 m or more, wait for their city tiles.

The King and Erb block has a 12.30 m street front and a shorter long side of 19.81 m. With 0.30 m walls assumed, the clear size is 11.70 × 19.21 m, a `standard` branch.

**Variants.** Mirroring follows the street corner, or an even or odd branch ID where there is no corner. Two branches of one bank within 300 m must differ in at least two of recipe, mirror, period, office count and plant positions. The audit names any pair that does not.

For every row the audit prints its ID, city, public name, recipe, clear size, machines, stations, hours with an `assumed` flag, kit, unmet pieces and state: `placed`, `authored`, `waiting`, `unmet`, `unconfirmed` or `retired`.

## Art direction

**Tone.** Calm, clean and slightly dull, with one strong colour behind the tellers and one heavy vault door.

**Models.** Build each piece with a reproducible Blender script and export GLB files, within 5 mm of the stated sizes. Pivots sit at the floor centre of the rear face, or on the hinge for doors. Every part that moves, lights up, breaks or is touched is a separate named node.

**Materials.** Use the material library families `metals`, `plastics`, `wood`, `glass` and `concrete`. Any other name throws. Register each kit's colours with `registerFinish` once and remove them on cleanup.

**Close detail.** At 1 m the player sees finger marks near the pane's gap, belt weave, scratches round the card slot, pale green glass edges and two key holes on each deposit box. Printed capitals are at least 6 mm high. Notes use the economy's art.

**Light.** Hall panels are 4,000 K at 400 lux, offices 3,500 K at 350 lux and the vault strip 5,000 K, chosen. Lamps and screens cast no shadows.

**Sound.** Strike click, reader beep, door closer, note counter, drawer, belt rewind, keyboard, machine fan, vault wheel, bolts, leaf rumble and closing thud. At most four fan loops play at once, nearest first, chosen.

**Reference.** Render each piece beside the reference asset in `art-reference-set.md`. `campus-bench` has no pipeline file yet, so use the `review --calibration` scene until it does.

### Cost limits

These limits are chosen and none has been measured.

The worst case is the large branch, in triangles: 4 ATMs at 6,000, 6 teller stations at 3,500, 9 posts with belts at 700, the vault door and gate at 14,000, 160 instanced box doors at 40, 3 furnished offices at 9,000 and everything else at 21,300. That totals 120,000, in at most 26 colour draws. Two 2,048-pixel and three 1,024-pixel maps in BC7 or ASTC 4×4 with mips take 15,379,248 bytes, or 15.4 MB. A second kit adds 1.4 MB.

Give each piece three levels, at 100%, about 35% and at most 12% of its triangles. One full branch and three at the lowest level, 14,400 each, cost at most 163,200 triangles. A lower level may be shown only at distances where it passes check 24.

## Milestones

```json
[
  {
    "title": "Build the test hall and furnish a standard banking hall",
    "goal": "Deliver the check driver, the test hall with its own floor and collision, and the furnished standard branch."
  },
  {
    "title": "Open the ATM vestibule by day and by card at night",
    "goal": "Build the machines, closet, mats and doors, and the shared access list and card tap in door handling. Lock and light the vestibule by its hours, and always let people out."
  },
  {
    "title": "Wait in line and withdraw cash from a teller",
    "goal": "Run both lines, call lamps and teller service. Pass real notes under the glass and commit once at hand contact, with cancel, refusal, reload and rival customers handled."
  },
  {
    "title": "Work the vault door on its daily schedule",
    "goal": "Build the vault, day gate, deposit boxes and cash cabinet. Work the door by time lock, two codes and delay, through weekends, holidays and clock jumps."
  },
  {
    "title": "React to a robbery without inventing money",
    "goal": "Run the teller's reaction, hold-up button and three bundles from the real drawer, suspend service, break teller glass, and offer a rare seeded robbery rate to the crime model."
  },
  {
    "title": "Fit small, large and campus branches and refit the SLC bank",
    "goal": "Add the other four recipes, the drive-through machine, both periods and all six design kits, then refit the SLC branch in its existing walls."
  },
  {
    "title": "Cover every branch in both cities",
    "goal": "Resolve all 72 rows to a branch, a waiting tile or a reason, fill every room that can exist, and prove distance detail and cost."
  }
]
```

## Acceptance checks

None of these checks has been run. The expected values were worked out from the rules above, the code and the map data.

**Setup.** Milestone 1 delivers the driver `tools/things/bank-branch-interiors/check.mjs`, modelled on the one in `tools/things/interior-shell-kit/`, because plain capture-harness cases have cameras fixed at 56° and cannot call a control halfway through. It opens Chrome on the Mac mini at 1,440 × 900 and scale 1 and installs the harness's `prime` with `when: "2026-10-06T13:00:00-04:00"` (a Tuesday), `seed: 37` and sky Clear. It waits for the game, fonts, terrain and `walk.bankQA.read().ready`, calls `walk.bankQA` directly and moves time with `__take.advance(tick)`, where one tick is 1/60 s. Reload and cost checks need real time and storage, so they run on an ordinary `?qa` page after `walk.freeze()` and `walk.waterloo.set({sky:'Clear',minute:780})`, moved by `walk.step(1/60)`. That page has the real date, so its schedule comes from `clock`. Before a reload, wait until the save snapshot reads `durable`.

**Test hall.** Milestone 1 delivers `walk.bankQA`, only on localhost with `?qa`, attached from this item's `thing.ts` as the interior shell kit attaches `shellQA`. The hall floor is at y = 100.00 m, above the 87.68 m top of the tallest block. The inside of its front glass is on z = 50.00 and faces south, with an 8 m apron outside. For a room of width `w`, a plan point is at `x = 57.80 + u − w ÷ 2` and `z = 50.00 − v`, so `x = 51.80 + u` in the 12.00 m standard room. The hall registers a static physics floor, which the player controller stands on, and adds its walls to the `ctx.physics` grids that the camera and sight use, restoring them on `close()`, as `door-handling/qa.ts` does. Its doors attach to `ctx.physics`. One room is open at a time. A reload removes the hall, so a reload check opens it again. The branch opens Monday to Friday from 09:30 to 17:00 and its vestibule from 06:00 to 23:00.

The controls arrive by milestone:

- **1:** `open(recipe, options)`, `close()`, `stand(u, v, heading)`, `camera(position, target, fov)`, `record(position, target, fov)` for a camera independent of the player, `read()`, `level(n)`, `obstacle(box)` and `stats()`.
- **2:** `clock(iso)`, which changes only the fixture's clock, `card(kind)`, `power(on)` and `body(name, u, v)`.
- **3:** the fixture bank through `wallet(cents)`, `account(cents)`, `drawer(cents)`, `resident(action)`, `save()` and `restore()`. `save()` writes the balances to a `fixture` field of this item's save, ignored without `?qa`.
- **4:** `reserve(cents)` and `code(holder)`.
- **5:** `damage(part, points)` and `robberies(year, seed)`.
- **6:** `kit(name)` and `slc()`.
- **7:** `audit(city)` and `stress(count)`.

1. Milestone 1. Normal view. Call `open('standard')` and `stand(7.20, 8.90, 'north')`, which is x 59.00 and z 41.10. Use the normal following camera. Expect four teller stations to the left, the low one nearest, clear panes with a gap along the bottom and nine posts with seven belt spans, none overlapping. Compare a station with the reference asset.
2. Milestone 1. Wide view. Use `camera([57.8,101.7,57.0],[57.8,101.3,41.0],80)`. Expect the vestibule on the left, the open front hall on the right, and the counter and two glass offices behind.
3. Milestone 1. Positions. Station centres read x 52.529, 54.029, 55.529 and 56.869, each within 5 mm, and the counter front reads z 39.00. The run ends at x 57.600. Pane tops are all at y 102.007.
4. Milestone 1. Edge case. Walk the player through the street and inner doorways, which have no leaves until milestone 2, along both lanes, to every station and into both offices, and expect no contact. Walk at the middle belt and expect to stop. Call `open('standard', {width: 11.60})` and expect the offices 0.40 m nearer the line. Ask for 11.59 m and expect the `small` recipe. Put a 1.0 m `obstacle` in the inner doorway and expect `read()` to name the blocked route.
5. Milestone 2. Normal view. Set `clock('2026-10-06T21:00:00-04:00')`, `card('debit')` and stand on the apron at u 5.10, v −1.10, facing north, which is 1.107 m from the reader and clear of the leaf. Press E once. Contact and the green lamp are at 0.35 s and the strike at 0.55 s. Untouched, it locks again at 0.55 + 5.0 = 5.55 s. Tap again, open the door with E and stay outside. Expect it shut and locked 2.0 + 1.6 = 3.6 s after it comes to rest open. Tap a third time and walk in without contact.
6. Milestone 2. Wide view. From the camera of check 2 at 21:00, expect a bright vestibule with three lit machines and a dark hall with one night light. At 23:30 the vestibule is dark too.
7. Milestone 2. Edge cases. At 21:00 the inner door does not open from the vestibule. At 23:30 a card shows red for 0.8 s and the street door stays locked, but a body placed inside walks out without a card. With no card at 21:00, E rattles the handle at 0.30 s. Cut the power at 21:00: the outside stays locked and the inside push bar still works. Place a second body 0.6 m behind the first at entry and expect both to get in and one card record.
8. Milestone 3. Normal view. Set the clock to 13:00, `wallet(4500)`, `account(10000)` and `drawer(100000)`, and stand at station 2, u 2.229, v 10.55. Press E, wait until the display shows $40 and press E again. From the second press, the drawer opens at 2.00 s, two notes lie on the ledge at 2.60 + 0.24 = 2.84 s and the commit is at 3.14 s. The wallet then reads 4,500 + 4,000 = 8,500, the drawer 96,000 and the account 6,000, all unchanged before. Use `record` from the side and expect the fingers to touch the notes at the commit frame.
9. Milestone 3. Wide view. Put ten residents in the main line. Expect points 0 to 9 along the lane, the head at x 57.75 and z 41.75 and the last at x 57.55 and z 42.85, with no body through a belt. Free station 2. The first person starts at 0.6 s and arrives 7.421 ÷ 1.40 = 5.30 s later, within 0.3 s. Add an eleventh and expect that person beside the seats.
10. Milestone 3. Edge cases. Ask for $100, so n is 5 and the commit is due at 2.90 + 0.60 = 3.50 s. Start walking away at 2.0 s at 1.40 m/s: the 1.00 m limit is passed near 2.0 + 0.71 = 2.71 s, nothing is committed and the notes are back in the drawer within 1.5 s. Set `drawer(2000)`, ask for $40 and expect "SEE NEXT TELLER" with no change. Send one `serve` serial twice and expect one withdrawal. On the ordinary page, commit, `save()`, reload, open the hall, `restore()` and expect the same balances. Let the player and a resident ask for station 1 in one frame and expect the earlier ticket to win. Hold E for 3 s after confirming and expect no second service.
11. Milestone 4. Normal view. Set `reserve(4000000)` and stand at u 4.00, v 9.90 at 13:00, facing north with the normal camera. Also use `record([55.8,101.65,40.1],[56.4,101.2,36.0],56)`, the player's eye. There, expect the vault opening and barred gate through the pane of station 3, with only about the lowest 0.4 m hidden by the counter. `read()` reports 4,000,000 ÷ 200,000 = 20 straps and 160 box doors.
12. Milestone 4. Motion. At 09:15 record the opening from u 8.0, v 12.4, looking at the door. The bolts slide from 1.20 to 2.10 s and the leaf turns from 2.80 to 10.80 s through 100°, reaching 50° at 6.80 s. Put a body at u 5.0, v 13.4 while it closes and expect it to stop 20 mm away and report `blocked`.
13. Milestone 4. Schedule. At 08:59 both codes are refused. At 09:00 the time lock releases. Codes entered at 09:05 open the door at 09:15. One code alone does nothing. On Friday 9 October 2026 at 17:15 the lock is set for 87.75 h, to Tuesday 13 October at 09:00, because Monday is Thanksgiving. Jump to Sunday and expect a shut door, a refused code and no sound.
14. Milestone 4. Wide view and edge case. From inside the vault at u 6.3, v 17.2, looking to u 3.1, v 14.6, expect ten columns of boxes 1.778 m high, the cabinet and the gate. Set `reserve(0)` and expect an empty cabinet.
15. Milestone 5. Normal view. Set `drawer(100000)`, stand at station 2 and call `threat` from the player. Hands rise at 0.40 s, the button is pressed at 1.50 s, and bundles pass at 3.50, 5.00 and 6.50 s with 40,000, 36,000 and 24,000 cents. Take the first two and leave. Expect 24,000 in the drawer and exactly one incident.
16. Milestone 5. Wide view. Put six customers in line, call `threat` and record from u 8.4, v 1.0 toward u 3.0, v 11.0, between the machine closet and the offices. Expect crouched or raised-hand poses, people near the open doors leaving, no staff crossing the counter and all call lamps off.
17. Milestone 5. Edge cases. With `drawer(5)` expect bundles of 0, 0 and 5. With `drawer(0)` expect an alarm and no bundle. Knock the teller down at 1.0 s with no other staff and expect no incident until the first `take`. Use `damage` on a pane with 20 DP and expect only a mark, then twice with 50 DP and expect losses of 62 and 62 and a break on the second blow. Move a test body of 0.30 m radius over each counter, 1.10 m above the floor, and expect it to pass only at the broken pane.
18. Milestone 5. Rarity. Run `robberies(2027, 1)` to `robberies(2027, 200)` with 71 branches and 250 weekdays each. Expect 200 × 4 = 800 within four standard deviations, 4 × √800 = 113, so 687 to 913. No branch has two within 60 days in one run.
19. Milestone 6. Normal view. Open `small`, `large` and `campus` in turn and stand 2.5 m in front of the counter's middle. Expect 2, 6 and 2 stations and 2, 4 and 0 machines in the room. In `large`, the low station's centre is at x 57.80 + 8.069 − 8.00 = 57.869.
20. Milestone 6. SLC. Call `slc()`, which enters the SLC lower level and stands at room (−7.81, −9.73), facing the middle machine. Expect the three machines in their old places in the `laurel` kit. Walk through the branch's front door, centred at room x −19.627, to the low station at room (−22.0425 + 1.750, −10.6445 − 3.95) = (−20.2925, −14.5945) without contact. No text on the floor or in the phone directory reads CIBC, and the directory's phone numbers are unchanged. The floor's four other shops keep their object counts.
21. Milestone 6. Wide view and edge cases. From 7 m outside, capture all six kits and expect to tell them apart at 480 pixels wide without reading the signs. A 10.0 × 13.0 m unit gives `small`, 7.9 × 13.0 m gives `atm-room` with `counter-unmet`, and 11.70 × 19.21 m gives `standard`. Load a save with damage to a chair elsewhere on the SLC lower level and expect it on the same chair.
22. Milestone 7. Coverage. Run the audit for both cities. Expect 72 rows, 30 and 42 by city, with 1 retired, 3 unconfirmed and 68 others, no duplicate ID and 9 drive-through rows. On today's map only the SLC row may be `authored` or `placed`. Every waiting row names its tile. The 32 separate ATMs split into 4 crypto, 4 joined to a branch, 1 unconfirmed and 23 for other hosts.
23. Milestone 7. Player and street views. For each recipe with a published branch, capture the counter, vestibule and street front at 13:00 and 21:00, and expect lights and locks that match the hours. Repeat any other recipe in the hall and record it as waiting, not passed.
24. Milestone 7. Reduced detail. At 5, 10, 25 and 60 m from the glass, capture `large` with `level(0)` and with the automatic level from the same pose, at 13:00 and in rain at 21:00. Masks must be equal and no channel may differ by more than 2 of 255.
25. Milestone 7. Cost. Render the empty hall as the baseline, then add the `large` branch. Warm 5 renders, then time 20 with `performance.now()` around `walk.render()` and a one-pixel read. The branch may add at most 1 ms at the median, 2 ms at the 95th percentile, 120,000 triangles, 26 colour draws and 15.4 MB of textures. With `stress(4)` expect at most 163,200 triangles. Open and close the room 100 times and expect geometry, texture, listener and body counts to return to their start.

## Out of scope

- `banking-and-cards`: accounts, cards, PINs, fees, limits, drawer ledgers, police alarms and reopening.
- `in-world-atm-and-bank-screens`: screen pictures, PIN sequence and machine sounds.
- `job-bank-teller`: the job.
- `heist-uptown-bank` and `heist-planning`: crews, plans, tools and stolen codes.
- `crime-store-robbery` and `police-response`: shop robberies and police travel.
- `service-shop-interiors`: money lenders and cheque cashing.
- `drive-through-lanes`, `drive-thru-queues` and `armoured-cash-trucks`: lanes and vehicles.
- The building and sign items: fronts, sign mounts and addresses.
