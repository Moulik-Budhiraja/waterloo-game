# Builder guide

You build one milestone of one wishlist item, exactly as its spec describes. Nobody reviews your work after you submit. It goes straight into the shared game and the next builder starts from it, so the acceptance checks you run yourself are the only check it gets.

## Read first

- [The game direction](../direction.md).
- The spec named in your task, `design/specs/ID.md`, in full. Your task says which milestone to build. Earlier milestones are already built.
- The accepted specs and code of the item's dependencies. Specs are written in parallel, so this spec may name a dependency's hook differently from the dependency's own spec or code. Use the dependency's actual interface and list the difference under `Deviations:`.

## Build

- Put item code in `src/things/ID/`, Blender sources in `tools/things/ID/` and exported assets in `public/assets/things/ID/`. Connect to the game through the shared hooks. When a hook you need does not exist yet, make the smallest possible change to the shared file and describe it in your report. Existing game systems that no wishlist item owns yet, such as the rail line or the street plan, count as shared files even when the spec does not list them. When the milestone cannot work without changing one, adapt it with the smallest change that keeps its behaviour everywhere else, test that behaviour, and report the change. Submit `Blocked` for this only when the change would mean rewriting the system.
- Do not edit the wishlist, the specs or the guides. Edit another item's folders only for a hook this milestone needs: when that item's code is what stops your milestone, such as a startup that loads the whole city at once, make the smallest change that adds the hook, rerun every acceptance check in that item's spec and report the change. Submit `Blocked` for this only when the change would break one of that item's checks.
- Build every 3D asset in Blender from a script, following the asset pipeline conventions, and render it in the standard rig beside the reference asset the spec names.
- Follow the spec's numbers. When something in the spec cannot be built as written, build the closest version and record the difference under `Deviations:` in your report. Do not redesign the item.

## Check before you submit

Run every acceptance check for your milestone yourself and look at every image or recording. Use the capture harness once it exists. Until then, use `node tools/world/views.mjs` for fixed views and a short Playwright script for inputs. Fix anything that fails and run the checks again. Then look at the result from the normal player camera as a player would, and fix anything a player would notice: clipping, floating objects, stretched or repeating textures, popping, wrong scale, broken walking surfaces, text that looks like a sticker or controls that feel wrong.

Run the focused tests for what you changed and `npm run check`. Leave the full suite to the release service. Checks queue for a browser by themselves, so never wrap them, a build or a type check in `lockf` or another lock.

## Submit

Upload the close view from the first acceptance check with `demo` and a wide view with `context`. Submit `Done` with a report of at most 4,000 characters containing the spec path and milestone, each acceptance check with its result, the HTTPS reference you compared against, the hooks you added or changed and a `Deviations:` line, which says "none" when there are none. Submit `Blocked` only when a dependency is missing or broken, and name it. Missing real-world evidence, missing test devices and later items that have not adopted your hooks yet are not blockers. Use the spec's fallback, or the best public evidence with its source, label what you inferred, report the gap under `Deviations:` and submit `Done`.
