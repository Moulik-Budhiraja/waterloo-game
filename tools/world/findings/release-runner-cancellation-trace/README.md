# Reading a cancelled release

The uncapped run stopped after 418.23 seconds with 278 passes and 83 cancelled files. Nine cancelled files had durations, starting with eng-south, health and m3. The capped run stopped after 11.17 seconds with 42 passes and 140 cancelled files. Only arts, city-deck and city-gallery had cancellation durations. Both runs reported zero failures and the same pending-promise message for every cancellation. Four other capped runs with 88, 114, 84 and 118 cancellations each also showed three durations.

In my six-file control, interrupting the coordinator while three workers were active produced three timed and three untimed cancellations. That pattern fits a queue cut short. It cannot identify the sender or establish memory pressure. The deployment error log includes a SIGTERM for an npm child without a run identifier tying it to either coordinator. I found no test deadline or group kill in the release command. The build and replay follow the test gate. Replay and view cleanup target their own server children.

[Node 24.13.1's harness](https://github.com/nodejs/node/blob/v24.13.1/lib/internal/test_runner/harness.js) uses the pending-promise message during signal teardown. Check release stderr for the same test-runner PID from start to exit. SIGINT or SIGTERM records direct receipt. Ordinary beforeExit can accompany a pass or a failure. Read the exit code and test summary together. A missing exit record is inconclusive, especially for a hard kill.

From the synchronized source root on Ralph, run the following with the parent directory available for temporary fixtures.

```sh
/opt/homebrew/opt/node@24/bin/node tools/world/findings/release-runner-cancellation-trace/check.mjs ..
```

I compared stock and traced runs at concurrency three. All six 400 ms tests passed. An assertion failed with code 1. A never-resolving promise with a 500 ms test deadline cancelled one test with code 1 and ordinary beforeExit. Without a deadline the promise remained pending until interrupted in a separate probe. Only the fixture has a deadline. Each coordinator signal cancelled all six with code 1 and no surviving workers. All 13 focused arts, city-deck and city-gallery tests passed with tracing.
