# Shadow integration inventory

I searched TypeScript and JavaScript in src, tests and tools on 19 December 2026. The lists include standalone tools and prior evidence replays. Keep the existing walk API, renderer, scene and camera identities for every general capture caller. No file moves or save migrations are required.

## Scene and material flags

Keep the source flags and shared material instances available. Use a separate physical caster list for the bound pass. Rebuild program keys for bound shaders and chain the original material callbacks. The asset pipeline and cycle checks still see the authored flags.

- `src/arts-furniture.ts`
- `src/arts-steps.ts`
- `src/bike-cage.ts`
- `src/campus-lamps.ts`
- `src/city-wmrc-puck.ts`
- `src/coutts-steps.ts`
- `src/cycle-parking.ts`
- `src/cycles.ts`
- `src/door-surround.ts`
- `src/edge-stones.ts`
- `src/eng-ping.ts`
- `src/fleet-world.ts`
- `src/furniture.ts`
- `src/graphics.ts`
- `src/grass.ts`
- `src/lazeez-food.ts`
- `src/main.ts`
- `src/mesh.ts`
- `src/motors.ts`
- `src/neighbours.ts`
- `src/park-canine.ts`
- `src/park-cricket.ts`
- `src/park-curling.ts`
- `src/park-dogs.ts`
- `src/park-fence.ts`
- `src/park-games.ts`
- `src/park-planting.ts`
- `src/patio-posts.ts`
- `src/people.ts`
- `src/porcellino.ts`
- `src/response-view.ts`
- `src/satchels.ts`
- `src/shelter.ts`
- `src/shift.ts`
- `src/terminal-models.ts`
- `src/terrain.ts`
- `src/things/feature-modules/domtar/index.ts`
- `src/things/feature-modules/porter/index.ts`
- `src/trail.ts`
- `src/trees.ts`
- `src/waste-stations.ts`
- `src/west-flags.ts`
- `src/west-lawn-game.ts`
- `src/west-pool.ts`
- `src/yard-life.ts`
- `tests/cycle-contact.mjs`
- `tools/things/asset-pipeline/matched.mjs`
- `tools/world/findings/spec-academic-corridor-kit/baseline.mjs`

## Light, canopy and aerial consumers

Keep standalone construction, paint, grid, layer and group visibility. The three contributor-shade replay scripts read a packed near depth texture, matrix and bias. Supply those on walk.sun.shadow in loopback diagnostic mode using the same active near casters. Update that diagnostic on each explicit walk.render, including after visibility overrides. Preserve its RGBA packing and cost it separately from player mode. The physical visibility service is authoritative for new measurements.

- `src/aerial.ts`
- `src/atmosphere.ts`
- `src/main.ts`
- `src/motors.ts`
- `src/shelter.ts`
- `src/things/world-streaming/local.ts`
- `src/trees.ts`
- `tests/aerial-trees.test.mjs`
- `tests/conditions.mjs`
- `tests/hazel-trees.test.mjs`
- `tests/leaf-view.mjs`
- `tests/tatham-fork.test.mjs`
- `tests/tree-survey.mjs`
- `tools/city-driveways.mjs`
- `tools/city-laser-check.mjs`
- `tools/things/world-streaming/check.mjs`
- `tools/world/findings/contributor-shade-0/check.mjs`
- `tools/world/findings/contributor-shade-1/measure.mjs`
- `tools/world/findings/contributor-shade-1/replay.mjs`
- `tools/world/findings/contributor-shade-2/measure.mjs`
- `tools/world/findings/contributor-shade-2/replay.mjs`
- `tools/world/findings/contributor-shade-3/measure.mjs`
- `tools/world/findings/contributor-shade-3/replay.mjs`
- `tools/world/findings/coutts-landing-profile/profile.mjs`
- `tools/world/findings/spec-environment-state/audit.mjs`
- `tools/world/findings/spec-environment-state/measure.mjs`
- `tools/world/findings/weather-tree-clearance/sweep.mjs`
- `tools/world/findings/west-garage-verge-evidence/cover.mjs`
- `tools/world/findings/west-garage-verge-evidence/overlay.mjs`

## Time and diagnostic state

Preserve clock and environment overrides, readouts, weather storage, sky uniforms, directional vehicle reflections and all existing solar tests. Derive shadows from those inputs without writing them.

- `src/atmosphere.ts`
- `src/graphics.ts`
- `src/horizon.ts`
- `src/light-rail.ts`
- `src/lunar.ts`
- `src/main.ts`
- `src/park-planting.ts`
- `src/park-water.ts`
- `src/things/capture-harness/browser.mjs`
- `src/things/environment-state/service.ts`
- `src/vapour.ts`
- `src/weather.ts`
- `tests/conditions.mjs`
- `tests/environment-state.test.mjs`
- `tests/fleet-play.mjs`
- `tests/game-clock.test.mjs`
- `tests/park-lake.test.mjs`
- `tests/weather.test.mjs`
- `tests/yard-life.test.mjs`
- `tools/things/audio-system/check.mjs`
- `tools/things/events-calendar/check.mjs`
- `tools/things/feature-modules/check.mjs`
- `tools/things/game-clock/check.mjs`
- `tools/things/inventory-and-ownership/check.mjs`
- `tools/things/landmark-register/check.mjs`
- `tools/things/phone-network-and-numbers/check.mjs`
- `tools/things/placement-data/check.mjs`
- `tools/things/player-activity-state/check.mjs`
- `tools/things/relationships/check.mjs`
- `tools/things/resident-model/check.mjs`
- `tools/things/save-state/check.mjs`
- `tools/things/ui-framework/check.mjs`
- `tools/things/world-streaming/check.mjs`
- `tools/world/findings/contributor-shade-0/check.mjs`
- `tools/world/findings/spec-audio-system/replay.mjs`
- `tools/world/findings/spec-banking-and-cards/baseline.mjs`
- `tools/world/findings/spec-building-classification/view.mjs`
- `tools/world/findings/spec-building-occupancy-registry/audit.mjs`
- `tools/world/findings/spec-business-hours-and-staffing/audit.mjs`
- `tools/world/findings/spec-campus-building-registry/view.mjs`
- `tools/world/findings/spec-commercial-unit-tenancy/audit.mjs`
- `tools/world/findings/spec-crafting-system/baseline.mjs`
- `tools/world/findings/spec-economy/baseline.mjs`
- `tools/world/findings/spec-employers-and-workplaces/audit.mjs`
- `tools/world/findings/spec-environment-state/audit.mjs`
- `tools/world/findings/spec-events-calendar/setup.mjs`
- `tools/world/findings/spec-furniture-interactions/baseline.mjs`
- `tools/world/findings/spec-game-clock/replay.mjs`
- `tools/world/findings/spec-interior-layout-generator/baseline.mjs`
- `tools/world/findings/spec-job-catalogue/baseline.mjs`
- `tools/world/findings/spec-kitchener-heritage-districts/views.mjs`
- `tools/world/findings/spec-landmark-register/view.mjs`
- `tools/world/findings/spec-messaging-backend/baseline.mjs`
- `tools/world/findings/spec-offscreen-city-simulation/replay.mjs`
- `tools/world/findings/spec-performance-budget/probe.mjs`
- `tools/world/findings/spec-residential-window-family/view.mjs`
- `tools/world/findings/spec-room-furnishing-generator/baseline.mjs`
- `tools/world/findings/spec-room-plates/baseline.mjs`
- `tools/world/findings/spec-shop-merchandise-generator/probe.mjs`
- `tools/world/findings/spec-shop-stock-and-assortment/baseline.mjs`
- `tools/world/findings/spec-sun-moon-ephemeris/audit.mjs`
- `tools/world/findings/spec-sun-moon-ephemeris/replay.mjs`
- `tools/world/findings/spec-ui-framework/replay.mjs`
- `tools/world/findings/spec-uw-course-timetable/replay.mjs`
- `tools/world/findings/spec-work-shifts-and-pay/replay.mjs`
- `tools/world/findings/spec-work-task-kit/replay.mjs`
- `tools/world/findings/system-events-play/replay.mjs`
- `tools/world/findings/weather-tree-clearance/sweep.mjs`

## Flight and camera replays

Keep travel arguments, completion, flying class, mist, camera poses, rail pins and ready barriers. Keep the unbound survey assertion for painted circles. Add a bound test showing zero old fills and the same active tree IDs.

- `src/main.ts`
- `src/site.ts`
- `src/things/ui-framework/thing.ts`
- `tests/aerial-trees.test.mjs`
- `tests/play.mjs`
- `tools/things/player-activity-state/owners.mjs`
- `tools/world/findings/spec-sun-shadows/setup.mjs`

## Build and placement

Keep map generation, surveyed crown fits, city aerial brightness checks, asset URLs and the feature catalogue. The new service consumes the current data. Rebuild through the existing bundle and streaming pack, then invalidate image proofs with any changed input.

- `tests/coleridge-verge.test.mjs`
- `tests/household-play.mjs`
- `tests/pet-replay.mjs`
- `tests/verges.test.mjs`
- `tests/world-view-build.test.mjs`
- `tools/build.mjs`
- `tools/canopy.mjs`
- `tools/city-shadows.mjs`
- `tools/city-verify.mjs`
- `tools/map.mjs`
- `tools/things/asset-pipeline/court.mjs`
- `tools/things/capture-harness/run.mjs`
- `tools/things/environment-state/check.mjs`
- `tools/things/feature-modules/catalog.mjs`
- `tools/things/feature-modules/check.mjs`
- `tools/things/game-clock/check.mjs`
- `tools/things/interaction-arbitration/check.mjs`
- `tools/things/inventory-and-ownership/check.mjs`
- `tools/things/perception/check.mjs`
- `tools/things/performance-budget/session.mjs`
- `tools/things/phone-network-and-numbers/check.mjs`
- `tools/things/placement-data/check.mjs`
- `tools/things/player-activity-state/check.mjs`
- `tools/things/relationships/check.mjs`
- `tools/things/resident-model/check.mjs`
- `tools/things/world-streaming/check.mjs`
- `tools/world/band.mjs`
- `tools/world/findings/contributor-activity-1/replay.mjs`
- `tools/world/findings/coutts-landing-profile/profile.mjs`
- `tools/world/findings/davis-centre-aisle-contact/replay.mjs`
- `tools/world/findings/eit-exit-frame-height/view.mjs`
- `tools/world/findings/engineering-ground-mask-evidence/replay.mjs`
- `tools/world/findings/fix-release-expanded-city-approaches-1/apply.mjs`
- `tools/world/findings/retained-run-asset-sharing/rebuild.mjs`
- `tools/world/findings/spec-environment-state/measure.mjs`
- `tools/world/findings/spec-sun-moon-ephemeris/audit.mjs`
- `tools/world/findings/spec-sun-moon-ephemeris/replay.mjs`
- `tools/world/findings/spec-sun-shadows/setup.mjs`
- `tools/world/findings/weather-tree-clearance/frames.mjs`
- `tools/world/findings/weather-tree-clearance/view-build.mjs`
- `tools/world/findings/worker-view-asset-copies/measure.mjs`
- `tools/world/verges.mjs`
- `tools/world/views.mjs`

## Lifetimes

Keep the renderer and Atmosphere construction in main, the cached Aerial object, its canvas texture and per-flight layer disposal, the Woods row map and instance capacities, Terrain.pending and generation guards, the roof target, motor reflection guard, Lens targets and LightPool references. A camera change bypasses the 0.133 second world refresh and dirty flag for shadow selection alone. Restore autoUpdate, enabled and target state even if a nested pass throws. Dispose only owned overrides on host cleanup. Save-state, city, household, resident and weather keys keep their existing owners. No old shadow cache survives a change of generation.
