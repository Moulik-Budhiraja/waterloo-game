The checker passes. `design\specs\building-access-hours.md` is 9,995 words, with 6 milestones and 21 checks. No check was run, only traced in code and data.

**Serious**
- Arts Lecture Hall's north slide ignores the access policy, and its lock would also block exits. Milestone 1 now fixes this (`door-handling/telescope.ts`).
- Policy dates came from a clock that ignores test pins and previews (`door-handling/district.ts`).
- "Bind owners when present" would throw, and a setup error stops the map (`feature-modules`).
- `life.watcard` is only a model, so a saved card status was added (`src/life.ts`).
- Lazaridis, Bricker and Science Research have no layout doors. The physical Laurier test moved to Fred Nichols (`campus.json` layouts).
- Reactions relied on leaders seeing behind them; they now use hearing. Desk sight needs enough light, and door glass blocks it (`perception/senses.ts`).
- Check 12 used a door with no navigation gate; it moved to edge 18 (`door-handling/world.ts`).

**Medium**
- TC, HH, V1, CMH and Fred Nichols doors are manual, so checks use E (`src/buildings.ts`).
- Existing "Locked" notice would compete with the new message (`door-handling/world.ts`).
- The 3.20 s closing starts 0.72 m past the door (`door-handling/operator.ts`).
- Existing hours in `landmark-register` were missed.
- Village 1 already has a desk patron (`src/west-furnish.ts`).
- Resident records name no university (`resident-model/index.ts`).
- Room types did not match the registry, and no release exists (`campus-room-registry/release.json`).
- Gossip cannot carry unauthorised entry (gossip act list).
- SLC's two holiday doors are unidentified (`campus-building-registry/placements`).

**Low**
- Entrances: 441 on buildings (256 with a portal, 185 without) and 51 outdoors, not 256 + 236 (same registry).
- The 0.08 rad twitch is not on these doors (`exterior-door-family/mechanism.ts`).
- Handover order, schedule ID rules, desk timing (10.10 s) and door floor heights were added.
- Prose was condensed for length, including the profile-count table and residence list.

**NEEDS A RUNNING GAME**
- Computed poses, ground heights and wide camera views.
- Whether the 3.40 s walks clear the slide after its change.
- Light level at the Village 1 desk, and a clear view from it.
- Whether a follower can pass behind a leader through a manual pair.
- Real cost of decisions, clock schedules and rendering.
- How the message, hold and desk timings feel.
