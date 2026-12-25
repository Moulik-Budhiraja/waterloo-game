The checker passed ("Spec ready: 5 milestones"). The spec is 9,994 words, with 5 milestones and 18 checks. I changed only `design/specs/manhole-covers.md`. I traced code and data and ran calculations in Node, but never ran the game or its tests.

**Serious**
- A missing dependency stops every feature, so the draft's fallbacks were impossible (`feature-modules/index.ts`).
- Cutting the ground left an invisible floor. Ground patches and a height hook replace it (`src/height.ts`, `ground-surfaces/{index,faces,refresh}.ts`).
- The student's capsule is fixed at 0.29 m and no ladder movement exists (`player-controller/{support,moving}.ts`).
- Traffic obstacles must be car records, and cars never shift within a lane (`src/traffic.ts`).
- Residents ignore navigation, and repairs own `closure` (`src/crowd.ts`, `src/repairs.ts`).
- The guard moved at any walking speed (`player-controller/controller.ts`).
- Pose U was outside the playable edge (map data).
- The harness pins the clock, so job checks need a time control (`capture-harness/browser.mjs`).

**Medium**
- Placement counts used the old raster. They are now 1,855 unmoved, 308 moved, 33 beyond stated error and 1 held (`Surfaces.groundAt`).
- A 3.0 m fall sat exactly on the hard-landing limit. It is now 3.1 m, with timings recalculated (`jump-and-landing/landing.ts`).
- The guard hit used the wrong car mass (`src/road-contact.ts`).
- 154 tops leave cars no room, so job rates changed (`src/traffic.ts`).
- Confidence `mapped` is invalid (`placement-data/records.mjs`).
- Subtitles need a sound (`subtitles-and-captions/thing.ts`).
- Player position is not saved (`src/main.ts`).
- Job time must follow `environment.current().instant` (`environment-state/service.ts`).
- Lettering is under 5 px in the automatic view, so it is checked from 1.7 m above (`src/camera.ts`).

**Low**
- Drains have no ID and number 544 + 1 (`src/streets.ts`).
- Square-cover and missing-shape wording was wrong (locked survey files).
- Bicycle checks were removed because nobody rides one (`src/crowd.ts`).

**NEEDS A RUNNING GAME**
- Frame time, draw calls, memory and patch swap time in a browser.
- Whether the student falls through the opening and climbs out cleanly.
- How the bump feels, and whether the camera stays still.
- Whether lettering is readable and the distance levels match.
- What the seven poses look like.
- How the guard, lid and cones move when hit.
- How traffic and residents look going around a site, and the count of tops with room once the asphalt rule applies.
