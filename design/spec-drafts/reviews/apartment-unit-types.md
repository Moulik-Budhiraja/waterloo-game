The checker passes ("Spec ready: 4 milestones") and the spec is 9,984 words. All 20 acceptance checks remain. Nothing was run in the game; everything here was traced in code and data.

**Serious**
- Dependencies were treated as built. They have no code, and one absent `requires` stops the map (`feature-modules/index.ts`, `main.ts`). Owners now join through `bind`, with fallbacks.
- No apartment can be entered, saved or seen into yet (`interiors.ts`, `perception/rooms.ts`). Checks 5 and 20 now say so.
- Closets relied on a general sliding leaf that doesn't exist (`door-handling/telescope.ts`, `providers.ts`). Milestone 2 supplies it.
- Test control hung on `walk`, created after features start (`main.ts`). It is now `window.apartmentQA`.
- Checks used timed fixtures the harness lacks (`capture-harness`). They now use `prepare` and `observe`.
- Walk-up doors and room sizes didn't fit (`low-rise-walkup-apartments.md`, `apartment-corridors-and-cores.md`).

**Medium**
- 200 Shakespeare and 308 Lester conflicted with the corridor and mid-rise specs. The stair and elevator positions are now chosen and labelled so.
- Unit changes go through the registry's `register`, not `commit` (`building-occupancy-registry.md`).
- Of the 67 blocks, 64 are kind `apartments`, leaving 84 others (`campus.json`).
- Student totals are 785 suites and 3,475 bedrooms until 202 and 261 Lester are adopted; then 876 and 3,930 (`purpose-built-student-towers.md`).
- Check 18 disabled a required owner; it now binds one late (`feature-modules/index.ts`).
- Check 19 needs new performance cases; only two exist (`performance-budget/cases.mjs`).

**Low**
- Player radius is 0.30, not 0.29; check 6's walk is 7.6 m, not 7.7 (`physics.ts`).
- Check 12 needs two cases, one per time of day (`capture-harness`).
- `h0002`'s home is only a building number (`population.json`).
- Removed stray tool-call text from the end of the draft, and trimmed prose to fit the limit.

**Still open in the spec:** plan rectangles fit without overlap in a script, but the layout spec's service band and wet-branch limits are untested. Each milestone must test them first.

**NEEDS A RUNNING GAME**
- Whether each named view is unobstructed and framed as described, especially EW, whose yaw was compared only with a rough building centre (about 6 degrees off).
- Clear walking routes, and E reaching the closets.
- Image-difference limits, including the closet detail switch.
- Frame time, publication time, planning time, memory and draw calls.
