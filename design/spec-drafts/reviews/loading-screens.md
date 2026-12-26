`design/specs/loading-screens.md` is corrected in place. The spec checker passes ("Spec ready: 4 milestones") at 9,978 words, with all 22 checks, 4 milestones and hooks kept. Errors were traced in code and small calculations; no game was run.

**Serious**
- A failed edge blocks every direction, so Escape could not leave the player free. The card now has Go back (`src/things/world-streaming/ground.ts`).
- Check 17's walk along z = 70 hits patio tables near x = 24. It now uses z = 64 (`src/site.ts`).
- Area errors keep only text, with no cause, so causes now match on the message (`src/things/world-streaming/index.ts`).
- "Opening campus" and 82% never paint. The spec adds one yield and a 2.5 s limit (`src/main.ts`).
- `restart()` does nothing while features run, so check 22 stops them first (`src/things/feature-modules/index.ts`).
- `?shift=1` alone starts at Arts Quad, so check 7 now supplies saved records (`src/terminal-plan.ts`, `src/custody.ts`).
- Pins and the recovery ride load twice, so the cover's area job is split (`src/main.ts`).

**Medium**
- Retry must send one request, and the strip must clear on arrival (`ground.ts`).
- Failed ground pictures are retried every 0.13 s and draw no ground (`src/terrain.ts`).
- The card doesn't pause play, and is refused while other panels are open (`src/things/ui-framework/panels.ts`).
- `trace` reports setups starting, not finishing (`feature-modules/index.ts`).
- Page margins were wrong (`src/main.css`).
- `#loading` would announce every change (`index.html`).
- Reduced-motion trips don't wait for `travel()` (`tests/play.mjs`).
- Photos need 40 capture cases and conversion from PNG (`tools/things/capture-harness/schema.mjs`).
- The test date setup replaced too little (`tools/things/world-streaming/check.mjs`).

**Low**
- Number keys travel at once (`src/main.ts`).
- The French captions button reads ST (`src/things/localized-text-system/messages.ts`).
- `tests/startup.mjs` is only a helper (`tests/startup.test.mjs`).
- About 110 tools and tests use the loading elements, not 75 (search of `tests/` and `tools/`).
- Contrast figures were recalculated from the spec's own colours.

**NEEDS A RUNNING GAME**
- Bar evenness at 50 Mbps, and how long the final arrival visibly freezes.
- Ready time with the added yield.
- Whether each photo pose is clear and recognisable.
- The exact stop at the edge with people present, and how Go back feels.
- Strip, card and cover layout on small pages and in French at 200%.
- When covers appear, and the cost of `waits.frame`.
- How plain ground looks where a picture failed.
