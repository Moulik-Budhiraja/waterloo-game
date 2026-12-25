The spec checker passes ("Spec ready: 5 milestones") at 9,981 words. All 14 checks and 5 milestones remain. I edited only `design\specs\tickets-and-venue-entry.md`. Everything was traced in code; no check was run.

Proof paths are under `src\`; `things\` means `src\things\`.

**Serious**
- The Icefield gate was at a glass screen people can walk around. It moved to the angled wall; a second, open way in is now listed (`icefield.ts`, `room.ts`).
- Warrior Field has two gates, not one (`grounds.ts`). A bench blocked the test walk (`field.ts`).
- The calendar would have sold tickets on previews. Payment now follows the reservation (`things\events-calendar\attendance.ts`, `operations.ts`).
- Residents have no money accounts (`things\economy\thing.ts`).
- Held advance prices failed after midnight (`things\economy\prices.ts`).
- Delivered paper tickets could block their own refund (`things\economy\`).
- No gate worker exists; milestone 1 adds one (`crowd.ts`).
- Staff could not see crossings at the stated detail and range (`things\perception\`).

**Medium**
- The card reach works only at PAC desks and is not exported (`things\door-handling\card.ts`).
- The WatCard is only a 3D model (`main.ts`).
- The backpack cannot be taken off (`things\inventory-and-ownership\city.ts`).
- Nothing identifies Waterloo students (`things\uw-course-timetable\commitments.ts`).
- One setup error stops every feature (`things\feature-modules\index.ts`).
- Favours also change relationship scores (`things\relationships\`).
- Twelve checks (all but 7 and 13) had setups that could not work or were incomplete; they were rewritten.

**Low**
- Alcohol is already marked in the food catalogue (`things\food-and-drink-items\catalogue.ts`).
- `list` omits cancelled events (`things\events-calendar\index.ts`).
- Two required features were missing from the dependency list (`things\feature-modules\index.ts`).
- The gate tone is now the door reader's own (`things\door-handling\`).
- The speed limit is now labelled chosen and not timed.

**NEEDS A RUNNING GAME**
- Light at the Icefield gate, and whether staff can read print there
- Both test poses and wide views, including the hanging sign
- Whether the added worker appears, stays put and can be talked to
- Clear walking routes through both arena openings and between the benches
- The feel of the chosen action times
- Save size after a full Rangers session
- Read time and drawing cost
