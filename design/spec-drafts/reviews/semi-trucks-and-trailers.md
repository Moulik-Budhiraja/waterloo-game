The spec checker passes (`Spec ready: 10 milestones`) at 9,980 words. All 30 checks and 10 milestones remain in `design/specs/semi-trucks-and-trailers.md`. I traced code and ran Node scripts only.

**Serious**
- The kingpin would have broken in a car hit, and any detach counted as "broken": `physics-and-ragdoll/impulses.ts`, `solver.ts`.
- Roll support kept parked rigs awake and had no damping: `service.ts`.
- Today's tires can't slide or fold: `wheels.ts`.
- Saving the joint twice fails, and taken `driver/` keys are dropped: `service.ts`, `city-state.ts`.
- Rigs need guidance, or they take random turns: `lane.ts`, `traffic.ts`.
- On snow, traffic planned stops a rig can't make: `traffic.ts`.
- Caroline at Erb is an ungated ION crossing the draft missed: `rail-line.ts`, `traffic.ts`.
- Junctions release before the trailer clears: `junctions.ts`.
- Shooting, fire, explosions, crawling and climbing were assumed to exist. Damage covers only car parts: `damage-model/catalogue.ts`.
- Check 15's oncoming car could not test that swing, because lane 12 runs the same way: `campus.json`.

**Medium**
- Docking at 1.0 m/s does cause damage, so the limit is now 0.7: `damage-model`.
- One active joint stops the solver from grouping bodies, so time budgets are marked chosen and untimed: `islands.ts`, `space.ts`.
- Trailers need walker walls, and the player's rig must not block the camera: `physics.ts`, `driving.ts`.
- Digits and touch buttons need changes: `input.ts`, `touch-hud-layout/layout.ts`.
- `semiLab` doesn't exist, so each call now has a milestone: `main.ts`.
- Missing files added: `junctions.ts`, `road.ts`, `car-lab.ts`, `offscreen-city-simulation/route.ts`, `input.ts`.

**Low**
- Check 3 used lane 0, but RUN is lane 3: `campus.json`.
- The largest pin load is 14,596 kg, not 12,339 (recomputed in Node).
- The camera distance is 7.15 m, not 7.2: `driving.ts`.
- The dock doors are drawn boxes that don't open: `west-dock.ts`.
- Unknown event kinds now throw, and slow listeners must queue.

**NEEDS A RUNNING GAME**
- Solver cost of one rig among 40 moving cars, draw counts and memory.
- Stability of the pin, roll support, folding and rollover.
- Whether a 25 m/s wall hit passes in one solver step.
- Whether curb clearances of 0.05–0.08 m hold with real motion.
- Backing at both docks with traffic, and rig timing against ION trains.
- All camera poses, and whether three more touch buttons fit.
- Sounds, detail-level comparisons and reload placement.
