The checker passed ("Spec ready: 5 milestones"). The spec is 9,998 words, with all 16 checks and 5 milestones kept. Nothing was run in the game; everything was traced in code.

File: `design\specs\makerspace-equipment.md`

**Serious**
- **Test method:** harness cases cannot do 0.01 s steps, mid-run power, clock changes or reload. Checks now use a `?qa` probe page (`tools/things/capture-harness/schema.mjs`, `tools/things/crafting-system/check.mjs`).
- **Made objects:** nothing stows or sets them down, so the first goose blocked every later job. Added a put-away offer (`src/things/held-props-and-grips/loose.ts`).
- **Throwing:** only food can be thrown; the probe now launches the box (`src/things/physics-and-ragdoll/throws.ts`).
- **Test room:** an active body lab stops walking, so the room supplies its own floor and walls (`src/main.ts`).
- **Startup:** a `setup` throw stops every feature, so models load afterwards (`src/things/feature-modules`).
- **Saving:** inventory and run records save separately, so crafting's `intent` pattern is used (`src/things/crafting-system/thing.ts`).

**Medium**
- Printers, soldering and sewing are in 1401, not the Project Shop (`src/project-shop.ts`).
- The router pose faced a view blocked by a small room; its yaw changed (`src/eng-inside.ts`).
- The level 2 recorder aimed at bay 3, not bay 4 (`src/eng-plan.ts`).
- Bay side walls already exist; the E7 slat panel is empty (`src/eng-foyer.ts`, `src/project-shop.ts`).
- Adjacent printers could both offer; the nearest now wins (`src/things/interaction-arbitration`).
- A pinned clock does not advance, so checks 11 and 12 re-pin it (`src/things/game-clock`).
- Nothing sends residents to stations or listens to these events.

**Low**
- The indoor lens is about 70°, not 55° (`src/camera.ts`).
- Bay 4 offset is 5.587 m east, 10.316 m south (`src/eng-plan.ts`).
- E5 and DWE have interiors but no room records (`campus-room-registry/release.json`).
- Texture MB is calculated, because `walk.info()` only counts textures.
- Repeated arithmetic was trimmed and the deferred table condensed, with the same totals.

**NEEDS A RUNNING GAME**
- Whether every pose is clear and unblocked, especially the router and the level 2 view of bay 4.
- Whether the goose, screens and WATERLOO lettering are readable.
- Whether the E7 tools fit and read well on the free strip.
- Whether one `BatchedMesh` per part stays within 12 draw calls.
- Update time against the chosen 1.0 ms, and save size against the chosen 40 KB.
- Whether reduced models meet the pixel limit.
- Whether the sound balance works.

One item for the builder, not a running game: a comment in `src/project-shop.ts` says the shop's equipment list is published. I did not find the list, so the spec tells the builder to look for it first.
