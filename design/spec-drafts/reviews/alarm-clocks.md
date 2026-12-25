**The checker passes** ("Spec ready: 6 milestones"). `design\specs\alarm-clocks.md` is 9,989 words, with all 18 checks and 6 milestones kept. Everything was traced in code; nothing was run.

Paths are under `src/` unless noted.

**Serious**
- The test bedroom hung 100 m over Nora's doorstep with no floor. It is now on the east soccer field (`household.ts`, `things/player-controller/qa.ts`).
- Perception event time is elapsed seconds, not clock milliseconds. Repeated ring events would also flood resident memories (`things/perception/index.ts`).
- Sight accounts name nobody without a `face` point. In check 14, Kai now stands where the player's face is visible (`things/perception/senses.ts`).
- "Was told" and accusations had no route (`things/reputation-and-gossip/index.ts`, `connections.ts`). Milestone 5 now delivers both.
- Uninstalled owners cannot be optional lookups; a missing ID stops every feature (`things/feature-modules/index.ts`).
- The `sleep` condition cannot end early, so it is no longer the fallback (`things/resident-model/index.ts`).
- Ringing buttons cannot use phone notices. Milestone 3 now needs a new Lock page panel (`design/specs/phone-shell.md`).

**Medium**
- An interrupted wait returns false although time moved, and skip previews must have no side effects (`things/game-clock/index.ts`).
- Priority 240 loses to a directly aimed offer without `continuation` (`things/interaction-arbitration/index.ts`).
- There is no first-person aiming, so both ringing choices are now buttons (`camera.ts`).
- Outcomes also cap trust (`things/relationships/index.ts`).
- Kai's unchanged-alarm times and the ready rule were inconsistent (recalculated).
- Test cases now use `when` and `seed`. Time costs need an ordinary run (`things/capture-harness/browser.mjs`).

**Low**
- Expected snoozes are 1,001/385/285/256/262, because bell clocks have none (`public/assets/population.json`).
- Rain and snow add hearing cost even indoors (`things/perception/scene.ts`).
- Playful and unkind traits do not exist yet (`encounters.ts`).
- Performance limits are labelled chosen, not timed.

I also shortened references and prose to stay under the limit.

**NEEDS A RUNNING GAME**
- Whether the ground is level across the whole test bedroom; code confirms one point.
- Whether the clock, digits and buttons are readable and selectable from view N, and view W is clear.
- Loudness, muffling through doors, and the feel of the fade and hand timings.
- Real frame time, draw calls, texture memory and save size.
- Whether detail changes are invisible.
