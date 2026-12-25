The checker passed ("Spec ready: 6 milestones"). The draft is 9,978 words, with all 24 checks and 6 milestones kept. Everything was traced in code; nothing was run or seen. The survey, web and aerial figures were not re-read.

**Serious**
- Today's Albert lane centres put car bodies up to 0.42 m inside the new concrete. The lanes and yellow line now move with the curbs. (`campus.json` `drives`, `src/road-contact.ts`)
- Residents stroll in Albert's bike lanes. (`src/paths.ts`)
- Concrete is not solid to balls or ragdolls, and a low barrier would block walkers. Pieces now register as static bodies. (`physics-and-ragdoll/world.ts`, `player-controller/sweep.ts`)
- Route 13 moves only 23 m in the terminal, so it cannot produce the lane states. (`src/buses.ts`)
- A failed setup or page load stops every feature or the whole area. The fallback and `requires` rules are rewritten. (`feature-modules/index.ts`, `world-streaming/index.ts`)
- The capture adapter interface was invented, and the harness cannot hold traffic, time frames or tolerate a failed request. (`capture-harness/thing.ts`)
- The map rebuild needs source files that are not in the repository. (`tools/map.mjs`)

**Medium**
- University Avenue's "raised track" is asphalt with no walking rise. (`tools/streets-cycle.mjs`, `src/streets.ts`)
- One Albert wide view showed only stations 155 to 235. There are now four.
- Detail levels switch by pixels, and mixed batches fall back to full detail. (`level-of-detail/index.ts`)
- The two existing cycles follow fixed routes. (`src/cycle-paths.ts`)
- Features have no traffic field, and nothing calls `occupy` yet. (`navigation/thing.ts`)
- Rules added for unknown IDs, stale batches and slow listeners.
- The winter check now uses the installed fixture. (`environment-state/thing.ts`)

**Low**
- The player stops 0.337 m from a post's axis. (`player-controller/cast.ts`)
- There is no rubber or reflective material. (`material-library/catalog.ts`)
- The shared-track stop is 2673. (`tools/streets-cycle.mjs`)
- Collector, road and arterial call names corrected from their specs. More callers and tests listed.

**NEEDS A RUNNING GAME**
- Whether anything blocks the seven chase views or the wide views.
- Baseline frame time, draw calls and triangles at North.
- Whether the 40 m and 120 m model changes stay invisible.
- Ball, ragdoll and car behaviour on the new colliders.
- How 0.10 m of snow looks over paint and concrete.
- Whether the three separator types look different at 60 m.
- Page crossings at 14 m/s without pop-in or long frames.

The yellow line's true position needs a measurement from the aerial. The draft uses a chosen midway rule until then.
