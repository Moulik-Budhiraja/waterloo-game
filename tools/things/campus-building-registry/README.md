# Campus registry controls

Require `campus-building-registry` in a Thing and get `CampusRegistry` in setup. The provider owns both placement layers. There is no tick, save, travel, or spawn operation.

- Use `resolve(text, scope, signal)` for a whole name or code and `lookup(id, signal)` for a saved ID. A found summary can be distant. Check `status` before using `record`. Ambiguous results carry sorted candidates. A missing result requires a verified absence. A gone version returns unavailable with `reload`. A cancelled caller gets AbortError.
- Pass a current record to `display(record, roomToken)`. Keep tokens as strings. The formatter is shared with the offline reader. Do not use presentation codes as layout IDs.
- Local APIs read only the current committed pages. Check for `status === 'unavailable'` on a single result and use `Array.isArray` on a set. `members` returns resident physical members. The directory group's `members` lists every member ID even outside those pages. A footprint hit does not establish a usable door. `entrances` reports surveyed candidates with null portal links. A required candidate on an unloaded page makes the corresponding set unavailable.
- The local survey is partial. The Arts Quad polygon includes planted islands inside the named grounds. Campus block levels and EXP labels are game observations. Kitchener polygons are city outlines projected at centimetre precision. Their ground edges are unconfirmed. IA has no known storey count. The operating and faculty associations are control assignments. Legal title remains unverified.

## Regeneration and checks

From the project root use Node 24. Use fresh output directories outside the checkout.

```sh
node tools/things/campus-building-registry/build.mjs ../offline
node tools/things/campus-building-registry/pack.mjs ..
node tools/things/placement-data/cli.mjs check campus-building-registry places
node tools/things/placement-data/cli.mjs check campus-building-registry entrances
node tools/things/campus-building-registry/check.mjs --through 2 --out ../proof
```

The first command produces an isolated offline release. Append `--original` for the first milestone. The pack command regenerates the two checked placement families and the public directory. Each key uses its full SHA-256 digest in a page addressed by the first byte. The release header pins all 256 page digests and both placement revisions. A complete verified page proves absence on static hosts. The reader keeps no remote results and caps a decoded page at 64 KiB. The streamer currently has no public fetch queue, so name reads run serially after staging.

The QA bundle adds a dependent reader to the discovered catalogue and runs a separate reference without the registry. Only the isolated fixtures inject transport faults, a crossing building and three extra distant summaries. The capture harness compares results. The Arts replay holds time at zero because the recording path requires ticks.
