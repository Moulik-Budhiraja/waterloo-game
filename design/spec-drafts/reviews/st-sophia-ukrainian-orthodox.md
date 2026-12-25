The checker passed: "Spec ready: 6 milestones", still with 16 checks. The spec has 9,689 words, not counting table bars and dashes. The checker's own count includes those and gives about 10,450; it only fails above 12,000. Everything was traced in code; nothing was run.

**Serious**
- The arched door pair could not be bound, and `authorize` does not control calendar entry. Milestone 5 now adds a door stock (`exterior-door-family/fit.ts`, `operator.ts`).
- A failed setup stops every feature and the map, not just this one (`feature-modules/index.ts`).
- Checks needed a running clock, function calls or reloads that capture takes cannot do. They now use pinned takes or a `?qa` script (`capture-harness/schema.mjs`, `game-clock/live.ts`).
- The new door must be marked inferred, or the register fails to load (`landmark-register`).
- No panic service exists, so I added `setDanger`.

**Medium**
- The register already supports dated exceptions; only its builder leaves them empty (`city.mjs`).
- The interior needs at least four models, and today's loader has no compressed textures (`asset-pipeline/index.ts`).
- Each opening needs its own host key, and room loading depends on Arts furniture (`level-of-detail/street.ts`, `court.ts`).
- The review stage must sit above real ground, and `mask()` is private (`player-controller/support.ts`, `exterior-door-family/qa.ts`).
- Check 6 would have overshot the door; it now holds forward for 234 ticks (`player-controller/controller.ts`).
- One standing place blocked the entry, the lectern overlapped a pew, and check 10's stance was in the door swing (spec geometry).
- The board text was unreadable from P1, so I added P6 to P8.
- The light-leak check ran in daylight; it now runs at 23:00.
- Phone visits had no save format (`feature-modules/index.ts`).

**Low**
- Entry width is 1.73 m, not 2.0 m.
- The world edge there is 1,311.2 m, not 1,300 m (`src/geo.ts`).
- The register reports step-free access as `accessible: null`.
- Fixed cameras are always 56°, and P2 and P3 needed yaw and pitch (`capture-harness`).
- Finish IDs must be unique (`material-library/index.ts`).
- I listed each hook's milestone and the shared files touched.

**NEEDS A RUNNING GAME**
- Stage height S, and whether the mask restores cleanly.
- Player distance after 234 ticks on the stairs.
- Handle reach and leaf clearance at (−8.0, 6.15).
- Follow-camera framing at P1, P4, P5 and Start.
- Board readability at P8.
- Whether the lower detail levels match full detail.
- Frame times, the 4 ms room limit, and actual draws and texture memory.
- Pane damage and visits surviving a reload.
