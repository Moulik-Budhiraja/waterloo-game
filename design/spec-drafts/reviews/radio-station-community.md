**Checker:** passed ("Spec ready: 7 milestones"). **Word count:** 9,975. I edited only `design/specs/radio-station-community.md`. I re-ran the hour plan, link and notice rules in a script, outside the game. The song orders I ran, all links, notices, hashes and totals matched the draft.

**Serious**
- Dated notices sent players to events nothing in `src` shows. Each series now waits for a `stage` call (`events-calendar/index.ts`).
- `bindHost` could never succeed, because hosts lacked a casting-table key (`voice-pipeline/cast.ts`).
- The music pipeline and calendar fallbacks were impossible: `ctx.get` refuses unlisted IDs, and one failed start stops everything (`feature-modules/index.ts`).
- The manifest is compiled into the main script, so the library would add about 18 MB. Loudness is also tested on every 4 s chunk (`sound-asset-pipeline`).
- Test fixtures vanished on reload, and catalogue changes would have waited an hour (`radio-broadcast-system.md`).
- A served `clock` replaces the test date (`weather.ts`).

**Medium**
- A refused save is protected, not dropped (`save-state`).
- The draft did not say when readiness and notices are fixed. The stream asks for an hour early (`radio-broadcast-system.md`).
- Captions show English first, then the original (`subtitles-and-captions/layout.ts`). New segments need a fresh `attach` (`session.ts`).
- `languageKey` maps only `English` (`cast.ts`).
- Clock `subscribe` fires every tick (`game-clock`).
- Storm cancellations are decided on the day (`events-calendar`).
- Inventory tools need rules for this library's texts and files (`subtitles-and-captions/inventory.mjs`).
- Goodbyes promised to name the next host, but one clip precedes several programmes.
- `soon` notices cannot name a weekday: the market moves to Wednesday 23 December (`catalogue.ts`).
- Check 2 compared live pictures. It now uses the capture harness.
- Check 29's 0.225 gain holds only while parked.

**Low**
- No release store exists (`tools/publish.mjs`).
- The broadcast hour has six steps, not seven.
- The sample script stated a price, against its own rule.
- `campus.ts` has none of the requested trades.
- Checks 11 and 15 needed earlier page loads.

No check can be set up today, because `radio-broadcast-system` has no code. The spec now says which of its milestones each group needs.

**NEEDS A RUNNING GAME**
- Update and plan times in the frame loop.
- Gapless programme changes, and what is heard at B-in, B-far, S and the kitchen.
- Whether two capture runs of one build match.
- Whether test computers have an Ethiopic font.
- Build, copy and disk cost of 1.7 GB, and Ogg decoding in Safari.
- Voice, accent and song-likeness reviews by listeners.
