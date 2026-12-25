`design/specs/pet-items.md` is corrected. The checker passed ("Spec ready: 5 milestones") and the file is 9,972 words by `wc -w`. All 18 checks, five milestones and every hook remain. I only traced code and ran small Node scripts.

**Serious**
- Leads can never hang on a hook today; `care()` moves them back (`inventory-and-ownership/providers.ts`).
- 998 of 1,000 households have no home recorded, so checks 14 and Coverage need the unbuilt `building-occupancy-registry` (`population.json`).
- The player's body hid most of the crate, litter box and tank from T, N and W. I re-aimed T and N and added poses H and X (`src/camera.ts`, RSH walls).
- Fixed harness cameras always use 56°, so W and E are rewritten (`capture-harness/browser.mjs`).
- The harness stops on reloads and failed requests, so checks 13, 17 and 18 use their own page (`capture-harness/run.mjs`).
- Setting a time pins the clock; it never reaches 22:00 (`game-clock/live.ts`).
- A downward light cannot reach the wall above the hood, and a solid enclosing it blocks it (`night-light-rendering/photometry.ts`, `perception/scene.ts`).
- Saves without an `accepts` guard are rejected (`feature-modules/storage.ts`).

**Medium**
- The player walks at 1.93 m/s, not 1.28, so the bowl slides 171 mm (`player-controller/drive.ts`).
- Nothing keeps an early E press (`interaction-arbitration/index.ts`).
- Punching out a pane already cuts the puncher; saved parts must keep their registration (`damage-model/model.ts`, `parts.ts`).
- Witness range, light and gossip limits are now stated (`perception/senses.ts`).
- The generator has no `subscribe`, and quality is per piece. Check 15 cited the wrong rule (`room-furnishing-generator.md`).
- Detail switches by pixels, and mixed batches return to full (`level-of-detail/index.ts`).

**Low**
- Texture memory is 12.58 MB with mipmaps.
- Round bed S has a 2,000-triangle limit (`asset-pipeline/index.ts`).
- Check 17's home does not fit the corner.
- Outdoor dogs were missed (`src/dog-walk.ts`, `park-dogs.ts`).
- I shortened prose to stay under the limit.

**NEEDS A RUNNING GAME**
- Whether T, N, H, X, W and E look as calculated.
- Whether `BatchedMesh` works in this renderer.
- Whether the tank light visibly lights RSH walls, and by how much.
- RSH's indoor light reading for witnesses.
- Pixel limits for reduced models.
- Frame time, draw calls and memory.
- Whether the door, bowl and draining times, and the sounds, feel right.

---
Added by the worker, from the first (drafting) subagent's reply: the web search budget was used up, so these were not sourced: crate widths, heights and masses; aquarium glass thickness, light levels and most tank dimensions; Kitchener's limits on pets other than dogs; University of Waterloo residence pet rules; how many homes keep each small pet; footage of a crate or cage door, or a bursting tank.
