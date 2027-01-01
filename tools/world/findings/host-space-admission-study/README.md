# Host space admission study

I would reserve space before offering host work and check it again before granting a lease. A smaller slot limit alone can stall deployment. I replayed the synchronized queue and selector on fake boards. I made no changes to the live dispatcher.

## Where the queue stalls

With 40 eligible tasks in each group, 20 empty-host polls at four slots returned 60 expansion jobs, 20 other new jobs and no checks or repairs. Five slots added 20 checks but still no repairs. Zero raised a validation error. These counts include repeated offers.

I also filled all but one slot in selector order and polled 20 times without changing those leases. At limits one through three every poll offered expansion. Four offered only other new work, five only checks, six only repairs. At eight, with three expansions, one other new task, two checks and one repair active, all 20 offers were repairs. Which lease ends matters.

The selector fills four fresh jobs before taking backlog. Its repair picker can prioritize a release only once a repair slot exists. It already alternates release priority, dependency priority and oldest ticket. I kept that picker, including its fallback to the oldest eligible ticket.

## Admission proposal

The helper requests offers separately from a fresh claim by ID. The local setup lock covers one task. The board counts active leases but makes no space reservation. Two independent checks of the same one-job headroom let both fake claims start.

Use one ledger for Ralph across tasks and processes. Subtract release and write reserves from available bytes, divide by the job allowance, round down and clamp between zero and the configured host ceiling. Charge one allowance per active host lease and unexpired offer. At zero return an empty list locally or from the gate. Never pass zero as the slot count. Keep existing heartbeats, completion, release and contributor requests independent.

Reserve the selected IDs and exact targets in one board transaction before returning offers. The model uses 60-second tickets. Each fresh host claim needs a matching unexpired ticket, a still eligible task and a new reading sufficient for all outstanding commitments. Exchange the ticket for the lease in the same transaction. If capacity fell below commitments, reject that claim and cancel its ticket. Expiry releases unused reservations. A completed job frees its allowance, but retained files still reduce the next reading. Charging active jobs in full can underfill while they already have files on disk.

The hosted board cannot read Ralph's disk. For integration, serialize host probes and requests across task directories. Measure available bytes on the work volume after taking the lock. Send a fresh sequence and sample time with each operation. Reject missing, replayed, late or invalid readings and old clients that bypass the gate. Persist holds, sequence and turn with the board. Reconcile uncertain replies before retrying. The offline model injects a synchronous probe inside the transaction and rejects samples taken before that operation or delayed over two seconds. Production would need a freshness check across machines and a way to pass each ticket to the intended child. The fake serial is only a test identifier. A reservation can expire before a slow child starts. Measure that delay when setting the expiry.

## Allowances to measure before rollout

The supplied private-byte observations imply 1,540,849,664 to 1,568,047,104 bytes for eight copies plus eight view builds. That stress case excludes captures, staging and other writers. I used illustrative reserves of 1 GiB for the release and 128 MiB for board and dispatcher writes, plus 256 MiB per job. Eight fit at 3,355,443,200 available bytes in this fixture. The job allowance leaves 72,429,568 bytes above the largest supplied copy-plus-build pair. Measure peak remaining writes for the release, workers and state persistence on each relevant volume before choosing actual limits. Reservations cannot constrain unrelated writes or workers that outlive their leases.

## Waits in host starts

Pass the number of starts the dispatcher can actually use into selection. With all eight slots free, I started only the first offer each round, completed it and let the rest expire. All 20 starts went to expansion. When I declared the one-start allowance before selection, the same 20 starts included five release repairs, five checks, seven expansions and three other new jobs.

Below eight affordable slots, or when the start allowance covers only part of the openings, rotate through repair, check, expansion, other new work, repair, check, expansion, expansion. Advance on successful host starts. Outstanding offers occupy tentative turns. An empty group lends its turn to the existing selector. When all eight fit and the allowance covers every opening, use the current selector with active leases and pending offers counted. This preserves the usual 3/1/2/2 split and the existing single-opening behavior at full capacity.

I ran 240 successful starts per budget from one through five in five modes. Four used the disk budget directly. I claimed in order, kept all but one slot busy, took only the first offer and let the others expire, or reversed each batch. The fifth kept space for eight and limited starts per poll instead. I restored the backlog to three eligible rows per class each round, distinguishing release, dependency and ordinary repairs. A gap counts starts through the next service of a class. An individual wait counts starts from entry through that row's own start. Neither measures elapsed time.

At every budget, all modes except reversed batches gave maximum gaps of 12 starts for release repairs, 4 for checks, 4 for expansion and 8 for other new work. The longest individual waits across these runs were 36, 12, 8 and 24 starts respectively. Ordinary repairs also reached 36.

Reversing each batch raised the largest gaps to 18, 8, 7 and 12 starts respectively. Individual waits reached 36, 15, 10 and 25. At five slots ordinary repairs waited up to 50 starts. Reversing completions also changes ticket order on replenishment. The oldest ticket can itself be a release repair. These observations give no bound for arbitrary queue depth or selective claim failures.

## Replay from the source root

The host limit rose from eight to ten on 19 December 2026, after this study. The figures above are for eight. The full-capacity tests now follow the live limit in policy.mjs.

The first command prints per-budget gaps, waits and counts in release, dependency repair, ordinary repair, check, expansion and other new work order. It also checks all 81 changes between capacities zero through eight in both claim orders. The second command intentionally fails with two leases where only one fits.

```sh
study=tools/world/findings/host-space-admission-study/study.test.mjs
node --test "$study"
DEMONSTRATE_OVERBOOKING=1 node --test --test-name-pattern='two independent' "$study"
```
