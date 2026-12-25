I traced `design\specs\teaching-lab-kit.md` through the code and corrected it in place. The checker passes ("Spec ready: 6 milestones") at 9,974 words, just under the limit. All 16 checks and 6 milestones remain. I ran no acceptance check and saw no place; geometry was only built in Node.

**Serious** (paths under the project folder)
- The generic "Teaching lab" appears in no building, so milestone 3 and check 8 are rewritten: `src\interiors.ts`, `src\campus.ts`.
- The room registry has no published data; signs now start with labs the kit mounts: `public\assets\things\campus-room-registry\release.json`.
- Removing old walls would shift saved damage keys. The spec now adds `Bounds.skip`: `src\physics.ts`, `src\things\damage-model\world.ts`.
- A missing dependency stops the whole map, so most fallbacks were wrong. Unbuilt items now attach through a new `connect` hook: `src\things\feature-modules\index.ts`.
- E3 has a closed middle room between hatch and shop: `src\eng-three.ts`.
- More walls stand behind the orange QNC face; only ten of 14 bays can show depth: `src\quantum-gallery.ts`.

**Medium**
- One contact holds at most 200 DP, so check 13's 399 DP was impossible: `src\things\damage-model\body.ts`.
- `labProbe` is now a capture adapter. Fixed cameras are 56 degrees, not 80, so QNC needs two: `tools\things\capture-harness\schema.mjs`.
- The CIM pose was blocked and is replaced: `src\eng-cim-lab.ts`.
- `r.patron` people have no hours, and `evacuate` serves one building: `src\crowd.ts`, `src\repairs.ts`.
- Presses are not buffered: `src\things\interaction-arbitration`.
- `compileFace` does not exist: `src\things\sign-face-generator`.

**Low**
- EXP bench tops are 0.9935, so the drop speed is 4.415 m/s: `src\health-expansion.ts`.
- Four floor heights were 0.025 low, and BMH coordinates were missing: `src\health-matthews.ts`.
- Walking speed is 1.93 m/s; 1.4 stays as a chosen slower pace: `src\things\player-controller\drive.ts`.

**NEEDS A RUNNING GAME**
- Whether the follow camera, pulled in to about 1.8 m (EXP) and 1.45 m (E3), frames checks 1 and 12 well.
- Whether hazard signs are readable at 1.5 m.
- Whether glass, orange film and night lighting look right.
- Frame time on Ralph, and real triangle, draw and memory costs.
- Whether the lower detail levels match pixel for pixel.
- How the sash, shower and 0.15 s press buffer feel.
