# Repeated deployment failures

The synchronized release function retries a failing revision on every poll. It compares the candidate with the last served revision. A failure leaves that marker unchanged, so the next process builds the same files again.

I tested a ten-minute wait starting when the attempt fails. This covers several three-minute polls and still allows an unchanged revision to recover. A different candidate can deploy on its first poll. The proposal is offline. No release service imports it.

## Reproduction

Run `node --test tests/world-deployment-retry.test.mjs` from the project root. Each poll starts a fresh Node process with a fake clock and a local revision response. The fixture uses real Git diffs and archive extraction in a tiny repository. Only a shell stub named npm is on the deploy path. It checks the command, reads the previous game and records the staged version. The tests count materializations and deploy calls separately.

With immediate failures at three-minute intervals, the current function attempted at minutes 0, 3, 6, 9, 12, 15 and 18. The proposal attempted at 0 and 12. With a simulated four-minute attempt and polls at 0, 4, 8, 12, 16, 20 and 24, the current function attempted seven times and the proposal attempted at 0 and 16. These are fixed synthetic schedules. Actual start times depend on the service timer and build duration.

A failure at second 250 deferred the same revision through second 849 and allowed success at 850. A different revision succeeded one second after a failure. Each deferral exited unsuccessfully with the failed revision and retry time. The original deploy error remains in the first process's output.

## Integration for review

Keep the release path filter, staging cleanup and npm run deploy command in mirror.mjs. Wrap the build as shown in proposal.mjs. Check the last failure before creating a staging directory. Save its revision and completion time on failure. Clear the record after publishing the served marker. Both writes use a sibling temporary file and rename, assuming one release process at a time.

Malformed, future or unreadable records allow an attempt. A failed failure-record write warns and preserves the original deploy error. The next poll may repeat work if there is no usable record. A marker write failure after a successful deploy can also cause a repeat. The tests interrupt a metadata write before rename and separately fail both renames. They verify the previous marker, fixture game and staging cleanup. They do not simulate a power failure or test the live game swap.

The current-function comparisons document the defect. When adopting the proposal, switch those expectations to the bounded times and run the recovery cases against the integrated function. The ordinary predeploy sequence still requires type checking, tests, build and browser verification. The fixture does not execute those gates.
