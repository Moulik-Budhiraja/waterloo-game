The checker passed: 9,981 words, 7 milestones and all 29 checks kept. Everything was traced in code only. Nothing was run, and no place was seen.

**Serious**
- Framing an arm leaves the held item behind, because items follow the `Grips` target (`held-props-and-grips/orders.ts`, `gestures.ts`).
- Framing ran after the body was sampled. It now runs before `finishPose`, and the lens is composed after it (`main.ts`).
- `drive` is a cricket stroke and `swing` a bat or racket stroke; both were misfiled (`gestures.ts`).
- `HeldUse` does not exist, nor does `settings(ui).register` (`map-settings.ts`).
- One failed `setup` stops every feature, and errors in the lens step need their own catch (`feature-modules/index.ts`).
- Check 5 stopped short of the library door, and check 17 expected it to open. Both now use figures from the `third-person-camera` spec.
- The harness freezes the clock and swallows mouse movement (`capture-harness/browser.mjs`).
- Strikes only hit `crowd.selected` (`connections.ts`).
- All `firstPersonQA` fixtures are now marked as unbuilt.

**Medium**
- Four more reflecting passes need the whole student (`eng-court.ts`, `park-water.ts`, `motors.ts`).
- `pageView` treats mode 2 as mode 1 (`people.ts`).
- Reach starts at the feet, not the lens (`interaction-arbitration/index.ts`).
- `viewCast` can be absent outdoors (`physics.ts`).
- There is no chosen shoulder or stepped zoom today (`camera.ts`).
- The facing and backward-step fallbacks were wrong (`drive.ts`, `step.ts`).
- Corrupt saves ignore later writes (`save-state/store.ts`).
- Bus duty can miss blocking V (`shift.ts`).
- Existing automatic camera turns were missed (`life.ts`).

**Low**
- Hearing does not move to the lens (`sound.ts`).
- The eye socket sits 0.055 m below the pupils (`optical-frames.ts`).
- A sip is lost only at 1.48 s (`life.ts`).
- The level-of-detail switch covers only registered assets (`level-of-detail/index.ts`).
- The time budgets are now labelled as never measured, and the game has no graphics timer.

**NEEDS A RUNNING GAME**
- Whether framed arms, cups and sleeves look right and stay clear of the lens.
- Whether the door stop and handle reach match in first person.
- Whether a punch lands on a resident 0.7 m ahead.
- Whether the head stays whole in shadows and every reflection. Three.js is not installed here.
- Whether the views at F, L and C are clear.
- Processor and graphics time, including the third-person baseline.
- The GTA V blend time, which needs video footage.
