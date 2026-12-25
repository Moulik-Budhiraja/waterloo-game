**Checker:** passed (`Spec ready: 7 milestones`). **Words:** 9,964, down from the start's room by trimming prose. All 30 checks, 7 milestones and every hook remain. I ran no check in the game.

**Serious**
- Feature fallbacks were impossible: `ctx.get` throws for unlisted services, and a setup error stops every feature (`feature-modules/index.ts`).
- Calendar hooks were wrong: `bind` rows have no ID, `list` skips sessions outside open hours, and refusals sent after a receipt are ignored. Check 17 could not pass (`events-calendar/index.ts`, `operations.ts`).
- The player steps 0.20 m, not 0.31, and cannot walk under a 1.10 m deck (`player-controller/support.ts`, `cast.ts`). Step counts, slab text and check 7 changed.
- Outdoor decks have no height hook for residents, so `platformAt` was added (`physics.ts`).
- In a harness take the game clock stands still and audio never starts (`capture-harness/browser.mjs`). The check setup was rewritten.
- One `patch` per frame would re-index every fixed city light, and `motion` is private (`night-light-rendering/index.ts`).
- One-shot music is lost for good when silent, so songs must loop (`audio-system/index.ts`).

**Medium**
- An unknown voice consumer throws (`voice-pipeline/consumers.ts`), and `crowd` is refused on music (`audio-mix-and-priorities/policy.ts`).
- The parcel rule would have hidden Hilltop (`places.ts`). 38 sessions are now placeable and 66 wait.
- Waterloo Park's 36 nights and the university's one had no position. I chose both.
- Storms close all 104 stage sessions for good (`catalogue.ts`).
- The asset loader has no compressed-texture or instancing support (`asset-pipeline/index.ts`).
- Calendar crew are labels without bodies.

**Low**
- Hilltop deck is 2.588 m, not 2.583. The "trunk" is a picnic table, so the desk returns to the middle line.
- The slab stands 0.35–0.44 m off the barn, and a path runs under one end.
- Sunset on 9 August is 20:34 (`weather.ts`).
- K is grass, not paving.
- A bar microphone and a picnic band already exist (`shops-east.ts`, `picnic.ts`).
- Fixed cameras now use angles.

**NEEDS A RUNNING GAME**
- Update cost, draw calls and memory, including the new light `move` path.
- Whether a pushed pole speaker tips rather than slides.
- Whether the player climbs the slab and steps smoothly on `static` bodies.
- Whether far detail levels, truss flicker and beams match by eye.
- How a festival sounds at distance and through walls.
- Whether the chosen university spot and the slab beside the barn look right.

The only file changed is `design/specs/stage-and-event-rigs.md`.
