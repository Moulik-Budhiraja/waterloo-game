The checker passed ("Spec ready: 5 milestones") on `design\specs\room-and-building-finder.md`. It has 9,976 words and still has 23 checks. Everything was traced in code; nothing was run.

**Serious**
- The full map and waypoint services were treated as installed, and the marker fallback doesn't work: `src/hud.ts`.
- The open map pauses play and room loading, and closes conversations: `src/main.ts`.
- Escape, as well as M, closes the map before the text field sees it: `src/things/ui-framework/map.ts`, `thing.ts`.
- Navigation can't use MC's three floor 2 doors, including the one in the main example: `src/things/navigation/rooms.ts`, `src/west-openings.ts`.
- PSE and E5 keep one floor live, so routes across floors need recorded data: `src/interiors.ts`.
- No resident has a class; those checks now use an unsaved fixture: `src/things/uw-course-timetable/release.ts`.
- The index missed 16 rooms the game draws. Totals are now 110 rooms, 91 with doors: `src/math-teaching.ts`, `davis-halls.ts`, `stc-halls.ts`, `coutts-halls.ts`.
- Waypoints arrive 8 m away and then clear, which would have ended indoor guidance: `waypoints-and-gps-route.md`.
- A failed setup stops every feature: feature host.

**Medium**
- Step-free status is unrecorded in every readable entrance row, and door steps can pass a step-free search: building registry data, `rooms.ts`.
- Two entrance records share one threshold, so check 6 uses the ID: registry data.
- The DC 1350 position was wrong: `src/things/room-plates/inventory.ts`.
- The harness time format and typing steps were invalid: `tools/things/capture-harness/schema.mjs`.
- Direction replies are text only: `src/connections.ts`.
- The player's existing class was missed: `src/learning.ts`.
- `set` never refuses because of a job: `waypoints-and-gps-route.md`.

**Low**
- MC 4030 suggestions, the EV3 example, the MC 4020 centre and a yaw: `assembly.json`, `math-teaching.ts`.
- Other users of the directions text: `fr-CA-pending.json`, `replay.mjs`.
- An arrival sound that doesn't exist: `waypoints-and-gps-route.md`.
- Speed and size limits are now labelled chosen, not measured.

**NEEDS A RUNNING GAME**
- Which MC entrance and staircase win from the Arts Quad.
- Whether MC or PSE has a linked route without steps.
- Whether the standing points in checks 9, 10 and 16 are clear, and the camera view in check 17.
- Field, card and pin layout on desktop, phone and in French.
- Whether the speaker's turn reads as pointing the way.
- Real answer times, frame cost and index size.
