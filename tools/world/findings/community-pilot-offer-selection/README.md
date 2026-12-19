# Community offers for Platform 3

I reproduced two ways a contributor can miss a ready job. With one Opus slot, the signed CLI offer request omitted the model list. It returned an Astra repair. The same machine sent the Opus restriction on claim, failed to take the repair and could take paving-edge by ID. Sending the list directly to the queue also failed. The queue validates the list but drops it before the selector takes the first free slots.

Even without a model restriction, a stream of repairs can keep both reports waiting. I started with 24 shared repairs followed by bench-fit (Astra), paving-edge (Opus) and an ordinary shared job. Each round started the offers by ID, submitted the synthetic jobs and used queue recovery to prepend as many new repairs as starts. After 30 rounds at one, four and eight slots, none of the three had started in 30, 120 and 240 successful starts respectively. With no cap, all three started in the first batch.

These are synthetic runs. They establish a selection defect. They say nothing about whether any compatible contributor actually asked for work. A blocked dependency, a full machine or the absence of an Opus contributor can keep paving-edge waiting even with fair selection. Neither pilot report was attempted.

## Offline proposal

Forward an explicit community model list from work through the queue. Filter for ready rows in the allowed pools with both a native target and a matching model before limiting the batch. Neon stays manual. An unknown name still returns a validation error.

For community offers only, sort shared and community rows together by the existing history sequence at entry into Pending. Store that number on the row so history truncation cannot change the order. Rows that predate the change come first in their existing board order. A release, expiry or retry takes a new number. Polling consumes no turns. This costs one number per participating row and a sort of eligible rows. It trades the current preference for newly prepended repairs for a finite wait for older work. Host dispatch, direct claims (including claims without an ID), capacity and lease validation keep their current behavior.

For a continuously ready job with A older compatible rows, including any older rows that could become ready, the bound is A + 1 successful starts when a contributor takes offers in order with a fixed model set. Each preceding start removes one older candidate. New arrivals and retries cannot move ahead. For complete batches of size S started in any order, round that bound up to the next multiple of S. The bound counts starts by compatible consumers following those offers. It excludes unrelated starts, rejected races and arbitrary direct picks. It gives no deadline for a contributor who skips offers.

In order, bench-fit, paving-edge and the ordinary job started at 25, 26 and 27 with every tested budget. Reversing each four-slot batch put them at 28, 27 and 26. With the 24 Astra repairs, an Opus-only machine got paving-edge first. With 12 older repairs of each model and continuing arrivals for both, two single-slot machines each reached their own report on their 13th start. When the reports were queued before the initial repairs, they kept positions one and two.

## Replay

Run from the synchronized source root with Node 25 and OpenSSH. Use an external temporary directory for the disposable signing keys and CLI state. The first test command failed 16 of 19 checks on the synchronized source. This regression is opt-in. The second command loaded the proposal in memory and passed all 19 checks plus 45 existing tests. The load hook checks each edit against the source and stops if an edit no longer matches. The CLI fixture intercepts fetch and sends the signed request to the in-memory API with a synthetic roster. No server or provider is needed.

```sh
export TMPDIR="$(cd .. && pwd)"
F=tools/world/findings/community-pilot-offer-selection
node --test "$F/regression.mjs"
node --import "./$F/proposal.mjs" --test "$F/regression.mjs" tests/world-queue.test.mjs tests/world-throughput.test.mjs tests/world-repair-fairness.test.mjs tests/world-nested-recovery.test.mjs
```

The printed first-start positions are in bench, paving and ordinary job order. A null value means the row never started in that run. For all 15 nonempty model combinations and an omitted filter at one, four and unlimited slots, the fixtures check every returned ID against a fresh copy of the same state and then take the whole batch. A separate race confirms that an offer does not reserve a lease.
