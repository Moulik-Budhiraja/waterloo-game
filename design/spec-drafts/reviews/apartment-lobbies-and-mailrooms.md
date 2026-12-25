The checker passes ("Spec ready: 5 milestones") at 9,994 words. All 20 checks remain. They were traced in code only, not run.

Spec: `design\specs\apartment-lobbies-and-mailrooms.md`

Proof paths are relative to the project folder.

**Serious**
- Test building 202840540 has no opening, floor, room or collision; Milestone 1 now builds them: `src/physics.ts`, `src/city-entries.ts`
- The spec added a second reader; the stock door bank has one, with its own timings and single grant: `src/things/exterior-door-family/operator.ts`, `commercial.ts`, `index.ts`
- Talking needs `crowd.selected` and a numeric ID: `src/crowd.ts`, `src/connections.ts`
- Indoor light reads 0 and fixed glass blocks sight: `src/things/perception/index.ts`
- Setup errors stop every feature; missing owners now bind later, with test versions in checks: `src/things/perception/thing.ts`

**Medium**
- No surnames exist, and only two households have homes: `public/assets/population.json`
- Phones have no "Lobby" call or key 9, and ring 20 s, not 30 s: `design/specs/phone-calls.md`
- Panel keys need their own listener: `src/input.ts`
- Door courtesy memory already exists: `src/things/door-handling/residents.ts`
- Gossip carries only the shove story: `src/things/reputation-and-gossip/news.ts`
- Desk checks cover only residences, 20:00 to 8:00: `design/specs/building-access-hours.md`
- No lobby theft or damage report kind exists: `src/things/perception/actions.ts`
- The lowest parcel row is below the reach limit: `design/specs/reach-and-press.md`
- Tests must pin the game clock: `src/things/game-clock/thing.ts`

**Low**
- Panel moved to clear the open door leaf; poses recomputed: `src/things/exterior-door-family/commercial.ts`
- Wrong shell-kit names: `design/specs/interior-shell-kit.md`
- Missing callers and tests added: `tools/city-access.mjs`, `tests/`
- Box 206's position corrected by arithmetic
- Performance limits now labelled chosen, with baselines first

**NEEDS A RUNNING GAME**
- Whether the four inside poses and both wide cameras are clear
- Whether the open leaf and pull clear someone at the panel and reader
- How the wall gap, side glass and transom join the drawn front
- Whether notice text is readable from the chase view at 0.80 m
- Whether the crouched reach to the lowest row works
- Whether lobby lamps give enough light to recognise a face from the desk
- Frame time, draw, triangle and memory baselines
- Pixel change between near and middle detail
- A person's approval of the first mailbox module and panel
