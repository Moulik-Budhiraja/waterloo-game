# Sound catalogue and credits

Run from the repository root with Node 24. The acceptance runner also uses FFmpeg with libmp3lame, ffprobe and local Chrome. It mutes browser output.

```sh
node tools/things/sound-asset-pipeline/pack.mjs
node tools/things/sound-asset-pipeline/check.mjs 1 ../proof
node tools/things/sound-asset-pipeline/pack.mjs --release
```

The first command checks the committed products. The last command is expected to refuse all five inherited files until their reviews are complete. The real release build uses that same gate inside the existing staging transaction. Isolated views may use exactly the pinned migration. They still reject absent, extra or changed audio and stale credits. The pending catalogue is for attribution and audit only. Sound continues to own the existing gesture, downloads and playback.

## Evidence inspected on 20 December 2026

[listings.json](listings.json) is a dated transcription of the six public listings with SHA-256 of each retrieved page. The URLs, public names, dates, notices, archive member hashes and comparison data are review evidence. Page content such as counters may change on retrieval. The acquisition dates, original filenames for the beds, original hashes, historical edits and masters for the game are unknown. No signed release or listening review was recovered. In particular, the hall needs a speech and bystander review. The CC0 labels on the [park](https://freesound.org/people/mycompasstv/sounds/474290/), [traffic](https://freesound.org/people/TRP/sounds/715692/), [creek](https://freesound.org/people/kentspublicdomain/sounds/325182/), [canteen](https://freesound.org/people/lastraindrop/sounds/717748/) and [OpenGameArt](https://opengameart.org/content/fantozzis-footsteps-grasssand-stone) listings do not settle third-party rights. Check the [Freesound FAQ](https://freesound.org/help/faq/) and evidence for each underlying recording. The [upstream pack](https://freesound.org/people/Fantozzi/packs/10338/) shows handmade footsteps. Its individual source cuts for this archive are unverified.

Reproduce the measurements with [inventory.mjs](../../world/findings/spec-sound-asset-pipeline/inventory.mjs) and [compare.mjs](../../world/findings/spec-sound-asset-pipeline/compare.mjs). Place the five comparison downloads from the listing records outside source, naming the archive `steps.7z` and the Freesound previews `NAME-lq.mp3`. Pass that directory to the comparison script. The twelve 50–250 ms windows match the same time in the named FLACs at 4 kHz. The three one-second windows per bed match three seconds later at 1 kHz. Scores are normalized correlations. These checks do not establish the edits outside those windows. Never use previews as masters.

[lineage.mjs](../../world/findings/build-sound-asset-pipeline-m1/lineage.mjs) compares the attack of each FLAC with the public previews of all 23 upstream pack entries. Each stone cut ranks [166295](https://freesound.org/people/Fantozzi/sounds/166295/) first. Each sand cut ranks [166294](https://freesound.org/people/Fantozzi/sounds/166294/) first. Scores range from 0.3741 to 0.7194 and the rankings depend on the window and sample rate. These are leads only. Keep both original pack and archive credits.

## Review and replacement

A producer supplies a complete graph to `compile(catalogue, files, {proof})`. The file map is keyed by public relative path. The private proof map is keyed by SHA-256 of exact acquisition, master and saved evidence bytes. Keep it and the review records outside public. A reviewer checks and dates every source and delivery, then pins its ordered metadata with `sha(json(record))` before adding the `reviewDigest` field. This checksum detects edits. It cannot establish consent. Boolean checks mean the reviewer verified clearance or documented non-applicability. Unknowns remain pending. Supply explicit empty strings for absent notices, and record any authorized removal privately. Keep each creator and notice on its own source. Record upstream edits separately from project edits. Include a new reviewed revision for changed deliveries.

Use the exact [CC0 instrument](https://creativecommons.org/publicdomain/zero/1.0/legalcode.en), [BY 3.0 section 4](https://creativecommons.org/licenses/by/3.0/legalcode.en) or [BY 4.0 section 3](https://creativecommons.org/licenses/by/4.0/legalcode.en). The versioned templates preserve title, parties, source, notices, prior changes and adaptation details. The review also covers location, people, performer, music, master, sample and voice rights. Render all public fields as text.

The current production input is [migration.mjs](migration.mjs). When replacing it, supply the reviewed graph and private proof to both audit and pack. Regenerate the three public products with `pack.mjs --generate` on the chosen input, inspect the diff, then run the release gate. Only the generated manifest and credits go under this item's public directory. The QA graph uses dedicated IDs, in-memory generated audio and a separate UTC clock. Its example.invalid names, grants and approval results never belong in a release.

The runner writes source and missing-review reports, reverse digest lookup, file and build comparisons, caption routes, silent synthetic PCM, rejection cases, camera views and game events to the supplied proof directory. A successful run verifies the controls and gate. It grants no permission to publish.
