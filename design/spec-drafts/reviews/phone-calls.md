**Checker passed ("Spec ready: 4 milestones"). 9,994 words.** The corrected spec is `design\specs\phone-calls.md`. Everything was traced in code; no check was run in the game. Code paths below are under `src\` unless noted.

**Serious**
- Reusing messaging's whole `occupied` test sent everyone to voicemail, because `admit` already holds the line: `things/messaging-backend/index.ts`.
- Call timers used the game clock, which stops in fixed-time mode: `things/game-clock/live.ts`.
- Resident-call handles in the shared map would drop with the player's signal: `things/phone-network-and-numbers/routing.ts`.
- Business callback grants are refused today: `things/phone-network-and-numbers/network.ts`.
- Skipped calls could not commit outcomes at an old minute: `things/relationships/index.ts`.
- Check 12 used Nora and Bea, who stand 1.26 m apart; it now uses Maya and Nora: `neighbours.ts`.

**Medium**
- Same-place calls were ignored; connected calls fall from 2,405 to 1,120: `public\assets\population.json`.
- The ear pose used the handset's frame as a hand target: `things/held-props-and-grips/families.ts`, `gestures.ts`.
- Perception range, glass and speech losses were wrong: `things/perception/senses.ts`.
- Captions had no owner when a voice take is missing: `things/voice-pipeline/index.ts`.
- Event serials must be saved, since relationship receipts outlive a reload: `things/phone-network-and-numbers/routing.ts`.
- Test setup now fixes `/conditions` as well as `Date.now`: `tools\things\phone-network-and-numbers\check.mjs`.

**Low**
- `/break/i` also matches "breakfast": `things/messaging-backend/index.ts`.
- Missing test, tool and dependency names were added, and repeated wording trimmed.

I recomputed the main draws. The day totals, including the 1,120 above, come from the earlier agent's script output, which I did not rerun.

**NEEDS A RUNNING GAME**
- Ear pose, handset fit and nod, and whether the pick-up reads at 5.63 m.
- Framing and obstruction in every player and wide view.
- Frame time, plan time, and `social.apply` cost on a full save.
- Live-schedule call counts.
- Tone, hold and caption feel.

Separately, someone must count one outgoing GTA V call from video before milestone 1.
