The spec checker passes ("Spec ready: 5 milestones") on `design/specs/ambience-campus-interiors.md`. It is 9,977 words. All 21 checks, 5 milestones and every hook remain. Everything was traced in code or by script on room data. No check was run in the game.

**Serious**
- The director and its test tool were treated as existing. They are specs only (no `src/things/ambience-director`).
- Beds were said to follow the people drawn. The crowd draws at most 43 (26 on phone), so 42 of 62 in RCH 101: `src/crowd.ts`.
- 20 to 45 s loops as single files would be rejected, because the limit is 4 s. They are now chunked, with sizes and memory recomputed: `sound-asset-pipeline/scopes.ts`.
- Per-floor asset scopes would load every recording on every floor: `residency.ts`.
- Adding any manifest row would silence the whole game: `SoundAssets.core` in `sound-asset-pipeline/index.ts`.
- `encounters.unavailable` means dead, not evacuated: `damage-model/population.ts`.
- A setup failure stops every feature and the map: `feature-modules/index.ts`.
- With no matching people bed, the director's canteen sound would play in silent rooms: `design/specs/ambience-director.md`.

**Medium**
- Screen positions are room-local and need `owner` matching: `src/lecture.ts`. Class counts recomputed: lecture 121, class 162, general 1,026, and 136 spaces with five or more people.
- Machines and lab props must be read from rendered meshes: `src/room.ts`.
- The caption change belongs in `subtitles-and-captions/inventory.mjs`, not `sounds.ts`.
- The timetable's `departing` phase lasts 10 minutes, not 5: `uw-course-timetable/schedule.ts`.
- Lockers: distance is now to the bank's centre, and the PAC check has a real pose.
- Machines in another space are now silent.
- Listener isolation, unknown `equipment` kinds and numeric IDs are now specified.
- Pose setup now places the camera and refreshes the crowd: `src/main.ts`.

**Low**
- Pose E has 0.15 m clearance, not 0.3 m.
- STC 1012 holds 63 people over two floors.
- Three gains were off by 0.0001.
- Speed and memory limits are now marked as chosen, not measured.

**Still open for the director's builder:** it must pass these beds' own `portable:` scope, not the room's.

**NEEDS A RUNNING GAME**
- How many people are actually drawn at each pose, and whether the wide views are clear.
- Evaluation cost, voice count and decoded memory against the chosen limits.
- Wall and shelf muffling of the bottle, machines and hiss.
- Whether a sharp bottle or locker recording can meet the loudness and peak limits.
- Crossfades, 4 s machine loops and the listening test.
