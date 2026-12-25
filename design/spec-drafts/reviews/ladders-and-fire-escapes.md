`design\specs\ladders-and-fire-escapes.md` is corrected. The checker passed ("Spec ready: 6 milestones") at 9,968 words. Everything was traced in code and data; nothing was run.

**Serious**
- Standing on the plaza roof would load the shop below: `src/interiors.ts`.
- Snap updates drop a climber or roof player to ground, so roof tests need placement in `ready()`: `src/main.ts`, `movement-test-courses/sites.ts`.
- Mantle cannot climb the 0.774 m roof step; no live grip exists: `src/physics.ts`, `jump-and-landing/flight.ts`.
- Exact player position is not saved; the spec now has its own climber record: `src/main.ts`.
- `lfe:` IDs and "unresolved" rows are invalid: `placement-data/decode.ts`.
- Decks overlapping walls are refused; the camera ignores registered bodies: `physics-and-ragdoll`, `src/physics.ts`.
- Scaffold 2's openings put the climber inside the building's barrier: `src/construction.ts`, `src/davis-plan.ts`.
- Setup errors stop every feature: `feature-modules/index.ts`.

**Medium**
- The 2.273 m fall gives a crouch, not a hard landing: `jump-and-landing/landing.ts`.
- E works only when looking at the ladder: `interaction-arbitration`.
- Held climbers would count as airborne: `player-activity-state/thing.ts`.
- Walls break by whole segment; no roof parts exist: `damage-model`.
- Witness limits added; nothing reacts to climbers: `perception/senses.ts`.
- Footsteps ignore the supporting surface: `src/sound.ts`.
- No general evacuation exists: `src/repairs.ts`.
- Door strips and other wall tops were missed: `src/physics.ts`.

**Low**
- Check 1's camera cut off the ladder; checks 5, 8 and 11 claimed parts out of view (camera arithmetic).
- Ticks are 60 per second, not 120: `capture-harness`.
- Temperature needs a fixture: `environment-state/thing.ts`.
- Galvanized, painted and aluminum finishes do not exist yet: `material-library/catalog.ts`.
- Site-by-site drawing needs 73 draws against the limit of 40; performance limits are now marked unmeasured (spec's own table).

**NEEDS A RUNNING GAME**
- Whether the player fits the gap to scaffold 1 (about 0.60 m for a 0.58 m body), and can walk to scaffold 2.
- Whether scaffold 2's climber visibly touches the blue cladding.
- Camera behaviour inside cages, under decks and at parapets.
- Mounting, leaving and stair walking on registered bodies, including snagging.
- What each recording view actually shows.
- Frame cost, memory, and the 25 m and 90 m detail distances.
