# Text size and interface scale

## Summary

The Display section of Settings gets four rows: Text size, Subtitle size, HUD scale and HUD opacity. Text size enlarges every interface word from 100 to 200%, including the paused map, menus, the phone and the laptop. HUD scale resizes the radar, readouts, prompts, buttons and touch controls from 75 to 150%, and stops at the largest step that fits the current screen. HUD opacity fades the ground behind HUD elements from 100 to 20% while words and marks stay solid. Every row changes its sample while it is dragged, applies without a reload and is saved on the device. A checker opens every interface surface at the largest sizes in both languages and fails on any clipped, covered or cut word.

## References

Web pages were read on 24 December 2026. No footage was played or timed for this item, because the authoring computer cannot play video. Every feel value that would need footage is therefore marked chosen.

- [Xbox Accessibility Guideline 101](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/101), updated 2 December 2026. It asks for text that resizes to 200% without loss of content or meaning, scrolling in one direction only, icons that also grow, headings that stay distinct from body text, and settings that carry over to notices and errors. It gives a default minimum of 18 px at 1080p on a PC, measured from ascender to descender.
- [Game Accessibility Guidelines, full list](https://gameaccessibilityguidelines.com/full-list/), the wishlist reference, and its page [Allow interfaces to be resized](https://gameaccessibilityguidelines.com/allow-interfaces-to-be-resized/). Neither page shows a date. Take resizing in both directions: some players need larger elements and others prefer a smaller interface that hides less of the game.
- [The Last of Us Part II accessibility](https://www.playstation.com/en-us/games/the-last-of-us-part-ii/accessibility/). The page is undated and mentions patch 1.05. It has separate settings for HUD Scale (Default, Large), HUD Background (Default, Light, Darkened) and subtitle size (Small, Medium, Large). Take the separation of HUD size, HUD ground and subtitle size.
- [Fortnite settings](https://fortnite.fandom.com/wiki/Settings), community wiki, undated and seen only as a search summary. It describes one HUD Scale percentage slider. Take the single percentage slider. Its range was not confirmed and is not used here.
- [WCAG 2.2](https://www.w3.org/TR/2024/REC-WCAG22-20241212/), 12 December 2024. Take 200% text without loss (1.4.4), no scrolling in two directions at 320 px width (1.4.10), 4.5 to 1 contrast for text (1.4.3) and 3 to 1 for meaningful marks (1.4.11).
- [MDN on CSS zoom](https://developer.mozilla.org/en-US/docs/Web/CSS/zoom), modified 20 April 2026. `zoom` changes layout and `transform: scale()` does not. Neither is used here, for the reason given under Behaviour.
- Current behaviour comes from [the text service](../../src/things/localized-text-system/thing.ts), [the main styles](../../src/main.css), [the phone styles](../../src/handset.css), [the framework](../../src/things/ui-framework/thing.ts), [the readouts](../../src/things/hud-core-readouts/strip.ts), [the caption layout](../../src/things/subtitles-and-captions/layout.ts) and [the radar](../../src/hud.ts), read on 24 December 2026.

## Player experience

I play on a television from the sofa and the prompts are too small. I pause, open Settings, and Display has four rows with percentages. I drag Text size to the right. The whole screen grows under my finger: the row labels, the section names and the sample. Nothing slides or fades. When I let go at 160%, it stays. The row I was dragging has not jumped out from under the pointer.

I drag HUD scale to 150%. A sample beside the rows shows a small radar ring, a meter and a button growing together, over a ground that is half snow and half night. I close the map, and the radar in the corner is half again as wide. My health meter sits beside it and does not cover it. On my phone I choose 150% as well. The row then tells me "On this screen the HUD fits at 115%", and that is the size I get.

My friend wants to see the city. He sets HUD scale to 75% and HUD opacity to 20%. The panels almost vanish. The words and marks do not: each has a dark outline, so I can still read a white percentage against a snowbank. Subtitles keep their solid ground, because those are for reading.

I take out the phone at 200% text. Messages wrap, the app grid drops a column, and I scroll down to see more. I never scroll sideways. A library computer obeys the same setting.

A good version is one where the player never thinks about layout. A bad version has a word cut by an ellipsis, a button under the radar, a price that disappears at a large size, a slider that runs away as it is dragged, a phone that ignores the setting, white words that vanish against snow, or a HUD that changes size every time a subtitle appears.

## Behaviour and numbers

### The four values

| Row | Section | Range | Step | Default | Stored by |
|---|---|---|---|---|---|
| Text size | Display | 100 to 200% | 10 | 100% | `localized-text-system`, field `text` |
| Subtitle size | Display | 100 to 200% | 25 | 100% | `localized-text-system`, field `subtitle` |
| HUD scale | Display | 75 to 150% | 5 | 100% | this item |
| HUD opacity | Display | 20 to 100% | 5 | 100% | this item |

- The range 100 to 200% for text and subtitles is the range the text service already accepts. There is no value under 100%, because the smallest interface text is already 12 to 14 px.
- The text step of 10 is chosen because it gives 11 stops, which is fine enough to tune and quick to cross with arrow keys. The subtitle step of 25 is the step in the settings-menu spec.
- The HUD minimum of 75% is chosen because the smallest touch control then still meets 44 px after the floor below. The maximum of 150% is chosen because a 202 px radar becomes 303 px, which is 28% of a 1080 px high screen, and anything larger would cover the view.
- The HUD step of 5 is chosen because one step moves the 136 px radar by 6.8 px, which is a visible but small change.
- The opacity minimum of 20% is chosen because a fainter radar ground cannot be told from no radar. Hiding the HUD entirely is not one of these four settings.

In the rest of this spec, `T` is text size, `S` is subtitle size, `H` is the chosen HUD scale, `E` is the HUD scale that fits, and `O` is HUD opacity, all as fractions. A default player has 1 for each.

### How the sizes combine

- Interface text outside the HUD is drawn at its base size × T. Captions are drawn at their base size × S and use nothing else.
- HUD text is drawn at its base size × `max(T, E)`. The two values are never multiplied together. A product could reach 2 × 1.5 = 3, which would make a 16 px prompt 48 px high and could not fit a 320 px screen. The larger of the two is at most 2, and every surface is already required to work at 2.
- HUD text therefore never gets smaller than Text size asks for. At H = 0.75 and T = 1 the text factor is 1, so prompts keep 16 px while the radar shrinks.
- HUD graphics are drawn at their base size × E. These are the radar, meter tracks, symbols, padding, gaps between parts of one panel, buttons and touch controls.
- The 8 px gap between separate HUD elements and the 44 × 44 clear square at the centre do not scale.
- Corner radii and borders do not scale, because a thicker border reads as emphasis.

| T | E | HUD text factor | 16 px prompt | 136 px radar |
|---|---|---|---|---|
| 1 | 0.75 | 1 | 16 px | 102 px |
| 1 | 1 | 1 | 16 px | 136 px |
| 1 | 1.5 | 1.5 | 24 px | 204 px |
| 2 | 0.75 | 2 | 32 px | 102 px |
| 2 | 1.5 | 2 | 32 px | 204 px |

Do not use CSS `zoom` or `transform: scale()` for any of this. The framework and the readouts write `left` and `top` in CSS pixels from measured rectangles. Inside a scaled parent those numbers would be scaled a second time.

### Sizes of the HUD parts

Every size below is the present size × E, rounded to a whole pixel, with the stated floor.

| Part | Base | Rule |
|---|---|---|
| Radar `#map` | 136 px at 960 × 540, 100 px on touch, 80 px on short landscape touch, 202 px largest | base × E, floor 44 px |
| Top buttons `.actions button`, mouse | 44 px, symbol 22 px | both × E, button floor 44 px |
| Top buttons, touch or width up to 620 px | 44 px, symbol 22 px | button stays 44 px, symbol × E |
| `#stick` | 114 px, or 90 px short landscape | base × E, floor 44 px |
| `#jump` | 68 px, or 58 px short landscape | base × E, floor 44 px |
| Meter track and symbols | 100 px and 16 px | base × E |
| Status and balance panel widths | 100 and 176 px compact, 192 px full | base × `max(1, E)`, wider when the text needs it |
| `#act`, `#primary`, `#boundary`, `#help`, `#routeHint`, notices | 14 or 16 px text | text × `max(T, E)`, padding × E |
| `#primary` position, coarse pointer | 138 px from the bottom, or 106 px short landscape | Jump's bottom offset + Jump's scaled size + 8 px. At E = 1 this is 62 + 68 + 8 = 138 and 40 + 58 + 8 = 106, as today |
| `#act` position while `#primary` shows | 128 or 173 px above the 62 px base | both offsets grow by the amount that Jump grew |
| Crosshair | 5 px | unchanged, because it is an aiming mark |
| Map attribution `#credit` | 12 px | × T only |

The stick thumb keeps its present share of the pad, 48/114 at the large size. `src/input.ts` already divides by the pad's measured width (0.32 of it for full tilt, 0.30 for thumb travel), so steering needs no change at any E. At E = 0.75 the short landscape Jump button is 58 × 0.75 = 43.5, which rounds to 44 px and meets the floor.

Without the `#primary` rule a larger Jump would cover it: at 115% in portrait Jump's top is 62 + 78 = 140 px from the bottom, above the fixed 138 px.

The radar's drawing grows with its CSS size, so text drawn inside the canvas would be scaled twice. In `drawRadar` and `indoor`, replace `scale()` with the radar text factor `max(T, E) / E`. It is 1 at T = 1 and any E from 1 up, 1.333 at T = 1 and E = 0.75, and 2.667 at T = 2 and E = 0.75. The north disc is centred at 101 − 10f units with a radius of 9.65f. Its outer edge is 101 − 0.35f, so it stays inside the 104 unit half width for every f. At f = 2.667 the centre is at 74.3 and the edge at 100.1. An indoor bridge label has a base of 11 units and can become wider than the radar at a large factor. Reduce its factor 5% at a time, to no less than 1, until its measured width is at most 150 units, a chosen value. The campus codes' exclusion boxes in `src/things/map-icon-set/views.ts` measure at a fixed 13 px and ignore text size today. Give them the same radar text factor, so blips stay clear of enlarged codes.

### Fitting the HUD to the screen

`E` is computed, never typed. For H ≤ 1, E = H. For H > 1, try H, then H − 0.05, and so on down to 1, and use the first value that passes every test below. At most 11 values are tried. If nothing above 1 passes, E = 1, which is the layout the game has today.

1. The radar, stick, Jump, top buttons and place name lie inside the framework's safe rectangle.
2. No two of them are closer than 8 px, using the framework's `overlaps` with a gap of 8.
3. None is within 8 px of the 44 × 44 clear square at the screen centre.
4. If a two-line caption at the current subtitle size has a place at E = 1, it also has a place at the tried value. Use the caption item's `geometry` and `fit`. This test reserves room in advance, so the HUD never changes size when a caption appears.

`fit` in the caption layout may return fewer lines than it was asked for. Test 4 passes only when `count` is at least 2.

The test uses arithmetic on rectangles from the base sizes. It must not resize or measure live HUD elements, and it must not use `ui.read().safe` or `ui.read().occupied`. Settings are changed while the map is open. At that time `.paused #hud` is not displayed, so `#pause` measures 0, the safe width is 0 and the radar is missing from `occupied`. The edge insets differ too: on a coarse pointer or at widths up to 740 px they are 12 px in play and 16 to 22 px while paused. Keep one table in `index.ts` with the base size and offset of each part for each media rule in `src/main.css`, using the play insets. Read the device's safe-area insets from one hidden element with `env()` padding. A test compares the table with the live elements in play at each audit size.

Include `#primary`, with its 44 px minimum height, whenever the pointer is coarse. The place name's rectangle comes from its own fitting rule below, which runs first.

Worked results with today's positions and text at 100%, for the radar, stick, Jump, three 44 px top buttons and the centre. Test 4 was computed with the real `fit` function, without a prompt, at subtitle sizes of 100, 150 and 200%. It passes in all the touch rows marked fits:

| Screen | Chosen | Radar box | Stick box | Jump box | Result |
|---|---|---|---|---|---|
| 320 × 480 touch | 120% | (12, 104) 120 px | (16, 299) 137 px | (214, 336) 82 px | rejected, radar right edge 132 is 6 px from the centre square at 138 |
| 320 × 480 touch | 115% | (12, 104) 115 px | (16, 305) 131 px | (218, 340) 78 px | fits, 11 px from the centre square |
| 480 × 320 touch | 125% | (12, 69) 100 px | (16, 175) 113 px | (383, 207) 73 px | rejected, radar bottom 169 is 6 px from the stick |
| 480 × 320 touch | 120% | (12, 69) 96 px | (16, 180) 108 px | (386, 210) 70 px | fits, radar bottom 165 is 15 px from the stick |
| 960 × 540 mouse | 150% | (22, 304) 204 px | none | none | fits |
| 1920 × 1080 mouse | 150% | (36, 739) 303 px | none | none | fits |

One value of E serves the whole HUD, so the parts always look like one set. The readouts have changing content and get one further rule. For each of their present layouts in the present order, try E, then 5% less at a time down to 1, before moving to the next, more reduced layout. A full panel at 100% therefore wins over a compact panel at 150%. A larger radar and larger buttons still leave less free room for the panels. A builder must confirm in the running game that no row is lost at the five audit sizes. If one is, lower E's upper limit at that size.

When E is below H, the HUD scale row shows the note "On this screen the HUD fits at N%", with N = 100E. The stored value stays H, so the same player gets the larger size on turning the phone or enlarging the window.

`E` is recomputed after a change of H, T, S, window size, orientation, pointer type, language or place name. Several changes in one task give one computation. A changed E must itself call `hud.refreshText()`, which redraws the radar, and the readouts' `schedule()`. Today only the text service's repaint, a resize or new readout data does this.

### HUD opacity

Opacity changes the ground behind HUD elements and never the words, symbols, meter fills or blips.

- Panel ground alpha = `min(base, O)`. The base is 1 for the readouts, 0.93 for `#act`, 0.8 for glass buttons, `#help` and `#boundary`, 0.68 for Jump and 0.34 for the stick. At O = 1 each is exactly what it is today. At O = 0.8 the glass buttons have not changed yet and the readouts match them. At O = 0.2 all are at 0.2.
- The radar's ground gets its alpha once. `drawRadar` now paints an ink fill, then the map picture, over the CSS background of `#map`. Alpha O on all three would give 1 − (1 − O)³, which is 0.49 at O = 0.2. Instead clear the canvas, draw the fill and the picture opaque, then fill the whole canvas with alpha O using `destination-in`. Make the CSS background of `#map` transparent once the canvas has been drawn. Indoors the ground is the floors, corridors, walls and stairs from `indoor()`.
- After that step draw the marks at alpha 1: the yellow campus outline, building codes, bridge labels, the player arrow and the north disc. This splits `indoor()` into a ground pass and a label pass. The blips are a separate SVG layer and the ring is a CSS border, so neither changes. The radar draws no route line today. If a later item adds one, it is a mark.
- Below 85%, every HUD word and symbol gets a solid `#172222` outline. Words use eight zero-blur text shadows at 1.5 px. Symbols, meter tracks and the stick ring use four chained zero-blur drop shadows of 1 px, one to each side. The outline replaces any present shadow.
- A pressed, focused or selected control has a ground of alpha 1 at every O, so feedback is never fainter than today.
- The crosshair, captions, modal menus, the elevator panel, the phone, the laptop, the paused map and the map attribution ignore O.

The threshold of 85% comes from contrast. The worst case is a white world behind the panel. White is mixed with `#172222` at alpha O, and the ratios below use the WCAG formula.

| O | Ground over white | White text | Gold `#ffcf36` | Mint `#67e0b0` | Debit `#ff9c88` |
|---|---|---|---|---|---|
| 1 | 23, 34, 34 | 16.30 | 11.05 | 9.99 | 8.04 |
| 0.85 | 58, 67, 67 | 10.18 | 6.90 | 6.23 | 5.02 |
| 0.80 | 69, 78, 78 | 8.56 | 5.80 | 5.25 | 4.22 |
| 0.65 | 104, 111, 111 | 5.13 | 3.48 | 3.14 | 2.53 |
| 0.60 | 116, 122, 122 | 4.37 | 2.96 | 2.68 | 2.16 |

At 85% every text colour is above 4.5 to 1. At 80% the debit colour is not, so the outline starts there. Below that the ratio that counts is between the word and its own outline, which is the 100% row at every O. Over a dark world contrast only rises, since the ground is dark already.

### Text outside the HUD

These labels do not grow with Text size today. Give each the listed rule. "× T" means font size and line height both multiply.

| Label | Rule |
|---|---|
| `h1` in `#place` | See the place name rule below |
| `#credit`, `#scale`, `#resume`, `#returnMap`, every `kbd` | × T, and wrap at the safe width |
| `.num` discs in the travel list | Disc and number × T, so 28 and 14 px become 56 and 28 px |
| `#chart button` discs on the map | Disc and number × T. If two discs would overlap, reduce all of them 5% at a time, to no less than 100%. The list beside the map shows the same number at full size |
| `#routeHint` | HUD text rule |
| `#travel` and `#weather` | Keep the present rules. Replace the fixed 14 px base with each label's own base size, so headings stay larger than body text |
| `#act`, `#boundary`, `#primary` | Keep each one's own base (16, 14 and 14 px) instead of the forced 14 px. Today a 16 px prompt becomes 17.5 px at 125%, which is only 9% larger |
| Cycle buttons in `src/cycles.ts` | HUD text rule. `refreshText` already puts the first below the place name, or at `min(230px, 29vh)` on narrow screens, and the second 8 px under it. Keep that stack, add E to its repaint signature `id`, and scroll it inside the safe height |
| Duty button in `src/main.ts` and duty panel in `src/shift.ts` | HUD text rule, stacked above `#act` with an 8 px gap, scrolling inside the safe height |
| Service names on either map | None are drawn. `map-icon-set` paints symbols only and puts the names in a hidden description, so there is nothing to scale |
| Loading, retry and failure text | Keep the present boot value, so a saved size applies before the game code loads |

**Place name.** The heading has a base size of 22 to 42 px, depending on the screen. Start at base × T and wrap at the available width. If the name does not fit its allowed height, reduce the size 5% of base at a time to a floor of 14 × T px. It is never cut with an ellipsis, so remove both line clamps and the `nowrap` rule. Above T = 1 use no top margin and a line height of 1.02. The available width is the safe width minus the real width of the top buttons and an 8 px gap. Today's fixed 152 px is three 44 px buttons, two 6 px gaps and 8 px.

On touch the radar sits under the name. Set its top to the larger of its present top and the name's bottom + 8 px. The allowed bottom ends where the radar, at E = 1, would come within 8 px of the stick. At 320 × 480 the stick top is 322, so the radar top may reach 322 − 8 − 100 = 214, and the name may be 214 − 8 − 12 = 194 px high. At 480 × 320 those numbers are 198 − 8 − 80 = 110 and 110 − 8 − 12 = 90 px. At T = 2 the floor is 28 px with 28.56 px lines, which allows 6 lines (171.4 px) and 3 lines (85.7 px).

At 320 × 480 only 144 px remain beside the buttons. I measured the names in `public/assets/campus.json` and the building registry with the advance widths of the bundled Barlow Condensed font, in capitals at 28 px. Of 799 names, 47 have a word wider than 144 px, such as "ENVIRONMENTAL". If a name cannot fit beside the buttons at the floor size, start it 8 px under them, at y = 64, across the full 296 px. The limit there is 206 − 64 = 142 px, or 4 lines, and all 799 fit when a hyphen may end a line. At 480 × 320 the width beside the buttons is 304 px and all fit in 3 lines with the same hyphen rule. This arithmetic ignores kerning, and it does not cover street addresses, floor text or vehicle titles composed at run time.

**Control hints.** Today `#help` disappears whenever text is above 100%, and also at widths up to 740 px and on touch, which stays so. Let it wrap instead, up to half the safe width, and keep it when it clears the radar, prompt and centre square by 8 px. If it does not fit, hide it. The Controls page in Settings lists the same keys. The university mark `.brand` stays hidden above 100% text, because it is decoration and repeats no information the player needs.

### Never clipping

A surface passes when all of these hold in every state, in English and French, at the largest sizes.

1. Every word is fully inside its box, or can be reached by scrolling that box vertically. The tolerance is 1 CSS px, chosen for rounding.
2. Nothing needs sideways scrolling, down to a width of 320 px. The map picture itself is exempt, because it pans in two directions by nature.
3. No text ends in an ellipsis added by the layout. The caption pages and the readouts' "›" are allowed, because the caption item pages the rest and the Wallet page holds the full readout. Mark such an element with `data-ui-more="ID"`, where ID names a registered place with the complete text.
4. No interactive control is smaller than 44 × 44 px, covered by another element, or outside the safe rectangle.
5. The focused control is scrolled fully into view, or its first line is when it is taller than the box.
6. Body text is at least its base size × T. A heading is at least as large as body text in the same surface.

When a surface runs out of room, use these remedies in order: wrap, drop a column, move a side panel under the content, let the content scroll while the title and close button stay. Shrinking text below its size is not a remedy.

### Phone

The phone follows T and ignores H, E and O, because it is an object the player holds and not part of the HUD. The present handset already multiplies its text. Its frame keeps its size, and its pages scroll. Above T = 1 `src/handset.css` already changes the home grid from 3 columns to as many as fit at 110 px or more. Two things change here. A home label whose longest word does not fit its column removes a further column, down to 1, and at 1 column the symbol sits left of the label. The landscape home page must keep its last row reachable: the phone-shell spec records that row at 100% text ending at 305.17 px against a visible bottom of 264 px, and fully visible after scrolling. When `phone-shell` is built, its own column widths and text sizes replace these two rules.

A phone screen drawn on a model in the world uses the same pages. The player's own phone uses T. A phone in a resident's hand always uses 1, because the setting is about reading and that screen is set dressing.

### Laptop

No laptop screen exists yet. The `laptop-desktop-shell` spec already fixes its layout and its growth with text size, so this item follows those numbers and adds only what that spec leaves open. It delivers a test page that uses both. If the two ever differ, the shell's spec decides.

- Body text is 16/22 px, small text 14/19 and titles 20/25, all × T. These are the phone-shell sizes, so both devices read alike.
- From the shell: the taskbar is 48T px high, 48 at 100% and 96 at 200%. A window is at least 360 × 240 px in the wide layout.
- From the shell: the wide layout, with movable windows and halves, applies from 720T × 480T px. That is 720 × 480 at 100% and 1,440 × 960 at 200%. On a smaller screen one window fills the space above the taskbar, and one button opens a list with every full window name.
- Added here: the shell's title bar is 40 px high at every text size, which is too low for a 50 px title line at 200%. Use `max(40, 25T + 12)` px, which is 40 at 100% and 62 at 200%.
- Window contents scroll vertically. A table with more columns than fit shows each row as a stack of label and value.
- At 480 × 320 and 200%, 320 − 96 − 62 = 162 px remain for the content, which is 4 lines of small text at 38 px.
- The player's view of any computer uses T, whether owned or public. A computer screen seen in the world, away from the full-screen view, uses 1, for the same reason as a resident's phone.

### Preview, commit and feedback

The rows follow the settings-menu range rules without change: pointer down previews, moving updates, release saves once, and Escape or a lost pointer restores the saved value.

- A preview shows in the next painted frame. There is no transition on size or opacity. This is chosen so that the eye compares two states directly.
- Text size previews on the whole Settings screen. During a drag the row's track must stay under the pointer. Fix the dragged row's top edge on screen by adjusting the scroll position after each layout. Take the track's left edge and width at pointer down and use them until release, so growing text cannot change the value under a still finger. The settings-menu spec does not include this yet, so add it to that range control here. In the CC card the control is a native range, which always uses its live width. Fix its width in pixels at pointer down and release it at pointer up.
- HUD scale and HUD opacity preview on a HUD sample under the rows. The HUD itself is hidden while the map is open. The sample is as wide as the row column and 32 px + 64E px high, which is 96 px at 100% and 128 px at 150%. Its left half is `#e9eef0` and its right half `#1c2928`. It shows a 64E px radar ring, a compact health meter at 72%, and one glass button, from left to right, built from the same style variables as the HUD. The word "HUD" uses the HUD text rule and wraps to a second line when needed.
- Subtitle size keeps the settings-menu sample line "Alex: See you at the library."
- Percentages are formatted by the text service, for example "110%" and "110 %" in French.

## States and edge cases

- **Order of start.** Before the game code runs, the boot script in `index.html` applies the saved text size only, to `#status` and `#retry`. This item then applies H and O in its setup, before the loading screen leaves.
- **Failure at start.** A throw from any feature's `setup` rejects the feature host's start, stops every feature and leaves the failure screen, so no fallback style would ever be seen. This `setup` must therefore not throw. Build the rows, sample and listeners inside one guarded step. If it fails, undo what was added, log the error and return a working service fixed at H = 1 and O = 1 without rows. Name only features that exist in `requires`: `ui-framework`, `localized-text-system` and `subtitles-and-captions`. A missing one stops the game in the same way.
- **Reload.** All four values return. `HUD opacity` and `HUD scale` are device settings, so a new life, another save or a restored world does not change them.
- **Bad saved data.** A record that fails its check is left untouched by the feature host, and 1 and 1 are used. The host protects those bytes for the whole session, so later changes work until the page closes and are not saved. The row then shows the settings storage message. A finite number between two steps is rounded to the nearest step and saved on the next change.
- **Storage refused.** The values work until the page closes, and settings-menu shows its own storage message.
- **Drag cancelled.** A lost pointer, blur, hidden page or closed screen restores all previewed values. A preview never writes storage.
- **Two previews.** The text service allows one live preview. A new drag on Text size or Subtitle size cancels the earlier one first. HUD previews are separate and follow the same rule among themselves.
- **Language change during use.** Both languages use the same sizes. French words are longer, so E and the place name are computed again.
- **Rotation or resize during a drag.** Settings-menu cancels the drag. E is recomputed for the new screen.
- **Browser zoom.** It still works and adds to these settings. A desktop at 200% browser zoom reports half as many CSS pixels, and the fitting rule uses those.
- **Very small windows.** Below 320 × 320 CSS px, nothing extra is promised beyond E = 1 and vertical scrolling.
- **Forced colours.** The browser's colours win. Alpha is 1 and the outline is off, as the readouts already do.
- **Captions with a large HUD.** Test 4 reserves their place. If the caption still cannot be placed, the framework's present rule of shrinking the gap decides, not this item.
- **Day, weather and season.** Values never change with them. Contrast is computed against a white world, which covers snow, fog and headlights.
- **Driving, swimming, custody, dialogue.** The HUD keeps one E in all of them. A display that appears later is placed by the framework at the current sizes.
- **Capture while a control is held.** Changing E while the player holds the stick cannot happen, because Settings needs the paused map. A rotation releases the stick first, as it does now.
- **Restart.** On teardown remove the style variables, the attribute, the option rows, the listeners and the sample. A late result from an earlier start is ignored by its generation number.

## Interfaces

Code goes in `src/things/text-size-and-ui-scale/`: `index.ts` for types and pure arithmetic, `thing.ts` for the service, `style.css`, and `sample.ts` for the HUD sample. Tools go in `tools/things/text-size-and-ui-scale/`. There are no Blender sources or exported assets.

### What this item provides

```ts
type Scale = {hud:number, opacity:number}
type Reading = Readonly<{text:number, subtitle:number, hud:number, fitted:number,
  opacity:number, hudText:number, revision:number}>
interface InterfaceScale {
  read():Reading
  configure(patch:Partial<Scale>):'changed'|'unchanged'|'rejected'
  preview(patch:Partial<Scale>):{confirm():void, cancel():void}|undefined
  subscribe(fn:(next:Reading)=>void):()=>void
  fit(test:(scale:number)=>boolean, wanted?:number):number
  surface(def:Surface):()=>void
}
type Surface = {id:string, kind:'hud'|'menu'|'phone'|'laptop'|'page',
  root():HTMLElement|undefined, states:readonly {id:string, open():Promise<void>|void}[],
  close():Promise<void>|void}
```

- `configure` rejects a value that is not finite or is outside its range, and rounds to the step. `subscribe` reports committed and previewed values, because the HUD sample needs both. Nobody is called when nothing changed.
- `fit` is the shared search described above. `wanted` defaults to `hud`.
- Style variables on the root element: `--ui-hud` is E, `--ui-hud-text` is `max(T, E)`, and `--ui-hud-opacity` is O. The attribute `data-hud-outline` is present below 85%. Every use has a fallback of 1. `--ui-text` and `--ui-subtitle` keep their owner, the text service.
- `#hud .ui-value:not([data-slot=caption])` sets `--ui-text` to `var(--ui-hud-text)`. The exclusion is needed because an ID selector would outrank the present caption rule, which uses `--ui-subtitle`. Existing HUD displays then follow the rule without new styles. The readouts also need their arithmetic changed, as listed below.
- The text service sets `data-text-scaled` only when T is above 1, and the present rules for enlarged `#act`, `#boundary` and `#primary` depend on it. With T = 1 and E = 1.5 it is absent. Give these labels unconditional rules with `--ui-hud-text`, and remove them from the forced 14 px rule.
- Saved state is this item's own record `waterloo.thing.1.text-size-and-ui-scale`, `scope: 'device'`, version 1, data `{hud, opacity}`. The text service's record cannot hold them, since its check allows exactly `locale`, `text` and `subtitle`.

### What this item uses

- **`settings-menu`** (spec exists, not built): `settings(ui).register('text-size-and-ui-scale', options, write)` with four `range` options in the Display section, orders 30, 31, 32 and 33, after Full screen and Control hints. Each has a `source`, never `apply`, with `read`, `commit`, `preview`, `subscribe` and the owner's `record` ID. The planned `Option` can preview only the world window and has no place for a custom sample. Add an optional `sample(mount)` field to it, which returns a remover and draws under the row. `write` commits the changes of one Restore defaults together, one call per owner. The IDs are `text-size-and-ui-scale.text`, `.subtitle`, `.hud` and `.opacity`. The changing HUD note uses the option's `note` function and the row's `refresh`.
- Settings-menu owns a Subtitle size row in Accessibility until this item exists. Remove that row and register the same `source` here, as its hook table says. Once settings-menu is built, Accessibility keeps a one-line `page` row named "Text and subtitle size" that opens Display at Text size, because players look for it there.
- **Fallback.** While settings-menu is not built, the four rows go in the CC card, inside `#cc-controls`, as native ranges like `#cc-scale`, which they replace. `src/map-settings.ts` holds one host, the caption card, and one section, Audio, and both are taken. Add `rows(node)` to it: the host puts the node before `#cc-recent`, whichever feature starts first, and the returned function removes it. A closing card must cancel these previews too. Settings-menu retires the card later and registers the same four sources.
- **`localized-text-system`** (built): `read`, `configure`, `preview`, `subscribe`, `register` and `format`. Text and subtitle values are read from it and never copied into this item's record. New strings go in `messages.ts` in English and French with entries in `writers.json`, and `inventory.mjs` must pass.
- **`ui-framework`** (built): `overlaps`, `position`, `refreshText`, and `read()` only during play. `position` assumes a 44 px top button when it places the balance. Replace that 44 with the measured height of `#pause`.

### Callers that change

| File | Change |
|---|---|
| `src/main.css`, `src/handset.css`, `src/conditions.css` | Sizes, alphas and the label rules above |
| `src/hud.ts` | Radar text factor, ground alpha, cleared canvas. Keep `scale()` for the paused map |
| `src/things/hud-core-readouts/strip.ts`, `readings.ts`, `style.css` | Replace `text.read().text` in all size arithmetic with the tried text factor, and 100, 176, 192, 140, 148, 73, 40, 32, 24, 26 and 16 px with their scaled values. The CSS must use the same numbers |
| `src/things/map-icon-set/views.ts`, `layer.ts`, `draw.ts`, `placement.ts` | Campus code exclusion boxes use the radar text factor. Corner blips are 16 × `max(1, E)` px. `layer.ts` fixes 16 for the radar and 20 for the chart, and the type `Size` allows only 16, 20 and 32, so keep drawing at 16 and scale the group's transform. Placement must use the scaled size |
| `src/things/ui-framework/index.ts` | The top button height in `position` |
| `src/cycles.ts`, `src/shift.ts` | Move inline styles to classes and stack them |
| `src/main.ts` | The same for the duty button, and the `scaleQA` getter on `walk` |
| `src/map-settings.ts` | `rows(node)` for the fallback |
| `src/things/subtitles-and-captions/menu.ts` | Loses `#cc-scale` when the row moves, and hosts the fallback rows |

Tests and tools that read these sizes and must keep passing: `tests/ui-framework.test.mjs`, `tests/hud-core-readouts.test.mjs`, `tests/localized-text-system.test.mjs`, `tests/subtitles-and-captions.test.mjs`, `tests/map-icon-set.test.mjs`, and the check tools of the same items. `tools/things/localized-text-system/check.mjs` and, in `tools/things/audio-mix-and-priorities/`, `routes.mjs` and `preferences.mjs` use the subtitle control or the text variables. Leave `tools/world/findings/spec-audio-mix-and-priorities/replay.mjs` alone, because it is a record of past evidence. Point them at the new row in the change that moves it. At the four default values, all their expected numbers stay the same.

### Hooks for later items

| Item | What it gets, and who decides |
|---|---|
| `phone-shell` | `--ui-text` and the `phone` surface kind. Its own columns and sizes decide |
| `laptop-desktop-shell`, `laptop-games` | The title bar rule, the `laptop` surface kind and the test page. The shell's own layout decides |
| `laptop-and-computer-use` | In-world screens use text size 1. The full-screen view uses T |
| `touch-hud-layout` | `fit`. For H above 1 it multiplies its chosen size row by each tried value and keeps its own reach and gap tests. For H below 1 it multiplies the row, with the 44 px floor. Its row at 1 is the lowest result. Its opaque button ground applies at O = 1 |
| `minimap-radar` | Radar CSS width, ground alpha and the radar text factor. It keeps all distances relative to the measured width |
| `wanted-display-and-search-radar` | HUD text rule and outline. A police pulse is a signal, so it ignores O |
| `colour-and-contrast-options` | No spec exists yet. Its high-contrast mode should override O with 1, and its setting decides |
| `pause-menu`, `title-screen` | The rows appear wherever settings-menu is mounted |

Any item that adds an interface surface registers it with `surface`, which puts it under the checker. The checker lists unregistered surfaces that it can see on screen as a report, not as a failure, until this item's last milestone.

### Test controls

On loopback with `?qa`, `walk.scaleQA` gives `read()`, `set({text, subtitle, hud, opacity})` with a promise that resolves after layout and fonts settle, `surfaces()`, `audit(id, state)`, `fit({width, height, touch, text, hud})` for the pure arithmetic, `place(name)` to force the place name, `backdrop(colour)` to put a flat colour under the HUD, `laptop(open)` for the test page, `trace()` with one entry per applied change, and `reset()`. `backdrop` and `laptop` leave no node behind when they are turned off.

`node tools/things/text-size-and-ui-scale/check.mjs --case N --out DIR` runs one acceptance check and writes its captures and numbers. `audit.mjs --out DIR` runs the whole clipping audit.

## Coverage

These settings have no place on the map. They apply across Waterloo and Kitchener wherever interface appears, with one instance per device. Coverage is counted in surfaces.

| Surface | States to open |
|---|---|
| Play HUD | walking, prompt shown, place name, radar outdoors and indoors, route hint, boundary, notice, all readout rows |
| Touch HUD | the same, with stick, Jump and primary button |
| Elevator panel | the longest floor list |
| Phone | home, and every page that the present phone opens, with a chat of 20 messages |
| Framework menus | wallet, one wheel menu, one list with a disabled reason |
| Paused map | travel list, pin card, time and weather, chart, attribution |
| Settings | all seven sections, recent captions, the controls page. Until settings-menu is built, the CC card and the Audio page |
| Captions | three lines, two speakers |
| Bus duty and cycle buttons | desk button, duty panel, both cycle buttons |
| Boot | loading, retry, failure |
| Laptop test page | desktop, two windows, taskbar list, login, table, error |

The audit opens each state at five sizes: 320 × 480 touch, 480 × 320 touch, 768 × 1024 touch, 960 × 540 mouse and 1920 × 1080 mouse. It uses both languages and these four sets of values, which reach every extreme:

1. Text 200, subtitles 200, HUD 150, opacity 100.
2. Text 100, subtitles 200, HUD 150, opacity 20.
3. Text 200, subtitles 100, HUD 75, opacity 20.
4. Text 100, subtitles 100, HUD 100, opacity 100.

That is 5 × 2 × 4 = 40 passes over every state. The place name part of the audit also runs each distinct place name in the loaded map data through the fitting arithmetic at the three touch sizes, without opening them one by one.

Text painted on objects in the world is not covered: signs, plates, posters, lecture slides and course screens belong to their objects and stay at their real size.

## Art direction

The interface keeps its present look. This item adds no picture, font or colour apart from the two sample grounds.

- The sample has square outer corners and a 1 px white border at 30% opacity, like the world window in Graphics. The line between snow and night runs vertically through its centre.
- An outlined word is white, or its present colour, with an even dark edge of 1.5 px. It should look like the building codes on the radar, which already have a dark edge. It must not glow or blur.
- Symbols keep a stroke of 2 px on a 24 px grid and scale as line art, so a 33 px symbol has a stroke of 3 px.
- At 100% on all four rows the game must look exactly like the build before this item, except for place names that are cut or clamped today. There is no reduced-detail version to compare.
- The approved reference beside which to judge the result is the present HUD readout strip at 960 × 540 with default values.

Budgets are zero triangles, zero textures and zero additional draw calls. The interface is drawn by the browser, so no compressed texture format is involved. The radar canvas stays at 384 × 384, which is 384 × 384 × 4 = 0.56 MB uncompressed. At 303 px CSS width and a device pixel ratio of 2 it is enlarged 606 / 384 = 1.58 times and looks slightly soft. This is accepted because `minimap-radar` fixes that size. Added script and styles are at most 12 KB after gzip, chosen as about a quarter of the present 49 KB of styles and page source before compression.

## Milestones

```json
[
  {"title":"Text size everywhere in menus, map and boot screens","goal":"Add the Text size row and move the Subtitle size row to Display, or to the CC card while Settings is not built, with live previews that keep the dragged track still. Make every label listed under Text outside the HUD follow the text size, including the place name fitting rule, control hints, number discs and inline-styled buttons. Deliver the surface registry, the clipping audit, the test controls and the check runner for these surfaces."},
  {"title":"HUD scale with a size that always fits","goal":"Add the HUD scale row, its device record, the HUD sample and the note about the fitted size. Scale the radar, readouts, prompts, buttons and touch controls through the shared fitting search, with captions given reserved room and no readout row lost at the audit sizes."},
  {"title":"HUD opacity with readable words","goal":"Add the HUD opacity row and fade panel, button and radar grounds while words and marks stay solid. Add the outline below 85 percent, keep pressed and focused controls opaque, and leave captions, menus, phone and crosshair unchanged."},
  {"title":"Phone, laptop rules and the full audit","goal":"Fix the phone home columns and landscape scrolling at large text, deliver the laptop type and window rules with a working test page, and register every surface under Coverage. Pass the audit in all 40 passes, prove default values change nothing, and meet the performance limits."}
]
```

## Acceptance checks

No check here has been run, since nothing in this item is built and the authoring computer cannot run the game. The expected numbers come from the rules above and the present code.

**Common start S** is the one in the settings-menu spec. Use a fresh Chrome context with GPU rendering, `?qa`, 960 × 540, device pixel ratio 1 and empty storage. Seed `Math.random` with 12345 and replace `Date` to start at 2026-12-19 17:00 UTC. Answer `**/conditions` with `{clock, report:null}`. Wait for `body.ready`, `walk.things.ready` and `document.fonts.ready`. Then call `walk.freeze()`, `walk.waterloo.set({sky:'Clear',minute:720})`, await `walk.go(57.8,58.1,1.438,0.084)`, and call `walk.update(0,true)` and `walk.render()`. The player stands on the Arts Quad at 57.8 m east and 58.1 m south, facing yaw 1.438 with pitch 0.084, at 12:00 in clear weather, and the following camera is the normal player view. Milestone 1 delivers `scaleQA`; today `walk` has `ui`, `things`, `step` and the calls above. "Open Display" means Settings, Display once settings-menu is built, and until then the map with M and the CC card with `#cc-open`. The readout, caption and framework fixtures exist only in the private loopback builds of those items' check tools, so this runner makes the same kind of build with the fixture it needs. **Wide view W** moves the recording camera 20% of the way toward the point 1.4 m above the player, raises it 0.35 m and aims it at 1.2 m above the player with a 76° vertical field of view. It does not move when the player's aim moves. **Touch start** is S with a coarse pointer at the size named in the check. `set` means awaiting `walk.scaleQA.set`. Tolerance for measured CSS sizes is 1 px.

1. Milestone 1, normal view. At S call `set({text:1.5})` and capture. Force a prompt through the existing `walk.ui.register('scale-check', {id:'offer', kind:'prompt', slot:'action', capture:'controls', title:'Open door'})` and `present`. Expect its computed font size to be 16 × 1.5 = 24 px. Today it is 14 × 1.5 = 21 px. Expect the radar to stay 136 px wide and the document to have no sideways scroll.
2. Milestone 1, drag. At S open Display. Focus Text size, in the CC card or the Settings row, whichever exists. Press the track at 0% of its usable width at 0 ms, move to 50% at 80 ms, hold still until 400 ms and release at 440 ms. Expect 100%, then 150%, since 1 + 0.5 × 1 = 1.5. Expect the value to stay 150% through the hold, the track's top edge to move at most 1 px between 0 and 440 ms, and one saved change. Repeat with `pointercancel` at 160 ms and expect 100% and no `waterloo.thing.1.localized-text-system` record.
3. Milestone 1, wide view. At S with W, call `set({text:2})`, open the map with M and capture. Expect travel discs of 56 px, `#credit` at 24 px, `#scale` at 26 px and every travel row reachable by vertical scrolling. The first capture after the change must already show the new size.
4. Milestone 1, edge case. At touch start 320 × 480 call `set({text:2})` and `walk.scaleQA.place('J.G. Hagey Hall of the Humanities')`. Expect every word visible, no ellipsis, a computed size of at least 28 px, a name height of at most 194 px and a radar top of at most 214 px. Then place "Centre for Environmental and Information Technology", whose word "ENVIRONMENTAL" is wider than 144 px. Expect it to start at y = 64, under the buttons, with a height of at most 142 px and the same radar limit. Repeat both at 480 × 320 beside the buttons, with a height limit of 90 px and a radar top of at most 110 px. If a name cannot meet its limit at 28 px, the check fails and prints the name.
5. Milestone 1, one owner. At S open Display. Expect one Subtitle size range in the whole page and no `#cc-scale`. Once settings-menu is built, also expect a row in Accessibility that opens Display with Text size focused. Set Subtitle size to 150%, reload and expect the text record to hold `subtitle` 1.5 and `text` 1.
6. Milestone 1, audit. Run `audit.mjs` for the elevator panel, framework menus, paused map, Settings, duty and cycle buttons and boot surfaces at text 200% in all five sizes and both languages. The elevator state first moves the player into an elevator, as the framework's check tool does, because `walk.lift.open` needs an active room. The duty state first moves to the desk at (162.86, −488.18). Expect zero failures. Then add a fixture surface with one clipped word, one 40 px button and one sideways scroller, and expect exactly three failures naming them.
7. Milestone 2, normal view. At S call `set({hud:1.5})`. Expect `fitted` 1.5, a radar of 136 × 1.5 = 204 px with its left edge at 22 px, top buttons of 66 px and prompt text of 24 px. Call `set({hud:0.75})`. Expect a radar of 102 px, top buttons of 44 px and prompt text of 16 px.
8. Milestone 2, combined sizes. At S call `set({text:2, hud:1.5})` and expect prompt text of 32 px, not 48 px. Read the radar text factor and expect 2 / 1.5 = 1.333. Call `set({text:1, hud:0.75})` and expect 1.333 again.
9. Milestone 2, fitting. At touch start 320 × 480 call `set({hud:1.5})`. Expect `fitted` 1.15, a radar of 115 px, a stick of 131 px, since 114 × 1.15 = 131.1, and Jump at 78 px, since 68 × 1.15 = 78.2. Expect `#primary`, when shown, to be at least 8 px above Jump. Open Display and expect the note with 115%, then close it. Rotate to 480 × 320. Expect `fitted` 1.2, a radar of 96 px, a stick of 108 px and Jump at 70 px, since 58 × 1.2 = 69.6. The stored value stays 1.5 throughout. If `touch-hud-layout` is already built, its own sizes apply, and the check instead expects its gap and reach tests to pass and `fitted` to be at least 1.
10. Milestone 2, wide view and readouts. At S with W, use the readout fixture's `window.probe` (`loaded()` and `publish`) to show both meters, a held item, two conditions, both balances and two extensions, the most one slot shows. Capture at HUD 100% and record the rows. Repeat at 150% and at 75%. Expect the same rows each time, no two HUD rectangles closer than 8 px and none within 8 px of the centre square (458, 248, 44, 44).
11. Milestone 2, captions. At touch start 480 × 320 call `set({subtitle:2, hud:1.5})` and expect `fitted` 1.2. Show, end and show again a two-line caption with the caption fixture's `window.captionProbe`. Expect the caption to be visible both times and `fitted`, the radar rectangle and the stick rectangle to be identical in all captures.
12. Milestone 2, saved state. At S set HUD scale to 130% with the row, reload, and expect 1.3 in the item's record and in `read()`. Store `{"version":1,"data":{"hud":9,"opacity":1}}` under the record's key, reload, and expect HUD 1 and a playable game. Set 120% and expect it to work with the stored bytes unchanged. Reload and expect 1 again.
13. Milestone 3, normal view. At S call the readout fixture's `probe.publish({hp:50})`, since a meter shows only when low or recently changed. Call `backdrop('#ffffff')` and `set({opacity:0.65})`. Expect the panel ground, sampled where there is no text, to be (104, 111, 111) within 2 per channel, since 23 × 0.65 + 255 × 0.35 = 104.2. Expect the outline attribute. At 0.85 expect (58, 67, 67) and no outline attribute. At 0.80 expect the attribute.
14. Milestone 3, limits. With the white backdrop at opacity 20%, capture the readouts, the prompt and the top buttons at a device pixel ratio of 2. Expect each glyph to be bounded by outline pixels within 6 per channel of (23, 34, 34) along at least 95% of its edge. The contrast of white to that colour is 16.30 to 1. Hold a top button down and expect its ground at alpha 1.
15. Milestone 3, what stays solid. At S and opacity 20%, show a caption and capture. Then open the phone and the map in turn and capture each. Move into an elevator, open its panel and capture. Repeat at 100% with the same frozen world. Expect the caption panel, phone, elevator panel, map page, `#credit` and crosshair to differ by 0 in every pixel inside their own rectangles. The elevator panel's own ground is 96% opaque, so the world behind it must match.
16. Milestone 3, wide view and edge case. At S with W and opacity 20%, capture the radar. Expect the campus outline, building codes, blips, arrow and north disc at the same colours as at 100% where they cover the ground fully. Over `backdrop('#ffffff')` expect the canvas ground to have alpha 0.2 within 0.01, not 0.49. Walk 100 frames with `walk.step(1/60)` and expect no trail from earlier frames, which would mean the canvas was not cleared. Emulate forced colours and expect alpha 1 and no outline.
17. Milestone 4, phone. At S, `set({text:2})` and press P. Wait for the pickup to end. Capture the home page and each page listed by `surfaces()`. Expect no word split between lines on the home grid and every row reachable by vertical scrolling. Repeat at touch start 480 × 320 and expect the last home row's bottom edge at or above the visible bottom after scrolling to the end.
18. Milestone 4, laptop. At S call `laptop(true)`. At text 100% expect two windows side by side as halves, since 960 ≥ 720 and 540 ≥ 480, a 48 px taskbar and 40 px title bars. At 150% expect one window, since 960 < 720 × 1.5 = 1,080, with a 72 px taskbar and a title bar of 25 × 1.5 + 12 = 49.5 px. At touch start 480 × 320 and 200% expect a 96 px taskbar, a 62 px title bar, 162 px of content and every window name in the list. HUD scale 150% and opacity 20% must change nothing on the page.
19. Milestone 4, wide view and full audit. At S with W, capture the four value sets. Then run `audit.mjs` over every surface under Coverage. Expect 40 passes, each state opened once per pass, zero failures and zero unregistered visible surfaces. The tool also prints the number of distinct place names it tried and expects each to fit.
20. Milestone 4, defaults change nothing. Capture the play HUD, travel page, weather page, elevator panel and phone home at S and at both small touch sizes, with all four values at 100%. Compare them with the build before this item from the same start. Expect no channel of any pixel to differ by more than 2 of 255. The exceptions are the Settings and CC controls that moved, and any place name that is cut or clamped in the earlier build.
21. Milestone 4, cost. On Ralph at S, change HUD scale 50 times between 75 and 150% and Text size 50 times between 100 and 200%, using a performance trace of the main thread. Expect a median task of at most 16 ms and a 95th percentile of at most 50 ms, the limits in the settings-menu spec. Then step 300 frames with fixed values and expect no new `trace()` entry and no `update` entry for this item in `walk.things.trace()`. Expect the same draw calls and triangles for one render as at the four default values.
22. Milestone 4, restart edge case. At S set text 150, HUD 125 and opacity 50%. Call `walk.things.stop()`, which stops every feature. Expect none of this item's three style variables, no outline attribute and no rows. Await `walk.things.restart()`. Expect all values back, four rows and one listener response per change. Repeat twice and expect the same counts.

## Out of scope

- The Settings screen, its range control, defaults, Undo and storage messages belong to `settings-menu`.
- Storing text and subtitle sizes, translations and number formats belong to `localized-text-system` and `french-localization`.
- Caption timing, paging, speaker names and the caption ground belong to `subtitles-and-captions`.
- Colour filters, HUD colours and high contrast belong to `colour-and-contrast-options`.
- Moving touch controls, left-handed layouts and their reach rules belong to `touch-hud-layout`.
- The radar's map content and zoom belong to `minimap-radar`. The zooming city map belongs to `full-map-screen`.
- Phone apps and navigation belong to `phone-shell`. The laptop's login, files, browser, email and games belong to `laptop-desktop-shell` and `laptop-games`. This item supplies only their size rules and a test page.
- Spoken menus, a choice of typeface and a setting that hides the whole HUD are not part of this item's request.
- Text on signs, plates, posters and screens in the world belongs to those objects.
