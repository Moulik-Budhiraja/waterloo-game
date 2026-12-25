The checker passes ("Spec ready: 7 milestones"). `design\specs\hobby-winter-play.md` is **9,992 words**, with all 28 checks kept. Everything was traced in code and map data; nothing was run in the game.

**Serious**
- Alex can't be brought to Village Green today; milestone 2 now delivers a `guests` hook. Rows added to `crowd.selected` are lost at the next refresh (`src/crowd.ts`).
- A setup error stops every feature and the map, and a refused save is lost whole (`feature-modules/index.ts`, `storage.ts`).
- Held snowballs would be cleared (`src/main.ts`).
- Thrown-food code ends in an assault, so snowballs avoid it (`src/connections.ts`).
- Physics has no air drag; flight is now computed and angles recalculated (`physics-and-ragdoll`).
- Three viewpoints were inside houses and the snowman site broke its own rule; sites replaced (`campus.json`, `cover.bin`, `ground.bin`).
- Test setup now uses `when`, `seed` and `sky`, repeated after reload (`capture-harness`, `game-clock/live.ts`).

**Medium**
- Check 1's camera pitch put the crosshair out of reach (`src/camera.ts`).
- Dodging needs visible motion within 55° and about 14.9 m (`perception/senses.ts`).
- No relationship outcome means "played together", and gossip can't carry snowballs (`relationships`).
- Pieces also need `Bounds` entries to block walking (`src/physics.ts`).
- `totals` ignores player-set weather (`weather-system`).
- Snow changes use 0.5 m cells, drawing only the nearest 24 (`surface-weather-layer`).
- E, left click and activity ownership were wired wrongly (`interaction-arbitration`, `player-activity-state`).
- `provoke` lacked `strike`'s guards (`src/encounters.ts`).

**Low**
- Flake timing now has a floor (`environment-state`).
- `played` and `pelted` aren't mood events (`moods-and-emotions.md`).
- `start` now refuses unknown kinds; a bad listener is reported and skipped.
- Performance limits are labelled chosen, not timed.

**NEEDS A RUNNING GAME**
- Whether the ground at G is drawn white under the Snow setting.
- Today's frame cost at G, and whether the budget fits.
- Whether the new sites and views are clear of objects missing from map data.
- Whether pieces are drawn at 150 m, 400 m and in fast travel.
- Whether passers-by see backwards: `src/things/perception/actions.ts:30` passes the angle without the half turn `population.ts` adds. This looks like an existing bug.
- How poses, animations and timings look.

I edited only this spec and committed nothing. Git also shows three changed `design/wishlist` files and other new specs, which are not mine.
