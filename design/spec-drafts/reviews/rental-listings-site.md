The checker passed: "Spec ready: 4 milestones". The spec is 9,989 words and keeps all 18 checks. Everything was traced in code only; nothing was run or seen.

File: `design\specs\rental-listings-site.md`. Proof paths below are under the project folder.

**Serious**
- One two-month payment could never credit the last month's rent. It is now two transfers, two possible refunds and an 11-period schedule: `src\things\economy\accounts.ts`
- `pay` only settles invoices, and a committed serial repeated with changed fields returns `conflict`: `src\things\economy\ledger.ts`
- One feature failing or missing stops them all. Unbuilt owners now join through `attach`: `src\things\feature-modules\index.ts`
- Housing registry, interiors, phone shell and maps were treated as usable but have specs only. Milestones 1 to 3 now use fixtures: `src\things\` (no folders)
- Residents never answer ordinary notes. Milestone 3 now adds answer and contact hooks: `src\things\messaging-backend\index.ts`
- A plain second lens would not match the game's colour: `src\things\exposure-and-tonemapping\binding.ts`

**Medium**
- Photo memory is 49.33 MB, not 28.84 (calculated): same file
- The harness needs `when` with Toronto time, and replaces timers: `src\things\capture-harness\browser.mjs`
- Phone data is charged at `admit` and never returned: `src\things\phone-network-and-numbers\network.ts`
- One Kitchener record (127 units) was missed: `public\assets\things\building-classification\placements\footprints`
- 308 Lester's record has 2 storeys, so Unit 412 became 204. The drawn front has five balcony rows: `src\city-facades.ts`
- The laptop page cannot fit window L or a 390 px menu: `src\main.css`
- Two browser sessions share no state, so check 17 now uses two parties in one fixture.

**Low**
- `showPlace` is defined nowhere, so Show on map stays off until supplied: `design\specs\`
- `walk.listingsQA` needs a getter: `src\main.ts`
- Phone header height corrected; 26.2 px of the next card shows, not 57.2: `src\main.css`
- The 400-call photo limit was wrongly justified; it is now marked chosen, measure first.

**NEEDS A RUNNING GAME**
- Whether setup L's player and wide views are clear, and 308 Lester is legible
- Actual phone header height, and layout at text scale 2 in both languages
- Photo draw calls, triangles, memory and frame time on Ralph
- Whether photos match the live room within check 6's limits
- Whether every shared lighting uniform is restored without a visible flicker
- Filter time with 5,000 offers
