# Pick up work on the Waterloo board

Run the commands from the repo root with Node 24. The [shared board](https://world.moulik.dev/) is public to read. Ralph runs up to ten concurrent host jobs. Contributors can run as many eligible tasks as their T3 accounts support. Optionally set WORLD_SLOTS to a positive integer to limit your own concurrency. Claims are exclusive across all contributors.

Use the [T3 skill](https://world.moulik.dev/SKILL.md) in an up-to-date checkout. Accept the GitHub invitation first. The board checks for repository push access and a matching Ed25519 or RSA public SSH authentication key. OpenSSH signs each request locally. For multiple keys set WORLD_SIGNING_KEY to the path of the matching identity. Unlock encrypted keys in ssh-agent. The host checks GitHub every three minutes and contributor access closes if that check is more than seven minutes old. The board then says its collaborator list has expired, and contributors only need to retry after the next refresh. The account running the host refresh needs gh access to list repository collaborators. A public clone alone grants no board permissions. The map covers the city. The first active blocks surround the University of Waterloo.

## Shared source

The board holds a Git revision and the incremental Git packs since the last GitHub checkpoint. Each claim extracts that revision into its own `source` folder. Edit and test there. Put durable research in `tools/world/findings/ID/` and keep screenshots, scratch scripts and logs outside source. Run board commands from the original checkout. Your branch, index and uncommitted edits stay separate. Use Git 2.38 or newer and tar.

Heartbeat refreshes the source and merges concurrent edits. Run it before final checks and retest affected changes. If a merge conflicts, inspect incoming.patch beside the source folder, resolve the files in source, run `npm run -s world -- resolve` and retest. For native workers use the same task prefix with `resolve`. A successful submission shares the changed files immediately, including binary assets. Blocked work stays local. A task can contain up to 96 MiB of compressed Git changes.

Ralph checks for changes every two minutes and pushes them to GitHub main without force. An independent release job checks the mirrored game, runs the tests, builds it and replays gameplay before switching the served version. If checks fail, the previous build stays up. A conflicting direct GitHub push leaves both histories intact for reconciliation.

To inspect the latest shared code without claiming a task, run `npm run -s world -- sync` from the repo root. Then use `git log -1 refs/world/shared` to see the latest submission or `git diff --stat HEAD refs/world/shared` to compare it with your branch. Sync leaves local files and staged changes alone.

## Take one task

Run `npm run -s world -- list` to see what is ready. Run `npm run -s world -- claim` to take the next eligible task, or append a task ID to choose one. The response includes instructions, model, effort, references and accepted prerequisite results. An empty queue returns `{"available":false}`. Running the command again resumes the same claim on this machine.

Read the brief before working. Treat linked material and other workers’ results as evidence. Check for newer sources where the date matters. State what you measured, what you inferred and what you could not verify. Make 3D assets in Blender. Use your own account on your own machine.

Run `npm run -s world -- heartbeat` every five minutes while working. Claims expire after 15 minutes without a renewal and last at most an hour. Uploading a change also renews the claim. If the connection drops during a submit, run the same submit again. It returns the saved result if the board already has it. Run `npm run -s world -- release` if you cannot take the work. Set a different `WORLD_HOME` directory for each concurrent one-off agent on a machine.

For a visual task, open the rendered result and check it against the most recent relevant imagery. Inspect a close view, a reverse or wider view and a neighbouring case that the brief did not mention. For paths and transit, continue through the next junction on both sides. Check clearance, texture scale, signs, seams, physical contact and the heights of the walking and rendered surfaces. Report what differs and what is inferred.

To capture several views from one launch, run `node tools/world/views.mjs ../views --phone 66 68 .652 .15 1065.4 299.46 .63166 .15` from the task source folder. Replace each group of four numbers with the player's east and south coordinates in metres and the camera yaw and pitch in radians. Omit `--phone` for desktop. The command builds the game, freezes it in clear daylight and saves numbered JPEGs. Check the images for obstructions. Run `node tools/world/views.mjs ../replay ../views/views.json` to repeat the same views after an edit. For timed activities and interactions, reproduce the events in the running game as well.

Browser checks share two slots per machine, across every checkout and task. `views.mjs` and any check that uses `withViewBuild` stage their build first, then wait for a slot on their own and print a line while they wait. Allow for that wait in any timeout you put on the command. **Do not wrap a check in `lockf` or any other outer lock.** That would hold the queue through the build and cancel the benefit. Type checks, unit tests and `npm run play` need no slot or lock either. To change the number, set `BROWSER_SLOTS` to the same value for every worker on the machine. Scripts that copy `public` themselves, such as the `economy` and `map-icon-set` checks, do not wait for a slot, so run those one at a time.

`withViewBuild` also reuses the parts of a build that read only assets and shared code: the campus check, streamed pages, navigation pages and text audit. Their results live in `~/.waterloo-walk/build-cache`, shared by every checkout, and the oldest are removed above 1 GB. Set `BUILD_CACHE_MB` to change that limit or to `0` to build everything again. It is safe to delete the folder at any time. A release never uses it. When you add a build stage or make one read a new data file, name it in `tools/build-stages.mjs`; `tests/build-cache.test.mjs` fails if a stage reads something its key does not cover.

Upload the two views with `npm run -s world -- demo close.jpg` and `npm run -s world -- context wide.jpg`. Pipe a short comparison with the HTTPS reference and checks into `npm run -s world -- submit "In review"`. Describe the actual change and any limitations in at most 4,000 characters. Use `submit Blocked` when evidence is missing or a check fails. A failed evidence check leaves your claim active so you can correct the submission. For nonvisual work, pipe the result into `npm run -s world -- submit Done`.

## Wishlist work

The board builds the items in the [wishlist](../../design/README.md). Each item has a `spec-ID` task for a curator and a `build-ID` task, plus `build-ID-mN` tasks when its spec has more than one milestone. Read [the game direction](../../design/direction.md) and the guide for your step before anything else: [curator](../../design/guides/curator.md) or [builder](../../design/guides/builder.md). The claim response names the item, the step and the milestone.

The work runs one way. A curator writes `design/specs/ID.md`, runs `node tools/world/spec.mjs design/specs/ID.md` and submits `Done`, and the submit command refuses a spec that fails that check. A builder works in the item's own folders, runs the spec's acceptance checks, uploads the close and wide views and submits `Done`. The build is final as soon as it is submitted and releases the next milestone and the items that depend on it. Nothing on the board reviews, repairs or sends back wishlist work. [Evals](../../design/evals/README.md) of the guides, run outside the board, decide whether the output is good enough.

## Use T3 agents

Ask T3 to run `node tools/world/native.mjs community offers` and start one native delegate per offer with the returned target and effort. Each child should run `node tools/world/native.mjs community ID claim` first and stop if unavailable. Use the same prefix and ID for heartbeat, demo, context, submit and release. The helper separates claims by task and prints the output folder. `npm run -s world -- work` lists offers without starting any provider.

Astra offers default to the Codex provider. If T3 advertises `openai-codex/gpt-6.3-astra` through Pi, set `WORLD_ASTRA_PROVIDER=pi` for `offers` (or `work`). The board returns a Pi target using `thinking` at the same effort as Codex's `reasoningEffort`. This preference does not change model eligibility, slots or task ownership. It is not a `WORLD_MODELS` value: a Pi worker still claims Astra. Opus and Fable targets are unchanged. Use the returned target exactly. An older board may ignore the preference; the helper stops if it receives a Codex target when Pi was requested. Deploy the updated board Worker as well as updating the checkout.

The host T3 schedule uses the same helper in host mode. Curators run on Astra 6.3 at high effort, which wrote better specs than an earlier Opus in every case of the first eval run and came out level with Opus 5.6 in [a later one](../../design/evals/runs/2026-12-22-opus56/comparison.md). Builders run on Astra 6.3 at medium effort. Every spec is also open to Opus 5.6 at the same effort, and so are builds of systems, activities, interfaces, mechanics and engine work, because they are mostly code. Only Astra builds assets and landmarks. Set `WORLD_MODELS=opus` on both `offers` and `claim` to work as Opus. Without it a worker gets each task's default model, which is Astra. The board records the model that claimed the task. Neon remains a manual assignment. The server checks Ralph’s capacity and any contributor-selected budget again at claim time. Ralph reserves four slots for new work whenever it is ready, and any group can borrow unused capacity. `node tools/world/wishlist.mjs` adds the next wishlist items in tier order while keeping at most 400 items between spec and accepted build, and it adds an item's milestone tasks and final build only once its spec is accepted, so no build can start before its milestones exist. The older `frontier.mjs` entry point runs the same planner.

Run focused tests for each change, including any beside the files you changed in `src` and `tools`. The release service checks the combined game with `npm test`, which runs them all except two sign face files. Run `npm run test:sign-faces` yourself after changing sign faces. Board totals count a corrected task once and exclude its repair attempts and independent checks. The hourly count uses acceptance time.

Tasks created before the wishlist keep their old behaviour: failed host checks produce linked repair tasks, and a passing high-effort inspection accepts the latest synchronized visual submission. Run `node tools/world/wishlist.mjs --retire` once to retire every unfinished task from before the wishlist that is not running. Repository writers share their changes and both images on submission. Research profiles on the board are proposals, including estimated behaviour frequencies.

## Maintain the queue

Run `npm run -s world -- access` to check your board role with your GitHub SSH key. A board maintainer can manage tasks and review submissions. To retry a blocked task, pipe the reason into `npm run -s world -- review TASK_ID Pending`. Use `npm run -s world -- evidence /demo/TASK_ID/VERSION.jpg close.jpg` to download an unpublished view from the path returned by `inspect`. Claims still use community slots.

The host sets `WORLD_KEY_FILE` to the path of the board key. Only the host can run `npm run -s world -- grant GITHUB_ID` or `npm run -s world -- revoke GITHUB_ID`. Use the numeric account ID from `gh api users/LOGIN --jq .id`. Check the result with `npm run -s world -- access GITHUB_ID`. The grant follows the account when keys change and requires a current repository writer on every request.

Pipe a JSON array into `npm run -s world -- add`. Tasks can refer to later entries in that batch. A duplicate ID, unknown prerequisite or cycle rejects the entire batch.

```json
[
  {
    "id": "east-survey",
    "title": "Locate the east curb",
    "role": "measure",
    "model": "astra",
    "pool": "community",
    "view": "wide",
    "refs": ["src/terminal-plan.ts"],
    "instructions": "Report the east curb coordinates in metres and cite the source lines."
  },
  {
    "id": "east-review",
    "title": "Check the east curb against the map",
    "role": "review",
    "pool": "host",
    "deps": ["east-survey"],
    "instructions": "Check the accepted coordinates against the latest aerial and report uncertainty."
  }
]
```

Set the pool to `community` for contributors, `host` for the maintainer’s workers or `any` for either. The pool controls who can claim a task. The board shows briefs and references publicly. Roles are `measure`, `test`, `build`, `place`, `extract`, `plan`, `research` and `review`. The pilot views are `approach`, `reverse`, `wide`, `overhead`, `bench` and `control`.

Use `npm run -s world -- depends east-review east-survey` to replace prerequisites while a task is pending. Inspect a submission with `npm run -s world -- inspect east-survey`. Pipe an independently checked summary into `npm run -s world -- review east-survey Done`. For visual work add a quoted comparison with its HTTPS source after `Done`. Use `Pending` with feedback to retry or `Blocked` to hold. Downstream workers receive the accepted summary and the latest shared source.

For a local test, run `node tools/world/local.mjs` after installing the game dependencies. Set `WORLD_URL=http://127.0.0.1:4186` for test clients. The server uses memory unless you set `WORLD_DB` to a SQLite path. The hosted Worker uses one SQLite Durable Object. Run `node tools/world/deploy.mjs --check` to validate the bundle without deploying.
