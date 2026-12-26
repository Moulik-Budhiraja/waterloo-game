**Checker:** passed ("Spec ready: 11 milestones"). **Words:** 9,997. All 11 milestones and 27 checks remain. I traced everything in code and ran nothing in the game.

The corrected spec is `design/specs/campus-operations-staff.md`. File paths below are relative to `src/`.

**SERIOUS**
- Town residents lack the numeric ID needed for guidance, talk and punches: `crowd.ts`, `city-state.ts`
- Navigation deletes guidance on arrival or a fight, so workers would vanish: `things/navigation/thing.ts`
- Indoor fights cannot move the victim: `encounters.ts`
- A setup error stops the whole game: `things/feature-modules/index.ts`
- Captures pin the clock, accept whole minutes only and cannot reload: `things/capture-harness/browser.mjs`
- "Only two files change" was false; more hooks are needed: `connections.ts`, `main.ts`, `things/perception/population.ts`
- 88 static counter figures would be duplicated, and RCH shows 93 fixed students at 23:00: campus layout data, `crowd.ts`
- The spill overlapped the Needles Hall desk, and the General Services Complex pose was about 90 m from its door: collision and registry data
- Committing each stop would save the whole resident model: `things/resident-model/index.ts`

**MEDIUM**
- Timetable data is not ready, and the calendar has no holidays: `things/uw-course-timetable`, `things/events-calendar`
- `snowDepthM` is an appearance value: `things/surface-weather-layer/winter.ts`
- Only one wetness owner is allowed: `things/surface-weather-layer/service.ts`
- The registry answers only for loaded areas: `things/campus-building-registry/index.ts`
- Layout count was wrong; it is 65 buildings and 196 levels: layout data
- No mop, picker or cart grips: `things/held-props-and-grips/profiles.ts`
- Bins have no fullness and are not saved: `waste-stations.ts`
- Constables notice actions only within 10 m, less in dim light: `things/perception/senses.ts`
- Receipt and event types were undefined, and unknown report kinds were unhandled: the draft itself

**LOW**
- 68 m is the room-figure range, not the outdoor range; `Crowd.outfit` was misdescribed: `crowd.ts`
- The existing mowing rule stops after October: `yard-life.ts`
- The default walking pace is 1.33 m/s: `things/navigation`

**NEEDS A RUNNING GAME**
- Framing and legibility of every pose and camera, including at 06:20 and 23:00
- Hand, tool and mop contact, and posed figures
- Service doors against the real walls
- Pixel comparisons and prop detail switches
- Frame time, memory, draw calls and textures (all limits are chosen, none measured)
- Reload, `restart()` and leaving-and-returning behaviour

`design/specs/household-home-routines.md` is also untracked in this worktree. It isn't mine, and I left it alone.
