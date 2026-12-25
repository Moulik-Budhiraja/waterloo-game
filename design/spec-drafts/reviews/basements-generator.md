The checker passes ("Spec ready: 10 milestones") on `design\specs\basements-generator.md`. It is 9,989 words, with all 31 checks kept. Everything was traced in code only. Proof paths are under `src\`, or `design\specs\` for `.md` files.

**Serious**
- `requires` had an unused ID and lacked three. A setup error stops every feature: `things\feature-modules\index.ts`
- Phone signal in houses always reads 4 bars; zones now give depth: `things\phone-network-and-numbers\thing.ts`
- Audio room tags do not exist; now `profile` calls: `things\audio-system\index.ts`
- Comfort takes no indoor temperature: `things\temperature-and-comfort\index.ts`
- Residents cannot perceive house interiors: `things\perception\rooms.ts`
- The test stage lacked its physics owner, stair mark, load clock and reload steps: `things\player-controller\support.ts`
- Checks 12, 24 and 26 used a date, clock or timer that could not work: `things\capture-harness\`
- Check 3 had the wrong body radius and head limit: `things\player-controller\cast.ts`, `things\jump-and-landing\arc.ts`
- Plant doors exceeded the kit's widest, 0.819 m: `things\interior-shell-kit\`

**Medium**
- Cold room height of 1.90 broke the 2.00 headroom rule: `interior-layout-generator.md`
- The bare-stud option must also drop trim: `things\interior-shell-kit\`
- Furnishings has no field for the reused-furniture shift: `room-furnishing-generator.md`
- House 219956329 needs a workshop area: `home-workshops.md`
- Existing outside foundations were missed: `city-homes.ts`
- Save statuses and receipts were undefined: `things\save-state\service.ts`
- Checks 19, 20, 21 and 25 lacked window positions, cameras or a reason: `things\capture-harness\`, `residential-window-family.md`
- The spare-TV split has no agreed owner: `living-and-family-rooms-generator.md`

**Low**
- Joist spacing is 406.4 mm; I-joist heights are 6 mm lower: `things\interior-shell-kit\`, spec arithmetic
- W's field of view is 56°, not 55°: `things\capture-harness\`
- Descriptive prose was trimmed to fit the word limit.

Rerunning the Coverage calculation matched every count.

**NEEDS A RUNNING GAME**
- Frame-time limits (1 ms median, 2 ms at the 95th percentile)
- Whether joists, posts and lighting read well in views P and W
- An identical image after `reset()`
- Pixel differences between detail levels
- Where the head stops between joists
- How the chosen audio values sound
- Finish and wear quality
