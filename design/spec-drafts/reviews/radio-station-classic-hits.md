The checker passed ("Spec ready: 7 milestones") at 9,977 words. All 24 acceptance checks and seven milestones remain. I ran no game checks; everything was traced in code or Node scripts. To stay under 10,000 words I shortened descriptive text, including about 30 song descriptions.

**Serious**
- In and Out Convenience: a tower's floor plate blocked the radio from all 311 clear standing points. The receiver now sets `shell`, and a repeat trace was clear at 291 points and half-strength at 20 (`src/things/audio-system/geometry.ts`, `graph.ts`).
- Office lobby: it is outdoor geometry with no room, doors or staff, so the "staffed desk" rule excluded it (`src/west-office-lobby.ts`). I rewrote the rule and checks 20 and 22.
- Jukebox: it ignores presses during its tune, and its countdown freezes when the player leaves. I replaced the hook, the edge case and check 18 (`src/city-diner.ts`).
- Check 13: it needed a door held open, which the game cannot do (`radio-broadcast-system.md`). Rewritten.
- Asset pipeline: it cannot accept this station's files today (`tools/things/sound-asset-pipeline/approval.mjs`, `catalogue.mjs`). Milestone 2 now includes the changes.
- Start-up: `requires` and the rule that one setup error stops everything were missing (`src/things/feature-modules/index.ts`).

**Medium**
- Milestones 1–5 relied on receivers, a bed and links built later. They now use test receivers and tones.
- Check 7 expected test stations on a page without `?qa`.
- Checks 8, 10, 17 and 20 needed new pages or exact times.
- The example listener did not exist. It is now `p0060`, and `p0270` scores 0 (population data).
- The broadcast item's shop rule could have added a second radio at each till.
- `src/things/map-icon-set/campus.ts` exports no tills, diner trade or offices.

**Low**
- 23 residents have two tags and one has three, not 24 with two.
- The lowest weekly Canadian share is 53.1%, not 53.2%.
- The revision sweep peaks at 0.205%.
- The lobby gain is 0.4057.

**NEEDS A RUNNING GAME**
- Door strength and gain at the diner while the door opens and shuts.
- Whether the In and Out radio sounds right with `shell`, including upstairs in the tower.
- Whether the lobby glass muffles the radio once registered.
- Jukebox fade timing, and the exit during a tune.
- Whether long clock skips reach the requested time.
- Camera views, and walking to all seven places.
- Frame time, memory and download limits, none of which have been measured.
