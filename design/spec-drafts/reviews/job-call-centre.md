**Checker:** passed (`Spec ready: 6 milestones`). **Word count:** 9,991. All 25 checks and 6 milestones remain. Everything was traced in code only.

Paths are under the project folder. The spec is `design\specs\job-call-centre.md`.

**SERIOUS**
- **Captions:** no recordings ship, so `speak` shows no caption. The item now draws its own (`src\things\voice-pipeline\index.ts`).
- **Speakers:** the player cannot be a voice speaker, and invented callers need service settings (`src\things\resident-model\index.ts`).
- **Overhearing:** voices never reach perception, so the item must emit the sound. Furniture blocks it as a wall (`src\things\perception\senses.ts`, `scene.ts`).
- **Saving:** one bad site made the whole record refused and blocked later saves (`src\things\save-state\store.ts`).
- **Workstation:** the UI has no `layout` or `key`, and the page did not fit (`src\things\ui-framework\index.ts`).
- **Startup errors:** one stops every feature, so check 23 was rewritten (`src\things\feature-modules\index.ts`).
- **Impossible checks:** 10 treated spoken mistakes as undoable; 24 required different meshes to match.

**MEDIUM**
- Test stage, time and pose vanish on reload (`tools\things\capture-harness\browser.mjs` or `src\things\capture-harness\browser.mjs`, `src\things\game-clock\live.ts`).
- The headset would trail by a frame (`src\main.ts`).
- Adding a voice consumer breaks a fixed-count test (`tools\things\voice-pipeline\city.mjs`).
- The public number has no listing or queue (`design\specs\phone-calls.md`).
- Unbuilt services were described as existing; they now use test adapters.
- No code shows whether residents are customers, asleep or on the phone, so callers are invented.
- Several changed files were unlisted, and milestone 2 lacked content its checks need.

**LOW**
- The simulated day is 2,380 calls, 7 abandoned and 83% on time.
- Board numbers are now 160 mm high, with a closer camera.
- Headsets are counted from `snapshot()`, being about 4 pixels high in the wide view.
- Check 25 takes a baseline first, and its limits are labelled chosen.
- Gossip is limited to the station shove story.

**NEEDS A RUNNING GAME**
- Headset fit on every head and hair shape, and whether the frame lag is gone.
- Clear chair approach, desk and camera views once the office exists.
- Readability of the small phone layout, monitor and board.
- Frame time, draw calls and triangles against the chosen limits.
- Whether the reduced headset passes the pixel rule without a visible step.
- How repeated `city.notify` captions look.

Separately, line timing still needs a frame count from On Hold footage.
