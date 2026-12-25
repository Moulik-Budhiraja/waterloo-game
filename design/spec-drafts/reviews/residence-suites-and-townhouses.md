The checker passes ("Spec ready: 6 milestones"). The spec is 9,990 words. Everything below was traced in code or specs; nothing was run in the game.

**Serious**
- **Setup:** poses must match the standing point within 0.1 m, and only keys can be sent, so other operations are scripted (`capture-harness/browser.mjs`).
- **Walking and stairs:** W for 1.0 s gives 1.83 m at rest, not 1.93. Both stair holds in check 8 were recalculated (`player-controller/drive.ts`, `step.ts`).
- **CLV South stair:** at 40.9° it exceeded the 40° limit, so it was resized to 39.8° (`player-controller/support.ts`). Its doorway also met the stair under the landing, so it now opens from the kitchen (plan listing).
- **Doors:** E does nothing at kit doors, and only three opening widths exist. Milestone 1 now delivers the E link (`interior-shell-kit`, `door-handling`).
- **Fridge losses:** `missed` skips admitted borrowing and many small losses, and nothing can be lifted from a fridge yet. The item now does its own count (`container-contents.md`).
- **Performance check:** the tool has only two cases and fails if a worker starts (`tools/things/performance-budget`).
- **Startup:** `requires` lacked `resident-model` and `physics-and-ragdoll`; setup must not throw (`feature-modules/index.ts`).

**Medium**
- Friendship is directional (`relationships/index.ts`).
- Detail levels switch by pixels and proof, and the limit is 1/255, not 8 (`level-of-detail/index.ts`, `level-of-detail.md`).
- The 64-byte save was too small; it is now 1,136 bytes, including receipts (own arithmetic).
- `Bathrooms.connect` has no role for suites (`bathrooms-generator.md`).
- Past-date and uncovered food need new hooks (`container-contents.md`, `food-and-drink-items.md`).
- Budgets left out shells, which could add 1,048 draws (`interior-shell-kit`).
- Fridge check: K was out of reach, and hourly advances never crossed a look time (`container-contents.md`).
- Staged fixtures vanish on reload. Listeners are now isolated, and unknown names throw.

**Low**
- Partitions are 114.4 mm, not 100 (`interior-shell-kit/plan.ts`).
- The check 6 view is 20.4 m wide, not 20.0 (`capture-harness/browser.mjs`).
- The player camera is third-person (`src/camera.ts`).

**NEEDS A RUNNING GAME**
- Stair timing, landing turns and head clearance.
- Doors stopping at a body, and the trimmed casings.
- Whether the kitchens generator accepts these areas.
- Whether reduced models pass 1/255 at 25 m.
- Frame time, shell draws, and preparation and publishing times.
- Views from each pose, and note legibility.
- Beck Hall outside views, once its dependencies exist.
