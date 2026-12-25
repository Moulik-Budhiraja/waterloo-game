The checker passed ("Spec ready: 6 milestones"), and the spec is 9,985 words. I edited only `design/specs/crossover-signs-and-beacons.md`.

**Serious**
- The rainbow and brick crossings have stop lines (`public/assets/campus.json`) and, on the City's 2026 aerial, stop bars, so both are rejected.
- Hagey is six crossings, plus six of eight at the second roundabout. The total is 18 crossings and 38 posts.
- None of the needed sign faces is published (`sign-face-generator/catalogue.json`). Milestone 1 now exports them.
- Each plate draws separately (`sign-face-generator/index.ts`), so I recomputed the draw and triangle limits.
- A `setup` error or an unbuilt `requires` entry stops the whole game (`feature-modules/index.ts`).
- The press contract was wrong: there is no default reach, and `begin` must return `'pending'` (`interaction-arbitration/index.ts`).
- Residents never wait at curbs (`src/crowd.ts`). I added a hold hook and check 22.

**Medium**
- "Press" plates already exist. I reused their 1.20 m reach and 0.30/0.48 s timings (`exterior-door-family/contact.ts`).
- Beacon light needs the owner gate and a stated range and cone (`night-light-rendering/photometry.ts`).
- Traffic comes through `navigationTraffic`, and drivers react one frame late (`navigation/thing.ts`, `main.ts`).
- `walk.crossoverQA` needs a getter in `main.ts`.
- A utility pole hides the west Albert post from check 5's camera and partly from lane 30 (`campus.json`). I added new views and moved check 16.
- `reduced()` is not built.
- Checks 3 and 11 had poor setups. Night checks now use `when` (`capture-harness/schema.mjs`).

**Low**
- Never swap the Ra-4t size, and Wc-20 is yellow (both compiled in Node).
- Albert is 8.747 m long, and later times follow from that.
- Driver speed ratio must be pinned (`src/traffic.ts`).
- 0.73 m is a chosen value, not shared.
- Audio takes gain, not decibels (`audio-system/index.ts`).
- `coverage` moved to milestone 1.

I could not recheck the 429 and 175 OpenStreetMap node counts. They remain the author's figures.

**NEEDS A RUNNING GAME**
- Stopping and restart times with the physics solver (5.02 s in the traffic module alone)
- Whether the player's body hides the button, and whether the hand reaches it
- Real triangle counts once Blender exports the faces
- Draw calls, processor time and memory
- Detail-level pixel comparison
- Beacon, X and lamp brightness by day and night
- Click loudness, once a recording exists
- Page unload, late faces and reload
- How the resident hold looks
