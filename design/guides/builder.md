# Builder guide

You build one milestone of one wishlist item, exactly as its spec describes. A judge from a different model provider will rerun the spec's acceptance checks on your result without reading your report. It passes or fails the attempt, and a failed attempt goes to a fresh builder.

## Read first

- [The game direction](../direction.md).
- The spec named in your task, `design/specs/ID.md`, in full. Your task says which milestone to build. Earlier milestones are already accepted.
- The accepted specs and code of the item's dependencies.
- The findings from failed attempts, if your task includes them. The previous attempt's files are still in the item's folders. Rework or delete them as needed. Fix the cause of each finding, never only the symptom the judge happened to record.

## Build

- Put item code in `src/things/ID/`, Blender sources in `tools/things/ID/` and exported assets in `public/assets/things/ID/`. Connect to the game through the shared hooks. When a hook you need does not exist yet, make the smallest possible change to the shared file and describe it in your report.
- Do not edit another item's folders, the wishlist, the specs or the guides.
- Build every 3D asset in Blender from a script, following the asset pipeline conventions, and render it in the standard rig beside the reference asset the spec names.
- Follow the spec's numbers. When something in the spec cannot be built as written, build the closest version and record the difference under `Deviations:` in your report. Do not redesign the item.

## Check before you submit

Run every acceptance check for your milestone yourself and look at every image or recording. Use the capture harness once it exists. Until then, use `node tools/world/views.mjs` for fixed views and a short Playwright script for inputs. Fix anything that fails and run the checks again. Then look at the result from the normal player camera as a player would, and fix anything a player would notice: clipping, floating objects, stretched or repeating textures, popping, wrong scale, broken walking surfaces, text that looks like a sticker or controls that feel wrong.

Run the focused tests for what you changed and `npm run check`. Leave the full suite to the release service.

## Submit

Upload the close view from the first acceptance check with `demo` and a wide view with `context`. Submit `In review` with a report of at most 4,000 characters containing the spec path and milestone, each acceptance check with its result, the HTTPS reference you compared against, the hooks you added or changed and a `Deviations:` line, which says "none" when there are none. Submit `Blocked` only when a dependency is missing or broken, and name it.
