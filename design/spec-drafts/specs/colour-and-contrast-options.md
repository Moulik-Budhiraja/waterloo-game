# Colour vision and contrast options

## Summary

This item adds four rows to the Accessibility section of the settings menu. That menu is only a spec today and must be built first. The rows are Colour filter, Filter strength, High contrast and Signs and colours, a page that explains every sign the game uses.

The colour filter moves reds, greens and blues apart for players with a protan, deutan or tritan colour vision deficiency. It covers the world and the interface. High contrast gives the HUD, menus, phone and maps solid black panels, white text and strong outlines.

The item also gives the game one shared drawing set for wanted level, map marks, search cones and route lines. Every meaning in it has its own shape as well as its own colour, at all times. A few existing signs that rely on colour alone are repaired.

The filter adds no render pass, no draw call and no triangle. With every option at its default, the world picture does not change.

This spec was written on 24 December 2026 on a computer that cannot run the game, a browser or video. No footage was timed and no check was run. Figures called "calculated" come from scripts that applied published formulas to the colours and campus data in the source, and not from the running game.

## References

All pages were read on 24 December 2026. Dates in brackets are the page's own date where it shows one.

### How other games do it

- Grand Theft Auto V, [Wanted Level in GTA V](https://gta.wiki/wiki/Wanted_Level_in_GTA_V) (edited 22 October 2026). The level is one to five stars. Flashing stars mean the player is out of sight, and radar cones show where officers search. The [Grand Theft Wiki page](https://www.grandtheftwiki.com/Wanted_Level_in_GTA_V) (4 October 2016) agrees that the stars stay solid while the player is seen.
- [Can I Play That](https://caniplaythat.com/2022/03/16/gta-v-accessibility-menu-deep-dive-ps5/) (16 March 2022) lists the GTA V options on PS5 and names no colour vision setting. Other games are therefore the reference for the options.
- [The Last of Us Part II accessibility](https://www.playstation.com/en-us/games/the-last-of-us-part-ii/accessibility/) (undated) offers a HUD colour-blind mode with three types, and a separate HUD background setting.
- [Forza Horizon 5 accessibility](https://news.xbox.com/en-us/2021/11/04/gaming-for-everyone-the-accessibility-features-of-forza-horizon-5/) (4 November 2021) has colour-blind modes and a separate High Contrast mode.
- [Unreal Engine's colour vision deficiency node](https://dev.epicgames.com/documentation/en-us/unreal-engine/BlueprintAPI/Widget/Accessibility/SetColorVisionDeficiencyType) (version 5.9) applies a correction to the whole game window with a severity from 0 to 1.

### Guidelines

- [Xbox Accessibility Guideline 102, contrast](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102) (2 December 2026) asks for 4.5:1 for ordinary text, at least 7:1 for all interface parts in a high contrast mode, and for the game to read the platform's own setting at launch.
- [Xbox Accessibility Guideline 103, more than one channel](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103) (2 December 2026) says "Color alone should never be used to represent information." It warns that filters do not replace testing with colour-blind players.
- [Game Accessibility Guidelines, no information by fixed colour alone](https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-fixed-colour-alone/) (undated) calls whole-picture filters a blunt tool, so the shapes here are always on.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) (12 December 2024) supplies the 7:1 limit for text (1.4.6) and 3:1 for graphics (1.4.11). [Understanding non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) (16 November 2026) says that ratios must not be rounded up.
- [Okabe and Ito, Color Universal Design](https://jfly.uni-koeln.de/color/) (changed 24 September 2008) recommends line styles and symbols in addition to colour.

### Colour vision science

- [Machado, Oliveira and Fernandes, a physiologically based model of colour vision deficiency](https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html) (2009) publishes the matrices used below. [Zeileis](https://www.zeileis.org/news/simulate_cvd/) (8 May 2023) explains that they belong in linear RGB.
- [DaltonLens's review of simulation methods](https://daltonlens.org/opensource-cvd-simulation/) (19 October 2021) finds the Machado model weak for tritan vision, so the tritan filter was cross-checked with the Brettel values in [libDaltonLens](https://github.com/DaltonLens/libDaltonLens).
- [The common open-source correction](https://github.com/joergdietrich/daltonize/blob/main/daltonize/daltonize.py) was calculated and rejected, as "Filter calculation" explains.
- [National Eye Institute](https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/color-blindness) (5 November 2025) says about 1 in 12 men are affected.

### Browser behaviour

- [Filter Effects Module](https://www.w3.org/TR/filter-effects-1/) (18 December 2018): an element with a filter becomes the containing block for its fixed and absolute descendants.
- [feColorMatrix](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feColorMatrix) (1 December 2026) and [color-interpolation-filters](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/color-interpolation-filters) (7 August 2026): SVG filters work in linear RGB unless told otherwise.
- WebKit bugs [184601](https://bugs.webkit.org/show_bug.cgi?id=184601) and [263848](https://bugs.webkit.org/show_bug.cgi?id=263848) report that Safari does not run referenced SVG filters on the GPU, so the world gets the filter in its own shader.
- [prefers-contrast](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-contrast) and [forced-colors](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/forced-colors) (20 April 2026) report the device's own choices.

## Player experience

I open the map, go to Settings and choose Accessibility. Under Colour filter I pick "Weak green (deutan)". The small world picture changes as I press the button, and so do the menu's own colours. I choose 75% strength and close the map. The maple leaves on Arts Quad no longer sink into the grass. The first frame I see behind it is already in my colours.

I walk across the quad. White walls, concrete and snow look as before. The health line still has its heart and the stamina line its bolt, so I never have to name a colour to read them.

You turn on High contrast. The dark glass behind the readouts becomes solid black with a white edge. The radar becomes a black map with white roads. Buildings you can enter are solid pale blocks and the others are hollow. On fresh snow at noon you can read every word.

Later, officers are looking for me. Three solid shields and two hollow ones say "three of five", and an open eye says I can be seen. I step behind the library. The eye closes and the held shields alternate between a cut and a hollow shape. On the radar, the officer on foot is a half-filled disc, the cruiser a half-filled square and the helicopter a cross. My walking route is a line of dots.

What good looks like:

- A player with the right filter tells red from green and leaf from grass faster.
- Neutral surfaces, text and icons do not change with the filter.
- A black-and-white screenshot of the HUD and map loses no information.
- High contrast stays in place at every size.

What bad looks like:

- Snow or concrete gets a tint.
- The world changes and the HUD does not, or the settings preview is filtered twice.
- Two meanings differ only by a red dot and a blue dot.
- High contrast moves buttons, cuts off outlines or leaves a grey panel behind.
- The menu says it "fixes" colour blindness.

## Behaviour and numbers

### Settings rows

**What exists today.** The code has no settings menu or option registry. The paused map has only the captions button `#cc-open`. `design/specs/settings-menu.md` specifies `settings(ui).register`, the `preview:'world'` window and the display host in `src/main.ts`. All of them must be built before Milestone 1 of this item starts.

Owner `colour-and-contrast-options` registers four options through `settings(ui).register`. The first three have an `apply` function, so the settings menu stores their values in its own record. This item adds no storage key.

| Option ID after the owner | Label | Type and choices | Default | French label |
| --- | --- | --- | --- | --- |
| `filter` | Colour filter | choice: Off, Weak red (protan), Weak green (deutan), Weak blue (tritan) | Off | Filtre de couleur: Désactivé, Rouge faible (protan), Vert faible (deutan), Bleu faible (tritan) |
| `strength` | Filter strength | choice: 25%, 50%, 75%, 100% | 75% | Intensité du filtre |
| `contrast` | High contrast | choice: Same as device, On, Off | Same as device | Contraste élevé: Comme l'appareil, Activé, Désactivé |
| `signs` | Signs and colours | page | none | Signes et couleurs |

- Orders are 600, 610, 620 and 630, chosen to leave gaps. The settings menu spec gives its own rows no numbers, so check them when both exist.
- `filter` and `strength` use `preview:'world'`, the hook that the settings menu reserves for this item.
- Filter strength stays usable while the filter is Off, with the note "Used when a colour filter is chosen." The French note is "Utilisée quand un filtre est choisi." The row must not be disabled, because Restore defaults skips disabled rows and would leave an old strength behind.
- 75% is a chosen default that gives most of the calculated gain.
- The note under Colour filter reads: "Moves confusing colours apart. It does not show how other people see." The French note reads: "Éloigne les couleurs qui se confondent. Ne montre pas la vision d'autres personnes."
- A change applies in the same input task that commits it. The filter does not fade, so that two choices are easy to compare (chosen).
- "Same as device" means high contrast is on when `(prefers-contrast: more)` or `(forced-colors: active)` matches. The item listens for changes to both queries while the game runs.

On the `html` element, `data-vision` holds `protan`, `deutan` or `tritan` and is absent when Off, and `data-contrast="high"` is present only while high contrast is on.

### Filter calculation

The filter is one 3 by 3 matrix on linear sRGB, applied to the finished picture just before sRGB encoding:

`c' = clamp(M c, 0, 1)`, with `M = I + s · v ⊗ r`

- `s` is the strength from 0 to 1.
- `r` is the part of a colour that the viewer loses. It is one row of `I − Sim`, where `Sim` is the Machado matrix at severity 1. Use row 0 (red) for protan and deutan, and row 2 (blue) for tritan.
- `v` says where that lost part goes. It is `(0, −0.4, −0.3)` for protan and deutan, and `(−0.4, −0.4, 0)` for tritan. These are chosen values from a small search. They separated the important game colour pairs at every strength with the fewest exceptions.

Each row of `r` sums to zero up to the rounding in the published table, so every grey stays the same grey. The Machado matrices are:

- protan: `[0.152286, 1.052583, −0.204868]`, `[0.114503, 0.786281, 0.099216]`, `[−0.003882, −0.048116, 1.051998]`
- deutan: `[0.367322, 0.860646, −0.227968]`, `[0.280085, 0.672501, 0.047413]`, `[−0.011820, 0.042940, 0.968881]`
- tritan: `[1.255528, −0.076749, −0.178779]`, `[−0.078411, 0.930809, 0.147602]`, `[0.004733, 0.691367, 0.303900]`

Tests can use these finished matrices. The other strengths follow from the formula.

| Filter | Strength | Red row | Green row | Blue row |
| --- | --- | --- | --- | --- |
| protan | 75% | 1, 0, 0 | −0.254314, 1.315775, −0.061460 | −0.190736, 0.236831, 0.953905 |
| protan | 100% | 1, 0, 0 | −0.339086, 1.421033, −0.081947 | −0.254314, 0.315775, 0.938540 |
| deutan | 75% | 1, 0, 0 | −0.189803, 1.258194, −0.068390 | −0.142353, 0.193645, 0.948707 |
| deutan | 100% | 1, 0, 0 | −0.253071, 1.344258, −0.091187 | −0.189803, 0.258194, 0.931610 |
| tritan | 75% | 1.001420, 0.207410, −0.208830 | 0.001420, 1.207410, −0.208830 | 0, 0, 1 |
| tritan | 100% | 1.001893, 0.276547, −0.278440 | 0.001893, 1.276547, −0.278440 | 0, 0, 1 |

Worked example, deutan at 75%:

- Sign red `#e03c31` is (0.7454, 0.0452, 0.0307) in linear light. The matrix gives (0.7454, −0.0867, −0.0682), and the clamp makes it (0.7454, 0, 0), which is `#e00000`.
- Sign green `#2e9e4f` is (0.0273, 0.3419, 0.0782). It becomes (0.0273, 0.4197, 0.1365), which is `#2ead67`.
- The red loses its small green and blue parts while the green gains them.

At 100% strength the values before the clamp lie between −0.421 and 1.421 for protan, −0.344 and 1.344 for deutan, and −0.278 and 1.278 for tritan. The clamp loses detail only in strongly saturated colours.

Calculated colour differences (CIEDE2000) as the simulated viewer sees them are below. Larger is easier to separate.

| Viewer and pair | Off | 25% | 50% | 75% | 100% |
| --- | --- | --- | --- | --- | --- |
| protan, sign red and sign green | 18.3 | 27.1 | 29.6 | 31.8 | 33.6 |
| protan, debit and health colours | 10.5 | 15.0 | 19.7 | 24.8 | 30.6 |
| protan, maple and leaf | 13.7 | 20.0 | 24.4 | 26.2 | 28.0 |
| deutan, sign red and sign green | 7.7 | 12.0 | 13.5 | 14.9 | 16.2 |
| deutan, debit and health colours | 10.8 | 12.6 | 14.8 | 17.2 | 19.8 |
| deutan, maple and leaf | 3.5 | 8.2 | 10.6 | 12.0 | 13.3 |
| tritan, blue and green | 14.4 | 17.6 | 22.3 | 28.0 | 34.8 |
| tritan, health and stamina colours | 5.7 | 5.3 | 5.6 | 6.3 | 7.3 |

There are three limits:

- Some pairs get closer. Protan amber and green dip from 11.6 to 10.0 at 25% and 50% before they rise to 14.9. Protan red and amber fall from 28.1 to 20.1 at 100%. Deutan amber and green fall from 21.5 to 17.9.
- No filter at these strengths separates health from stamina for a tritan viewer. The Brettel model gives values of only 1.5 to 4.9. The heart and bolt shapes carry that difference.
- Simulations approximate an average viewer with a full deficiency.

The common published correction adds the lost red to green and blue with the opposite sign. For a simulated deutan viewer, the debit and health pair then falls from 10.8 to 2.1 at 30% before it rises to 18.9 at 100%. A strength row must not make things worse halfway, so this item does not use it.

### Where the filter is applied

**The world.** Add `lens.vision = {on, matrix}`, which holds the player's choice. The `display` shader in `src/things/exposure-and-tonemapping/shaders.ts` limits the colour to at most 1, applies the matrix after the tone curve, and then runs `#include <colorspace_fragment>`. The uniform that turns the step on is written in `process` in `gpu.ts`, which knows the output. It is true only when `lens.vision.on` is true and the output is the screen (`output === null`). `Lens.draw` cannot decide this, because the HDR flight calls the pass directly. `presentation.primary` cannot either, because the capture harness marks its wide screen views as not primary. Metering, bloom, mirrors and every other render target stay plain, so no picture is filtered twice.

**When the HDR path does not draw.** The game uses the older `finish` shader, or a direct render, when the exposure system fails or the lens is off, and during a flight without an HDR layer. `lens.path` becomes `hdr` when the exposure pass draws to the screen and `legacy` when `Lens.draw` falls through to the screen. While it is `legacy`, the `#scene` canvas gets the same matrix as an SVG filter. The older path never reads `lens.vision`, and the `finish` shader is not changed. A legacy flight draws extra sheets directly on the canvas, so the SVG filter stays on for the whole flight. This path can be slow in Safari.

**The interface.** The same matrix goes into an SVG `feColorMatrix` with `color-interpolation-filters="linearRGB"`. One hidden SVG in `body` holds two filters that differ only in region:

- `near` uses x and y −100% and width and height 300%, for HUD pieces, the phone and the lift panel. This keeps outlines, shadows and focus rings from being cut off.
- `full` uses 0 and 100%, for `#overlay`, which fills the screen, so that Safari does not process nine times the screen area.

Each change writes new filter IDs, which avoids stale cached filters in Safari, and sets the CSS variables `--vision-near` and `--vision-full` to them. CSS child selectors apply them, because `#credit` moves into `#overlay` while the map is open. They apply to these elements:

- every direct child of `#game` except `#scene`, `#hud` and `#loading`, with `full` for `#overlay` and `near` for the others. The phone is a card or handset that does not fill the screen, and `full` would cut off its shadow;
- every direct child of `#hud`, and on touch layouts every child of `.actions`, because that container then has `display: contents`;
- interface parts that sit directly in `body`: the depot desk button (`data-ui-body`), the shift panel and the two cycle buttons.

No filter goes on `#game` itself, because that would include the canvas and move the fixed children. No filtered element may contain another filtered element. The nearly neutral flight haze of `#game::after` stays unfiltered.

When `forced-colors: active` matches, the interface filter stays off, so that system colours are respected. The world filter still works.

**Plain copies.** The settings preview copies the canvas into a menu that is itself filtered, so the picture would be filtered twice. `lens.plain(fn)` turns the world filter off, runs `fn` synchronously and restores the filter in a `finally` block. The display host uses it for each preview copy. On the older path nothing more is needed, because `drawImage` ignores a canvas's CSS filter.

The canvas behind the menu then holds one plain frame, so the host sets a flag. A new host function `settle()` makes one normal render if the flag is set and clears it. `src/main.ts` calls it in `toggle()` just before `hud.resume()`, and in `travel()` just after `lens.exposure?.preview(false)`. The map's `close` event is too late, because `hud.resume()` hides the overlay before it sends that event. Photo mode and the phone camera, which do not exist yet, must also read the canvas inside `lens.plain`.

The damage feedback item is a draft spec today. It plans a second display program. Its effects must run first and this matrix last, so both programs include one shared GLSL function named `visionFinal`.

### High-contrast HUD, menus and phone

High contrast is a set of rules under `html[data-contrast="high"]`. It changes colours, outlines and backgrounds. The depot button, shift panel and cycle buttons have inline colours, so their rules need `!important`. High contrast never changes the box size, position or font size of anything, except the crosshair, which is centred and has no neighbours.

| Part | Standard today | High contrast |
| --- | --- | --- |
| Panels, strips, prompts, menus | `#192123` at 80% opacity or `#172222` | `#000000`, fully opaque, 2 px white edge drawn inside with an inset shadow |
| Main and secondary text | white and several greys | `#ffffff`, 21:1 |
| Selected and focus gold | `#ffcf36` | the same gold on black, 14.23:1 |
| Health line | `#67e0b0` | the same on black, 12.87:1 |
| Stamina line | `#8cdafe` | the same on black, 13.57:1 |
| Money lost | `#ff9c88` | `#ffaba1` on black, 11.59:1, lowest 8.56 under filters. Today's colour would fall to 6.99 |
| Place name and credit line | text with a shadow | black plate drawn with a spread shadow of 4 px |
| Crosshair | 5 px white dot, 1 px dark ring | 5 px white dot, then rings of 2 px black, 2 px white and 1 px black, 15 px in all |
| Focus ring | gold | 3 px gold with 2 px black on both sides |
| Disabled control | 72% opacity | full opacity, dashed white edge and the reason text |
| Handset | day and evening palettes | black in both, white text, tile icons white on black with a white edge |

- Every text and interface ratio is at least 7:1. The gold's lowest calculated ratio on black under any filter and strength is 13.04:1, and stamina's is 12.06:1.
- At today's standard settings, help text on the glass panel over pure white has a calculated ratio of 8.60:1, and gold there has 5.83:1. The red action on the day phone has 6.21:1. All pass 4.5:1, so the standard theme keeps its look.
- White edges are 2 px (chosen), so that they stay visible at a device pixel ratio of 1.
- Text shadows are removed, because the plate does their job.
- The body strip, money strip and touch layout already have `forced-colors` rules, and those stay.
- The map icon set already has a contrast style. The item calls `MapIcons.setStyle('contrast')` or `setStyle('standard')` on each change. It returns false and does nothing if that feature failed to start.

### Maps

**Standard style.** One colour changes. Buildings the player can enter go from `#97a29b` to `#c9d3cb`. Against other buildings (`#657672`) the calculated ratio goes from 1.81:1 to 3.11:1, with 3.02:1 as the lowest value under any filter. The campus data holds 2,391 building shapes. The map leaves out 37 raised ones and draws 2,354, of which 211 are enterable.

**High-contrast style.** The map is drawn with this palette:

| Feature | Drawing | Calculated contrast |
| --- | --- | --- |
| Land | `#000000` | none |
| Water and streams | solid `#555e68` | 3.19 against land, lowest 3.05 under filters |
| Grass, gardens, fields, woods | black with a 1 m outline `#6f8f78` | 5.88 against land |
| Parking and paved areas | solid `#1c1c1c`, no outline | 1.23 against land, only a hint |
| Paths, steps, cycle paths, approaches | dashed `#b4b4b4`, at least 2.5 m wide | 10.13 against land, lowest 3.10 against water |
| Service roads, parking aisles, driveways | `#d0d0d0` | 13.62 against land, 4.27 against water |
| Roads | `#ffffff` | 21 against land |
| Rail | 1 m line `#b0b0b0` with a cross tie every 8 m | 9.68 against land |
| Enterable buildings | solid `#e4e4e4` with a 1 m black gap around them | 11.29 against the other building fill |
| Other buildings | `#2a2a2a` with a 1.6 m outline `#b0b0b0` | 6.62, outline against fill |
| Labels | white with a 4 px black stroke | 21 |

Water is nearly neutral on purpose. A blue of similar lightness, `#22608f`, fell to 2.44:1 under the tritan filter. The atlas has 1.214 px per metre and the radar 0.63 px. A 1 m line is thin there, so the building fills carry the difference.

Areas are drawn first with water last, and buildings are drawn at the end, as now. Today's streets are drawn in the order of the data, where roads and paths are mixed. High contrast draws them in three passes: paths and rail, then service roads, then roads. The standard style keeps the data order, so its only change is the building colour. `district` areas, fences, hedges and retaining walls stay undrawn.

**Indoor maps.** Floor `#1c1c1c`. Full-height walls and tall partitions `#ffffff` (17.04:1). Medium partitions `#b4b4b4` (8.22:1). Low partitions `#8c8c8c` (5.07:1). Corridors `#2a2a2a`. Stairs black with white treads and a gold direction arrow. Exit labels are black on white, and passage labels are white on black with a border. The code already sorts partitions into three groups: above 2.48 m, above 1.67 m, and lower. Their widths become 3 px, 2 px and 1 px. Today the lower ones are the widest, at 0.681 m. The new widths apply in both styles, because height is information.

**Repainting.** The atlas is one 4096 by 4096 canvas painted once at load, and its building list is released afterwards. Keep a small copy with each building's outline, `visit`, `ref` and `lifted` values. That is 19,028 points, or about 152 KB as 32-bit floats. `hud.repaint()` paints the same canvas again with the current palette and clears `mapFrame`, so that the open map redraws. No second atlas is created.

**Shape cues that are always on:**

- **Play boundary.** The yellow line gets small triangular teeth on its outer side, 4 px high every 16 CSS pixels. The boundary is 8,403 m long, which is 1,108 px on the 388.8 px desktop map (69 teeth) and 608 px on the 213.2 px touch map (38 teeth). The side they point to is outside.
- **Selected destination.** The highlighted disc becomes a rounded square of the same size with a 2 px dark inner ring. Today the map disc changes only its colour, and the list row also gets a thin ring.
- **Sky buttons.** The pressed button shows a tick as well as its colour and thicker edge.
- **Dangerous actions.** Buttons with class `risk` in the phone get a small triangle with an exclamation mark before the text, drawn in CSS. The button's accessible name does not change. "Steal car" and "Try escape" use this class today.

Other signs already have a second cue and stay as they are: money changes have a plus or minus, low health has an exclamation mark, live buttons have a dot, and the lift's current floor has a tick.

### Shared signals

`src/signals.ts` is a small module that any feature can import without a dependency on this item. Its only state is the current palette and the kinds in use. It draws on a 2D canvas context in CSS pixels.

**Marks.** Each mark is drawn on a 16 px grid with 12 px of artwork and a 1.5 px dark casing. In high contrast the casing is 2 px of black.

| Mark | Shape | Standard colour |
| --- | --- | --- |
| officer | disc, right half solid and left half a ring | `#6aa8ff` |
| cruiser | square, right half solid and left half an outline | `#6aa8ff` |
| aircraft | diagonal cross, 2.5 px strokes | `#6aa8ff` |
| hostile | solid triangle, point down | `#ff5a4f` |
| friend | hollow diamond | `#67e0b0` |
| person | thin ring | white |
| target | bullseye | gold |
| last seen place | ring of six dashes | white |
| seen | open eye | white |
| unseen | closed eye with lashes | white |
| level held | solid shield | gold |
| level not held | hollow shield | white |
| level fading | shield with a diagonal cut | gold |

In high contrast all marks are white, except that gold stays for held levels and targets. The calculation used the icon set's own rule: threshold a 16 px mask, then compare each pair with shifts of up to one pixel. All 78 pairs differed by at least 20 pixels against a limit of 16.

- A small caret above or below a mark means the subject is more than 3.5 m higher or lower than the player. This is chosen as less than one storey and more than a stair landing.
- A mark outside the radar circle becomes a wedge at the edge that points to it. The mark's own shape stays inside the wedge.
- The module draws what the caller gives it. The wanted system decides whether an officer behind a wall may be shown.

**Wanted level row.** Five shields, each 10 px wide with 3 px gaps, then a 6 px gap and a 16 px eye. The row is 84 by 16 px, so it fits the 92 px of free width in the compact 100 px strip. There are five levels, as in GTA V.

- Held levels are solid shields and the others are hollow.
- Seen: held shields are solid and the eye is open.
- Searched for but unseen: the eye is closed, and held shields alternate between the cut and the hollow shape. They never disappear.
- The caller supplies the phase from 0 to 1. The wanted display item owns the rate and must time it from GTA V footage.
- The accessible text is "Wanted level 3 of 5, officers can see you" or "Wanted level 3 of 5, officers are searching". The French text is "Niveau de recherche 3 sur 5, des agents vous voient" or "…, des agents vous cherchent".
- The radar's alert rim alternates between its left half in red `#ff5a4f` and its right half in blue `#6aa8ff`. The lit half changes sides, so it works in grey. Their ratios against the map ink `#1c2928` are 4.89:1 and 6.20:1, and the lowest under filters are 3.61:1 and 4.01:1. In high contrast both halves are white.

**Search cones.** A cone that is searching has an outline with diagonal lines, 2 px wide every 6 px, at 45 degrees on screen. A cone that sees the player has a solid fill at 45% opacity and a 3 px outline. Length and angle come from the caller. A cone narrower than 6 px on the map draws its outline only.

**Route lines.** All widths are CSS pixels on the full map. The mini map uses 75% of each width with a minimum of 2 px. A dark casing adds 1.5 px on each side.

| Route kind | Pattern | Standard colour | Calculated ratio on map ink `#1c2928` |
| --- | --- | --- | --- |
| walk | round dots, 4 px, one every 8 px | `#ffffff` | 15.03 |
| cycle | dash 10, gap 4, dot 3, gap 4 | `#8cdafe` | 9.72 |
| drive | solid 5 px, dark arrow every 24 px | `#ffcf36` | 10.19 |
| bus | two 2 px rails with a 2 px gap | `#ff9f1c` | 7.32, lowest 5.12 |
| train (ION) | solid 3 px with 9 by 2 px cross ties every 8 px | `#c79bff` | 6.84, lowest 4.35 |
| alternative | hollow 2 px line | `#aab4b1` | 7.07 |

- The pattern starts at the destination end. The rest of the line then does not crawl as the player walks.
- A route shorter than one pattern length draws a solid line with its end mark. An empty route draws nothing.
- In high contrast every route is white with a black casing, so the pattern alone carries the kind.
- Points are simplified to 0.5 px before drawing. At most 512 points are drawn for one route per frame, a chosen limit that is 5.8 m per point across the 2,949 m map.

**Signs and colours page.** The page lists wanted level, map marks, search cones, route lines, map areas and readouts. Each row has the real drawing at 2 times size, a name and one sentence. It uses the same functions as the game. Rows for systems that do not exist yet are left out until those items call `signals.use(kind)`. In Milestone 4 the page shows map areas, the play boundary, the selected destination, the dangerous action mark and the readouts. With `?qa` it can show all rows. The list is not saved, so a caller calls `use` in its setup on every load.

## States and edge cases

- **First frame after a reload.** `register` calls `apply` once with each saved value before it returns, during setup. Attributes, filters and atlas palette are ready before the loading screen leaves. The loading screen is almost neutral and is not filtered.
- **Atlas already painted with the other palette.** Setup repaints once if the resolved contrast differs from the palette used at load. The loading screen covers this.
- **Change while the map is open.** The world is paused. The preview shows the new filter, the menu recolours at once, and the map tab uses the new palette when it is next shown.
- **Device setting changes during play.** The media query listener applies high contrast in the next frame. The atlas repaint may cause one long frame, which is accepted.
- **Quick changes.** Repainting is requested once per frame at most, so three changes in one frame cause one repaint. If the value returns to the painted palette before then, nothing is repainted.
- **Failed repaint.** Painting goes in this order: read the palette, paint, then record the palette's name. If painting throws, log one warning, paint the standard palette again and leave the HUD's high contrast on. If that throws too, do not try again until the next change.
- **Lost graphics context.** The exposure pass rebuilds its uniforms from the lens's own uniform objects when the context returns. `lens.vision` must therefore be passed by reference and never copied.
- **HDR path fails during play.** The next screen frame sets `lens.path` to `legacy`, and one callback, `lens.onPath`, reports the change. The SVG filter goes on the canvas in the same task. If the HDR path returns, the SVG filter leaves in the same task. A frame must never have both.
- **`lens.plain` throws inside.** The `finally` block restores the filter and the error continues to the caller. Nested calls use a counter.
- **Restart or a new game.** These are device preferences, so a new game keeps them. A second setup must not add a second SVG, listeners or rows. `dispose` removes everything it added and sets the lens and icon style back to standard.
- **Bad saved value.** The settings menu rejects an unknown choice and uses the default. This item also treats an unknown value as Off.
- **Strength with filter Off.** `lens.vision.on` is false and no element has a filter. The strength row still saves a new value.
- **Flight, driving, lifts and indoors.** All use the same screen output, so all are filtered once.
- **Doors, stairs, walls and rooms.** Nothing in this item changes collision or visibility. Marks on another floor use the caret.
- **Touch and small screens.** At 320 by 480 a `near` region may overlap a neighbour, but a filter only recolours its own element.
- **Large text.** At 200% text size, plates grow with their text because they belong to the same boxes.
- **Reduced motion.** The caller holds the wanted phase at the cut shape and the eye still tells seen from unseen.
- **Screen readers.** Marks on canvases are hidden from the accessibility tree. The caller must provide text, and `level()` returns that text along with its size.
- **Reduced detail.** This item draws no distant or simplified version of anything.

## Interfaces

### Files

| File | Change |
| --- | --- |
| `src/things/colour-and-contrast-options/thing.ts` | New. Default export with the literal `id` and `setup`: four rows, media queries, attributes, disposal |
| `src/things/colour-and-contrast-options/filters.ts` | New. Pure matrix functions and the SVG text |
| `src/things/colour-and-contrast-options/page.ts` | New. Signs and colours page |
| `src/things/colour-and-contrast-options/messages.ts` | New. English and French text |
| `src/things/colour-and-contrast-options/style.css` | New. Filter selectors, high-contrast rules, tick, risk mark, destination square |
| `src/signals.ts` | New. Palettes, marks, cones, routes and level row |
| `src/main.css` | Import the new stylesheet after the other four feature styles. Imports load before the rules in `main.css`, so the `html[data-contrast="high"]` prefix must win by specificity |
| `src/lens.ts` | `vision` uniforms, `plain(fn)`, `path` of the last screen frame, `onPath` |
| `src/things/exposure-and-tonemapping/shaders.ts`, `gpu.ts`, `binding.ts` | `visionFinal` and its uniforms, off for targets; set `lens.path`; make the existing `qa.legacy` switch reachable from `visionQA` |
| `src/hud.ts` | Palette parameters for the atlas, indoor map and radar; kept building rings; `repaint()`; boundary teeth; partition widths |
| `src/main.ts` | Use `lens.plain` in the display host, add `settle()` and its two calls, add `walk.visionQA` |
| `src/things/feature-modules/` | No change. The build finds every `src/things/ID/thing.ts` by itself |

The feature requires `settings-menu`, `map-icon-set` and `ui-framework`. It must catch its own setup errors, report one diagnostic and leave the standard look, because one failed setup stops every feature today. A required feature that is missing or throws still stops them all.

### Functions

```ts
// src/signals.ts
export type Palette = 'standard' | 'high'
export type Mark = 'officer' | 'cruiser' | 'aircraft' | 'hostile' | 'friend' | 'person' | 'target'
  | 'last-seen' | 'seen' | 'unseen' | 'held' | 'empty' | 'fading'
export type Route = 'walk' | 'cycle' | 'drive' | 'bus' | 'train' | 'alternative'
export function palette(): Palette
export function setPalette(next: Palette): void
export function subscribe(fn: (next: Palette) => void): () => void
export function use(kind: Mark | Route | 'cone' | 'level'): void
export function mark(g: CanvasRenderingContext2D, kind: Mark, x: number, y: number,
  options?: {size?: number, floor?: -1 | 0 | 1, edge?: number}): void
export function cone(g: CanvasRenderingContext2D, x: number, y: number, heading: number,
  angle: number, length: number, seeing: boolean): void
export function route(g: CanvasRenderingContext2D, points: readonly {x: number, y: number}[],
  kind: Route, options?: {mini?: boolean}): void
export function level(g: CanvasRenderingContext2D, x: number, y: number,
  state: {held: number, seen: boolean, phase: number}): {width: number, height: number, text: string}

// src/lens.ts
lens.vision: {on: {value: boolean}, matrix: {value: Matrix3}}
lens.path: 'hdr' | 'legacy'
lens.plain<T>(fn: () => T): T
lens.onPath?: (path: 'hdr' | 'legacy') => void

// src/hud.ts
hud.repaint(): void
```

- `held` is clamped to whole numbers from 0 to 5, and `phase` wraps into 0 to 1.
- Points or sizes that are not finite make the function draw nothing and return normally.
- `setPalette` is called only by this item. Other code reads.
- `signals.ts` must load in Node without a document, because three tests and one audit tool import `src/hud.ts` there. It touches the canvas only inside its functions.
- `mark`, `cone`, `route` and `use` throw on a kind that is not in the list. `subscribe` calls each listener in turn, and a listener must only mark its panel for redrawing.

### Existing callers, tests and tools to update

- `tests/map-icon-set.test.mjs` and `tools/things/map-icon-set/` use the standard style and must stay green after this item sets the style.
- `tests/exposure-and-tonemapping.test.mjs` runs in Node with a stub renderer that records pass names. Assert there that the pass list is unchanged and the uniform is false for a render target. It has no pixels, so checks 2, 3 and 8 compare those in a browser.
- `tests/hud-core-readouts.test.mjs` checks strip placement, and `tools/things/hud-core-readouts/check.mjs` reads strip sizes and colours, including the icon contrast style. Sizes must not change.
- `tests/places.test.mjs` checks destination and district names and must stay green. The kept rings are a copy.
- `tools/world/findings/spec-landmark-register/audit.mjs` imports `src/hud.ts`, so it must still run.
- `tools/things/ui-framework/check.mjs` and `map-check.mjs`, `tools/things/map-icon-set/map-check.mjs` and `tools/things/campus-building-registry/browser.mjs` read the map canvases or panels. Run them again after the building colour changes.
- `src/connections.ts` keeps setting the `risk` class. The mark is CSS only.
- `src/shift.ts` and the cycle buttons put elements in `body`. They need no code change.
- `tools/things/localized-text-system/inventory.mjs`, `writers.json` and `fr-CA-pending.json` must list the new strings.
- `tokens()` in the ui-framework returns constant values. Its two present callers read the touch target size and the icon colours, and `setStyle` handles the icons, so it does not change.

### Hooks for later items

| Later item | What it uses |
| --- | --- |
| `minimap-radar`, `full-map-screen`, `city-map-data` | the palette, `mark`, `cone`, the boundary drawing and `hud.repaint` |
| `wanted-display-and-search-radar`, `wanted-level` | `level`, `cone`, officer, cruiser and aircraft marks, and the split rim |
| `waypoints-and-gps-route`, `phone-maps-app`, `indoor-floor-maps` | `route`; the indoor route line uses kind `walk` instead of a colour of its own |
| `transit-map-overlay` | bus and train route kinds, with a line number in text for each line |
| `vehicle-hud`, `visual-sound-indicators`, `map-search-and-layers` | the palette and marks |
| `photosensitivity-safeguards` | measures the final picture after this filter |
| `text-size-and-ui-scale`, `screen-reader-menus` | the `level` text and boxes that do not change size |
| `photo-mode`, `phone-camera-photos` | `lens.plain` |
| `damage-feedback-overlays` | `visionFinal` in both display programs |

None of these is built today, and only `damage-feedback-overlays` and `indoor-floor-maps` have a draft spec, so this item must work without them. One that lands first changes to `signals.ts` when this item lands.

### Tools and test hook

Tools live in `tools/things/colour-and-contrast-options/`, and pure tests live in `tests/colour-and-contrast-options.test.mjs`. On loopback with `?qa`, `walk.visionQA` provides:

- `read()` with stored and resolved values, the lens path, the attributes, filter IDs, the painted palette and counters for repaints, plain renders and close renders;
- `matrix(kind, strength)`;
- `swatches()`, a fixture panel in `#hud` with ten fixed colours;
- `signals(scene)`, which draws a fixed set of marks, cones, routes and level states on the radar and chart;
- `rows(all)` for the Signs and colours page;
- `fault(name)` with `hdr`, `repaint` and `plain`.

None of this exists today. Milestone 1 delivers `read`, `matrix`, `swatches` and the `hdr` and `plain` faults. Milestone 3 delivers the `repaint` fault and `src/signals.ts` with only the palette functions, Milestone 4 delivers `signals`, `rows` and the drawing functions, and Milestone 5 delivers `audit.mjs` and the Kitchener fixture. Fixtures vanish on reload, so each check calls them again. An unknown name throws.

`audit.mjs` reads the real palettes and checks every contrast pair in this spec for Off and all twelve filter and strength combinations, then all 78 mark pairs. It fails on any ratio below the stated limit, without rounding.

## Coverage

- **Both cities.** The filter works on the finished screen, so it covers everything in Waterloo and Kitchener, including what does not exist yet. Kitchener has no playable district and no map data in the project now. Milestone 5 therefore uses a small made-up fixture, described in check 30.
- **Map content.** The atlas palettes cover every type that the map draws: 2,354 of 2,391 building shapes, 7,266 of 7,344 street lines and 1,064 of 1,070 areas. A new area type with no palette entry uses the land colour and makes the audit fail.
- **Interface.** The filter and high contrast cover every part of `#game` except the loading screen, the depot button, the shift panel and the cycle buttons. `visionQA.read()` walks the page and reports any visible element with text that no filter covers, except inside the loading screen.
- **Light and weather.** The filter does not depend on light. High-contrast panels are opaque, and the crosshair has rings of both black and white.
- **Input.** All input uses the settings menu's own controls.
- **Languages.** English and Canadian French.
- **Not covered by simulation.** People with total colour blindness get the shapes and high contrast. No fourth filter is offered.

## Art direction

- **Filter.** Brick may become a purer red and grass a little cooler. Skin, concrete, limestone, snow and asphalt should look almost unchanged at 75%. A visible tint on snow means that the matrix or its colour space is wrong.
- **High contrast.** It looks like a printed transit sign: black ground, white type and one gold accent. There are no glows, gradients or transparent greys.
- **Signs.** All marks share the casing, corner radius and optical size of the map icon set. The shields are plain and carry no real police badge or crest.
- **Maps.** In high contrast, streets are the strongest figure, enterable buildings second, and water is quiet.
- **Teeth.** The boundary teeth are as crisp as a ruler edge and do not shimmer when the map moves.
- **Text.** Labels say what a thing is: "Weak green (deutan)". The interface does not use the words "normal vision" or "fix".

## Milestones

```json
[
  {
    "title": "Colour filters over the world and the interface",
    "goal": "Add the filter and strength rows, the matrix in the display shader, the matching interface filter, the fallback for the older shader, and plain copies for the settings preview. The filter covers the world and the interface exactly once, and Off leaves the picture unchanged."
  },
  {
    "title": "High-contrast HUD, menus and phone",
    "goal": "Add the High contrast row with the device default, and black and white styles for every HUD part, menu, panel, handset screen, crosshair and focus ring. Every ratio is at least 7 to 1 and no box moves."
  },
  {
    "title": "High-contrast maps and shape cues on the map",
    "goal": "Add the high-contrast atlas, radar and indoor palettes with repainting in place, brighter enterable buildings, boundary teeth, a square selected destination and ticks on pressed sky buttons."
  },
  {
    "title": "Shared signals and the Signs and colours page",
    "goal": "Add the shared drawing module for wanted level, map marks, search cones and route lines, the mark on dangerous actions, and the Signs and colours page. Every meaning can be read from shape without colour."
  },
  {
    "title": "Coverage, faults, restart and performance",
    "goal": "Confirm the options across night, snow, flight, indoors, touch, French, large text, forced colours and a Kitchener map fixture, add the audit tool, handle faults and restarts, and hold the frame budget."
  }
]
```

## Acceptance checks

Unless a check says otherwise, it uses start **S** in a fresh browser context with empty storage. Open the game on loopback with `?qa` at 960 by 540 and device pixel ratio 1. Before the page loads, replace `Math.random` with a generator seeded with 12345, replace the whole `Date` class with one that starts at 19 December 2026 17:00 UTC and runs on, and answer `**/conditions` with `{clock, report: null}` for that instant. All three are needed, or the game moves back to today's date. Wait for the `ready` class on `body`, for the boolean `walk.things.ready` to be true and for `document.fonts.ready`. Then call `walk.freeze()`, `walk.waterloo.set({sky:'Clear',minute:720})`, `await walk.go(57.8,58.1,1.438,0.084)`, `walk.update(0,true)` and `walk.render()`. The player stands on Arts Quad at floor 5.207 m. The normal view is the player's own third-person camera, with its eye near (62.590, 6.994, 58.740). The wide view **W** moves the eye to about (61.632, 7.267, 58.612), looks at 1.2 m above the player's floor and uses a 76 degree field of view. Set it on `walk.chase.camera` between `walk.update` and `walk.render`, because the capture harness fixes its own cameras at 56 degrees. Read world pixels in the same task as `walk.render()`.

Start **P** is the same start with `await walk.go(268.4,-239.2,0.534,0.069)`, on the plaza at floor 6.966 m. Its normal eye is near (270.863, 8.680, −235.035) and its wide eye is near (270.370, 8.968, −235.868).

None of these checks has been run. Nothing they test is built, and the milestone named in each check delivers it after the settings menu exists. Expected values come from the code, the data and calculation.

1. Milestone 1, matrix tests. In plain Node, build the matrix for all three kinds at 25%, 50%, 75% and 100%. The values match the table in this spec within 0.00001. Black, white and 254 greys between them change by at most 0.00001. Strength 0 gives the identity matrix.
2. Milestone 1, normal view at S. Save the canvas with the filter Off, then with deutan at 75%. Calculate the expected picture from the Off pixels. At least 98% of pixels match within 2 codes in every channel, and at least 99.5% within 4. These limits are chosen, because 8-bit rounding alone kept 99.4% within 2 in a calculation. Repeat for protan and tritan.
3. Milestone 1, Off is unchanged. First load the version before this item twice at S and at P and record the largest difference between the two loads. Then compare that version with this one, with the filter Off. No pixel differs by more than that recorded value or 1 code, whichever is larger. Then switch from Off to tritan at 100% and back. The two Off pictures are identical.
4. Milestone 1, wide view W. Repeat check 2 with protan at 100%. On the whole page, grass and trees change, and concrete, white signs and the crosshair do not. No seam shows where the world meets the interface.
5. Milestone 1, interface swatches. Show `walk.visionQA.swatches()`. In a page screenshot at 75% the values are, within 2 codes: protan, health `#67f6c6`, stamina `#8ce6ff`, gold `#ffc600`, debit `#ff7262`; deutan, `#67f1c2`, `#8ce3ff`, `#ffca1f`, `#ff7f6e`; tritan, `#7be8b0`, `#7cd1fe`, `#ffe036`, `#ffa088`. White and `#808080` do not change.
6. Milestone 1, one filter only. Open the map with a real key press, go to Settings, Accessibility, and choose deutan with timed key presses 200 ms apart. Read the preview canvas's own pixels, which are plain. In a page screenshot, the 320 by 180 preview equals the matrix applied once to those pixels, under the limits of check 2. `read()` reports that no filtered element is inside another. Press the map key again and wait until `#overlay` is hidden. The world is still frozen by `walk.freeze()`, so only `settle()` can replace the plain frame. The next screenshot shows a filtered world, and the close render counter rose by exactly 1. Repeat and leave by fast travel: the first flight frame is filtered and the counter rises by 1 again.
7. Milestone 1, edge case for storage and state. Choose tritan and 50%, then Off. The strength row still works and shows its note. Reload. Off and 50% are still stored. Choose tritan again and the matrix is the 50% matrix. Restore defaults gives Off and 75%, and Undo returns to tritan and 50%. No new storage key exists.
8. Milestone 1, edge case for the older shader. Call `fault('hdr')` and render at S. `lens.path` is `legacy` and the canvas has the SVG filter. Clear the fault and render. `lens.path` is `hdr` and the canvas has no filter. No frame has both. In each state, create a `WebGLRenderTarget` of the drawing buffer size with sRGB colour space, call `walk.lens.draw(walk.renderer,walk.scene,walk.chase.camera,target)` and read it back. Its pixels are the same with the filter Off and with deutan at 100%.
9. Milestone 1, performance at S and W. Off and each filter have exactly the same draw calls and triangles. The settings menu spec reports 480 to 484 calls and 3.87 to 3.90 million triangles at S on another computer. Run alternating blocks of 300 frames in the order Off, Off, deutan, deutan, four times. The median frame time with the filter exceeds the median without it by no more than the largest difference between two Off blocks plus 0.5 ms. The 0.5 ms is chosen, 3% of a 60 Hz frame.
10. Milestone 2, normal view at S. Set High contrast to On. Every visible interface text and icon has a calculated ratio of at least 7:1 from its computed colours, without rounding, for Off and all twelve filter combinations. Panels are `rgb(0,0,0)` with opacity 1. Compare `getBoundingClientRect()` of every HUD element with standard contrast. Every value is equal except the crosshair's.
11. Milestone 2, wide view over a bright scene. Set the sky to Snow and minute 720, update, set the W camera and render. In a page screenshot, every interface text is easy to read, no grey glass is left and no white edge is cut. The crosshair is visible over the brightest and the darkest place in view.
12. Milestone 2, menus and phone. Open in turn the map, settings, travel, weather, the lift panel and every handset screen by day (minute 720) and evening (minute 1260). Each has black panels, white text and a visible focus ring after one Tab press. For the lift panel, enter LIB with `walk.rooms.enter(walk.rooms.load(layout))`, teleport to `room.lift` and press E, as `tools/things/ui-framework/check.mjs` does. Restore defaults in an unchanged settings section is disabled and has a dashed edge. For a red action, call `walk.go(258.817,-246.920,2.061,0.3)` beside the parked car, as `tests/play.mjs` does, and press E. "Steal car" has the `risk` class and at least 7:1.
13. Milestone 2, edge case for the device setting. Emulate each state in turn: `prefers-contrast: more` with forced colours off, then no preference, then forced colours active. With "Same as device" the attribute is present, absent and present. With "On" it is always present and with "Off" it is always absent. A change while walking takes effect by the next frame without a reload.
14. Milestone 2, performance. At S, high contrast On and Off have the same world draw calls and triangles. The time limit and method are those of check 9.
15. Milestone 3, normal view at S. In standard contrast the radar shows 9 enterable building shapes that reach inside its 104 m circle, in the new brighter fill, and no other buildings. Switch to high contrast. The radar shows black land, dashed paths and solid pale buildings, and `read()` reports palette `high` and one repaint. There is no road within 104 m of S, so repeat at P, where the radar shows white Ring Road at its edge. In `walk.hud.atlas`, read the pixels at these atlas positions: Dana Porter Library (2047, 2048), East Campus 4 (2277, 1368), Ring Road (2352, 1832) and Silver Lake (3437, 2526). They are `#e4e4e4`, `#2a2a2a`, `#ffffff` and `#555e68`.
16. Milestone 3, wide map view at P. Open the full map. Among the 41 building shapes that reach inside 104 m of P, 40 are solid and 1 is hollow. The hollow one is map shape 1285660152, near (311, −173). There is no water there, so also look at Silver Lake near (1123, 424). Convert the screenshot to grey. A reviewer can still name land, water, road, path, enterable building and other building from the palette table in this spec.
17. Milestone 3, boundary edge case. Call `walk.hud.draw({x:-1271.24,z:30.51},yaw,'Test')` for four yaws 90 degrees apart while the world is frozen. This position is 50 m inside the west edge, and the player does not move. The radar shows an arc of the boundary with about 7 teeth, all pointing outward, for every yaw. The teeth stay fixed to the map as it turns. Then call `walk.hud.map({x:-1271.24,z:30.51})`. The 388.8 px map shows 69 teeth, within 1.
18. Milestone 3, destination and sky. Select a destination, then a second one. Only the second has a square mark, and the discs do not change size. Press each of the six sky buttons. Exactly one tick shows, on the pressed button, and its `aria-pressed` value agrees.
19. Milestone 3, indoor edge case. Await `walk.go` to the TC door at (46.58, 104.99), load the level with `walk.rooms.load(layout)`, pass it to `walk.rooms.enter` and await `room.ready`. Stand 5 to 20 m from the door, so that the exit label is drawn. Add three test lines beside the player to `walk.rooms.active.marks`, 3.0, 2.0 and 1.0 m high. In both contrast styles, a grey screenshot of the radar separates the three by line width. In high contrast the stairs and exit label match this spec. Check the passage label in DC on level 2, 5 to 20 m from the passage end at (29.8, −245.2). Return to TC, walk out through the door with timed key input, and the outdoor map returns in the same palette.
20. Milestone 3, repaint and performance. Standard to high to standard gives an atlas identical to the first one, checked by a hash of all pixels. Three changes in one frame cause one repaint or none. A repaint takes at most 1.5 times the first atlas paint in the same run, a chosen limit. No second 4096 px canvas exists. On other frames, the radar's drawing time is within 0.2 ms of the value before this item, a chosen limit. The builder must first measure that value on the same computer.
21. Milestone 4, masks. Draw all 13 marks at 16 px, in white on black without the casing. With `mask` and `compare` from `tools/things/map-icon-set/masks.mjs`, each has 36 to 96 pixels on and every one of the 78 pairs differs by at least 16 pixels with shifts of up to 1 pixel.
22. Milestone 4, normal view at S. Call `walk.visionQA.signals('chase')`. The radar shows an officer, a cruiser, an aircraft, a last seen place, one searching cone and one seeing cone. The level row reads 3 of 5 and seen. From a grey screenshot, a reviewer with only the Signs and colours page names every item correctly. Repeat with each filter at 100%.
23. Milestone 4, wide map view at P. Call `signals('routes')` and open the full map. Six routes, one of each kind, run side by side. In a grey screenshot all six can be told apart, on land, water and roads, in both contrast styles. Move the route's start 4 px towards its end. The dots at the far end do not move.
24. Milestone 4, level edge cases. Draw levels 0, 1 and 5 at phase 0, 0.25, 0.5 and 0.75, both seen and searching. The row is always 84 by 16 px. Every picture shows the count, and the text gives the same number and state in both languages. Levels −1, 6 and NaN and a cone with a NaN heading do not throw and do not draw outside their box.
25. Milestone 4, the Signs and colours page and the danger mark. Open the page with the keyboard. It lists only signs that exist in the game, and all of them after `rows(true)`. Its marks are the same pixels as the radar marks drawn at the same size. Open the parked car dialogue of check 12. "Steal car" shows the triangle mark in a grey screenshot and its accessible name is the same as before.
26. Milestone 4, performance. With 12 marks, 6 cones and one 512 point route on the radar, all signal drawing takes at most 0.5 ms in the median and 1.0 ms at the 95th percentile over 600 frames at S. These budgets are chosen as a small part of a 16.7 ms frame.
27. Milestone 5, audit. `node tools/things/colour-and-contrast-options/audit.mjs` reports zero failures. Change one palette colour in a temporary copy and it reports that pair by name.
28. Milestone 5, normal and wide views in hard scenes. With deutan at 75% and high contrast On, inspect the normal and wide cameras at S and P in three states: Clear at minute 1320, Snow at 720 and Fog at 720. Also inspect ten frames spread over one flight between two destinations. Interface and world are both filtered in every frame, and no frame flashes plain.
29. Milestone 5, screen sizes and language. At 320 by 480 and 480 by 320 with touch, in French, and at 960 by 540 with 200% text size, no new overlap or cut text appears compared with standard contrast. The two settings rows with long French labels wrap inside their row. With forced colours active, interface elements have no SVG filter and the world does.
30. Milestone 5, Kitchener fixture. The fixture delivered by this milestone holds one made-up record of each area type, street type and building kind at Kitchener coordinates. Both palettes draw every type with no missing entry, and enterable and other buildings can be told apart in grey. This proves the palettes and not the real Kitchener map.
31. Milestone 5, faults and restart. Use `fault('repaint')` and turn on high contrast. One warning appears, the map shows the standard palette, the HUD stays in high contrast and the game continues. After `fault('plain')` during a preview, the world filter is on again. Call `walk.things.restart()` twice. There is one SVG, four rows and one listener for each media query, and the values are kept.
32. Milestone 5, performance on a full walk. Play the same timed input for 60 seconds from S with everything Off and with protan at 100% plus high contrast. Repeat each four times in alternating order. The median and 95th percentile frame times stay within the limit of check 9. Repeat in Safari at device pixel ratio 2.
33. Milestone 5, people. Ask at least one player with a red or green deficiency to do checks 22 and 23 with the filter they prefer, and record the strength they choose. If nobody is available, record that and do not claim the result.

## Out of scope

- The wanted system, its flashing rate and where its row sits on screen. These belong to `wanted-level` and `wanted-display-and-search-radar`.
- Finding routes, and showing transit lines, waypoints, search or layers on the map.
- Custom colours for each sign, separate filters for the world and the interface, and a mode that simulates colour blindness.
- Outlining or recolouring people, vehicles or objects in the 3D world for high contrast.
- Text size, interface scale, screen reader menus, flash reduction, damage effects and sound indicators.
- Traffic lights, road signs and other objects in the world. Their own items must keep position and shape cues.
- A claim of legal or certified compliance.
