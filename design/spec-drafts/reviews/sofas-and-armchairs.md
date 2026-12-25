The checker passed ("Spec ready: 6 milestones") and the spec is 9,984 words. I only traced the code; no check was run. I shortened some prose to fit the limit. All 19 checks and 6 milestones remain.

**Serious**
- Three draws for all loaded rooms is now three per visible room, since rooms have their own lights, materials and visibility (`src/room.ts`).
- Old box sofas are merged into the room mesh, so they now need a separate fallback mesh (`src/west-furnish.ts`, `src/west-grebel-res.ts`).
- An error in `setup` stops the whole game, so model loading must catch its errors (`src/main.ts`).
- Existing seats already have damage parts and saved records. Old keys stay and new seats are appended (`damage-model/catalogue.ts`, `world.ts`).
- Steady fire reports point (0,0,0) and a new incident each second, so burns needed new placement and merge rules (`damage-model/model.ts`).
- A seated player who aims gets no offer, so Milestone 4 adds the recliner lever (`src/life.ts`).
- Seated residents are fixed figures, so Milestone 3 adds a test resident (`src/crowd.ts`).
- Test setup now uses harness `when`, `seed`, gates and 56-degree cameras. The failed-load check runs outside the harness (`capture-harness/browser.mjs`).

**Medium**
- One bad mark no longer blocks saving (`feature-modules/storage.ts`).
- Inventory has no value field or team lift, and its journal growth is unmeasured (`inventory-and-ownership/graph.ts`, `index.ts`).
- Seat shifting needs `left` and `right` links (`src/room.ts`).
- Patron order must stay fixed, because it sets resident IDs (`src/crowd.ts`).
- Indoor pieces need exposure 0, and finishes must be released (`material-library/world.ts`, `index.ts`).
- Nine files with their own box seating are now listed as unchanged. The Renison blanket and foyer cushions need refitting (`src/west-renison-link.ts`, `src/eng-foyer.ts`).
- The furnishing generator, enterable homes and food stain record have no code, so the text and checks 17 and 18 now say so (`src/things`).

**Low**
- Corrected the test list (`tests/`), run-time sofa names (`src/campus.ts` and five others) and Grebel level 4 (`src/west-grebel-res.ts`).
- Added missing lying limits and a stature source (`src/people.ts` has none).
- The Grebel couch now has its own expected values in check 10 (`src/west-grebel-res.ts`).

**NEEDS A RUNNING GAME**
- How many furnished rooms are visible at once
- Frame time, draws and memory on the named laptop and phone
- Inventory journal growth and load time
- Total placed pieces and the seat census
- Whether views of lounge G are clear, and whether models, wear and stains look right
- Whether automatic detail matches full detail within 1 of 255
- Whether lying, recliner and futon poses avoid clipping

The spec is at `design\specs\sofas-and-armchairs.md`.
