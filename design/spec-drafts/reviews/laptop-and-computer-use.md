The checker passes ("Spec ready: 7 milestones") at 9,981 words. All 24 checks and 7 milestones remain; to fit, I shortened the prose and dropped one theft-prevention link. Nothing was run in the game.

**Serious**
- The 0.55 m laptop camera was impossible because distances clamp to 0.82–2.16: `src/close-view.ts`.
- Widening `pc` would break the phone left on that desk: `src/device-services.ts`.
- `plan` moves nobody. Residents need `guide`, a clear start point and a held guidance row: `navigation/thing.ts`, `crowd.ts`.
- Seated players cannot talk, residents never start speech, and new questions have no hook: `src/connections.ts`.
- `lodge` needs `lose` first, and collecting needs `recover`: `inventory-and-ownership/rights.ts`.
- Rooms have no live glass, people never block sight, indoor light can read 0, and `Actions.prepare` covers only the player: `perception/{scene,senses,actions}.ts`.
- Reload aborts a harness run, its clock is pinned, and Q is not an allowed input: `capture-harness/{browser,schema}.mjs`.

**Medium**
- A/D can slide the player to a joined seat: `src/life.ts`.
- Monitors are baked into the room mesh: `src/furniture.ts`.
- E would not cancel opening, and `pickup`/`drop` are refused while seated: `player-activity-state/{live,index}.ts`.
- A laptop ID in a memory's `objects` invalidates the commit: `resident-model/index.ts`.
- Clicking with a laptop does nothing today, and travel is refused with a load: `src/main.ts`.
- The phone has no put-away choice: `src/device-services.ts`.
- Captions are not in the top 12%: `subtitles-and-captions/band.ts`.
- The stolen laptop does not fit a satchel: `home-electronics.md`.

**Low**
- `bindCity` is in `inventory-and-ownership/city.ts`.
- Residents fight back only above 0.47: `encounters.ts`.
- The Dana Porter service desk is unstaffed: `src/porter.ts`.
- `phone-network-and-numbers/live.ts` also reads `client`.
- The thief's start is now a clear point, making the walk 4.85 m and at least 3.6 s: room built in Node.

**NEEDS A RUNNING GAME**
- Hand, key and lap alignment.
- Cost of the pooled light, and the chosen 0.20 ms and 1.0 ms budgets.
- Whether the wide cameras are clear.
- Indoor light at the laptop, which decides who can witness a theft.
- Caption position over the full-screen desktop.
- Outdoor seat classes with furniture loaded.
- Actual thief and watcher routes and times.
- Feel of the chosen timings and probabilities.
