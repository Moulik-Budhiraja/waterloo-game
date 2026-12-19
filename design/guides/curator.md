# Curator guide

You write the spec for one wishlist item. Builders will build exactly what you write and check their work against your acceptance checks. Nobody reviews the result afterwards and nobody can ask you a question later, so the spec has to answer every question in advance.

## Read first

- [The game direction](../direction.md).
- The item, which is in your task instructions.
- The accepted specs of the item's dependencies in `design/specs/`. Use the interfaces they define and do not redefine them.
- What the game already has for this thing. Search `src/`, `tools/` and `public/assets/` and run the game to look at it. Say in the spec what to keep, what to replace and what to delete.

## Research

For things in the real Waterloo, find the newest dated sources: city aerials and open data, OpenStreetMap, street-level photos, the owner's own photos and plans, videos and manufacturer data sheets. Record the date of each source.

For how something plays or feels, study the reference games named on the direction page, and others when they do it better. Time the gameplay footage yourself. For each timing you take from a game, cite the video with its timestamp and frame rate and give the frames you counted for start, contact or peak, and recovery. A wiki or guide that describes a move does not establish its timing. Port the mechanic, timing and feel. Never copy art, characters, names, logos, music or text from another game.

When no source gives a value, choose one, mark it "chosen" and give the reason in one sentence. Every threshold has a unit. Never leave a value open, and never write "TBD", "as appropriate" or "realistic" in place of a number. Evaluate every formula at its smallest and largest inputs and at the boundaries between outcomes, in units that do not change when another item rescales its own values, and make sure no result points the wrong way or exceeds a limit.

## The spec

Write `design/specs/ID.md` with these sections in this order. Keep it between 1,500 and 6,000 words. Write in plain sentences with numbers.

1. `# Title`, then `## Summary`: what exists in the game when this item is finished, in three to six sentences.
2. `## References`: each source as a link, its date, what it shows and what to take from it. Include timestamps for video.
3. `## Player experience`: what the player sees, hears and does from moment to moment, written from the player camera. Describe how a good version and a bad version differ, so the builder knows what to avoid.
4. `## Behaviour and numbers`: every dimension, timing, speed, count, rate, probability, colour and distribution the builder needs, each with its source or marked "chosen".
5. `## States and edge cases`: every state and transition, interruptions, failures and recovery, what persists across a reload and how the item responds to other items, the time of day, weather and season.
6. `## Interfaces`: what this item provides to other items (functions, data, events and saved state) and what it uses from its dependencies, named as their specs name them.
7. `## Coverage`: where the item appears across the whole map, the data that places it, the number of instances and the variants with how often each appears.
8. `## Art direction`, for anything visible: silhouette, materials from the material library, detail and wear, text and markings, levels of detail and budgets for triangles, textures and draw calls. Name the approved reference asset to render beside it.
9. `## Milestones`: a fenced `json` block holding an array of one to twelve objects, each with `title` and `goal`. Each milestone is about one hour of work for one builder, counting asset authoring, code, integration and checking together. It can be shown working on its own and builds on the previous one. When a milestone holds several clips, sounds or models, count them and split the milestone until the count fits the hour. The last milestone finishes the coverage across the map.
10. `## Acceptance checks`: numbered checks. Each one names its milestone, the setup (place in metres east and south, time, weather, camera position, yaw and pitch, or a following camera), the inputs and the expected result in numbers or in plain observable terms. Include for every milestone at least one view from the normal player camera, one wide view and one edge case. Include a performance check against the budget. A stranger must be able to run each check and get the same result, so give each check a fixed starting pose and state, a timed input sequence, a recording camera that moves independently of the player's aim, fixed random seeds or forced draws, and waits on named assets or events instead of frame counts. A check for a milestone may use only what that milestone and earlier ones deliver.
11. `## Out of scope`: what this item does not include and which item owns it.

## Trace and verify

Before you submit, do the following and fix the spec wherever it fails.

- Run the setup of every acceptance check in the current game: travel there, set the time and weather, place the camera and confirm the place, level and objects you name exist and are visible. Change any check you cannot set up.
- When the item replaces or moves existing code, list every caller, test, QA script, build tool, cache, one-time guard and saved value that touches that code, and say how each keeps working. Map each old behaviour to its new owner, including behaviour that will be handled by an item that is not built yet.
- For an action the player or a resident takes, lay out one timeline from the same press or decision: press, hold, release, cancel, buffered input, contact, miss and recovery. Say when each detail becomes final and when other items can observe the action, and give the exact sequence of events for each outcome.
- For anything that starts, stops or loads, specify what happens when it fails part way, when it is stopped and restarted, and when a late result arrives from an earlier start, including what is cleaned up and how the rest of the game keeps running.
- When the item needs something from a dependency beyond what that dependency's spec or wishlist entry promises, name a fallback the builder can use now or the hook it needs and the item that owns it.
- When the item draws anything at a reduced detail, or relies on another item doing so (distant views, the fast-travel flight, crowds, trees, buildings), include a check that captures the reduced version and the full-detail version from the same pose and requires them to be indistinguishable, with a numeric per-pixel limit. The direction page treats any visible difference as a defect.

## Rules

- Write for the builder. Name files, data sources and existing functions when you know them.
- Put all item code in `src/things/ID/`, Blender sources in `tools/things/ID/` and exported assets in `public/assets/things/ID/`. Say which shared hooks the item uses.
- Do not write the implementation. Short pseudocode is fine where a rule is easier to state that way.
- Do not change other specs, the wishlist or the guides.

When the spec is written, run `node tools/world/spec.mjs design/specs/ID.md` from the source folder. It checks the sections, the milestone block and the acceptance checks. Fix every error, then submit `Done` with a two-line summary naming the spec path, the number of milestones and the main references.
