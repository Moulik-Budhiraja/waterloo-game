# ATM and bank machine screens

## Summary

Every bank machine in Waterloo and Kitchener gets a working screen, keypad, card slot, cash slot and camera. The player inserts or taps a debit card, enters a PIN and withdraws, deposits, checks a balance or transfers. The screen shows any fee and the daily limit first. A stolen card works for anyone who has learned its PIN until the owner reports it, and the camera over the machine records who stood there.

[Banking and cards](banking-and-cards.md) owns accounts, cards, fees, limits and cash. This item owns the machines, screens, PINs and camera records.

Nothing here is built. Existing behaviour was traced in the code and no game was run. Banking and cards has a spec but no code. Its milestone 1 must ship before milestone 2 here, its milestone 2 before milestones 3 and 4, and its milestone 3 before milestone 5.

## References

Web pages were read on 24 December 2026. No video was played. Timings come from a written measurement, a count in another spec, or are marked chosen.

### Real machines and standards

- [NCR SelfServ 84 datasheet](https://www.rmcatmsolutions.com/wp-content/uploads/NCR-SelfServ-84-Walk-up-Interactive-Teller-Datasheet-English-US.pdf), 2017. A 15 or 19 inch touch screen, a recessed PIN pad, motorized and contactless readers, a camera, guide lights and bunches of up to 60 notes. Copy the parts.
- [Hyosung Halo II brochure](https://hyosungamericas.com/wp-content/uploads/2026/09/HALO-II.pdf), 2024. A shop machine 1,336 mm high, 400 mm wide and 594 mm deep with a 10.1 inch screen and a dip reader.
- [CSA/ASC B651.2:22](https://kioskindustry.org/wp-content/uploads/2024/06/ADA-Canada-CSA_ASC-B651.2_22-compressed.pdf), the Canadian standard for self-service devices. Controls sit 400 to 1,200 mm above the floor, with the card reader right of the screen. Keys are at least 15 mm wide and 3.2 mm apart, with a dot on 5 and red Cancel, yellow Correction and green OK marked X, < and O. The pad tilts 10 to 45 degrees and at least 25 mm of card or notes stick out. It asks for English and French, one task per page, feedback on every key, a warning before a timeout and no moving text.
- The Financial Consumer Agency of Canada on [ATM fees](https://www.canada.ca/en/financial-consumer-agency/services/banking/atm-fees.html), [debit cards](https://www.canada.ca/en/financial-consumer-agency/services/banking/using-debit.html) and its [fee review](https://www.canada.ca/en/financial-consumer-agency/programs/research/banking-fees/atm.html). Copy the fee notice, the advice to cover the keypad and the kept card. Two credit unions block a card after three wrong PINs ([Desjardins](https://www.desjardins.com/ca/FAQ/index.jsp?sectionId=6&sousCategorieId=98&categorieId=29%2F1000), [Caisse Alliance](https://www.caissealliance.com/en/faq/debit-card-pin-et-flash-interac-faq/)). Both pages timed out, so this rule rests on their search summaries.
- [Canada's privacy commissioners](https://www.canada.ca/en/news/archive/2008/03/privacy-commissioners-release-new-video-surveillance-guidelines.html) ask for camera notices and for old recordings to be destroyed. Copy both.

### Measured behaviour

- [De Luca, Langheinrich and Hussmann, 2010](https://www.mmi.ifi.lmu.de/pubdb/publications/pub/deluca2010soups/deluca2010soups.pdf) watched 360 people at real machines. From card in to cash taken took a mean of 45.9 s, standard deviation 15.1 s, minimum 19.9 s and maximum 125.3 s. PIN entry took about 2 s, preparation 9.2 s and putting things away 5.7 s. 124 shielded the keypad. Use these for residents.
- [Volkamer and others, 2018](https://www.usenix.org/conference/soups2018/presentation/volkamer) saw 29 to 39% shield the keypad in three countries.
- [Bonneau, Preibusch and Anderson, 2012](https://www.cl.cam.ac.uk/~rja14/Papers/BPA12-FC-banking_pin_security.pdf) estimate that three guesses find 1.44% of PINs, and 5.52% when the thief knows the birth date. The best first guess is 1234. Use these odds.

### Games

- [Grand Theft Auto V and Online](https://gta.wiki/w/ATM). Copy the preset amounts and the exposure to attack.
- Supermarket Simulator, in the [store clip](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2670630/extras/8361e47d31140532ec8011b77882cd7b.mp4). [Checkout counters and tills](checkout-counters-and-tills.md) counted a card moving to the reader in 19 frames at 100 per second. Use 0.19 s for card moves and for taking cash.
- Fortnite, in a [chest clip](https://tenor.com/view/opening-chest-loot-box-treasure-treasure-chest-guns-gif-15068081). [UI framework](ui-framework.md) counted the prompt changing within 50 ms. Pages here change in one drawn frame.

## Player experience

I walk up to the three machines in the Student Life Centre. Their screens say "Insert or tap your card". I press E. My hand puts the card in, the view settles on the screen and asks for the PIN. It is my card, so I press Enter and the PIN types itself. I press 1 for Withdraw, see "No fee" and "You can take $380.00 now", and press 2 for $40. The machine counts, the slot opens and the notes are mine.

At another bank's machine the same press shows the $2.00 fee and the $42.00 total. The marked choice is to go back.

Someone can hit me while I read. If I walk, the view returns and nothing is lost.

With a stolen card I need the PIN. I can stand beside a stranger and watch their fingers, and may catch two digits before a hand covers the rest. Three wrong guesses block the card. If I am right I can take cash until the owner reports it or the daily limit runs out. The screen shows my own face with the word "Recorded".

## Behaviour and numbers

### Machine frame and bodies

Positions on a machine use metres right, up and out toward the customer, from the machine's centre at floor level. That is the `x, z` passed to `atm()`.

- **Bank front.** Fit inside the 1.198 m wide, 2.716 m high frame drawn by `atm()` in `src/student-rooms.ts`. Keep its existing blocker, 1.202 by 0.993 m and 2.765 m high, whose front is 0.4965 m out.
- **Shop machine.** Use the Halo II size of 0.400 by 0.594 by 1.336 m. Add a sign box to 1.62 m, a chosen height that puts its camera level with the user's eyes. Its blocker front is 0.297 m out.
- **Drive-up island.** The bank front on a mapped island, used on foot.
- **Branch kiosk.** The same screen in a 0.60 by 0.45 by 1.45 m stand, a chosen size, with no cash slot, for balance and transfer. Place one only where [bank-branch-interiors](../wishlist/buildings-generic.json) registers it. None is confirmed today.

| Part | Bank front (right, up, out) | Shop machine |
|---|---|---|
| Screen centre | 0, 1.474, 0.325 | 0, 1.18, 0.21 |
| Screen size | 0.376 × 0.301 m | 0.217 × 0.136 m |
| Keypad centre | 0, 1.02, 0.470 | 0, 0.98, 0.300 |
| Card slot | 0.33, 1.176, 0.350 | 0.145, 1.08, 0.300 |
| Tap reader | 0.36, 1.060, 0.360 | 0.145, 1.00, 0.300 |
| Cash slot | 0, 0.860, 0.330 | 0, 0.78, 0.300 |
| Camera lens | 0, 1.860, 0.340 | 0, 1.58, 0.220 |
| User stance | 0, 0, 0.900 | 0, 0, 0.800 |

`Bounds.box` in `src/physics.ts` makes a blocker from four thin walls, so a ray to any part at the depths above is stopped. Every aim, contact and sight test therefore uses a part's **clear point**: the same right and height, 0.53 m out on a bank front and 0.33 m on a shop machine.

The screens are 19 inch 5:4 and 10.1 inch 16:10 panels. The rest is chosen to stay near the current model and within the standard.

Tilt the keypad 25 degrees from level, so it faces 65 degrees up. Make number keys 18 mm square with 4 mm gaps and 1 mm raised faces. Put the function keys 12 mm to their right at 28 by 18 mm. The pad is then 102 by 84 mm. Order the function keys Cancel, Correction, OK from the top, coloured b3261e, e0b400 and 2e7d32 with X, < and O marks. Put a 0.7 mm dot on 5.

A card or notes in a slot stick out 30 mm. The card is 85.6 by 54.0 mm. A note is 152 by 70 mm and 0.15 mm thick, with original art and "20".

Point the camera 25 degrees down with half angles of 40 degrees across and 32 up and down and a 6 m range, chosen to hold the user and leave out a person beside them.

### Screen pages

Draw each page to a canvas used as the texture of the glass, 1,280 by 1,024 for a bank front and 1,280 by 800 for a shop machine. Keep one live canvas, for the player's machine first, then the nearest one a resident is using. The others show a still page shared by their network.

Use Inter 600 and 700, the interface fonts. The smallest text is 64 canvas pixels, or 19 mm on the glass. Use at most two body lines per page. Nothing scrolls or blinks. The money pages open with no choice in focus.

On a bank front put the header in the top 112 pixels, the message from 144 to 312 and two columns and three rows of 596 by 200 buttons from 344 to 992, with 24 pixel gaps and 32 pixel margins. On a shop machine use three columns and two rows of 389 by 200 buttons.

These colours are chosen, with WCAG contrast in brackets: page f4f6f3 with text 172824 (14.15), button 24454f with label ffffff (10.30), unavailable button c9d0cc with label 4a5552 (4.93), and focus ring ffcf36 with a 192123 outline (11.09).

Give each network one header colour with white text, in order of network ID: 1d5145 for Laurel Ledger, 3a3f63 for Millwright, then 6b3a24, 5a2f52, 27506b, 5c4a12, 7a2e3b, 39512a, 2f4858 and 4c4438. The lowest contrast is 8.59. Start again at 6b3a24 after the tenth and always show the network name.

Pages:

1. **Idle.** The network name, "Insert or tap your card", the fee line for other cards, and "Recorded by camera".
2. **Choose a card.** Shown only when the user carries more than one debit card and holds none in hand. List them by printed name and last four digits, the user's own first. With more than six, the sixth choice is "More cards".
3. **PIN.** Four empty circles that fill, "Cover the keypad", the camera picture and a 12 key pad.
4. **Menu.** 1 Withdraw, 2 Deposit, 3 Balance, 4 Transfer, 5 Français or English, 6 Take card. A missing service is shown as unavailable with its reason.
5. **Withdraw.** 1 $20, 2 $40, 3 $60, 4 $100, 5 $200, 6 Other. The message shows the fee, the most the user can take now and what remains today.
6. **Fee.** Amount, fee and total. 1 "Pay $2.00 and take $40.00", 2 "No fee, go back". Choice 2 has the focus.
7. **Other amount.** The typed dollars and the same pad.
8. **Deposit.** 1 $20, 2 $40, 3 $100, 4 $200, 5 All, 6 Other. The message shows how many twenties the user carries.
9. **Balance.** Chequing, savings and the last three entries.
10. **Transfer.** Direction first. Then 1 $20, 2 $50, 3 $100, 4 $500, 5 All, 6 Back.
11. **Working, Done, Refused, More time, Out of service.** One sentence each.

### Starting a session

Each machine makes two offers through [interaction arbitration](interaction-arbitration.md), both in the `interact` slot at priority 160, above Talk at 100.

- "Insert card" aims at a sphere of 0.35 m radius at (0, 1.40, 0.53) on a bank front and 0.30 m at (0, 1.18, 0.33) on a shop machine.
- "Tap card" sets `directOnly` and a 0.06 m radius at the tap reader's clear point.

Both use the stance as `base` with a `reach` of 1.0 m, the slot's or reader's clear point as `contact`, and an `allowance` of 0.30 m, which that service reads as a height difference. `eligible` is false behind or beside the machine.

Register this item as an owner in `player-activity-state`. On E call `begin('interact')` with `movement: 'owner-controlled'`. Nothing in the game walks the player to a spot today, so add an optional `steer` function to `Controls.tick` in `src/input.ts`, read after the permission checks. It replaces the stick until the walker is within 0.02 m of the stance.

`src/things/player-controller/drive.ts` takes 0.3 s to reach 1.93 m/s and 0.2 s to stop, covering 0.4825 m. The farthest start, 1.0 m, takes 0.5 + (1.0 − 0.4825) / 1.93 = 0.77 s. Cancel if the stance is not reached in 1.5 s or a movement key is pressed. On arrival call `commit` with this item's focus, which stops looking, walking and jumping, and start the close view. The card moves for 0.19 s and touches the slot. That contact starts the session.

A tap also takes 0.19 s to contact. The card stays in the user's hand. Banking still requires the PIN.

Without a debit card the offer reads "Use machine" and opens the idle page with "You need a debit card". A held credit card gets "This machine takes debit cards". Neither starts a session.

### Close view

Use the existing `CloseView` in `src/close-view.ts`. It moves in over 1 / 2.95 = 0.34 s and out over 1 / 4.45 = 0.22 s. It closes itself after 8 s unless `seconds` is given, so pass 3,600 and release it at the end. Looking or zooming also releases it, which the focus prevents. Its lens never comes closer than 0.82 m, which is behind the user's head. Add an optional `near` to `Inspection` that replaces that limit. Use 0.42 for a bank front and 0.30 for a shop machine.

The view height is the larger of 1.36 times the screen height and 1.126 times the screen width divided by the view's shape. The lens sits 0.653 times that away, but no nearer than `near`.

| View | Bank front, lens at 0.420 m | Shop machine, lens at 0.300 m |
|---|---|---|
| 960 × 540 | 52.0° field, 496 × 397 screen, 77.5 button | 34.3°, 634 × 397, 99.0 |
| 320 × 480 | 74.2°, 284 × 228, 44.4 | 62.8°, 284 × 178, 44.4 |
| 480 × 320 | 52.0°, 294 × 235, 45.9 | 34.3°, 375 × 235, 58.7 |

The field is vertical. The screen and the height of a 200 pixel button are in CSS pixels. Every button meets the framework's 44 pixel minimum. The smallest text is 64 × 284 / 1,280 = 14.2 pixels high.

`src/life.ts` and `src/people.ts` already hide the whole player model once the view is about 42% in, before the lens passes the head. Keep that. Turn the model on for the machine's still and for any other camera that draws in the same frame. The view covers heights 1.27 to 1.68 m, so the steel keypad and the player's hands are outside it. Their movement is for other people and cameras.

### Input

| Action | Keys | Mouse and touch |
|---|---|---|
| Choose 1 to 6 | 1 to 6, or arrows or Tab then Enter or E | Press the button on the glass |
| Type a digit | 0 to 9 | Pad on the glass |
| OK | Enter | Green key on the glass |
| Correct one digit | Backspace | Yellow key on the glass |
| Cancel or go back | Escape | Red "Back" beside the pad |
| Leave at once | W, A, S, D or the stick | Take card |
| Shield the keypad while held | Right mouse | "Cover" button beside the PIN page |

The pad on the PIN and Other pages has 1 to 9, Correction, 0 and OK. On a bank front use three columns of 240 by 200 pixel keys with 16 pixel gaps, from x 496 to 1,248 and y 160 to 1,008. The circles or amount, the notice, the 320 by 240 picture and Back use the 432 pixels to its left. On a shop machine use six columns and two rows of 201 by 200 pixel keys with 10 pixel gaps, from y 378 to 788, and put the rest above. Each accepted digit also moves the user's finger on the steel keypad.

A `controls` display in the interface framework does not consume keys, and the game listens on `window`. During a session add one `keydown` listener on `window` in the capture phase. It handles the keys above and stops them. For W, A, S, D and M it first ends the session and clears the focus, then lets the key through, so M returns the card and opens the map. The phone cannot open while the focus is held.

Holding a key repeats nothing. While a page is working only Cancel and the movement keys act. Other presses are dropped. Taking the focus releases the mouse pointer. A normal click takes it back afterwards.

### PIN

Each card version has one four digit PIN, made from the save's seed, the card ID and the version. Banking receives only a result tied to the card version, the user and this session.

Use 1234 for 1.4% of cards. Use the owner's birth day and month for 2.05% and birth month and day for another 2.05%, when the resident record has a birth date. Today it has only an `age`, so no card uses this until population-synthesis supplies dates. Draw the rest evenly from 0000 to 9999. Three best guesses with a birth date then find 1.4 + 2.05 + 2.05 = 5.5%, near the paper's 5.52%. Without one, 1234 and two random guesses find 1.4 + 98.6 × 2 / 10,000 = 1.42%, near 1.44%.

For the player's own card, one press of OK types the whole PIN in 4 × 0.12 = 0.48 s. A digit key types the next correct digit. The 0.12 s per key is chosen.

For someone else's card the player types all four digits. The fourth digit submits. Three wrong entries in a row, across every machine and every day, block that card version. A correct entry sets the count to zero. A blocked card stays blocked until a new version is issued or `unblock(card, version, grant)` is called, which the teller item will use. Give a blocked card back. Banking has no "blocked" status, so send it a failed access report for the owner.

### Withdrawing

Ask banking for a quote when the Withdraw page opens and again when an amount is pressed. Disable every amount above the quote's ceiling.

- Limits come from banking: whole twenties, $400 per withdrawal and $1,000 per person per Toronto date.
- With no fee, pressing an amount confirms it. With a fee it opens the Fee page. The fee is $2.00 at another institution and $3.50 at a private machine.
- Cash comes from chequing. A user with savings only is told to use Transfer first.

| State | Page shows |
|---|---|
| $0.00 or $19.99 available, no fee | "Not enough for one $20 note", all amounts off |
| $23.49 at a private machine | (2,349 − 350) / 2,000 = 0.9995, so no notes |
| $23.50 at a private machine | 2,000 / 2,000 = 1 note, total $23.50 |
| $980 taken today | Only $20 on |
| $1,000 taken today | "You can take cash again after midnight" |
| One note left in the machine | Only $20 on, "This machine is low on cash" |

On Other the user types up to four digits. OK works only for a multiple of 20 from 20 to the ceiling. For 30 say "Choose a multiple of $20". For 420 with a $400 ceiling say "The most you can take now is $400.00".

After confirmation the machine counts for 0.60 + 0.05 × n seconds, where n is the number of notes. Two take 0.70 s and twenty take 1.60 s. The pace is chosen. At the end of counting the shutter starts to open and the session commits once: the ledger, the purse, the daily total and the cassette change together. The shutter opens in 0.15 s, the notes slide out in 0.10 s and the hand takes them in 0.19 s.

### Depositing

Offer deposits only at a deposit-enabled machine of the card's own network. Accept whole twenties. With $45.00 the user can deposit 2 notes.

"All" is the smallest of the carried twenties, the free space in the cassette, the operator's available money divided by 20, and 50 notes. Fifty is chosen. At 399 stored notes All is 1. At 400 the page says "This machine cannot take more cash".

The hand feeds the notes in 0.19 s, the machine pulls them in over a chosen 0.30 s and counts at the same pace. Two notes commit after 0.19 + 0.30 + 0.70 = 1.19 s. Fifty commit after 0.49 + 3.10 = 3.59 s. A cancel before the commit returns them.

### Balance and transfer

Balance is free and shows what banking permits for this user. If banking withholds the balance, show "Balance unavailable" and hide the ceiling and the room left today, so a thief learns nothing of the owner's money. Every amount stays on, and one over the real ceiling is refused with "Try a smaller amount".

Transfer moves money between the user's own chequing and savings, with no fee. All moves the full available balance. The press commits and the Done page follows. Another person's card cannot use it. Shop machines and machines of another network offer Withdraw and Balance only, which is chosen.

### Ending and time limits

Take card, Escape on the menu, or walking away ends the session. The slot pushes the card out in 0.19 s and the hand takes it in 0.19 s, on the way if the user walks. The card stays the user's in Inventory for the whole session.

If nothing is pressed for a chosen 30 s, ask "Do you need more time?" with "Yes" in focus. After another chosen 15 s end the session and return the card. These clocks count simulation time, so they stop in a hidden tab and ignore a faster game clock.

### Stolen cards

A stolen card works like any debit card until banking cancels it. The money comes from the owner's account and daily limit. A withdrawal creates an account event that the owner may read later. When the owner reports the card, banking cancels it at once and every machine sees that before its next commit.

A bank front keeps an inserted card that has been cancelled. Move it in Inventory to the machine's kept cards and show "This card was reported. The machine has kept it." A shop machine gives the card back and shows "This card has been cancelled". A card its owner has only locked is returned with "This card is locked". A tapped card is never kept. The failed use goes to the owner through banking.

### Watching a PIN

When a finger presses a digit, call `probe` in the [perception](perception.md) service once for each possible watcher. The sample has one point of detail `print` at the key's right, 1.07 m up and 0.53 m out, with `V` 0.8 and the keypad's facing as `normal`. Never call `emit` or put the digit in the point, because `emit` writes it into every witness's saved memory.

By that service's rule the range is 5 × light × 0.8 = 4 × light metres, or 2.0 m at 0.5 and zero in darkness. The view must be within 60 degrees of the normal. Walls and closed doors block it. Bodies do not block perception today, so also test the line against every person as a cylinder 0.21 m in radius and 1.72 m high, the size `night-light-rendering` uses.

Light here is perception's value, from 0 to 1. `fixedRooms` in `src/things/night-light-rendering/thing.ts` returns 0 for a room whose own lights were converted. The value at SLC has not been measured. Milestone 4 must read it at the three machines first and, if it is 0, return the room's baked value there, as [personal records](personal-records.md) proposes for its boards. Otherwise nobody could watch a PIN.

When a stranger is entering a PIN and the player stands between 0.9 and 2.0 m from the keypad with a clear view, offer "Watch keypad" on E. It opens a close view along the player's own line of sight with `near` at 1.35 m. The player's head turns to look. The player has no tracked pose in perception, so pass one with the eyes at 1.58 m. Each digit is learned only if its press passes the test at that instant and the drawn keypad is at least 24 CSS pixels wide.

Learned digits stay with that card version. Its PIN page then has a caption outside the machine, such as "You saw 7 _ 2 _".

A resident shields the keypad in 34% of sessions, from 124 / 360 = 34.4%. Their free hand moves over the keys in 0.25 s and blocks every press. Before the first digit they look 70 degrees to each side. Otherwise a person beside them is outside perception's 55 degree field. They always shield when that look finds a stranger within 1.0 m, or the player using Watch. Witnesses do remember the act of watching, through `prepare` and `commit`. Residents use the same test on the player, who can shield too.

### The camera

Every camera takes a sample at card contact, PIN result, cash or deposit contact, and any damage. Each sample calls `probe` with a camera pose at the lens's clear point. Store the machine, session, action, time, clothing seen, whether the face was seen, any mask or hood, the number of other heads in view, and the light. Store no name.

From (0, 1.86, 0.53) the user's head is 0.46 m away and 37 degrees down, inside the 25 + 32 = 57 degree lower edge. Sample clothing at 1.38 m up, which is 52 degrees down. A point at 1.10 m would be unseen. A watcher 1.05 m to the right and 1.25 m out is at atan(1.05 / 0.72) = 55.6 degrees, outside the 40 degree edge, and is not recorded.

At card and cash contact also draw one still of 320 by 240 pixels from the lens with a 6 m far limit. Show it on the PIN and Done pages above the word "Recorded". Keep only the latest still.

Keep a record for a chosen 30 days, and at most 512 records, oldest removed first. When an owner reports a card, copy every record of a session with that card since the theft into the case. This item holds the case copies, at most 128, until [security-cameras](../wishlist/street-furniture.json) exists and takes them over.

A covered or broken lens still writes a record, marked "no picture". A mask gives a record with no face. In darkness it holds only the time and session.

### Residents at the machine

A resident goes to a machine when banking's `decide` asks for cash. Nothing walks a resident to a chosen place today, and people such as p0001 have no body in the crowd. Use the optional `crowd.guests` hook that personal records proposes, or add it here if that item is not built: a function that returns extra people in the form of a room patron, added by `Crowd.find` before it ranks the list. Bind each ID to a number with `residents.alias` and register the pose with `perception.track`. A guest appears and leaves only where the player cannot see it, and walks straight between 1.9 m and the stance.

Draw one session length for each visit:

`length = clamp(45.9 + 15.1 × normal draw, 19.9, 125.3) seconds`

The resident prepares for 9.2 s at 1.2 m from the machine before the card contact and puts things away for 5.7 s after. PIN entry starts at 0.15 of the length and lasts 2.0 s with presses at 0.25, 0.75, 1.25 and 1.75 s. The amount press is at 0.40, the commit at 0.85 and the cash is taken at the end. The next person waits at 1.9 m from the machine.

When nobody is near, commit the same decision without a body and write a camera record from the resident's current clothing.

### Sound and light

Play sounds from the machine's position through the [audio system](audio-system.md).

- Key press: 1,000 Hz for 0.06 s.
- Accepted: 1,200 Hz for 0.12 s, once.
- Refused or time warning: 600 Hz for 0.20 s, twice with a 0.10 s gap.
- Card motor 0.19 s, shutter 0.15 s, and a note tick every 0.05 s, with their movements.

These are chosen, with tones at 52 dBA at 1 m. Every digit sounds the same, so the PIN stays secret. Caption the counter, refusal and time warning.

One steady light in 8fe3c0 marks the next slot: card, tap, cash or none. A cancelled card turns it to ffb35c.

The screen shines at a chosen 180 cd/m², or 180 × 0.376 × 0.301 = 20.4 candela straight out. Register that through `register(owner)` in [night light rendering](night-light-rendering.md).

## States and edge cases

### One timeline for every action

| Step | What happens |
|---|---|
| Press | Choose one target or button. Reserve the machine for this user. |
| Hold | Nothing repeats. Only shielding is held, and it lifts 0.25 s after release. |
| Cancel before contact | Nothing moves. The reservation ends. |
| Buffered input | None. |
| Contact | Card touches, the PIN result returns, or the money commits. Each is final at that instant. |
| Miss | The user was moved, blocked or too far. Show no page and leave the prompt. |
| Recovery | None. The user can walk from the first frame. |

### Interruptions

- **Walking or being pushed.** A movement key ends the session in the same step, and so does a push of more than 0.105 m. After a commit the money stands, and the last hand movement is skipped.
- **Being hit, falling, dying, arrested, or losing the card.** End the session in the same step. A blow to the machine goes to the damage model.
- **The room unloads.** End the session and free the machine. Committed money stands.
- **A second user.** The offer is absent while the machine is reserved.
- **Midnight.** A withdrawal that commits after midnight counts on the new Toronto date.
- **Saving.** A session is never saved.

### Banking results

A refusal keeps the session open and names the reason. If banking has not answered in 2 s, show "One moment". At 8 s withdraw the undecided request, show "This machine cannot reach the bank" and end the session. A late answer changes no page. If it is a completed withdrawal, the money is in the purse and the HUD shows the receipt. Always ask again with the same command number, so nothing is paid twice.

If the checkpoint fails after a commit, show the result and let banking repeat its delivery. If this item's save fails, try again at the next one. Keep a damaged or newer save as it is, log a warning, and run with fresh PIN counts and no old records.

### Machine conditions

| Condition | Screen | Use |
|---|---|---|
| No cash | "No cash. Deposits and balance only" | Withdraw off |
| Cassette full | "Cannot take cash" | Deposit off |
| Broken glass or no power | Dark | None |
| Broken camera only | Idle page without "Recorded" | All services, records say "no picture" |
| Robbery or forced entry | "Out of service" | None until banking reopens it |

Breaking the glass gives no cash. Only a confirmed breach of the safe calls `incident('start')`, and banking decides the cash. The screen returns after the repair, when banking has reopened the service.

### Walls, glass, doors, floors and weather

A wall, a closed door, closed glass or another floor between the hand and the slot removes the offer. Weather and night never stop a machine that has power.

There is no offer while the player drives, swims, is cuffed, talks or carries something with both hands.

### Loading and failure

Every feature starts together. If this item's setup throws, or a feature it `requires` is missing, the whole game and its map fail to load. So catch model, canvas and camera failures inside setup, and add banking-and-cards to `requires` only in milestone 2, once it is built. Milestone 1 uses its own fixed name, Laurel Ledger Bank.

If the model fails, keep the drawn boxes with the live page on their screen. If the canvas fails, show the choices in the interface framework's panel. If banking closes the service or refuses the terminal, the page reads "Out of service". If the camera draw fails, omit the picture. On stop, end sessions, remove offers, pages, lights, sounds and listeners, and show the drawn boxes again.

## Interfaces

Put the Thing in `src/things/in-world-atm-and-bank-screens/thing.ts`, Blender sources, the placement build and check drivers in `tools/things/in-world-atm-and-bank-screens/`, and exports in `public/assets/things/in-world-atm-and-bank-screens/`.

### Service

Provide `ctx.get<BankMachines>('in-world-atm-and-bank-screens')` with:

- `machines(city)` for the ID, network, type, transform, level, services, reservation and condition of each machine.
- `register(owner, revision, records)` for machines that another item places. It returns a function that removes them. A repeated revision has one effect. An older one, or one bad record, refuses the whole batch.
- `unblock(card, version, grant)` for a teller.
- `use(person, machine, intent)` for a resident's visit. It returns a handle with progress and `cancel()`.
- `condition(machine, owner, state)` for damage, power, skimmers and restocking. The worst wins.
- `footage(machine, from, to, grant)` for camera records. It needs an owner, investigator or case grant.
- `watch(fn)` for session start, PIN block, commit, card kept and session end. Events carry no PIN digits and no balance.

Throw on an unknown network, machine type, service, state or owner. Call `watch` listeners after the commit, each in its own `try`, so one that fails cannot undo or stop a session.

### Dependencies

- **Banking and cards.** Register each terminal. Send `quote` and `commit` with the PIN result and camera event ID. Read `profile` and `history` with the session grant. Subscribe through `watch`.
- **UI framework.** Register one display with `kind: 'display'`, `capture: 'controls'` and this item's own container. Put transparent real buttons, at least 44 by 44 CSS pixels, over the drawn ones. They give touch and screen reader names. Use no text input, so no browser offers to save a PIN.
- **Perception.** Use `probe` for the machine camera and finger presses, and `prepare` with `commit` only for the visible act of watching.
- **Character animation.** Use `playLayer` for the arm and `fitContact` for the finger, card and notes. `src/things/door-handling/card.ts` is a working card in the hand.
- **Inventory.** Use `access` for the card and `preview` then `commit` for a kept card. If Inventory refuses the move, return the card and show the cancelled text.
- **Others.** Use `register` in the audio system, `attach` in captions, rows in `src/things/localized-text-system/messages.ts`, `registerPart` in level of detail and in the damage model, `registerFinish` in the material library, `ctx.saved` with `ctx.checkpoint`, and `registerCapture`. Supply all page text in English and French.

### Changes to existing code

- `src/student-rooms.ts`: line 93 calls `atm()` three times at `-9.471+1.431*i, -11.088` with angle 0.167. Keep the calls and each blocker. The boxes are part of the room's one mesh today, so move them and the "CIBC" label into a separate group that this item hides when its models are ready.
- The same file's `storefront` at `-16.801, -14.231` passes "CIBC", which becomes the door sign and the room divider's title. Pass "Laurel Ledger Bank". Move the `browse` patron from `-9.477, -9.591` to `-9.155, -9.214`, facing the machine, in the same place in the list. It now stands 0.63 m from the left machine's stance, and `Crowd.separateContacts` keeps the player 0.69 m away, so that machine cannot be used.
- Run `npm run signs`, which rewrites `public/assets/signs.json` and `signs.webp`. The sheet holds the old label.
- `src/city-linden.ts`: keep the bay's box, blocker and stair clearance. Replace the drawn screen and label with a shop machine face.
- `src/input.ts`: add `steer` to `Controls.tick`. `src/crowd.ts`: add `guests` to `find` if personal records has not.
- `src/actions.ts` and `src/close-view.ts`: add optional `near`. `src/life.ts` line 458 is the only caller of `detail.look`.
- The `atm` and `bank` icons exist in `map-icon-set`, but nothing places one at a machine. Milestone 5 adds them from `machines(city)`. It also replaces the name on building 150152313 in `campus.json`.
- Leave the art text in `tools/shop-art.mjs` and the "banking" seating in `davis-halls.ts`.

Run `tests/life-centre.test.mjs`, `life-centre-photos.test.mjs`, `rooms.test.mjs`, `exterior-signs.test.mjs` and `city-retail.test.mjs` after these changes. Delete no file.

### Items that will use this

- **Card-fraud-and-identity-theft** attaches a skimmer, and the restocking, cash truck and bank heist items open the machine, through `condition`. **Security-cameras and criminal-investigations** read `footage`.
- **Smart-object-actions, daily-routine-planner and [queues-and-waiting](../wishlist/people-animals.json)** take over the resident's trip and line through `use`.

### Save

Save version 1 with PIN failure counts, blocks, digits the player learned, camera records, kept cards and the chosen language. Save no PIN, session, still or page.

### Test controls

`check.mjs` builds a test catalogue that adds `walk.atmProbe` and, from milestone 2, banking's `walk.bankProbe`, which banking keeps out of the ordinary `?qa` build. Milestone 1 delivers `seed`, `place`, `pose`, `offer`, `press`, `step`, `trace`, `fault`, `detail` and `release`, milestone 2 `pin`, milestone 3 `machines`, and milestone 4 `actors`, `draw` and `light`.

- `seed(options)` sets machines, cards and purse, from milestone 2 through `bankProbe.seed`. In milestone 1 it gives a stand-in debit card. It can keep other people out of `crowd.selected`.
- `place(name)` puts the player at a position from the table below. `pose(name)` sets a recording camera with its own lens and the player's model on.
- `actors(list)` supplies bodies for named residents through `crowd.guests`, tracks them in perception, and keeps everyone else out of `crowd.selected`.
- `pin(card, version, digits)`, `draw(name, value)` for every random draw, and `light(value)`, which registers a newer perception scene with that light.
- `offer()` returns the current choice, `press(key)` sends a real browser event, `step(ms)` runs steps of 1/60 s and `trace()` returns timed events.
- `fault(name, on)` covers the bank answer, model, canvas, camera, save, power, glass and door.
- `machines(type)` puts a test machine of a type at the middle SLC position, with the drawn boxes for a type whose body is not built yet. `detail(level)` forces a model level. `release()` restores everything.

Money, cards, PIN counts and records survive a reload. Actors, light, faults, forced draws and fixed PINs do not, so set them again.

## Coverage

### Counting the machines

The [banking site query](../../tools/world/findings/spec-banking-and-cards/sites.mjs) was repeated against OpenStreetMap on 24 December 2026 and clipped to both cities. It returned Waterloo 13 `atm` and 30 `bank`, and Kitchener 19 and 42, the same as banking's saved result. Four of the 32 machines are for bitcoin, leaving 28. Forty-one branches have `atm=yes`, including SLC, node 1666625112.

The smallest expected set is 28 separate + 40 other branches + 3 at SLC = 71 machines. Two of the 28 have a private operator and four have no name. Use shop machines for those 6 and bank fronts for the other 71 − 6 = 65. Nodes 308706710 and 14152750221 are drive-up islands within the 65.

Banking's reconciliation has the last word. The build must list each record as placed, merged, excluded or waiting for a wall. Never force the total to 71.

### Placing them

Use the first rule that applies.

1. An existing fixture: three at SLC and the Linden bay. Nothing is drawn at Davis today, so rule 3 applies inside it.
2. A bay registered by bank-branch-interiors.
3. The matched shopfront or building wall within 12 m of the mapped point, facing the nearest walkway, marked "inferred". Require 0.90 m of clear standing depth and no door, window or blocker in the space.
4. No body. Keep the service record and list the reason.

Coordinates are metres east and south. Match the Linden bay to OpenStreetMap node 11928875304, a private machine about 9 m away. Davis is node 1584710926 on the ground level and has `cash_in=no`, so it takes no deposits.

Machines inside the present playable area are three at SLC, Davis at (−55.2, −335.4), the private machine at (649.9, −278.0), and branches at (209.5, −772.2), (−351.8, 250.7) and (138.0, 72.5). That is 3 + 1 + 1 + 3 = 8. The other 63 get service records now and bodies when their place is built.

## Art direction

Render the bank front beside the approved bench in the art reference set and the existing kiosk `public/assets/self-check.glb`. It must not look simpler than either.

### Shape and material

Model rounded housing edges of 6 to 10 mm, 2 mm panel gaps, a screen recessed 4 mm, separate keys, a card slot, a shuttered cash slot and a dark camera window.

- Housing: the network's header colour on the bank front, darkened by 15%. Shop machines use 3c4246.
- Steel: b4b8b8, roughness 0.38. Keys: d5d8d6, roughness 0.45.
- Bezel: 20262a, roughness 0.55. Glass: roughness 0.08 with a reflection no brighter than 12% of the page's white.
- Wear: lighter metal on keys 1, 2, 5, 0 and OK, smudges on the lower right of the glass, scuffs below 0.35 m.

Print a camera drawing, "Recorded" and "Enregistré" on the frame.

### Movement

The finger presses 2 mm. The feet never slide.

### Budgets

Allow 12,000 triangles for a bank front, 8,000 for a shop machine, 5,000 for a kiosk, and 500 for the card, notes and shutter in use. The middle model has 3,500 with a shape error of at most 5 mm, and the far model 400 with at most 20 mm.

At SLC the worst case is 3 × 12,000 + 500 = 36,500 triangles and 10 draw calls: four body materials, two pages, two moving parts and two shadow calls. All eight present machines come to 7 × 12,000 + 8,000 + 500 = 92,500 triangles. Stay within 17 calls in any view. The camera still is a separate draw in one frame, at most twice per withdrawal. Limit it to a chosen 120 calls and 250,000 triangles within its 6 m range. The room in that range must be counted first.

Textures, in memory with mip levels:

- Live page, uncompressed 1,280 by 1,024: 6,990,507 bytes.
- Idle pages, uncompressed 640 by 512, at most eight networks: 8 × 1,747,627 = 13,981,013 bytes.
- Camera still, 320 by 240 without mips: 307,200 bytes.
- Two shared 1,024 square sheets for wear, symbols and lights, in KTX2 as BC7 or ASTC 4×4: 2,796,203 bytes.

The total is 24,074,923 bytes, or 24.07 MB, against a limit of 25 MB. Redraw a page only when its content changes. These limits are chosen and nothing has been timed. Page and session work may take a chosen 2 ms at the 95th percentile on a frame with a page change.

### Reduced detail

Use the middle model only when 5 mm covers no more than 0.5 of a device pixel, and the far model only when 20 mm does. Use the field of the camera that is drawing: the following camera is near 55 degrees outdoors and 70 at P. For a 56 degree test camera at 540 pixels high the scale is 270 / tan 28° = 507.8, so the changes come at 507.8 × 0.005 / 0.5 = 5.1 m and 507.8 × 0.020 / 0.5 = 20.3 m. At 1,440 pixels high they come at 13.5 m and 54.2 m. The page and light never change.

## Milestones

```json
[
  {
    "title": "Machine bodies, idle pages and close view at the Student Life Centre",
    "goal": "Replace the three drawn machines with modelled bank fronts, lit idle pages, offers, the walk to the stance, the close view and the first test controls, and keep the room's blockers. Needs no banking."
  },
  {
    "title": "Card, PIN, balance and withdrawal",
    "goal": "Run a full session with keys, mouse and touch, from inserting or tapping a card to taking cash, with wrong PINs, saved PIN counts, cancel, walk-away, sounds and one bank commit. Needs banking milestone 1."
  },
  {
    "title": "Deposits, transfers, fees, limits and faults",
    "goal": "Add the remaining pages, show fees and the daily limit before agreement, and handle a slow bank, an empty or full machine, damage, power loss, reload and restart. Needs banking milestone 2."
  },
  {
    "title": "Stolen cards, watched PINs and the camera",
    "goal": "Read the room's light, let a stolen card work until its owner reports it, let the player and residents see or shield finger presses, keep cancelled cards, and record who used each machine as evidence without a name."
  },
  {
    "title": "Residents and every machine in both cities",
    "goal": "Place all reconciled machines with shop, island and kiosk bodies, let residents walk to and use them, supply French and touch layouts, and prove the reduced models and the frame budget. Needs banking milestone 3."
  }
]
```

## Acceptance checks

Run `node tools/things/in-world-atm-and-bank-screens/check.mjs N ../proof`, where N is the milestone. None of these checks has been run, and none can be until its milestone ships. Today only the room, the three drawn machines, their blockers and the baseline counts exist. Positions come from the room's code and the [banking baseline](../../tools/world/findings/spec-banking-and-cards/baseline.json).

**Common setup.** Use the [baseline driver](../../tools/world/findings/spec-banking-and-cards/baseline.mjs) at 960 by 540, device scale 1. Before the page loads it fixes the date to 19 December 2026 17:00 UTC, the weather to Clear and the saved minute to 720, which is noon in Toronto. Changing `Date` after that does not move the game clock, so use `skip` on the service from `walk.clockQA.live()`. In a capture harness case use `when` 2026-12-19T12:00:00-05:00 and `seed` 12345. Call `atmProbe.seed` for a new world in each check. From milestone 2 it gives a home network machine that takes deposits, 400,000 cents in the cassette, 800,000 of settlement, and a player with 4,500 cents and an active debit card. Keep other people away unless a check says otherwise. Times are milliseconds from the first press unless stated, each within one 17 ms step.

Coordinates are metres east, up and south.

| Name | Position | Facing |
|---|---|---|
| P, normal view | (−269.970, −0.409, −224.278) | yaw 1.4466, pitch 0.12, following camera |
| S, stance at the middle machine | (−270.444, −0.409, −224.336) | yaw 1.4467 |
| V, watcher | (−269.966, −0.409, −225.335) | yaw 2.3778, pitch 0.4045 down |
| B, behind the user | (−269.452, −0.409, −224.213) | yaw 1.4467 |
| Wide view | eye (−265.877, 2.211, −224.941) | toward (−271.815, 0.991, −222.545), 76° field |
| Three-quarter view | eye (−269.613, 1.166, −222.923) | toward (−270.990, 0.716, −224.405), 50° field |

At each setup confirm the SLC lower level, and three machines in view from P and the wide view.

1. Milestone 1, normal view. At P capture the following camera. Expect three modelled machines with lit pages reading "Insert or tap your card", the name Laurel Ledger Bank, no real bank name on the machines or shopfront, and one prompt, "Insert card". Aim at the middle tap reader and expect "Tap card". Turn 180 degrees and expect neither. Take the stand-in card away and expect "Use machine". With the room's ordinary people present walk to the left machine and expect its prompt.

2. Milestone 1, wide view. Capture the wide and three-quarter views. The machine centres must be at (−271.748, −223.077), (−271.337, −224.448) and (−270.926, −225.819) within 0.01 m east and south. Walk into each and confirm the blocker stops the player where it did, within 0.01 m. Judge the bank front beside the bench and `self-check.glb`.

3. Milestone 1, close view. At P press E. The walk to S is 1.377 − 0.900 = 0.477 m, just short of full speed, and takes about 497 ms. The close view on the idle page settles at 497 + 339 = 836, within 100. Wait 20 s and expect it still open. The glass must measure 496 by 397 CSS pixels at 960 by 540, 284 by 228 at 320 by 480 and 294 by 235 at 480 by 320, each within 4 pixels, with no part of the player over it. The three-quarter view must show the player's whole body. An existing sign that uses `Inspection` without `near` must keep its camera position and field to 0.0001.

4. Milestone 1, edge case. Reserve the middle machine for p0001, who needs no body, and expect no offer there and normal offers at the other two. In separate runs add a closed glass wall before the machine, put the player one level up at the same place, and hold the walk for 1,500 ms. Expect no session, the normal camera and a free machine. Fail the model load and expect the drawn boxes with the page on them and a running game. Restart the item twice and expect one set of offers, lights and pages.

5. Milestone 1, performance. Measure P and the wide view with the item off. The recorded baseline is 342 calls and 1,780,163 triangles at P, and 386 and 1,882,847 in the wide view. The item may add 10 calls and 36,500 triangles to the fresh measurement, or 352 and 1,816,663 at P and 396 and 1,919,347 wide from the recorded numbers. Read `walk.info()` calls and triangles right after each draw. Its `ms` is a rolling average that stops while frozen, so unfreeze and time 600 frames in the check. Require a 95th percentile frame of 20 ms or less and at most 1 ms above the item-off run. Added texture memory must be at most 25 MB.

6. Milestone 2, own card. Seed 10,000 cents in chequing. At P press E at 0, Enter at 1,000, 1 at 1,600 and 2 at 1,800. The card contact is at 497 + 190 = 687, within 100. The PIN result is at 1,000 + 480 = 1,480. Two notes take 700 to count, so the commit is at 2,500. Expect chequing 6,000, purse 4,500 + 4,000 = 8,500, cassette 396,000, settlement 804,000 and one receipt. The notes are in the hand at 2,500 + 150 + 100 + 190 = 2,940. Capture P, each page, and the wide view at 2,850 with a hand at the slot. Repeat with "Tap card" for the same money and a card that never enters the slot.

7. Milestone 2, input and leaving. Repeat check 6 but press the S key at 1,700. Expect the session to end in that step, purse 4,500 and the normal view within 225 ms. Press S at 2,510 instead and expect 8,500 with the hand movement skipped. Press E, 1, 2 and Enter ten times each during the count and expect one commit and no phone, map, teleport or jump. Escape during the count must give none. Press M on the menu and expect the card back, the session ended and the map open once. Leave the menu alone and expect "Do you need more time?" at 30.0 s and the card back at 45.0 s.

8. Milestone 2, PIN edge cases. Press 3 on the menu with 10,000 cents in chequing. Expect $100.00, $0.00 in savings and no fee. Through `bankProbe` give the player p0001's card with the PIN fixed at 7294. Enter 1111, 2222 and 7294 and expect the third to open the menu and the count to return to zero. In a fresh run enter 1111, 2222 and 3333 at three different machines. Expect a blocked card at the third, one failed access report for p0001 from banking, and a refusal of 7294 then and after a reload. Find the digits nowhere in the page, trace, save or events. Frame time must meet check 5.

9. Milestone 3, deposit and transfer. At S with 4,500 cents in the purse and zero in chequing choose Deposit, then All. Expect 2 notes and a commit 1,190 ms after the press. Expect purse 500, chequing 4,000, cassette 404,000 and settlement 796,000. Transfer $20 to savings and expect 2,000 in each. Transfer All back and expect 4,000 and 0. In a fresh run press Escape 1,000 ms after choosing All and expect 4,500 in the purse. With 399 notes stored expect All to take 1 note, and at 400 a refusal. Capture the normal, wide and close views.

10. Milestone 3, fees and limits. Seed 200,000 cents at another network's machine. Choose $40. Expect "Fee $2.00", "Total $42.00" and focus on "No fee, go back". Press Enter twice and expect no commit. In a fresh world take $400 twice through Other, then $200. Expect $1,000, $600 and $200 of room shown before each. Expect 200,000 − 100,000 − 3 × 200 = 99,400 in chequing, 4,500 + 100,000 = 104,500 in the purse and the page about midnight. At a private machine 2,349 cents enables no amount, and 2,350 enables $20 and leaves zero. On Other type 30, then 420 with a $400 ceiling, and expect the two messages and no commit.

11. Milestone 3, fault edge cases. In separate runs withdraw $20 from 10,000 cents while the bank's decision is held for 3 s, held for 9 s, and its answer lost after the commit. Expect one withdrawal with "One moment" from 2 s, none with the card returned at 8 s, and one receipt. Break the glass during the count and expect no commit. Cut the power on the menu and expect a dark screen, no tone and the card in the wallet. Empty the cassette and expect Withdraw off and Deposit on. Reload during a count and expect 10,000 cents. Capture the normal and wide views of the broken and dark machines. Repeat check 5 with a page change every 500 ms and page work within 2 ms at the 95th percentile.

12. Milestone 4, stolen card. Seed p0001 with 100,000 cents and give the player that card with PIN 7294. Insert it, enter the PIN and take $200. Expect no balance or ceiling on any page, p0001 at 80,000 with 80,000 of room today, and the purse at 4,500 + 20,000 = 24,500. Report the card through the banking control and insert it again. Expect the machine to keep it and move no money. In fresh runs tap it, insert it at `machines('shop')`, and lock it without a report. Expect the card back in all three. Report the card during the count of $120 in six notes, which lasts 0.60 + 0.05 × 6 = 0.90 s, and expect no cash. Capture the normal and wide views while the thief stands at S.

13. Milestone 4, watching the PIN. First record perception's light at V and the three keypads without the control, and require more than 0. Put p0001 at S and the player at V, 1.107 m from p0001. A press point is √(1.05² + 0.72² + 0.51²) = 1.37 m from the player's eyes. Set the light to 0.5, so the range is 4 × 0.5 = 2.0 m. The keypad faces V with a cosine of 0.559, above the 0.5 limit at 60 degrees. With every shield rule off press E on "Watch keypad" and expect "You saw 7 2 9 4". With shielding forced on before the third press expect "7 2 _ _". At B expect none, because p0001's body blocks the line. At light 0.25 the range is 1.0 m, so expect none. At 0.95 m from p0001 on the line to V expect p0001's look round to find the player and shield. V is 108.4 degrees from p0001's facing, inside 70 + 55 = 125. Search every witness's memory for the digits and find none. Capture the player's view at each press and the wide view.

14. Milestone 4, camera records. Place p0005 at V. Repeat the $200 theft with a test outfit, then with a mask, then with a covered lens. Expect records at card, PIN and cash contact. The first run must show the outfit and face, the second no face and the third "no picture". The count of other heads must be zero, since V is at 55.6 degrees and the edge at 40. No record may hold the player's name or ID. After p0001's report the case must hold every record of the sessions since the theft. Skip the clock 30 days and 1 minute and expect only the case copies. Add 513 records and expect 512. The still and the frame time must stay in budget.

15. Milestone 5, residents. Seed p0001 with 10,000 cents and set the session draw to 0. Take the card contact as time zero. Expect the PIN presses at 6.885 + 0.25, 0.75, 1.25 and 1.75 s, the amount at 18.36 s, the commit at 39.015 s and the cash taken at 45.9 s. Expect 6,000 cents left after $40. Draws of −3 and 6 must give 19.9 and 125.3 s. Have p0005 wait 1.9 m from the machine and start only after p0001's 5.7 s of putting away. Move p0001 0.2 m aside at 30 s and expect no withdrawal and a free machine. Repeat with the player far away and expect the same money and one set of records. Capture the normal and wide views.

16. Milestone 5, every machine. Run the placement build. Print the source counts 13, 30, 19 and 42, the 4 exclusions, and one result for each record. Before banking's changes the totals must be 28 + 40 + 3 = 71, or 65 bank fronts and 6 shop machines. At each of the 8 machines in the present area capture a normal view from its stance and a wide view from 5 m out, 2 m to the side and 2.2 m up, at 12:00 and 22:00. Withdraw $20 from 10,000 cents and expect 8,000, 7,800 or 7,650 by operator. Davis must refuse deposits. The Linden bay must keep its stair clearance.

17. Milestone 5, reduced detail. For each body type set a 56 degree camera directly in front at the change distances for a 540 pixel view, 5.1 m and 20.3 m, and again 45 degrees to the side. Capture the full and reduced models at noon and 22:00. Require 99.9% of the machine's pixels to differ by at most 8 of 255 in every channel, none by more than 24. Repeat at 1,440 pixels high at 13.5 and 54.2 m. Walk through each distance and require no visible step.

18. Milestone 5, touch, French and shop machines. At 320 by 480 and 480 by 320 complete checks 6 and 9 by touching the glass only, on a bank front, and check 6 on a shop machine. Every button must be at least 44 by 44 CSS pixels and hit by a touch at its centre. Text must be at least 14 CSS pixels high. Choose Français and expect every page, notice and caption in French with no cut words. With keys only, reach every choice and read its name from the accessibility tree. Drawn contrast must be 4.5 or more.

19. Milestone 5, whole load. At P put residents at the outer machines and the player at the middle one, with a withdrawal every 10 s for 60 s. Require at most 17 added calls outside the resident bodies, a 95th percentile frame of 20 ms or less, and totals within 1,500 calls and 5,000,000 triangles. After 20 sessions and a room exit and return, textures, listeners, lights and offers must equal those after the first. At 22:00 capture the normal and wide views and confirm that the screens light the user's face.

## Out of scope

- Accounts, fees, limits and card issue belong to banking-and-cards. Teller counters belong to bank-branch-interiors and job-bank-teller.
- Skimmers and cloned cards belong to card-fraud-and-identity-theft, and stealing a card to the theft items.
- Naming the person in a record belongs to [suspect-identification](../wishlist/city-systems.json), and arrest to police-response.
- Breaking the safe belongs to the heist items, and refilling to job-vending-restocker.
- Shop payments, phone banking, bitcoin machines, cheques, other notes, and using a drive-up machine from a car.
