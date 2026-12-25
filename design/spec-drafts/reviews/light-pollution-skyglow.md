The skyglow spec is corrected in place, and the checker passes ("Spec ready: 4 milestones"). It is 8,443 words with all 20 checks and 4 milestones kept. Everything was traced in code; nothing was run in the game.

File: `design\specs\light-pollution-skyglow.md`. Proof paths below are relative to the project folder.

**Serious**
- A clouds spec exists, and clouds takes glow through `registerGlow`: `design/specs/clouds.md`.
- Windows and reflections read the sky map directly, so they would have missed the glow: `src/buildings.ts`, `src/graphics.ts`.
- Table building stopped during travel or freeze. It now runs from the sky draw: `src/main.ts`, `src/things/sky-and-atmosphere/thing.ts`.
- Required services cannot be absent, and one setup error stops the game: `src/things/feature-modules/index.ts`.
- City cover used the cloud mask's strength, and overcast cover was not exactly 1: `src/horizon.ts`.
- Kitchener is not loaded, so check 17 was impossible. It now uses the clouds route: `src/main.ts`.

**Medium**
- Lying snow outlasts the city depth value: `src/things/surface-weather-layer/winter.ts`.
- Lamp records hold no designed output, and nothing cuts power yet: `src/things/night-light-rendering/`.
- The fill hook would not republish glow changes: `src/things/time-of-day-lighting/index.ts`.
- The sky layer option leaked glow into `segment()`: `src/things/sky-and-atmosphere/service.ts`.
- Fogged ground would stay dark against the glow: `src/things/sky-and-atmosphere/surface.ts`.
- The legacy dome washed out horizon glow: `src/horizon.ts`.
- The cloud-base fade reached flight height; it is now 40 m: `design/specs/clouds.md`.
- Test dates need harness `when`: `src/things/capture-harness/browser.mjs`. The straight-up view needs a free camera: `src/camera.ts`.
- Time limits are now labelled chosen and unmeasured, with a baseline required first.

**Low**
- Field of view is 56°, not 55°: `src/camera.ts`.
- Check 18's range is 18.10 to 20.28: recomputed with `queue\runs\skyglow-trace.cjs`.
- Dusk gate values were added: `src/weather.ts`.
- Test controls are now marked as new.

**NEEDS A RUNNING GAME**
- Frame, slice and reflection-refresh costs.
- Whether 0.4 s blends and dusk start-up look smooth.
- Cloud detail, star thinning and banding under the glow.
- Exposure and bloom response, including lit windows against snowy cloud.
- The fog seam with one mean colour.
- What buildings hide in the near and wide views, and where the mirror patch fits.
- Whether the 1000 m Ring Road run is unobstructed.
