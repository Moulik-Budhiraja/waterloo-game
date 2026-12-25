The checker passed: "Spec ready: 5 milestones". The spec is 9,758 words and still has 22 checks. All results below are traced in code or computed from map files; nothing was run in the game.

**Serious**
- Only the door family of the six kits has code; shell, roof, window, palette and porch are specs. `planShell` runs offline (`building-shell-generator.md`).
- The spec had no startup rule, though one `setup` error stops every feature (`feature-modules`).
- No hook exists to hide one old house (`src/buildings.ts`, `aerial.ts`, `physics.ts`).
- `districtsAt` covers none of the zones used (`kitchener-heritage-districts`).
- Porch heights start from door ground, not block base (`porches-steps-and-stoops.md`). The 70 Dorset slope is 0.179, not 0.189. The porch at 86 Albert would have touched the rafter tails.
- Damage checks lacked real profiles, doses and revisions. A masonry pier needs two maximum hits (`damage-model/parts.ts`, `body.ts`).
- The harness holds the clock, so it cannot time frames. It takes the date only from `when` (`capture-harness/browser.mjs`).

**Medium**
- There are 611 tails, not 594, because 111 Albert's rear hip was omitted (`campus.json`).
- Its garage was also missed (`campus.json`).
- The densest view is 170,000 triangles, not 152,000. At pose M it is 158,000, not 134,000 (`layout.ts` distance rule).
- Check 6 missed the steps, and check 4's camera was behind the door canopy (`city-homes.ts`).
- `registerFinish` cannot draw shingle joints, and there is no stone family (`material-library`).
- Old window damage is saved by drawing order (`damage-model/catalogue.ts`).
- The roof edge is 0.16 m by default (`roof-kit.md`), so the thin edge is now a request.

**Low**
- The view is 56°, with a 4.85 m camera arm (`camera.ts`).
- Houses switch detail instantly at 114/137 m (`buildings.ts`).
- The 27 Young gap is 0.773 m, not 0.80 m (`campus.json`).
- Porch post spacing is 2.60 m, not 2.70 m (`porches-steps-and-stoops.md`).
- Missing test and tool names were added. Unmeasured limits are labelled as chosen.

**NEEDS A RUNNING GAME**
- Whether trees, parked cars or later objects block any pose, especially Y, where a listed tree is 1.4 m from the sight line.
- Whether the thin eave, shingles and dormers look right.
- Frame time and draws of the present houses at M.
- Whether the 4 ms, 2 ms, 0.5 ms and 0.6 MB limits are achievable.
- Whether full, middle and far detail match within the pixel limits.
- How a car responds to a pier.

An empty file, `tmpx`, appeared during this session. None of my commands names it, so I left it. I edited only the draft and did not run the project's tests.
