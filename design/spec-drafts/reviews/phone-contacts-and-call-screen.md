The checker passes ("Spec ready: 4 milestones") and the spec is 9,967 words. All 14 checks, 4 milestones and every hook remain. Everything was traced in code, and no check was run. I trimmed some prose and arithmetic to stay under the limit.

**Serious**
- The harness pins the game clock, so the timed-call checks could never ring. The fixture now unpins it (`src/things/game-clock/live.ts`, `src/things/capture-harness/browser.mjs`).
- The framework hides HUD cards and stops keys while a panel is open. Added a defined `live` option (`src/things/ui-framework/thing.ts`).
- The employer check used phase `working`, which reverts to `booked` away from the till (`src/shifts.ts`).
- The harness cannot type the search words or survive a reload, and wide views contain no HTML (`tools/things/capture-harness/schema.mjs`, `run.mjs`).
- Victims had to be "present", which only means drawn now (`src/things/resident-model/index.ts`).

**Medium**
- Every business reads as open, because nothing registers opening records. Caller-ID contacts could never become full contacts (`src/things/phone-network-and-numbers/network.ts`).
- This item cannot call `prepare` or `speak`. A failed reroute can end a spoken turn, and a suspended turn does not resume (`src/things/voice-pipeline/consumers.ts`, `index.ts`).
- Tones cannot be stopped with `tone` (`src/sound.ts`).
- Portraits ignored the crowd's own model choice (`src/crowd.ts`).
- Keypad digits would press panel buttons (`src/things/ui-framework/thing.ts`).
- The friend stage is rarely reached today (`src/things/relationships/index.ts`).

**Low**
- B and V are already used in bus duty (`src/shift.ts`).
- There are only three named stops, and the Arts Quad stop is a seat, not the quoted point (`src/connections.ts`).
- Contacts are not limited to the 2,493 town residents (`src/things/phone-network-and-numbers/thing.ts`).
- Only assaults and collisions name a victim (`src/connections.ts`).

**NEEDS A RUNNING GAME**
- Whether a second finger's tap registers while the stick is held.
- Real card height and fit at 320 × 480, at text scale 2 and beside an open panel.
- Portrait likeness, colour and draw time.
- Distance from pose Q to the actual Arts Quad stop.
- How the ringtone, ringing tone and key tones sound.
- Idle update time and save size.
- Feel of the chosen values: call rates, 250 ms touch guard and line timing.

The only file I edited is `design/specs/phone-contacts-and-call-screen.md`.
