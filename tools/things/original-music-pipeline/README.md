# Private music edits

Run from the repository root with Node 24, FFmpeg and Playwright Chromium. Use a fresh directory outside source.

```sh
node --test tools/things/original-music-pipeline/edit.test.mjs tests/original-music-pipeline.test.mjs tests/sound-asset-pipeline.test.mjs
node tools/things/original-music-pipeline/check.mjs 2 ../music-2
```

The runner keeps the game speaker off. Each case records both Porter cameras before and after. See each proof.json for the controlled event, game state and requests. The loops directory contains 24-bit masters with handles, compressed files, joined float WAVs for listening, private grouped.json, and the isolated combined manifest, index and credits. Only the manifest names staged files. The other files include rejected parts and must stay private.

## Authoring

Use controls.mjs as a minimal example of the planar stereo input to edit. Keep all arrays at 48 kHz, aligned from zero. Gains on the part records document the printed mix. Unity summation does not apply them again. Supply independent full and clean linear references and signed replacement ranges including tails. The alternate digest is SHA-256 of interleaved float32 little-endian samples. Declare a reviewed clean alias when there are no replacements. A backing declaration binds the sum of the selected nonvocal parts. A person still needs to check for vocal bleed. Do not use a quiet isolated part as a complete host bed.

Sections anchor local quarter grids. Set performed for explicit irregular beats, pickup for the starting quarter phase, or free for unmetered sections. Entries here are quantised. Include the terminal bar boundary only when the ending completes a bar. A linear edit needs a reason. Each loop gets its own local timeline and independent chunk handles. For the synthetic trial the full and clean loops use different encoder pre-roll. Both permit MP3 and Opus. Linear cuts and archived parts use MP3 alone. An optional linear Opus trial exceeded the seam limit when switching codecs near a cosine peak.

Use render with a muted browser page and the sound tap for each allowed mix and part. It regenerates the bytes and checks each decoder, adjacent pair and wrap. Keep reports keyed by revision, cut, ordered part IDs, gain and chunk digests as in trial.mjs. Keep the original acquisition and project recipe alongside them. Before signing a real record, attach actual dated solo and neighbour decisions to the decoded whole reports and each transition, and complete the sound owner's delivery reviews. Bind the grouped report and sorted delivery review digests in production before the editor and rights signatures. Pass the signed records, proof, current UTC, bank, complete file map and deliveries to stageEdits. The index is scoped to the compiled manifest. Never put synthetic decisions in a release.

## Request to sound-asset-pipeline

Please accept complete programme measurements for the integrated loudness test on grouped stems and short chunks. Verify the signed revision, ordered allowed mix, shared gain, ordered stem and chunk digests and actual joined decoder readings. Keep individual peaks, identity, trim, markers, transitions and listening mandatory. Until that hook exists, the per-file gate stands. The trial archives the quiet parts at the original mix gain and excludes them from the staged index.
