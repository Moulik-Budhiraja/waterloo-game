The checker passes on `design\specs\ion-line-operations.md`, with 9,991 words. All 19 acceptance checks and five milestones remain. I traced code only and ran none of the checks.

**Serious**
- Dated trains end 360 m past Laurier and never request Caroline or Bauer. The spec now requires the `trainBridge` change (`ion.ts`, junction `trains.ts`).
- The "old Shift keeps running" fallback after failed setup was impossible, because a setup error stops every feature (`feature-modules/index.ts`).
- Trains do not see the player's parked car, buses, motorcycles or cyclists today; milestone 4 adds them (`main.ts`).
- The invented injury rule is replaced by the existing `impactDose` and `vehicleHit`. A 35 km/h hit is 79, not 50 (`damage-model/body.ts`, `encounters.ts`).
- Off-map trains cannot use `registerOperator`, which takes road services only (`offscreen-city-simulation/types.ts`).
- Harness `when` cannot hold seconds. `walk.ionQA` now defines its clock control, and the spec says it does not exist yet (`capture-harness/schema.mjs`, `game-clock/thing.ts`).

**Medium**
- The clock already refuses time skips aboard a train (`game-clock/live.ts`).
- Junction requests repeat every frame, not every 2 s (junction `trains.ts`, `rail.ts`).
- 196 trips must not be registered as clock schedules (`game-clock/index.ts`).
- Unloading affects track pages, not `Track` (`world-streaming/rail.ts`).
- The one-frame stop is in `Run.step`, and `moving-platform-riding` depends on it (`ion.ts`).
- Crowd riders and headlight slots are fixed at startup (`crowd.ts`, `transit.ts`).
- The daylight-saving check covered hours with no trains (GTFS feed).
- Missing callers and tests were added, along with interim behaviour between milestones and rules for slow listeners and unknown kinds. Performance limits are now marked unmeasured.

**Low**
- Bell call is `sound.engine.ring` (`sound.ts`).
- Trains hide beyond 288 m (`transit.ts`).
- Transit Plaza was missing from the gated roads (`rail-line.ts`).
- The curve radius method is now stated; the tightest curve is 30.6 m, 16.1 km/h (`rail-line.ts`).

**NEEDS A RUNNING GAME**
- Whether both player views are clear. I checked campus building outlines and trees only, not props, walls or station parts.
- Operator time, frame time, memory and draw calls, including the baseline.
- Whether four live trains with riders load and look correct.
- Whether traffic stops and clears as check 10 expects.
- Whether a train hit gives exactly one injury and one fall, without a second hit from physics.
- Whether the pushed car stays within the 0.2 m overlap limit.
- How the slower arms, bell and graded braking look and sound.
