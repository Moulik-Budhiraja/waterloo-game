# Release test concurrency on Ralph, 17 December 2026

Keep the existing limit of three test files. The release log records 83 cancellations with the old uncapped command. The host monitor recorded nine workers alongside two other suites and more than 24,900 MiB of swap in use on the 24 GiB machine. Some later runs with the cap also had cancellations. The logs do not establish what caused them.

The last four completed release test stages had zero cancellations. The latest took 564.07 seconds with 1,227 passes, one skip and no failures. Its arguments covered all 185 test files in that build. The synchronized source also includes startup.test.mjs. Expanding the unchanged shell glob matched all 186 files exactly. The normal release still needs to cover the newer reporter and source together.

On the release runtime (Node 24.13.1), I copied the test script into a scratch package with the same reporter, eight 550 ms test files and a throwing helper outside the glob. I recorded each worker's start and exit. Both runs peaked at three workers and finished all eight files with zero cancellations. The passing run exited 0 in 2.05 seconds. Failing one assertion gave seven passes and exit 1 in 2.26 seconds. The predeploy chain still stops on failure before build and browser verification.

After the release test stage finished, engineering and health passed all 53 tests in 16.14 seconds with two workers and no cancellations. Peak sampled RSS for the coordinator and workers combined was 4,890,800 KiB (4.66 GiB). I summed process RSS every 80 ms plus sampling time. Shared pages can count twice. Host swap stayed at 16,433.5 MiB and the swap-out counter did not advance.

From the source root, repeat the focused measurement with the release runtime and sample the parent and child processes during the first command. The second command checks the reporter against the standard runner for success, failure, timeout and interruptions using the parent scratch directory.

```sh
node --test --test-concurrency=3 --test-reporter=./tools/world/test-reporter.mjs tests/engineering.test.mjs tests/health.test.mjs
node tools/world/findings/release-runner-cancellation-trace/check.mjs ..
```
