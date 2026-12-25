The checker passed ("Spec ready: 7 milestones"). The draft is **9,992 words**, with all 25 acceptance checks and 7 milestones kept. I edited only `design\specs\moses-springer-community-centre.md`. Everything was traced in code; nothing was run.

Proof paths are under `src\` unless noted.

**Serious**
- The register cannot hold dated phases, so this item now owns them: `things\landmark-register\history.ts`, `operations.ts`
- Residents and desk talk need `crowd.guests` and `offerDesk`, which are not built: `crowd.ts`, `connections.ts`
- No police respond here, so fines now depend on nearby standing witnesses: `response.ts`, `connections.ts`
- Parts have 100 condition points and a hit carries at most 200; the break values were impossible: `things\damage-model\parts.ts`
- One setup error stops every feature: `things\feature-modules\index.ts`
- The site is outside the playable boundary and ground heights: `geo.ts`, `height.ts`, `physics.ts`
- Hall and lobby checks ran while the building was locked, and check 24 used a July hall. They now use a booked hour (the draft's own hours).

**Medium**
- Slide method, 9.61 m/s limit, ride ending and occupancy: `city-wmrc-slide.ts`, `life.ts`
- Payment uses the installed `economy`; `money-and-wallet` does not exist: `things\economy`
- Thunder is the `storm` value: `things\environment-state`
- Snow clearing does not exist: `things\surface-weather-layer\service.ts`
- Interior loading is synchronous, with no retry: `interiors.ts`
- Door and wall sound loss is 9 and 12 dB, not 20: `things\audio-system\geometry.ts`
- Register build and test files: `tools\things\landmark-register\city.mjs`, `city.test.mjs`

**Low**
- Rink sizes come from `city-wmrc-arena.ts`; `rink.ts` is another building
- The sign owner list and fixtures need rows: `things\sign-face-generator\owners.ts`, `fixtures.ts`
- Features are discovered automatically, so no `main.ts` registration: `things\feature-modules`
- Removed claims about room temperatures, `construction-sites` and an existing `references.json`; none exist

**NEEDS A RUNNING GAME**
- Whether trees, banks or cars block the camera views
- Whether outlines are recognisable at 22:00 in rain
- Frame times, draws and memory on Ralph and the phone
- Whether reduced detail stays within 1 of 255
- Slide exit speeds on the traced paths
- How a 9 dB door sounds
- Whether people appear or disappear in view
- How much of `main.ts` the inspection page can reuse
