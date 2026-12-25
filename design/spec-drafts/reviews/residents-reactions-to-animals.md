The checker passes ("Spec ready: 8 milestones") at **9,987 words**, with all 28 checks and 8 milestones kept. Everything was traced in code; nothing was run in the game. I did not re-run the 518 meetings, 10.7% and 55-an-hour figures.

Spec: `design\specs\residents-reactions-to-animals.md`. Proof paths below are under `src\`.

**Serious**
- One `setup` failure stops the whole game; fallback and check 28 rewritten (`things\feature-modules\index.ts`, `main.ts`).
- The movement hook on `Crowd` missed callers; it is now `Stroll.adjust` (`paths.ts`, `crowd.ts`, `trail-host.ts`, `dog-walk.ts`).
- The stop method clashed with shipped clock holds (`crowd.ts`, `trail-host.ts`).
- Outdoor light quality is 0 at night, so the 22:30 checks could not pass (`things\perception\scene.ts`, `senses.ts`).
- Recognition reaches 20 m, not 40 m; heron and coyote checks moved (`things\perception\senses.ts`).
- The player's dog walks only `courtWalk()`; check 8 moved (`pet-walk.ts`).
- The animal framework, traits and species have no code; checks now use stand-ins (`things\`).

**Medium**
- Building windows block sight; check 18 rewritten (`things\perception\scene.ts`).
- The bin at Place W is really a waste station (`waste-sites.ts`, `waste-stations.ts`).
- Roslin sidewalks were swapped (`geo.ts`, `paths.ts`).
- At most two dogs are drawn, and a petted dog would be hidden (`dog-walk.ts`).
- Emitted sounds carry no cause (`things\perception\`).
- Refusing a save damages the whole record (`things\save-state\`).
- Walkers are role people, not town people (`things\resident-model\sources.ts`).
- No bread prop exists (`things\held-props-and-grips\profiles.ts`).
- Rain and snow prevent street crossings (`things\perception\senses.ts`).

**Low**
- Pose fade is 0.1 s, not 0.12 s (`things\character-animation\layers.ts`).
- The exported `reach` is in `gestures.ts`.
- Lid closing uses the shipped `set` (`waste-stations.ts`).
- Owner answers were missing from the draft's own save format.
- The 0.10 ms budget is now labelled chosen, not timed.

**NEEDS A RUNNING GAME**
- How the poses, hand contact and leash look
- Real light and shade at Roslin Avenue, Silver Lake and the waste station
- The Silver Lake sight line near x = 962, where one collision sample was blocked
- Whether stand-ins are visible from the listed cameras
- The cost of `probe` and the 0.10 ms budget
- Which Kitchener point loads
- Chosen durations against footage
