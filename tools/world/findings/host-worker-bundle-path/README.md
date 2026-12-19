# Worker view builds on Ralph

Use the installed game's dependencies for new host worker snapshots. Keep the working project as the Git source. The host launcher currently points both at the project under Documents. The installed and synchronized materializers still use that same rule after refresh.

## Reproduction on Apple Silicon

I used the same installed native esbuild 0.25.12 executable in all four pairs of trials. For each pair I created a fresh empty directory under the task output, linked node_modules to the candidate and wrote this entry.js.

```js
import {Vector3} from 'three';console.log(new Vector3())
```

Run the installed source's node_modules/@esbuild/darwin-arm64/bin/esbuild with entry.js --platform=browser --bundle. Capture stdout. Give each process four seconds, kill on timeout and reap it. Repeat immediately in the same directory. Cold here means a new directory and process. I did not flush the system file cache.

In installed then project order, installed took 37 and 36 ms and both project runs timed out. In project then installed order, both project runs timed out and installed took 66 and 49 ms. All installed bundles were identical at 428,274 bytes. The npm wrapper also reproduced all four timeouts.

With --preserve-symlinks both paths produced the same 428,230 bytes in 37 to 59 ms. Explicit relative and absolute imports of three/build/three.module.js through the project still timed out after three seconds with normal resolution. The two Three.js module and core files matched by SHA-256 across roots and read in under a millisecond each. A stack sample caught the resolver opening a directory with a 22-byte path, consistent with the Documents ancestor. The stack did not print its name. This isolates a path-sensitive directory lookup. It does not establish why the OS call waited.

## Real view check

I copied the refreshed snapshot into two isolated folders without dependencies or build output. Each got one dependency link. I set ESBUILD_BINARY_PATH to the same installed native binary and ran this from each folder with separate output paths.

```sh
node tools/world/views.mjs ../frames 66 68 .652 .15 66 68 -2.49 .15
```

The installed link bundled in 172 ms and completed both views in 6.4 seconds. I inspected the two opposing Arts Quad photographs. The first faces the patio with yellow umbrellas and the second faces the tree-lined path beside the red building. Both show the player at the requested position with no blocked flag or browser errors. The project link copied assets but had no main.js or frame at the 15 second cutoff. Reversing the order before refresh gave the same outcome with a 161 ms installed bundle. The server starts only after the build. This reproduces the failure independently of service replay.

## Launcher proposal

Pass the installed source/node_modules directory explicitly from the host branch of native.mjs to repository materialization. Keep the default project link for community and ordinary callers. Leave WORLD_SOURCE, the archive cache and the shared build options alone. Validate before linking a fresh snapshot and repeat if refresh changes the manifest or lock.

Compare the snapshot manifest's dependency declarations with the root lock entry. Check required packages and host-specific native packages, skipping optional packages for other platforms. Compare actual package versions and npm's hidden lock versions and integrity fields against the snapshot lock. The installed source lacks a top-level lock. Both trees matched all 29 installed records including three 0.180.0 and esbuild 0.25.12. This checks recorded integrity values, not every installed file's contents.

Probe the candidate through a disposable sibling directory using the entry above and the trusted installed native binary directly. The npm wrapper can leave a child behind if only the wrapper is killed. Remove the probe in a finally block. On failure name the root, missing package or expected and observed version or integrity, or report that the Three.js browser probe exceeded four seconds. Ask the host operator to verify the installed dependencies. Do not silently fall back to the stalled path.

A scratch prototype accepted the installed tree and rejected an absent root, a changed Three.js version and a changed esbuild integrity value. A synthetic resolver that waited forever was killed after 500 ms. The actual project probe timed out at four seconds. Both process IDs were gone and the temporary directories were removed. No launcher or service change was applied.
