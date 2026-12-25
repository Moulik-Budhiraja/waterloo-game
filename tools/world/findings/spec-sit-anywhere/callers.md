# Seat integration audit

This is a source snapshot on 25 December 2026. Each group gives the migration for every matching path, including aliases, test doubles and survey scripts. A file can serve several roles. Some broad selectors also cover unrelated interactions. Keep those unchanged.

## Life owner, its aliases and direct readers

Keep the Life object, its point and return fields and its method signatures. Observe confirmed state. Keep the unhosted compatibility path synchronous. In a hosted replay wait for the matching sit, shift or stand finish before sampling a destination.

Search with `rg -l` using `(?:/|['"])life\.ts|\b(?:life|Life)\??\.(?:seat|candidates|offer|stand|reset|shift|execute|act|step|pose)\b|\bnew Life\(` over the TypeScript, CSS, Python and MJS files in src, tools and tests. Exclude this finding.

- `src/` contains `city-state.ts`, `connections.ts`, `cycles.ts`, `device-services.ts`, `learning.ts`, `main.ts`, `neighbours.ts`, `picnic-view.ts`, `recovery.ts`, `repairs.ts`.
- `src/things/capture-harness/` contains `browser.mjs`.
- `src/things/damage-model/` contains `model.test.mjs`, `world.ts`.
- `src/things/exterior-door-family/` contains `qa.ts`.
- `src/things/food-and-drink-items/` contains `bins.ts`, `live.ts`, `tables.ts`.
- `src/things/held-props-and-grips/` contains `orders.ts`, `pack.ts`, `qa-coverage.ts`, `qa-loads.ts`, `qa.ts`, `thing.ts`.
- `src/things/interaction-arbitration/` contains `live.ts`, `qa.ts`.
- `src/things/jump-and-landing/` contains `qa.ts`.
- `src/things/movement-test-courses/` contains `sites.ts`, `thing.ts`.
- `src/things/physics-and-ragdoll/` contains `falls.test.mjs`, `falls.ts`, `throws.ts`.
- `src/things/player-controller/` contains `ownership.test.mjs`.
- `tests/` contains `activities.test.mjs`, `activity.mjs`, `arts-furniture.test.mjs`, `arts.test.mjs`, `city-wmrc.test.mjs`, `davis-contact.test.mjs`, `ec-three.test.mjs`, `eng-physics.test.mjs`, `eng-south.test.mjs`, `eye-clinic.test.mjs`, `fountain.test.mjs`, `languages.test.mjs`, `lazeez.test.mjs`, `leaf-view.mjs`, `learning-play.mjs`, `mkv-fold.test.mjs`, `needles.test.mjs`, `optometry.test.mjs`, `park-clubs.test.mjs`, `park-cricket.test.mjs`, `park-dogs.test.mjs`, `park-flora.test.mjs`, `park-inn.test.mjs`, `park-island.test.mjs`, `park-lake.test.mjs`, `park-pavilions.test.mjs`, `park-roof-contact.test.mjs`, `park-stadium.test.mjs`, `park-transit.test.mjs`, `park-visitor.test.mjs`, `park.test.mjs`, `play.mjs`, `porter-hand.test.mjs`, `porter.test.mjs`, `shops-nuri.test.mjs`, `shops-seats.test.mjs`, `shops.test.mjs`, `silver-stroke.test.mjs`, `south-campus-tables.test.mjs`, `stations.test.mjs`, `stc.test.mjs`, `terminal.test.mjs`, `west-grebel.test.mjs`, `west-heights.test.mjs`, `west-houses.test.mjs`, `west-lawn.test.mjs`, `west-office.test.mjs`, `west-renison.test.mjs`, `west-village.test.mjs`.
- `tools/survey/` contains `seat-check.mjs`.
- `tools/things/campus-room-registry/` contains `check.mjs`.
- `tools/things/interaction-arbitration/` contains `check.mjs`.
- `tools/things/movement-test-courses/` contains `check.mjs`.
- `tools/things/physics-and-ragdoll/` contains `throws.mjs`.
- `tools/things/player-activity-state/` contains `owners.mjs`.
- `tools/things/sound-asset-pipeline/` contains `migration.mjs`.
- `tools/things/subtitles-and-captions/` contains `inventory.mjs`.
- `tools/world/findings/build-perception/` contains `rail-baseline.mjs`.
- `tools/world/findings/contributor-activity-1/` contains `replay.mjs`.
- `tools/world/findings/contributor-activity-3/` contains `replay.mjs`.
- `tools/world/findings/davis-centre-aisle-contact/` contains `replay.mjs`.
- `tools/world/findings/eit-exit-frame-height/` contains `replay.mjs`.
- `tools/world/findings/porter-self-check-reach/` contains `replay.mjs`.
- `tools/world/findings/spec-checkout-counters-and-tills/` contains `measure.mjs`.
- `tools/world/findings/spec-classroom-kit/` contains `baseline.mjs`.
- `tools/world/findings/spec-drink-coolers-and-freezers/` contains `views.mjs`.
- `tools/world/findings/spec-food-and-drink-items/` contains `audit.mjs`.
- `tools/world/findings/spec-furniture-interactions/` contains `baseline.mjs`.
- `tools/world/findings/spec-menu-boards-and-food-displays/` contains `audit.mjs`, `measure.mjs`.
- `tools/world/findings/spec-pick-up-and-hold/` contains `poses.mjs`.
- `tools/world/findings/spec-restaurant-seating/` contains `audit.mjs`, `measure.mjs`.
- `tools/world/findings/spec-retail-shelving-and-displays/` contains `views.mjs`.
- `tools/world/findings/system-devices-play/` contains `replay.mjs`.

## Seat creation and links

Preserve point creation, occupancy checks, links, room transforms and activation. Bind by object identity and attach local frames alongside them. Leave geometry and data authors untouched.

Search with `rg -l` using `\.seat\(|\.picnic\(|\.aisle\b|\bfoldingSeats\(|\.seat\s*=[^=]|\.seat!==undefined` over the TypeScript, CSS, Python and MJS files in src, tools and tests. Exclude this finding.

- `src/` contains `actions.ts`, `arcade.ts`, `arts-furniture.ts`, `arts-quad.ts`, `biology-hall.ts`, `biology-rostrum.ts`, `bus-interior.ts`, `city-bistro.ts`, `city-court-north.ts`, `city-diner.ts`, `city-gallery-art.ts`, `city-gallery-plaza.ts`, `city-gallery-studio.ts`, `city-icon-food.ts`, `city-icon-service.ts`, `city-icon.ts`, `city-king.ts`, `city-square-rooms.ts`, `city-university-front.ts`, `city-wmrc-bowl.ts`, `city-wmrc-kit.ts`, `city-wmrc-upper.ts`, `coutts-classes.ts`, `dining.ts`, `east.ts`, `eng-atrium.ts`, `eng-classes.ts`, `eng-earth-hall.ts`, `eng-earth-patio.ts`, `eng-enterprise.ts`, `eng-foyer.ts`, `eng-physics-study.ts`, `eng-physics-teach.ts`, `eng-poets-deck.ts`, `eng-pollock-lab.ts`, `eng-pollock-life.ts`, `eng-six.ts`, `eng-south-site.ts`, `eng-south-study.ts`, `eng-study.ts`, `eng-two-classes.ts`, `eng-weef.ts`, `eng-wright-teach.ts`, `environment-commons.ts`, `environment-hall.ts`, `environment-studio.ts`, `eye-clinic-shop.ts`, `eye-clinic.ts`, `fan.ts`, `flexible.ts`, `folding-seats.ts`, `foodrow.ts`, `gathering.ts`, `great-hall.ts`, `health-atrium.ts`, `health-cafe.ts`, `health-commons.ts`, `health-foyer.ts`, `health-furniture.ts`, `health-matthews.ts`, `health-theatres.ts`, `life-court.ts`, `life-dining.ts`, `life-foyer.ts`, `life.ts`, `m3-auditorium.ts`, `main.ts`, `math-theatres.ts`, `math.ts`, `needles-centre.ts`, `needles-senate.ts`, `optometry-theatre.ts`, `park-beaches.ts`, `park-choice.ts`, `park-curling.ts`, `park-flora.ts`, `park-gallery.ts`, `park-gardens.ts`, `park-gym.ts`, `park-inn.ts`, `park-kit.ts`, `park-play.ts`, `park-shelters.ts`, `park-skate.ts`, `park-stadium.ts`, `park-tennis.ts`, `park-terraces.ts`, `park-visitor.ts`, `perimeter-site.ts`, `picnic-view.ts`, `plaza-east-front.ts`, `plaza-patio.ts`, `porter-skin.ts`, `porter.ts`, `psychology-court.ts`, `psychology-teaching.ts`, `quantum-gallery.ts`, `quantum-halls.ts`, `raked.ts`, `room.ts`, `shopgoods.ts`, `shops-arcade.ts`, `shops-east.ts`, `shops-portico.ts`, `site.ts`, `stations.ts`, `stc-foyer.ts`, `streets.ts`, `student-rooms.ts`, `takeout.ts`, `tea.ts`, `teaching.ts`, `terminal.ts`, `theatre.ts`, `transit.ts`, `varsity.ts`, `vietnam.ts`, `west-college.ts`, `west-crafts-store.ts`, `west-furnish.ts`, `west-gardens.ts`, `west-grebel-chapel.ts`, `west-grebel-court.ts`, `west-grebel-dining.ts`, `west-grebel-games.ts`, `west-grebel-library.ts`, `west-grebel-lobby.ts`, `west-grebel-peace.ts`, `west-grebel-res.ts`, `west-grebel-rooms.ts`, `west-grebel-site.ts`, `west-health-site.ts`, `west-heights-foyer.ts`, `west-heights-terrace.ts`, `west-jerome-academic.ts`, `west-jerome-chapel.ts`, `west-jerome-site.ts`, `west-luther-site.ts`, `west-luther-sun.ts`, `west-office-lobby.ts`, `west-renison-atrium.ts`, `west-renison-dining.ts`, `west-renison-library.ts`, `west-united-lecture.ts`, `west-united-site.ts`, `west-v1-commons.ts`.
- `src/things/audio-mix-and-priorities/` contains `index.ts`.
- `src/things/damage-model/` contains `catalogue.ts`, `world.ts`.
- `src/things/interaction-arbitration/` contains `live.ts`, `qa.ts`.
- `src/things/messaging-backend/` contains `index.ts`.
- `src/things/physics-and-ragdoll/` contains `falls.test.mjs`.
- `src/things/player-activity-state/` contains `index.ts`.
- `src/things/player-controller/` contains `ownership.test.mjs`.
- `tests/` contains `activities.test.mjs`, `biology.test.mjs`, `city-gallery.test.mjs`, `city-mkv.test.mjs`, `city-perimeter.test.mjs`, `city-retail.test.mjs`, `city-rev.test.mjs`, `city-wmrc.test.mjs`, `cycle-ride.mjs`, `davis.test.mjs`, `ec-three.test.mjs`, `eng-enterprise.test.mjs`, `eng-panoramas.test.mjs`, `eng-physics.test.mjs`, `eng-south.test.mjs`, `eng-two.test.mjs`, `engineering.test.mjs`, `health.test.mjs`, `lazeez.test.mjs`, `life-centre.test.mjs`, `life-pac.test.mjs`, `park-clubs.test.mjs`, `park-flora.test.mjs`, `park-inn.test.mjs`, `park-transit.test.mjs`, `park-visitor.test.mjs`, `park.test.mjs`, `perimeter.test.mjs`, `play.mjs`, `porter.test.mjs`, `psychology.test.mjs`, `repairs.test.mjs`, `shops-east.test.mjs`, `shops-photos.test.mjs`, `shops.test.mjs`, `stations.test.mjs`, `terminal.test.mjs`, `weather-system.test.mjs`, `west-crafts.test.mjs`, `west-grebel.test.mjs`, `west-health.test.mjs`, `west-houses.test.mjs`, `west-jerome.test.mjs`, `west-renison.test.mjs`, `west-united.test.mjs`, `west-village.test.mjs`.
- `tools/survey/` contains `access-map.mjs`, `classroom-audit.mjs`, `public-use.mjs`, `seat-check.mjs`, `seat-spacing.mjs`.
- `tools/things/audio-mix-and-priorities/` contains `routes.mjs`.
- `tools/things/audio-system/` contains `check.mjs`.
- `tools/things/inventory-and-ownership/` contains `coverage.mjs`.
- `tools/things/weather-system/` contains `integration.mjs`.
- `tools/world/findings/contributor-activity-2/` contains `check.mjs`.
- `tools/world/findings/contributor-details-2/` contains `measure.mjs`.
- `tools/world/findings/spec-furniture-interactions/` contains `census.mjs`.
- `tools/world/findings/spec-pick-up-and-hold/` contains `poses.mjs`.
- `tools/world/findings/spec-restaurant-seating/` contains `audit.mjs`.
- `tools/world/findings/spec-shop-layout-generator/` contains `audit.mjs`.

## Controls, views and replay selectors

Keep labels, prompt selectors, synthetic action and projection. Only replace fixed waits for a completed live seat transition. Keep unrelated action assertions intact.

Search with `rg -l` using `\.changeSeat|#act\b|\bwalk\.action\(|[Ss]it down|[Ss]tand up|interaction\.action\.(sit|stand)\b|chairBack\(` over the TypeScript, CSS, Python and MJS files in src, tools and tests. Exclude this finding.

- `src/` contains `actions.ts`, `bus-interior.ts`, `life.ts`, `lift.ts`, `main.css`, `main.ts`.
- `src/things/interaction-arbitration/` contains `checks.mjs`, `geometry.ts`, `qa.ts`.
- `src/things/localized-text-system/` contains `messages.ts`.
- `src/things/sports-rules/` contains `index.ts`.
- `src/things/subtitles-and-captions/` contains `style.css`.
- `src/things/touch-hud-layout/` contains `style.css`, `thing.ts`.
- `tests/` contains `activities.test.mjs`, `arts-furniture.test.mjs`, `commons.test.mjs`, `contact.mjs`, `ec-three.test.mjs`, `fleet-play.mjs`, `household-play.mjs`, `lazeez.test.mjs`, `learning-play.mjs`, `localized-text-system.test.mjs`, `park.test.mjs`, `pet-replay.mjs`, `play.mjs`, `recovery-play.mjs`, `repairs-play.mjs`, `response-play.mjs`, `route13-play.mjs`, `shifts-play.mjs`, `shops-nuri.test.mjs`, `touch-hud-layout.test.mjs`.
- `tools/things/audio-mix-and-priorities/` contains `routes.mjs`.
- `tools/things/campus-room-registry/` contains `check.mjs`.
- `tools/things/crafting-system/` contains `check.mjs`.
- `tools/things/door-handling/` contains `check.mjs`.
- `tools/things/exterior-door-family/` contains `check.mjs`.
- `tools/things/food-and-drink-items/` contains `game.mjs`, `survey.mjs`.
- `tools/things/held-props-and-grips/` contains `counter.mjs`, `impact.mjs`.
- `tools/things/hud-core-readouts/` contains `check.mjs`.
- `tools/things/interaction-arbitration/` contains `check.mjs`.
- `tools/things/localized-text-system/` contains `live.mjs`.
- `tools/things/reputation-and-gossip/` contains `check.mjs`.
- `tools/things/sports-rules/` contains `check.mjs`.
- `tools/things/subtitles-and-captions/` contains `fixture.mjs`.
- `tools/things/touch-hud-layout/` contains `check.mjs`.
- `tools/things/ui-framework/` contains `check.mjs`.
- `tools/things/uw-course-timetable/` contains `check.mjs`.
- `tools/things/voice-pipeline/` contains `city.mjs`.
- `tools/world/findings/contributor-activity-0/` contains `replay.mjs`.
- `tools/world/findings/contributor-activity-2/` contains `replay.mjs`.
- `tools/world/findings/fix-routines-service-build-integration-1/` contains `replay.mjs`.
- `tools/world/findings/fix-system-rail-shift-play-1/` contains `esm-proof.mjs`.
- `tools/world/findings/spec-audio-mix-and-priorities/` contains `replay.mjs`.
- `tools/world/findings/spec-building-access-and-locks/` contains `replay.mjs`.
- `tools/world/findings/spec-checkout-counters-and-tills/` contains `audit.mjs`, `measure.mjs`.
- `tools/world/findings/spec-drink-coolers-and-freezers/` contains `audit.mjs`, `views.mjs`.
- `tools/world/findings/spec-food-and-drink-items/` contains `probe.mjs`.
- `tools/world/findings/spec-held-item-use/` contains `probe.mjs`.
- `tools/world/findings/spec-held-props-and-grips/` contains `probe.mjs`.
- `tools/world/findings/spec-localized-text-system/` contains `replay.mjs`.
- `tools/world/findings/spec-melee-punching/` contains `probe.mjs`.
- `tools/world/findings/spec-menu-boards-and-food-displays/` contains `measure.mjs`.
- `tools/world/findings/spec-restaurant-seating/` contains `audit.mjs`, `measure.mjs`.
- `tools/world/findings/spec-retail-shelving-and-displays/` contains `audit.mjs`, `views.mjs`.
- `tools/world/findings/spec-touch-hud-layout/` contains `replay.mjs`.
- `tools/world/findings/spec-ui-framework/` contains `replay.mjs`.
- `tools/world/findings/system-devices-play/` contains `replay.mjs`.
- `tools/world/findings/system-events-play/` contains `replay.mjs`.
- `tools/world/findings/system-supply-play/` contains `replay.mjs`.
