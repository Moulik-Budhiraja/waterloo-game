The checker passes (`Spec ready: 7 milestones`) at 9,987 words. All 29 checks remain. I traced everything in code or computed it in node; nothing was run in the game. I did not rerun the split of 128 counters with a line path and 43 without.

Spec: `design\specs\queues-and-waiting.md`. Proof paths below are relative to `src`.

**Serious**
- `plan` moves nobody, and guidance is deleted after arrival. Joining and holding a place are rewritten (`things/navigation/thing.ts`, `things/messaging-backend/travel.ts`).
- Residents do not avoid the player; only the player is pushed back. Check 11's spot moved (`crowd.ts`).
- People ahead of a cutter could never see the cut. The probe now uses a turned pose (`things/perception`).
- The crosswalk already has a gate, so a second one throws. The test signal and checks 16 and 20 are rewritten (`things/navigation/index.ts`, `things/junction-control-and-signal-timing/adapters.ts`).
- Bus boarding and lift cars do not exist. Checks 18 and 19 now use test controls (`buses.ts`, `lift.ts`).
- One setup error stops every feature. Error handling is rewritten (`things/feature-modules`).
- Shoplifting shares the purchase function, so it is now excluded from cuts (`connections.ts`).

**Medium**
- No opening hours were found in `src`. I chose 07:00 to 23:00 as a fallback, and check 28 uses 03:00.
- Voice needs a route entry first (`things/voice-pipeline/consumers.ts`).
- Gossip carries only the station shove story.
- `walk.queues` and its controls do not exist yet; milestones now deliver them (`main.ts`).
- Checks 23, 28 and 29 could not be set up as written: snow temperature, time skip and cost measurement.
- Check 18's player had only 0.06 m of clearance and was moved.
- `stats()` lacked the reservation and guidance counts that check 24 reads.

**Low**
- Corrected facts on sleeves, mittens, child bodies and umbrellas (`tools/models.py` for sleeves).
- Corrected shelter slots, controlled junctions (25), crossing rows (447), outdoor food points and missing ATM use points.
- Path search time is now marked as not measured.

**NEEDS A RUNNING GAME**
- Whether props missing from the collision data block any camera.
- Whether the hand reaches the shoulder at 0.83 m, and phones clear faces and sleeves.
- How gestures look over the walk pose.
- Path search time, and update cost on Ralph.
- Whether moving and talking beside a line feels unforced.
