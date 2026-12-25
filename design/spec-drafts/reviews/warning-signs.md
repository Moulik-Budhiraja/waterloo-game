The checker passes: `Spec ready: 4 milestones`. `design/specs/warning-signs.md` has 9,996 words, with all 13 checks and 4 milestones kept. Everything was traced in code; nothing was run.

**Serious**
- A failed `setup` or an unknown `requires` ID stops the whole game. The running game keeps no previous placement edition (`feature-modules/index.ts`, `placement-data/service.ts`).
- `ontario('Wa-7t', …, 30)` silently prints 60 (`panels.mjs`).
- Changing a face removes the old plate at once, so bad values must be refused first (`sign-face-generator/index.ts`).
- No hump is drawn. The published survey holds 276 of 425 devices and not the Ring Road hump (`placements/traffic-calming`).
- The locked road tables have no speeds or classes. The Overpass input is not in the repository.
- A striped box cannot be removed alone, and features cannot reach `CampusProps` (`site.ts`, `streets.ts`).
- Perception ends at 40 m, and a post hides its own face. I added a separate sight rule (`senses.ts`, `scene.ts`).

**Medium**
- The generator has no Highway Gothic. DRIVEWAY did not fit in Inter, so I laid it out again from measured fonts.
- The triangle budget ignored tabs. The totals are now 1,432,000, 358,000 and 89,500 (`owners.ts`).
- Reduced levels appear only in QA (`detail.ts`). Warning faces get no random stickers (`condition.ts`).
- Cars already slow for bends (`traffic.ts`), and no headlight reaches signs in play.
- Test dates needed harness `when`, not `waterloo.set`.
- Pose H had the wrong pitch, and symbols were unreadable from C. I added close cameras.
- Keep post 175 is blocked by a power pole, so check 9 uses 176.
- Check 4 lost its staged sign on reload, and check 10 moved a frozen driver.

**Low**
- Southbound yaw is stored as −π.
- The gap under today's board is 0.159 m.
- 37.9 is now 37.95.
- `readFamily` is offline only, and `road-network-geometry` is not installed.

**NEEDS A RUNNING GAME**
- Pose H and the three keep-post poses: ground height, blocked state and clear view.
- Legibility in the close views, and the yellow match against Wb-1.
- Hidden-driveway border clearance and Wa-33L stripe direction, once built in Blender.
- Whether any reduced level passes.
- Frame times, and the cost of 150 m sight lines.

**Still open**
- Curve, roundabout, signal, lane-end, trail and deer totals cannot be reproduced from the repository. They are labelled as starting figures.
- A plain dead-end count gives 224 and 683, against the draft's 107 and 555. The draft's filter was never recorded.
- I did not recheck the web sources.
