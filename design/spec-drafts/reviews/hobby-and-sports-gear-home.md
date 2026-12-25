The checker passed: "Spec ready: 8 milestones". The spec is 9,970 words. All 26 checks remain. They were only traced in code; none was run.

File: `design\specs\hobby-and-sports-gear-home.md`. Proof paths are under `src\`; `things\` is inside it.

**Serious**
- New grip modes throw, and a setup error stops the whole game: `things\held-props-and-grips\profiles.ts`
- Left click had no working route: `things\interaction-arbitration\`, `main.ts`
- Exercise bike input would stand the rider up, and nothing set the bike jog speed: `main.ts`, `things\player-controller\drive.ts`
- The player already carries 5,780 g, so a full bag leaves 1,220 g, not 6,400 g: `things\inventory-and-ownership\providers.ts`, `cycles.ts`
- Inventory would let the wheeled bag and exercise bike be held: `things\inventory-and-ownership\graph.ts`
- New solids were invisible to movement, physics and perception: `physics.ts`
- The wide camera missed (0, 2) in checks 15, 18 and 19: camera geometry

**Medium**
- Sound levels had no gain mapping: `things\audio-system\graph.ts`
- Nothing reacts to unauthorised use, and strums need an explicit hearing range: `things\perception\`
- Time skips need a clock participant: `things\game-clock\index.ts`
- Damage needs a binding and known profile, and already saves parts: `things\damage-model\model.ts`
- Held props does not draw this gear when dropped: `things\held-props-and-grips\loose.ts`
- Draw and memory checks misread `walk.info()`: `main.ts`
- Total memory is 9.71 MiB, not 9.41: recalculated
- Check 18's distance is 3.57 m, not 3.86: `things\player-controller\drive.ts`

**Low**
- Playable pianos and a rideable bike were missed: `west-music.ts`, `health-cafe.ts`, `cycles.ts`
- `piano()` cannot be stopped: `sound.ts`
- Other users of the rink stick file were missed: `city-wmrc-puck.ts`
- The existing bag grip's depth was wrong, and the `wheels` grip was missed: `things\held-props-and-grips\families.ts`
- `Bounds` does have `breached`: `physics.ts`

**NEEDS A RUNNING GAME**
- A flat, dry, empty world origin for Room H
- Whether the shadow switch gives 3 draws
- Frame time, real memory and full save size
- Whether detail levels match within 1 of 255
- Leg clearance with the bag
- Instrument, bike and exercise poses
- Bikes through door gaps, on stairs and at 3.0 m/s
- Whether chosen sounds and motion times feel right
