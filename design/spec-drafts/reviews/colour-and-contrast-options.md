**Checker passed. 9,979 words; 33 checks and 5 milestones kept.** Traced in code and data only; nothing was run in the game.

**Serious**
- The settings menu, its preview window and its display host were described as if built; they exist only as a spec (`src/map-settings.ts`).
- The filter ran for "primary" views only, which would leave the harness's wide views unfiltered; the switch is now per screen output (`capture-harness/browser.mjs`, `exposure-and-tonemapping/gpu.ts`).
- The plain preview frame was replaced on the map's `close` event, which fires after the map is hidden (`src/hud.ts`).
- Filter strength was disabled while Off, so Restore defaults would skip it (`design/specs/settings-menu.md`).
- The feature entry was `index.ts`; the build only finds `thing.ts` (`tools/things/feature-modules/catalog.mjs`).
- Check 15 wanted white roads at S, but none lie within 104 m (`campus.json`).
- Check 30 used a Kitchener map feed that does not exist; Milestone 5 now supplies a fixture.

**Medium**
- Start S now replaces the whole `Date` class and answers `/conditions`.
- Radar counts now use shapes reaching the circle: 9 at S, 41 at P (40 enterable).
- Route and rim contrast used the panel colour, not the map ink (`src/hud.ts`); eight ratios fell.
- The high-contrast palette lacked rail, streams, steps, driveways, gardens, paving and parking.
- Streets are drawn in data order, not by type (`campus.json`).
- The phone and lift panel would have had their shadows cut off (`src/handset.css`).
- Inline colours need `!important` (`src/shift.ts`, `src/cycles.ts`).
- Checks 8, 12, 17, 19 and 25 now name real setups: a made render target, the library lift, `hud.draw`, real doors, and the "Steal car" dialogue.
- Milestones now state which test hooks they deliver.

**Low**
- Drawn totals: 2,354 buildings, 7,266 streets, 1,064 areas. The boundary is 8,403 m.
- Descriptions of tests, audits and `tokens()` callers were corrected.
- Some references and prose were shortened to stay under the limit.

**NEEDS A RUNNING GAME**
- Pixel tolerances in checks 2 to 6, and whether two loads match.
- Frame, repaint and radar times, including Safari.
- First frame after closing the map and during flight.
- Overlap and clipping in French, at 200% text, and on touch.
- Door walk-out at TC and the DC passage label.
- Whether the parked car offers "Steal car" at S's date.
- Snow brightness and readability.
- Shape recognition by a colour-blind player.
