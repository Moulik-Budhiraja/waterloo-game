The ginkgo spec is corrected in place, and the checker passes ("Spec ready: 3 milestones"). It is 9,984 words, with all 14 acceptance checks kept. Everything was traced in code and data only; nothing was run.

File: `design\specs\tree-ginkgo.md`. Proof paths below are under the project folder.

**Serious**
- Five specs without code were described as built. The checks now name the framework milestone they need (`design\specs\tree-framework.md`; nothing in `src\things`).
- One feature cannot fail alone, and there is no event bus. The item now catches its own errors and has its own `subscribe`, ready adapter and optional dependency (`src\things\feature-modules\index.ts`).
- Per-cluster colour cannot use the framework's single tint, and the proposed colour hook takes one source (`design\specs\fall-colour.md`).
- The student cannot wrinkle its nose. It now turns its head away, using a new clip, sound cue and message (`public\assets\student.glb`, `src\things\character-animation\layers.ts`, `src\things\subtitles-and-captions\index.ts`).
- Pinned snow depth does not set ground depth, so check 10 uses its own test control (`src\things\surface-weather-layer\winter.ts`).

**Medium**
- Fruit would have hung from January, because the seed counter starts at 0 (`src\things\seasonal-phenology\curves.ts`).
- Fallen fruit on 13 November is 248, not 246 (arithmetic).
- `fertile` throws on male cultivars (`curves.ts`), and the columnar ginkgo is not marked nonfruiting (`municipal.ts`, same folder).
- Each date needs a fresh take using `when`; check 11 no longer jumps dates (`src\things\capture-harness`).
- The Bauer pose is on grass, not the path, and no fruit can reach the path in check 9 (map data).
- Flight and timing checks need native timers and reduced motion off (`tools\world\findings\spec-tree-framework\baseline.mjs`).

**Low**
- Check 7 now names the bare and yellow trees (offset hash in `fall-colour.md`).
- The game's 2026 autumn runs one day later than the zero-departure dates (`fall-colour.md`).
- The yard-tree spec never mentions ginkgo (`design\specs\private-and-woodlot-trees.md`).

**NEEDS A RUNNING GAME**
- Whether other trees block the Bauer or Caroline cameras, and whether the player settles at each pose.
- Unbound frame cost at both places.
- Whether reduced levels match full detail, including in flight.
- Whether the forms, spurs, yellow and fruit read correctly.
- Whether the head motions and caption timing look natural.
