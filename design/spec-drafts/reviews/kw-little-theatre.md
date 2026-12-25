The checker passed ("Spec ready: 8 milestones"). The spec is 9,990 words, with all 27 checks and 8 milestones kept. Everything was traced in code; nothing was run.

Edited: `design\specs\kw-little-theatre.md`. Proof paths below are relative to `src\`.

**Serious**
- Register `open` could never be true, and a staff zone admits one role. New zone table, dated exceptions: `things\landmark-register\`
- The calendar creates no bodies and declines residents. Staff and audience are now talkable room patrons: `things\events-calendar\attendance.ts`, `crowd.ts`
- An interior needs a synthetic block, layout and builder branch: `interiors.ts`, `layout.ts`
- Perception treats the sunken hall as outdoors: `things\perception\scene.ts`, `rooms.ts`
- One failing `setup` stops every feature: `things\feature-modules\index.ts`
- Glass damage in check 21 was miscounted: `things\damage-model\parts.ts`
- Outside door sizes and locking were wrong: `things\exterior-door-family\fit.ts`, `operator.ts`

**Medium**
- Navigation uses grants, not roles (check 9): `things\navigation\search.ts`
- Harness times must end in `:00`, and its cameras use 56° (check 18): `..\tools\things\capture-harness\schema.mjs`, `things\capture-harness\browser.mjs`
- The entrance blend already exists; steepest slope is now 3.4 percent: `layout.ts`, `..\public\assets\ground.bin`
- Check 7's route crossed the booth, and the lobby overlapped a wall: the spec's own plan
- Door handling holds one access policy for the whole game: `things\door-handling\`
- Calendar fields were wrong, and cancellations do not reach the register: `things\events-calendar\`
- Three light maps are new work; rooms have one: `lighting.ts`
- Fixture ground needs a `Grade`: `height.ts`

**Low**
- Texture counts were treated as megabytes (check 24): `main.ts`
- Evacuation exists for one other building only: `repairs.ts`
- Desk timings are now labelled chosen: `things\door-handling\`
- Posters moved clear of door push plates: `things\exterior-door-family\operator.ts`
- Chairs itemised; caller and test lists completed: `..\tools\things\landmark-register\`, `..\tools\things\events-calendar\`

**NEEDS A RUNNING GAME**
- Frame time, streaming step time, and interior readiness by 60 m
- Pixel differences between detail levels, and flicker
- Whether the camera views and sight lines are clear
- Whether the fixture's raised ground, synthetic block and shell work with collision, camera and patrons
- What the entry operator does when a body approaches the locked door
- Which side of the entry the push plates appear on
