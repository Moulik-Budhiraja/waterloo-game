The checker passed ("Spec ready: 6 milestones") at 9,993 words. All 25 checks, 6 milestones, edge cases and hooks remain. Everything was traced in code or recomputed in throwaway scripts; nothing was run in the game.

**SERIOUS**
- The bank's counter and machines read "CIBC", so its ad was untrue. Laurel's spots are now held; 93 rows can air, not 97 (`src/student-rooms.ts`).
- Finished ads cannot go through the voice port: wrong owner, double captions, one receiver (`voice-pipeline/library.ts`, `consumers.ts`).
- Unapproved masters under `public` would break the build. Approving one ad is not enough while five old recordings are pending (`sound-asset-pipeline/pack.mjs`, `approval.mjs`).
- Each 4 s chunk is its own file, measured alone: 1,280 files and 1,120 listening records, not 160 files.
- Captions cannot be passed through `update` (`subtitles-and-captions/session.ts`).
- The broadcast spec has no "catalogue update" or shared contributions, and its milestone 5 must come first. These are now listed as required changes (`radio-broadcast-system.md`).

**MEDIUM**
- A refused save record is protected, so a replacement never persists (`save-state/store.ts`).
- Phone batches must be replayed in order (`phone-network-and-numbers/network.ts`). The directory has no search or call button; Dale is on page 6 of 39 (`thing.ts`).
- `registerSchedule` mishandles clock-change hours (`game-clock`).
- Checks 2, 11, 12, 13, 21, 22 and 24 could not pass or be set up as written. All are rewritten.
- Rotation rules needed to reproduce the numbers were missing (my script).
- Spots had no field for English meanings (`subtitles-and-captions/band.ts`).

**LOW**
- One in-language spot plays 13 times on the 25-hour day, not 12 (my script).
- The map-edge figures were wrong, and none of the nine proposed buildings is on the map (`campus.json`).
- Only one bank branch is in code, not two (`banking-and-cards/campus.ts`).
- Shop names: 125 different, not 126 (`campus.json`).
- The message belongs in `localized-text-system/messages.ts`.

To fit the limit I shortened some reference, art direction and out-of-scope wording.

**NEEDS A RUNNING GAME**
- Whether the ads and pauses sound right, and are intelligible through the shut door.
- Whether each 4 s chunk of real recordings meets the loudness rule.
- How two-line captions look.
- Poses B-in, B-far and S, and the SUV drive in check 23.
- Every performance limit; all are chosen, not measured.
- That a reload keeps the ad day and the 15 listings.

The spec is `design/specs/radio-ads.md`.
