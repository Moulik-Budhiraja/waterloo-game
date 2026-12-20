# Resident speech and programmes

Run from the game source with Node 24, Chrome, FFmpeg with libmp3lame and ffprobe. Give the runner a directory outside the checkout.

```sh
node --test tests/voice-pipeline.test.mjs
node tools/things/voice-pipeline/check.mjs 2 ../voice-proof
```

Pass 1 to run the original Lester checks alone. The second milestone includes both sets. For a shorter device replay set `VOICE_CASES=routes,programme,languages`. The browser runs muted. The filters and PCM are measured upstream of the output gate.

## Using the service

A producer calls `prepare(request)` on approach or tuning, then `speak(request)` once per committed live turn. Use `direct` for a mapped resident, `phone` for a centred call, `speaker` for its handset, `pa` for an announcement, `walkie` for a receiving radio and `radio` for a broadcast. Pass a live `point()` except at the ear, or supply `receivers()` returning stable keys and points in one listening zone. A valid live body can supply a separate nearby `mirror()` point. The body must belong to the speaker. When remote, omit the body. A recorded track never drives a face.

Keep the returned token. For example, `token.reroute('speaker',{point:handset})` retains the performance. Use `token.mute('microphone')` only for a local microphone change. Only turns marked `outgoing` stop in response. Use `token.mute('receiver')` for a receiving mute and `token.interrupt('hangup')` on connection loss. Neither changes the call owner's state.

For a recording set `recorded:true` and `pinnedTake` when preparing it. Call `programme(request, clock, segments)`. The owner supplies current seconds on the audio clock. Segments, if supplied, must match the approved score exactly, in integer 48 kHz samples. On a discontinuity change that clock first and immediately call `token.seek(revision)` with a strictly increasing positive safe integer. A seek beyond the two pinned chunks retires the old admission while the new window loads. The owner clock continues. Only the current words qualify when the mixer readmits the source.

To skip one phrase, capture `const expected = token.current()` and pass the same object to `token.interruptPhrase(expected)`. An older receiver or occurrence cannot silence the current one. A whole-track stop uses `token.dispose()`. The owner's `valid()` must stay true until the recording is withdrawn. Only continuing programmes can return after gate closure. One-shots never queue.

## Content status on 20 December 2026

The shipped sound catalogue contains no cleared speech. The production index is empty. A missing performance leaves the written panel, resident memory, choices, number exchange and household decisions in their existing owners. The player never waits for a download.

The private replay renders an original project-authored English pronunciation score offline. It uses filtered glottal pulses and seeded air noise, with no sampled person, cloned likeness, system voice, third-party model or network synthesizer. The authoring input, model version, permitted project uses and credit are in pack.mjs. Its rehearsal ID covers those original equations and scripts only. The output is for local evaluation and has no external language, rights or listening sign-off. No grant is inferred for any other asset. The source gives no clearance to publish a rehearsal in a release.

The alternative readings emphasize different words, vary internal pauses and voicing and keep a single vocal tract. The greeting has a light first syllable, the missed pickup has three clauses with a final question, and the walking reply lands on work. Ivo is provisionally pronounced eye-voh, Maya my-uh and Lester less-ter. These are inferred readings. Neither a local accent nor naturalness has been verified. The four takes of each of these three lines are separate from the constant-amplitude timing probe. Other Lester lines and street turns have no matching recordings. Receipts, contact prompts, status reports and the player's choices are written only. The generated coverage report lists each speech key. The bark, phone and reply replay deliberately pins the same greeting, take 2. It tests identity and transfer without adding any new dialogue decision.

The extended private set adds three single-use arrival tracks. Resident p0993 has Mandarin and Arabic in the town record. The Mandarin score follows gōng jiāo chē dào le with three level contours, a falling fourth syllable and a short release. The Arabic phrase uses a longer stressed vowel in the bus noun. The gap recording starts with one second of silence. Resident p0001 has French and English. The French score links the vowel after the final s of autobus and lands on là. These are inferred pronunciation exercises using the project's formants, with no native listening review. Their timing and scripts are separate from the pure sine, polarity and caption probes. All three use private reference grants. The other script samples only verify presentation. No accent or new language coverage is credited to the release.

## Release boundary

Use the sound owner's reviewed graph and proof map for all shipping audio and credits. The voice index contains groups of Take records. Bind the SHA-256 of the exact compact UTF-8 JSON score to the delivery timing field. Include the trimmed sample count and encoded digest for every part. Submit the reviewed timing bytes to the owner's packer. Keep private releases and masters outside public. An entry must have the correct language, accent, persona, typed words, delivery, approval and credit. A script review cannot replace a performance review. The installer uses the actual SoundAssets service for rights, bounded preparation and chunk leases. The acceptance runner invokes auditRelease before starting its separate rehearsal build.

Only the local test build links fixture.mjs. It supplies the original references to the same Voices service through an isolated catalogue. The production Leases and ChunkStore must reject these unreviewed assets. The packer tests this refusal. The private provider uses ScopeIndex, two chunks per lease and an independent 16 MB cap. CoreLoads checks each payload, decodes on the original 48 kHz grid and validates the trim. A seekable voice transport schedules the lease’s current and next chunks under a single gain gate. All outputs tap that same dry path. The ordinary sound-asset instrument is single-use and still covers the independent ramp probe. Controlled tests cover exact edges, cancellations and faults. Browser time advances during screenshots, so use the saved offline PCM for sample measurements. The current head supplies a mouth socket. Facial-expression-and-speech owns visible deformation.

## Evidence

The replay writes the heard phrase sequence, aligned scores, PCM, credits, meter readings, missing-content ledger and follow/wide JPEGs to the output directory. The device cases also write pinned take hashes, live call gains, filter transfer ratios, seek and gap snapshots, translations, competing sources and resource counts after teardown. Unit tests use a controlled AudioService clock for exact switches, stale revisions, cross-chunk seeks, receiver handover and recovery. The game replay uses the real speaker gesture, mixer, captions and registered people. Device events and gates are driven by the harness, pending their gameplay consumers.

## References checked

The [2021 City bulletin, page 7](https://www.waterloo.ca/media/qbgdm5ul/2021-census-report.pdf#page=7) and [2016 Region bulletin, figure 3](https://www.regionofwaterloo.ca/media/x0qosp55/census-bulletin-4-language-access.pdf#page=3) identify home languages. Neither establishes an individual's accent. The assignment uses the resident provider's explicit facts and defaults unspecified English to local. The [17 June 2021 Web Audio recommendation](https://www.w3.org/TR/2021/REC-webaudio-20210617/#dom-audiobuffersourcenode-start) defines the offset and context clock used here.
