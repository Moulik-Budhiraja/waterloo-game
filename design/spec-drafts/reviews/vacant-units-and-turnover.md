The checker passes ("Spec ready: 4 milestones") at 7,764 words. Everything below was traced in code or specs, not run.

**Serious**
- One failed setup stops the whole game, so the "kit or tenancy failed to start" fallbacks were impossible. `ctx.get` also rejects undeclared owners, so optional ones now attach through a registry (`feature-modules/index.ts`).
- A refusal inside a clock commit fails the skip for every feature. Decisions now go through a saved outbox (`game-clock/index.ts`).
- The registry has no operation for winding down or fitting out, and a 14-day reservation would expire just as its lease starts (`building-occupancy-registry.md`).
- Check 3 was wrong: one fist dose breaks sound glass (`damage-model/parts.ts`, `body.ts`). I found no caller that punches shop panes.
- Check 7 could not pass: 120 closures over ten plazas need not reach 25 in each. The two limits are now tested separately.
- Check 9's Laurelwood and downtown Kitchener captures lie outside the map (`geo.ts`, `laurelwood-shopping-centre.md`). They are marked blocked.
- Checks 4 to 6 needed unbuilt rooms, signs and registry phases. Milestone 2 now supplies stand-ins.

**Medium**
- All 126 current shops are exempt and none is vacant, so ordinary play shows nothing yet (`campus.json`).
- Time away changes no stage, while choosing a manual hour can (`game-clock/live.ts`).
- Test setup now uses harness `when` and `seed`, with timing done outside it (`capture-harness/browser.mjs`).
- No service reports whether a front is visible, so a cautious view test is defined (`level-of-detail/index.ts`).
- There is no lost-property rule (`inventory-and-ownership`) and no paper finish (`material-library/catalog.ts`).
- Work lights need the `owner` gate, or they are dark by day (`night-light-rendering/index.ts`).
- Check 1 now expects 19 strips, counting the upper, right and door lights (`shops-arcade.ts`).
- Check 2's widest panes exceed what the kit can build, so they moved to a Node test (`storefront-kit.md`).
- Five regression tests were added, and the reported `shops-nuri` failure is noted (`tests/`, `storefront-kit.md`).

**Low**
- Fixed a merged reference bullet, 199.5 to 199.55, strip rounding, the building-access name, and unmeasured budgets now labelled as such.

**NEEDS A RUNNING GAME**
- Poses S, W and P are clear and show the front; F also needs the kit built.
- Paper, signs and notices look right and stay readable by day and night.
- The unseen-swap margins (0.50 m, 100 m, 5 s) hide every change.
- Detail switches stay within 2 of 255.
- Frame cost, the one-year skip and atlas size, each against a baseline.
- Whether `shops-nuri` still fails; I did not run the tests.
