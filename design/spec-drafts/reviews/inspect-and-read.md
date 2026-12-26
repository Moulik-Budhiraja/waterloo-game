**The checker passed:** "Spec ready: 5 milestones". Word count: 9,980, with all 19 checks kept. Nothing was run in the game; findings are from code and Node traces. Only `design/specs/inspect-and-read.md` was edited.

**Serious**
- Nine of the 34 displays are never offered: the sight test ends inside the exhibit or behind furniture (`interaction-arbitration/geometry.ts`). Added per-display clearances, now traced as reachable.
- The `standard` slot doesn't exist, and priority 130 would beat people and seats (`interaction-arbitration/index.ts`, `live.ts`). Now `interact`, priority 90.
- Poses T and N were blocked; Tandoori's menu couldn't be aimed at (`physics.ts`, `camera.ts`). Replaced, with pitch added.
- `viewCast` is undefined outdoors (`interiors.ts`).
- Obstacle casts hit three exhibits' own models (`optometry-museum.ts`).
- Only 22 of 34 displays carry print, often several faces; bulletin sheets are curled (`campus-notices.py`).
- No eased return can play while paused (`main.ts`).
- A setup error stops every feature; the context lacks the camera rig and `Life` (`feature-modules/index.ts`).

**Medium**
- The indoor camera arm is 3.35 m, not 4.85 m (`camera.ts`).
- Arrow keys bypass the close view; pinch doesn't exist (`input.ts`).
- Clicking punches during a display (`main.ts`).
- `__take.advance` takes an absolute tick (`capture-harness/thing.ts`), and `isolate: true` disables rooms (`player-controller/check.mjs`).
- `bus-stop-signs.md` records the old lens and 8 s limit.
- The clinic mirror re-aims on each press (`optical-frames.ts`).
- `CloseView` must work without the feature; `silver-stroke.test.mjs` was missing.

**Low**
- 16,681 faces include exteriors and the site, not just interiors.
- Room plates: 1,683 on 152 floors. I couldn't reproduce 1,139 on 187 (`room-plates/inventory.ts`).
- The weather screen also exceeds 70° on upright phones.
- The PRINT SWAP lens was 13 mm off.
- The mathNEWS pile and handbill rack now have coordinates (`math-community.ts`, `great-hall.ts`).

**NEEDS A RUNNING GAME**
- Whether those nine displays really are unavailable today
- Whether the path looks smooth and the body hides cleanly
- Print matching, legibility and swap visibility
- Print arrival before the camera; frame, memory and file costs
- Whether six residents gather near B
- Hand contact with papers, and whether the pile and rack look right
- Timing against footage
- Phone layouts, night, moving-train and door cases
- The 367/275 menu-and-notice count: my title filter gave 352/268, so milestone 5's audit must settle it
