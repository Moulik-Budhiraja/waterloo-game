# Direct crowd and terrace references

I searched the shared source on 20 December 2026. The following 70 files match the named entry points. This is a direct reference inventory. It does not measure occupancy.

    rg -l 'crowd\.selected|people\.selected|\.detailResidents|\.separateContacts|\bterraceActivity\(|\bcrowd\.tick\(|\bcrowd\.find\(' src tests tools --glob '*.ts' --glob '*.mjs' | sort

## Live and capture readers

Keep all public methods, actor references, slot timing and identity aliases. Feed adopted poses at the existing selection boundary. Preserve the independent perception path and level-of-detail overflow.

- [src/connections.ts](../../../../src/connections.ts)
- [src/crowd.ts](../../../../src/crowd.ts)
- [src/device-services.ts](../../../../src/device-services.ts)
- [src/life.ts](../../../../src/life.ts)
- [src/main.ts](../../../../src/main.ts)
- [src/pet-walk.ts](../../../../src/pet-walk.ts)
- [src/recovery.ts](../../../../src/recovery.ts)
- [src/repairs.ts](../../../../src/repairs.ts)
- [src/satchels.ts](../../../../src/satchels.ts)
- [src/shift.ts](../../../../src/shift.ts)
- [src/study-terrace.ts](../../../../src/study-terrace.ts)
- [src/things/capture-harness/browser.mjs](../../../../src/things/capture-harness/browser.mjs)
- [src/things/held-props-and-grips/legacy.ts](../../../../src/things/held-props-and-grips/legacy.ts)
- [src/things/held-props-and-grips/qa-coverage.ts](../../../../src/things/held-props-and-grips/qa-coverage.ts)
- [src/things/held-props-and-grips/qa-loads.ts](../../../../src/things/held-props-and-grips/qa-loads.ts)
- [src/things/held-props-and-grips/qa.ts](../../../../src/things/held-props-and-grips/qa.ts)
- [src/things/interaction-arbitration/qa.ts](../../../../src/things/interaction-arbitration/qa.ts)
- [src/things/inventory-and-ownership/live.ts](../../../../src/things/inventory-and-ownership/live.ts)
- [src/things/level-of-detail/residents.ts](../../../../src/things/level-of-detail/residents.ts)
- [src/things/level-of-detail/street.ts](../../../../src/things/level-of-detail/street.ts)
- [src/things/messaging-backend/thing.ts](../../../../src/things/messaging-backend/thing.ts)
- [src/things/messaging-backend/travel.ts](../../../../src/things/messaging-backend/travel.ts)
- [src/things/navigation/thing.ts](../../../../src/things/navigation/thing.ts)
- [src/things/perception/actions.ts](../../../../src/things/perception/actions.ts)
- [src/things/perception/population.ts](../../../../src/things/perception/population.ts)
- [src/things/sign-face-generator/qa.ts](../../../../src/things/sign-face-generator/qa.ts)
- [src/trail-host.ts](../../../../src/trail-host.ts)

## Regression callers

Retain the same fixtures, controls, body lookup, assertions and standalone unbound behaviour.

- [tests/activities.test.mjs](../../../../tests/activities.test.mjs)
- [tests/activity.mjs](../../../../tests/activity.mjs)
- [tests/city-life.test.mjs](../../../../tests/city-life.test.mjs)
- [tests/contact.mjs](../../../../tests/contact.mjs)
- [tests/dog-walk.test.mjs](../../../../tests/dog-walk.test.mjs)
- [tests/driver-interrupt-play.mjs](../../../../tests/driver-interrupt-play.mjs)
- [tests/driver-return-play.mjs](../../../../tests/driver-return-play.mjs)
- [tests/household-play.mjs](../../../../tests/household-play.mjs)
- [tests/play.mjs](../../../../tests/play.mjs)
- [tests/recovery-play.mjs](../../../../tests/recovery-play.mjs)
- [tests/repairs-play.mjs](../../../../tests/repairs-play.mjs)
- [tests/return-view.mjs](../../../../tests/return-view.mjs)
- [tests/study-terrace.test.mjs](../../../../tests/study-terrace.test.mjs)

## Verification and replay

Retain the same routes, entry points, selectors and captured actor fields. Keep controlled actor overrides ahead of ambient proposals.

- [tools/things/held-props-and-grips/check.mjs](../../../../tools/things/held-props-and-grips/check.mjs)
- [tools/things/held-props-and-grips/impact.mjs](../../../../tools/things/held-props-and-grips/impact.mjs)
- [tools/things/junction-control-and-signal-timing/cases.mjs](../../../../tools/things/junction-control-and-signal-timing/cases.mjs)
- [tools/things/junction-control-and-signal-timing/frames.mjs](../../../../tools/things/junction-control-and-signal-timing/frames.mjs)
- [tools/things/level-of-detail/pair.mjs](../../../../tools/things/level-of-detail/pair.mjs)
- [tools/things/messaging-backend/check.mjs](../../../../tools/things/messaging-backend/check.mjs)
- [tools/things/navigation/check.mjs](../../../../tools/things/navigation/check.mjs)
- [tools/things/navigation/city.mjs](../../../../tools/things/navigation/city.mjs)
- [tools/things/navigation/interiors.mjs](../../../../tools/things/navigation/interiors.mjs)
- [tools/things/offscreen-city-simulation/traffic.mjs](../../../../tools/things/offscreen-city-simulation/traffic.mjs)
- [tools/things/perception/coverage.mjs](../../../../tools/things/perception/coverage.mjs)
- [tools/things/performance-budget/pairs.mjs](../../../../tools/things/performance-budget/pairs.mjs)
- [tools/things/phone-network-and-numbers/check.mjs](../../../../tools/things/phone-network-and-numbers/check.mjs)
- [tools/things/relationships/check.mjs](../../../../tools/things/relationships/check.mjs)
- [tools/things/resident-model/check.mjs](../../../../tools/things/resident-model/check.mjs)
- [tools/things/world-streaming/check.mjs](../../../../tools/things/world-streaming/check.mjs)
- [tools/things/world-streaming/transfers.mjs](../../../../tools/things/world-streaming/transfers.mjs)
- [tools/world/findings/contributor-activity-0/replay.mjs](../../../../tools/world/findings/contributor-activity-0/replay.mjs)
- [tools/world/findings/contributor-activity-3/replay.mjs](../../../../tools/world/findings/contributor-activity-3/replay.mjs)
- [tools/world/findings/fix-system-bus-shift-play-1/replay.mjs](../../../../tools/world/findings/fix-system-bus-shift-play-1/replay.mjs)
- [tools/world/findings/fix-system-rail-shift-play-1/esm-proof.mjs](../../../../tools/world/findings/fix-system-rail-shift-play-1/esm-proof.mjs)
- [tools/world/findings/spec-ambient-population-density/observe.mjs](../../../../tools/world/findings/spec-ambient-population-density/observe.mjs)
- [tools/world/findings/spec-held-item-use/probe.mjs](../../../../tools/world/findings/spec-held-item-use/probe.mjs)
- [tools/world/findings/spec-held-props-and-grips/probe.mjs](../../../../tools/world/findings/spec-held-props-and-grips/probe.mjs)
- [tools/world/findings/spec-messaging-backend/baseline.mjs](../../../../tools/world/findings/spec-messaging-backend/baseline.mjs)
- [tools/world/findings/spec-phone-in-hand/replay.mjs](../../../../tools/world/findings/spec-phone-in-hand/replay.mjs)
- [tools/world/findings/spec-pick-up-and-hold/poses.mjs](../../../../tools/world/findings/spec-pick-up-and-hold/poses.mjs)
- [tools/world/findings/spec-voice-pipeline/replay.mjs](../../../../tools/world/findings/spec-voice-pipeline/replay.mjs)
- [tools/world/findings/system-devices-play/replay.mjs](../../../../tools/world/findings/system-devices-play/replay.mjs)
- [tools/world/findings/system-supply-play/replay.mjs](../../../../tools/world/findings/system-supply-play/replay.mjs)
