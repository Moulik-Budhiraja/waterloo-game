# Original music production and track records

## Summary

This item is the way the game makes, checks, stores and plays its own songs. It turns a written brief into a mastered track with stems, a bar grid, loop points, tags, a clean version and a signed ownership record. Every track passes a rights gate, an originality gate and a complete human listen before anything can use it. The spec plans 733 works for the 27 wishlist items that depend on music, and supplies the tools, storage, catalogue and synchronized player for them. It delivers nine reference works that prove each kind of use. Other items commission their own works through this process. No song made by a generative music model, no traditional tune and no copy of a known song is accepted.

## References

I read these pages on 2026-12-23 and watched no footage. Values that depend on feel are chosen.

| Source and date | What it shows | What to take |
|---|---|---|
| [GTA Wiki, Radio Stations in GTA V](https://gta.wiki/w/Radio_Stations_in_GTA_V), live page naming a 2026 change | 22 stations, 21 of them active in each county. It gives 404 songs after the enhanced release and 538 after later updates. One rock station grew from 24 songs to 39. Two songs were later removed. | Plan hundreds of songs, with 24 to 40 on a strong station. Removal after release needs a working path. |
| [Wikipedia, Music of Grand Theft Auto V](https://en.wikipedia.org/wiki/Music_of_Grand_Theft_Auto_V), edited 2026-11-25 | The score was built from stems, and over twenty hours of music scores the missions. | Deliver score cues as separate parts that play together. |
| [Game Developer, Myths, Mavericks, and Music of Red Dead Redemption](https://www.gamedeveloper.com/audio/myths-mavericks-and-music-of-i-red-dead-redemption-i-), undated in my reading | The composers kept 130 beats per minute, or 65 in half time, and one key, A minor. They could then drop one piece over another. About 200 songs were recorded. | Cues that must combine share one tempo, metre and key. Such a group is a family. |
| [Austin Haynes, How to Loop Music in Wwise With the Reverb Tail Intact](https://www.austinhaynesmusic.com/wwise-music-loop-reverb-tail), undated, and [Audiokinetic, Music tracks and segments](https://audiokinetic.com/en/library/2019.2.15_7667/?id=working_with_music_tracks_and_segments_overview), version 2019.2.15, read through a search extract. | A segment has an entry point and an exit point. Audio after the exit plays over the next segment, so the reverb tail survives a loop. | Keep intro, loop and outro as separate segments, with tails across the seam. |
| [W3C, Web Audio API 1.1](https://www.w3.org/TR/webaudio-1.1/), working draft of 2026-09-22 | Sample-accurate scheduled playback is a stated feature for sequencers. | Schedule every stem against one audio clock origin. |
| [Copyright Office, Part 2 report notice](https://www.copyright.gov/newsnet/2025/1060.html), 2025-01-29 | Prompts alone do not make a person the author of generated output. Human arrangement or modification can be protected. | Refuse songs generated from a prompt. Record the human contribution to every work. |
| [Copyright Act of Canada, section 13](https://laws-lois.justice.gc.ca/eng/acts/C-42/section-13.html) and [section 14.1](https://laws-lois.justice.gc.ca/eng/acts/C-42/section-14.1.html), consolidated to 2026-11-12, read through search extracts. | An assignment or grant must be in writing and signed by the owner. Moral rights can only be waived, and an assignment is not a waiver. | Keep a signed grant and a separate moral rights waiver or consent. |
| [SOCAN, writer membership agreement](https://members.cdbaby.com/publishing/pdf/SOCAN-agreement.pdf) and [frequently asked questions](https://www.socan.com/frequently-asked-questions/), undated, read through search extracts | A member assigns the performing right in all their works to SOCAN, so that writer cannot sell it to us. | Ask every writer about membership. Never record a performing right that the writer no longer holds. |
| [Perceptual and automated estimates of infringement in 40 music copyright cases](https://transactions.ismir.net/articles/10.5334/tismir.151), 2023-10-05 | Percent melodic identity agreed with 75% of 40 decisions at a cutoff of 44.6%. Listeners to full audio agreed with about 58%. The authors say algorithms may supplement human judgement, not replace it. | Use both a melody comparison and human listeners. Neither is proof. |
| [VSCO 2 Community Edition](https://versilian-studios.com/vsco-community/), undated | About 3,000 orchestral samples at 44.1 kHz, released under CC0. | A lawful starting instrument set. |
| [sfizz-render](https://github.com/sfztools/sfizz-render), archived 2021-11-26 and now part of sfizz | A BSD-2-Clause command that renders a MIDI file through a sampler instrument to WAV. | A pinned offline renderer. |
| [Apple Music Style Guide 2.5](https://help.apple.com/itc/musicstyleguide/en.lproj/static.html), October 2026 | "Clean" is used only when a matching explicit version exists, and never appears in the title. | Store clean as a field and pair it with the explicit version. |

These are project rules, not legal advice. A qualified person must read the contracts before the first paid commission.

## Player experience

Good looks like this. The player drives for an hour with one station on and hears no song twice. A passing car plays the same moment of the same song as their own radio. A chase begins and drums join a quiet cue exactly on the beat. The chase ends, and within seconds the music finishes a phrase and stops on a short ending. A calm title theme can hold for ten minutes with no click at the loop. Songs suit Waterloo stations and real genres, yet nobody can name a song that they copy.

Today no sound can play before the player first clicks the speaker button. The pause menu, a hidden tab and lost window focus silence every bus, including music. This item therefore proves the menu loop in the running world only. Menu-and-title-music must change the pause rule in `src/main.ts` and audio-mix-and-priorities before a menu can hold music.

Bad looks like this. A track jumps in level. A loop clicks, or its reverb vanishes at the seam. Two stems drift apart. A bleeped word shifts the rest of the song. A song reminds everyone of a famous chorus. A missing file leaves only a hi-hat playing.

Poses O (outside) and P (Dana Porter Library) must look the same with this item on or off.

## Behaviour and numbers

"Chosen" marks a project choice. All frame counts are at 48,000 Hz. Frame ranges include the start and exclude the end, as in sound-asset-pipeline.

### Words used here

- A **work** is one composition. A **track** is a released recording of a work.
- A **version** is `mix`, `clean` or `instrumental`. All versions of a track have the same length and bar grid.
- A **stem** is one part of a track that plays in step with the others.
- A **segment** is `intro`, `loop`, `outro` or `sting`. An ordinary song has one segment, called `whole`.
- An **asset** is one version or stem of one segment in the sound catalogue.

### Three ways to make a track

| Route | How it works | What it must prove |
|---|---|---|
| In-house score | A human composes or directs a score kept as text: tempo map, notes and part names. The renderer turns it into audio with cleared instruments. | Named human author, each instrument's licence, renderer version and all input digests |
| Commission | Outside writers and performers deliver parts to a written brief. | Signed grants for composition, lyrics, arrangement, every performance and the master |
| Project session | The project records its own players. | Session log and a release from every performer |

An agent may draft a score. It stays `staged` until a named human has selected and changed the melody, harmony, rhythm or form, and recorded what they changed. `authorship` is `human` or `assisted`. A third value, `generated`, can never pass the ownership gate. Import refuses audio from a generative song or voice model. This is chosen, because nobody can show who owns such output or audit what it resembles.

Route one cannot supply sung vocals. Songs with singers use route two or three.

### Brief

Each work starts as `brief.json`. It holds the work ID, owner item, use, genre, language, intended tempo range, moods, energy, length, instruments, version list and lyric subject. It must describe the sound with musical terms. It may not name a real song, artist, recording or "in the style of" target. The tool rejects the phrases "in the style of", "sounds like", "similar to" and "cover of", ignoring case. The brief reviewer also signs a field called `noTarget`, since a phrase check cannot recognise every artist.

Traditional and public-domain tunes are also refused, because the item asks for no recognisable song. Classical, jazz, Oktoberfest and Christmas music therefore receive new works for the same instruments and occasions. No exception exists now.

### Track record

Private evidence stays outside `public`. The public record holds these fields.

| Group | Fields and rules |
|---|---|
| Identity | `id`, `revision`, `title`, `artist`, `owner`. The ID matches `^[a-z0-9][a-z0-9._-]*$` and has at most 48 characters (chosen). Artists are fictional. |
| Use | One or more of `radio`, `score`, `menu`, `venue`, `busker`, `festival`, `television`, `bed` |
| Style | One genre, one `language` code, or `zxx` when there are no words |
| Mood | One to three of calm, warm, bright, playful, driving, tense, dark, sad, triumphant, romantic, dreamy and gritty. The list is chosen. |
| Energy | Whole number from 1, nearly still, to 5, full force (chosen) |
| Time | Tempo map, metre, key, `family`, bar count and `free` |
| Shape | Frames, segments, loop, exit interval and section names with frame ranges |
| Parts | Stem names, channels and asset IDs |
| Words | `explicit` as yes or no, lyric language, and timed lyric lines |
| Versions | Asset IDs for mix, clean and instrumental, where they exist |
| Level | Integrated loudness in LUFS and true peak in dBTP |
| Ownership | Public credit lines, share totals, expiry and approval state |

Composition shares and master shares are integers in hundredths of one percent. Each list must sum to exactly 10,000. Three equal writers have 3,334, 3,333 and 3,333. A sum of 9,999 or 10,001 fails.

### Ownership gate

A track passes only when every line below has a dated document whose digest is stored in the record.

1. Composition: every writer, their share and a signed assignment or a licence that covers the game.
2. Lyrics: every lyricist and translator, or `none`.
3. Arrangement: every arranger, or `none`.
4. Performance: every singer and player, with a signed release.
5. Master: the owner of the recording and a signed grant.
6. Moral rights: a separate waiver or consent from every author and performer.
7. Samples and instruments: a source record for each one. Allowed terms are project-owned, CC0 1.0, and CC BY 3.0 or 4.0.
8. Performing rights: for every writer, `none` or the society name. A named society holds the performing right. The track then stays `staged` until a human reviewer records the permission that covers this game's distribution.
9. Scope: worldwide, all game platforms, trailers and captures, edits, stems, distribution of files, and perpetual or an exact UTC expiry.
10. Tools: the renderer, plug-ins and models used, with a statement that no generative audio was included.

Commercial synchronisation libraries fail line 5, because they normally allow use but not our ownership record (chosen).

### Originality gate

The gate has a measured part and a human part. Both must pass.

**Measured part.** The composer supplies each section's main melody as notes. Quantise it to sixteenth notes, move the tonic to zero and drop octaves, giving pitch classes from 0 to 11 with repeated notes kept. Compare every window of eight bars, moving one bar at a time. A melody shorter than eight bars is one window. Align the two lists globally with match 1, mismatch −1 and gap −1 (chosen, simple and symmetric). Then:

`identity = 100 × matching notes / ((length A + length B) / 2)`

- With 32 notes in each list, 0 matches give 0%, 12 give 37.5%, 13 give 40.625% and 32 give 100%.
- With an empty list the melody is recorded as `none` and only the human part applies.

Identity of 40% or more, inclusive, needs a human comparison. The study's best cutoff was 44.6%, and 40% is chosen to be more careful. The comparison covers all approved and staged works in our catalogue. Works in one `family`, or with a declared parent theme, may match each other. The tool has no lawful collection of outside melodies, so its report says "outside music not checked by this tool".

**Human part.** Two people who did not write the work each hear the whole track. Each answers "Does this remind you of a specific song or artist?" and names it if so. One "yes" blocks the track. The composer then changes it and both listen again, or a third person compares the two songs and writes a reason. A reviewer also searches the web for the exact title and artist and records the date and result. An existing song and artist pair fails. A shared common title alone passes.

Two listeners are chosen because the study shows that one judgement often errs. Agents cannot fill either role.

### Tempo, bars and families

Tempo is a list of `[frame, beats per minute]` entries, starting at frame 0. Each value is from 40 to 240 beats per minute (chosen). A constant tempo has one entry.

`beat length = 48,000 × 60 / BPM`

| BPM | Beat, frames | 4/4 bar, frames | Bar, seconds |
|---|---:|---:|---:|
| 40 | 72,000 | 288,000 | 6 |
| 120 | 24,000 | 96,000 | 2 |
| 130 | 22,153.846 | 88,615.385 | 1.846 |
| 240 | 12,000 | 48,000 | 1 |

A bar line is `round(bar number × exact bar length)` from the segment start. Never add rounded bars together. The error is then at most half a frame. After 16 bars at 130 BPM the line is at round(1,417,846.15) = 1,417,846. Adding a rounded 88,615 sixteen times would be six frames early.

Music with no steady pulse has `free: true` and no tempo. It can play whole, but it cannot be a stem cue, loop on bars or leave on a bar.

Works in one family have the same tempo map, metre and key. The checker compares all three exactly.

### Segments and loops

Sound-asset-pipeline requires every chunk except the last to have exactly 192,000 frames, and its programme can only wrap from the last chunk to the first. A loop point in the middle of one asset therefore cannot work. Store each segment as its own asset and let the player move from one to the next.

- **Intro.** The opening and the first pass through the loop music. It can be absent.
- **Loop.** The part that repeats. Its length L is a whole number of bars and at least 192,000 frames, or 4 s. Let R be the remainder of L divided by 192,000. R must be 0 or at least 48,000 frames, or 1 s (chosen).
- **Outro.** An optional full ending.
- **Sting.** A short ending of 48,000 to 192,000 frames, or 1 to 4 s, in one chunk.

For a rendered score, render intro, three loop passes and a tail in one go. The first pass belongs to the intro file and the second is the loop file, so it already starts with the tail of the pass before. The second and third pass must match within 0.00001 at every sample. If the renderer cannot repeat itself that closely, or if the part is a live recording, record L + 2,400 frames and use the existing 2,400-frame overlap. For N = L + 2,400 this returns exactly L. Run the existing eight-cycle seam test in both cases.

At 120 BPM an eight-bar loop in 4/4 is 768,000 frames, exactly 4 chunks. At 130 BPM sixteen bars are 1,417,846 frames, which is 7 chunks of 192,000 and one of 73,846. That passes because 73,846 is at least 48,000. A remainder of 47,999 fails and 48,000 passes.

### Stems

A stem cue has two to four stems. Their names are `low`, `pulse`, `harmony` and `lead` (chosen for a clear order of intensity). `low` is the base and is always required. All stems of a segment have identical frame counts and one shared gain.

The final mix is the plain sum of its stems. Do not use a compressor or limiter on the sum, since the game could not repeat it when stems fade. The sum of stem masters must equal the mix master within 0.000001 at every sample.

At most six channels are allowed in one cue. The normal layout is mono `low` and `pulse` with stereo `harmony` and `lead`. One 4 s mono chunk uses 192,000 × 4 = 768,000 bytes, and a stereo chunk uses 1,536,000. These are sizes after trimming.

| Memory in the 32,000,000-byte local pool | Bytes | Share |
|---|---:|---:|
| One cue, two chunks per stem: 2 × 6 × 768,000 | 9,216,000 | 28.8% |
| One stereo sting | 1,536,000 | 4.8% |
| One cue with its sting | 10,752,000 | 33.6% |
| Two cues crossing over | 21,504,000 | 67.2% |

While decoding, the store reserves the decoded chunk with its 2,400-frame handles and the trimmed copy together: (196,800 + 192,000) × 2 × 4 = 3,110,400 bytes in stereo. That is 1,574,400 above the settled chunk. In a Chromium test, chunks encoded by LAME decoded to exactly 196,800 frames, mono and stereo, so MP3 adds no padding there. When the pool is full, the store refuses at once with `budget` and does not queue.

Allow at most two chunk loads in flight across all music players (chosen). Radio limits its own.

| Peak with two stereo loads in flight | Bytes |
|---|---:|
| One cue with sting: 10,752,000 + 3,148,800 | 13,900,800 |
| Two cues with stings: 21,504,000 + 3,148,800 | 24,652,800 |
| One cue with sting, four radio streams of 3,072,000 and two radio loads | 29,337,600 |
| Two cues and four radio streams | 36,940,800, too many |

`cue()` returns `busy` and changes nothing when two cues exist, or when 32,000,000 minus `SoundAssets.stats().local` is below 13,900,800. A crossover beside four radio streams is therefore refused, and dynamic-score must end the old cue first. Two crossing cues can need eight stem chunks in 4 s. Decoding eight 4 s chunks two at a time took 0.31 to 0.33 s in Chromium on a Mac. The builder must still measure fetch and decoding on Ralph first.

There are 15 non-empty combinations of four stems. Measure the peak of each. All must be at or below −2 dBTP, because removing one stem can raise a peak that it had cancelled.

### Clean and instrumental versions

A human marks `explicit` and lists each word with its frame range. A track with `explicit: true` must have a clean version before it can carry the use `radio`. If there are no explicit words, there is no clean version, and the mix is safe for all uses.

Edit only the vocal part, by silence, reversal or a new sung line. The clean version keeps the same frames, bar grid, sections and instruments. So a change of version never moves the station clock. Outside the listed ranges, widened by 480 frames or 10 ms on each side for a fade, the two masters must match within 0.000001 before the final gain. Both versions use the same final gain.

For `radio`, `television` and `festival`, the catalogue returns the clean version when the mix is explicit. For `venue`, it returns the explicit mix only if the caller asks. It never falls back to an explicit version.

An instrumental version is required for each vocal song with the use `venue` or `bed`.

### Level and mastering

Master each complete track to −22.5 LUFS and accept −23.0 to −22.0, both inclusive. The mixer's audit accepts −24 to −22 on the music bus and −23 to −21 on the radio bus. Their overlap is −23 to −22, and its middle is −22.5. The level of one file can therefore serve both without a second master. The audit also requires a record's category to equal its bus, so a `music` file is refused on `radio` today. The change is listed under Interfaces.

`gain in dB = −22.5 − measured loudness`

- A mix measured at −16.2 LUFS needs −6.3 dB, a factor of 10^(−6.3/20) = 0.484.
- A mix at −30 LUFS with a −8 dBTP peak would need +7.5 dB and reach −0.5 dBTP. It fails the −2 dBTP limit. Send it back for a new mix, never through an automatic limiter.

Measure loudness on the whole version, or for a cue on the sum of all stems across intro, one loop pass and outro. Measure only the sting's peak, since it is short. Never apply the loudness range to a single chunk or stem. Check the peak on every chunk. Every chunk row carries the complete track's loudness and peak, because the mixer compares each row with the voice's record. A cue's record names its `low` asset and the whole cue's loudness.

### Delivery and storage

Encode one MP3 per chunk at 160 kbit/s stereo or 96 kbit/s mono, the rates already set by sound-asset-pipeline. A stereo song uses 20,000 bytes per second. A 217 s song has 10,416,000 frames, 54.25 chunks rounded up to 55, and about 4,340,000 bytes.

A chunk that is silent in the master, with every sample at or below 0.00001, is stored as `silent: true` with a frame count and no file. The runtime supplies zeros. For other chunks, compare the decoded audio with its master over the whole chunk instead of only its two ends. When the master chunk is above −50 dBFS RMS, correlation must be above 0.98. Quieter chunks use the encoder delay already proven for the same encoder and channel count. The −50 dBFS limit is chosen and needs real encodes.

File names are SHA-256 digests, so a file never changes. The nine reference works live in `public/assets/things/original-music-pipeline/audio/`. All others live in a music store outside Git and outside `dist`, at `~/Library/Application Support/Waterloo Walk/music/` on the serving computer. The environment variable `MUSIC_STORE` (chosen) replaces that path for tests. `public` has 236,566,407 bytes in 5,476 files now, and `tools/publish.mjs` copies the entire build on every release. The plan below would add 3.3 GB and about 42,521 files to each copy.

`tools/server.mjs` gets one route for `/assets/things/original-music-pipeline/audio/`. It must live in that file, because publishing copies only `server.mjs` and `conditions.mjs`. It accepts only names made of two hex characters, a slash, 64 hex characters and `.mp3`, all in lower case. It looks in the build first and then in the store. A refused name returns 404 and never falls through to the static files, where a disk that ignores case could still find it. It sends `Cache-Control: public, max-age=31536000, immutable`, with the digest as the ETag. HEAD, `If-None-Match` and `--view-root` must keep working. The first release with this route restarts the listener.

The store has `store.json`, listing each digest and byte count. Import writes to a temporary name, checks the digest and then renames. It refuses to start when free space is less than twice the batch size. Keep a second copy of masters, evidence and store on another disk, compared by `store.mjs verify --against <copy>`.

### Catalogue pages

The current manifest is bundled into the game's JavaScript. Its rows, one per chunk, are 696 to 737 bytes when minified. The planned 42,521 chunks would add more than 29 MB. Its one approval status also covers the five old sounds. Music rows must never enter it. Use two levels instead.

1. `index.json` has one compact record per approved track, with at most 1,000 bytes each. A clean version is part of its track's record. The JavaScript bundle holds only the index path and digest. For 733 records the limit is 733,000 bytes before compression. Load it once after the first playable frame.
2. `pages/<id>.<revision>.json` lists the chunks of one track. Load it when a track is first attached, and check its digest from the index.

Keep at most 64 pages (chosen). `attach` returns a page **hold**, which lasts until its signal aborts and pins no audio. A lease can be prepared only while its page is held. For a new page, remove the least recently used page with no hold or lease. If all 64 are in use, the request fails with `busy`. At 55 chunks of 700 bytes, 64 pages are about 2,464,000 bytes of JSON. Their size in the JavaScript heap is not measured. Radio streams at most five stations at once, so it needs 10 pages for current and next tracks.

The build includes a track in the index only when it is approved and every one of its files exists in the build or in the store with the right digest. A `qa-` track is included only when `withViewBuild` passes `view` as true. The build then reads fixtures from the folder named by `MUSIC_FIXTURES` (chosen). They are real files that survive a reload, and they never enter `public`.

A withdrawal in the records reaches players only after the next build and reload. Inside an open page, only the expiry timer or a local `withdraw` call can stop a track.

### Player

`MusicPlayer` turns prepared leases into one instrument for one AudioService voice. All stems connect inside it, so a four-stem cue uses one voice and gets one mixer gain. The existing `programme()` helper cannot do this: it plays one asset and wraps only from its last chunk to its first.

The handle must start with `loop: true`, because the mixer drops world sounds without it. Its instrument can be used once. The mixer stops a voice when it is gated, travelling, at level 0 or loses its place, and later calls the same instrument again. After any such stop the player releases its leases and reports `onEnd('interrupted')`. A second call throws, and AudioService clears the intent. The owner then prepares a new cue.

- **Start.** Fetch the first two chunks of every stem, and the sting, before reporting `ready`. Start all stems at the same audio clock time. AudioService passes a time and an offset, so `origin = time − offset`. All later times are `origin + frame / 48,000`. Never build a time from the previous node's end. The device may not run at 48,000 Hz, since the game uses the default rate. The browser then resamples each chunk. In a Chromium trial at 44,100 Hz, a plain join of trimmed chunks left a one-sample error of 0.25 on a full-scale 5 kHz tone, and one kept neighbour frame on each side, played with an offset and duration, left none. So in that case keep 4 frames of each handle (chosen), 64 bytes a stereo chunk.
- **Move on.** When a chunk ends, release it and request the next. Prepare the next segment's lease only when at most one chunk of the current segment remains. Each stem then never holds more than two chunks. A method `pump(now)` does this work. Live, `onended` calls it.
- **Stem gain.** `setStem(name, gain, when, ramp)` accepts 0 to 1, `now` or `bar`, and a linear ramp from 0.02 to 8 s. The default is `bar` and 1 s (chosen). Stems at gain 0 keep playing, so they stay in step.
- **Leave.** `leave('bar')` finds the next permitted exit bar that is at least 4,800 frames, or 0.1 s, ahead. Start the sting there. Fade the loop over 960 frames, or 20 ms, after that time. Without a sting, fade for one beat. The exit interval is in the record and must be at most 4 s long (chosen). The longest wait is therefore just under 4.1 s.
- **Stop.** `leave('now')` fades over 20 ms and plays no sting.
- **Outro.** `leave('end')` finishes the current loop pass and then plays the outro. If the first chunk of the next pass is already scheduled, finish that next pass first. Without an outro, use the sting.

At 120 BPM with an exit on every bar, the longest wait is 2 + 0.1 = 2.1 s. At 130 BPM with an exit on every second bar it is 3.692 + 0.1 = 3.792 s. At 40 BPM in 4/4 a bar is 6 s, so such a cue must allow an exit on a half bar.

Ordinary radio songs use leases directly from their station clock, without this player.

### Production plan

Radio-broadcast-system deals a station's tracks, longest first, into pools and uses one pool per hour. Two pools need each at least the hour's programme time plus 506 s, the longest track. Otherwise one pool must hold the programme time. With one pool a song may return in the next hour. With two it waits at least a full hour.

| Radio format | Programme seconds per hour | One pool, tracks at 217 s | Two pools, fewest | Two pools, always enough |
|---|---:|---:|---:|---:|
| Music | 2,950 | 14 | 32 | 35 |
| Community | 3,070 | 15 | 33 | 36 |
| Campus | 3,142 | 15 | 34 | 36 |
| Public | 3,170 | 15 | 34 | 37 |
| Quiet | 3,210 | 15 | 35 | 37 |
| Continuous mix, at 440 s | 3,430 | 8 | 18 | 20 |

"Fewest" is `ceil(2 × (programme + 506) / average length)`. The last column allows for uneven pools with `ceil(2 × (programme + 759) / average length)`, because the smaller pool can lie 253 s below the mean. Public and French use the public format. Classical and jazz use the quiet format. The stations planned below with 30 tracks, or 16 mixes, therefore run on one pool. An owner who wants two adds works and runs the station audit on real lengths.

The plan follows the minimum in each wishlist entry.

| Owner | Works |
|---|---:|
| radio-station-hits | 40 |
| radio-station-country, rock, classic-hits: 30 each | 90 |
| radio-station-adult-contemporary: 30 and 10 for December | 40 |
| radio-station-news-talk: short themes | 6 |
| radio-station-public | 30 |
| radio-station-community, in several languages | 36 |
| radio-station-campus | 36 |
| radio-station-christian, french, hip-hop: 30 each | 90 |
| radio-station-electronic: mixes averaging 440 s | 16 |
| radio-station-south-asian, chinese, arabic, latin, classical, jazz-and-standards: 30 each | 180 |
| radio-broadcast-system: one instrumental bed for each of 21 dial positions | 21 |
| dynamic-score: four-stem cues with stings | 24 |
| menu-and-title-music: one theme and three variations | 4 |
| venue-and-event-music | 40 |
| music-and-dancing | 12 |
| busker-and-live-music | 36 |
| festival-and-holiday-sounds | 12 |
| television-channels: themes and beds | 20 |
| **Total** | **733** |

The station rows add to 564, the beds make 585 and the other seven rows add 148. These counts are chosen starting quotas. Each owner may change its row in `demand.json`.

For planning, assume 542 songs of 217 s, 16 mixes of 440 s, 27 themes and beds of 60 s, 24 cues of 120 s, 4 menu works of 120 s, 88 venue, dance and busker works of 180 s, 12 festival works of 150 s and 20 television works of 30 s. All but 217 s are chosen. Also allow 54 clean versions of 217 s, about one song in ten.

- Audio other than cues: 144,994 s. At 20,000 bytes per second this is 2,899,880,000 bytes.
- Cues: 24 × 120 s × 64,000 bytes per second = 184,320,000 bytes.
- Clean versions: 54 × 217 = 11,718 s, or 234,360,000 bytes.
- Total delivery: 3,318,560,000 bytes.
- Stereo-song masters at 24 bits and mono or stereo cue stems: 47,621,376,000 bytes as WAV.
- Listening: 144,994 + 2,880 + 11,718 = 159,592 s, or 44.33 hours for one person. Two people need 88.66 hours, before repeats.

Produce one station to its full count first, then the score and menu, then the other stations by expected listeners. A half-filled station does not go on the dial.

### Listening approval

One full listen covers all chunks of a version. The record holds the listener's name, date, equipment, the digest of the ordered chunk digests, the answers from the originality gate, and answers for clicks, balance, wrong words, tags and loop. The tool lists the five joins with the largest first difference, and the listener repeats those five (chosen). Changing one chunk changes the combined digest and cancels the approval.

This replaces the current rule of a listening record at every chunk boundary, which would need 54 records per listener for a 55-chunk song.

### State of a track

| State | Meaning | Can play in the game |
|---|---|---|
| `briefed` | Brief accepted | No |
| `staged` | Audio exists but something is missing | Only in a private preview tool |
| `measured` | Technical checks passed | No |
| `approved` | Ownership, originality and two complete listens passed | Yes |
| `withdrawn` | Approval removed | No, and playing copies fade in 20 ms |

A state can move forward by one step or to `withdrawn`. A changed audio or evidence digest moves it back to `staged` with a new revision. A withdrawn revision never returns.

## States and edge cases

- **Index missing, late or wrong.** Walking and all other sound continue. `setup` does not wait for the index and must never throw or reject, because one failed setup stops every feature and the map. The first `update` starts the load and catches every error. `ready` resolves with an empty catalogue and a reason. Retry after 30 s, then 60 s, then every 300 s. A later success sends an event.
- **Page missing or wrong.** Only that track becomes unavailable. Mark it as failed for 300 s. 
- **File missing.** Use the dependency's retry and 15 s deadline. A player's chunk is late once its start time passes. Radio reports the gap under its own rules.
- **One stem is late.** If `low` is late, stop the whole cue at the last complete sample and report `underrun`. If another stem is late, treat that chunk as silent. Bring the stem back at the next chunk, on a bar line, with a 20 ms ramp. Never move the timeline.
- **Start fails halfway.** If any stem fails before `ready`, release every lease in the cue. A cue never starts with missing parts.
- **Leave during the intro.** Use the bar grid of the intro. The loop never starts.
- **Leave called twice.** The earlier exit wins. `now` always wins over `bar` and `end`.
- **Bar exit exactly 4,800 frames away.** Accept it. At 4,799 frames use the next permitted bar.
- **Exit and loop end at the same frame.** Play the sting and do not start another pass.
- **Late result after stop.** Release it.
- **Sound off, pause menu, tab hidden, focus lost or context replaced.** The mixer releases the voice, and the player stops and releases its leases. The owner may prepare again when sound returns. A score cue starts again from its intro. A radio song seeks to its station clock.
- **Sound never switched on.** `SoundAssets.prepare` rejects with `disabled`. `query`, `get` and `attach` still work, and `cue` passes the reason on.
- **Withdrawal while playing.** For a local withdrawal in the open page, fade 20 ms, release all versions and stems, and tell subscribers. If only one version has a bad grant, the shared composition still fails, so withdraw the complete track.
- **Grant expires.** The dependency's expiry timer withdraws it. The build refuses a track with fewer than 30 days left (chosen, to allow a replacement).
- **Clean version missing.** An explicit track is absent from radio queries. The report names it.
- **Same tune twice.** Two owners may share one approved track and file, each with its own gain and place.
- **Two imports at once.** A lock file lets one import run.
- **Power loss during import.** `verify` deletes temporary files.
- **Store removed after a build.** The server returns 404 and the track fails as above. `publish` checks the store before it switches builds and refuses if a listed file is absent.
- **No approved music.** The game runs in full.

Player saves hold no track state. The station clock and the score own any position that must survive.

## Interfaces

### New files

- `src/things/original-music-pipeline/thing.ts` registers the service. It requires `audio-system` and `sound-asset-pipeline`, which both exist. It must not require radio-broadcast-system, which depends on this item.
- `src/things/original-music-pipeline/{index,catalogue,player,grid}.ts` hold the runtime.
- `tools/things/original-music-pipeline/{brief,record,rights,originality,render,segments,package,store,demand,review,check}.mjs` hold the process. `qa.ts` beside them holds test tones and `musicQA`, imported by `src/main.ts` as `mixQA` is today. The captions inventory refuses such unclassified sources inside `src`.
- `tests/original-music-pipeline.test.mjs` is new.
- `design` receives no new file. Work sources live in `tools/things/original-music-pipeline/works/<id>/`, without contracts or personal details.
- Private evidence lives outside the repository in the folder named by `MUSIC_EVIDENCE`. Without it, the tools cannot approve anything.

### Runtime service

| Call | Result |
|---|---|
| `ready` | Resolves once with the count and any reason for an empty catalogue |
| `get(id, revision?)` | The frozen public record or `undefined` |
| `query({use, genre, language, mood, energy, tempo, family, owner})` | Approved records sorted by ID. Ranges include both ends. |
| `version(id, use, {explicit?, instrumental?})` | Asset ID, revision, frames, loudness and true peak, under the clean rules |
| `attach(id, revision, signal)` | Loads the page and holds it until the signal aborts. Assets can then be used through `SoundAssets.prepare`. |
| `cue(id, {owner, generation, signal})` | Holds the page and prepares a `MusicPlayer`, or fails with `busy`, `disabled` or the page's reason |
| `subscribe(fn)` | Approval, withdrawal and failure events |
| `credits(id?)` | Public credit rows |

`MusicPlayer` has `instrument`, `state`, `position()`, `setStem`, `leave`, `dispose` and `onEnd`. `position()` returns segment, frame, bar and beat from the audio clock. An unknown ID, use, stem or leave mode throws a named error, except that `get` returns `undefined`. A subscriber that throws is caught and does not stop the others.

`review.mjs` serves the private preview as its own page on the loopback address. It feeds staged works to the same player through a source with the same chunk calls as a lease. The game itself never leases a staged work.

### Changes to existing code

- **`src/things/sound-asset-pipeline/index.ts` and `scopes.ts`.** Scope index and expiry timers come only from the bundled manifest today. Add `attach(page)` and `detach(id, revision)`. They validate the same chunk rules, then feed the scope index, `lookup`, `credits`, withdrawal and new expiry timers. Detach refuses while a hold or lease exists. Attached rows use owner `original-music-pipeline` and scope `programme:original-music-pipeline`. No caller passes this scope to `owners`, so residency never loads the full library.
- **`verifyRights`.** It currently needs the whole bundled manifest to be `reviewed`. Five old sounds are pending, so no asset can be leased today. For an attached row, use the status, digest and expiry of its own approved page. Keep the current rule for bundled rows. This does not approve the five old sounds.
- **`leases.ts` and `store.ts`.** Support `silent: true` by creating a zero buffer with the declared frames, with no fetch or digest. Its cache key is the channel and frame count. Count its bytes in the pool.
- **`src/things/audio-mix-and-priorities/policy.ts`.** Extend `audit` so an attached track with category `music` may use bus `music` or `radio`, each with its own loudness target. Bundled rows keep the present rule.
- **`tools/things/sound-asset-pipeline/rights.mjs`.** Add origin `score-render`. It needs the renderer, score, instrument and author fields listed above. Do not require its session, performer, voice, accent or speaker fields. A project-owned score may name a repository path instead of an https address. Keep `offline-render` for speech unchanged.
- **`approval.mjs`, `catalogue.mjs` and `codecs.mjs`.** For music tracks, apply loudness to the complete track, use the whole-chunk comparison and accept one listening record for a complete version. Other sounds keep their checks.
- **`pack.mjs`.** Leave `assets/things/original-music-pipeline/audio/` to this item's own audit. Its inventory and `catalogue.mjs` would otherwise refuse the files. Together both audits must cover every audio file in the build.
- **`tools/things/subtitles-and-captions/inventory.mjs`.** Classify the player as a music source, and accept committed music files that an approved page lists. It refuses both today. Its new route changes the counts `[24,12,12]` asserted in `tools/things/sound-asset-pipeline/check.mjs`, so update them together.
- **`tools/build.mjs`, `tools/publish.mjs`, `tools/server.mjs`.** Write the index and its digest after the sound pack and before esbuild, which needs the digest. Skip the step when this item's tool folder is absent, because `tests/world-view-build.test.mjs` builds a bare copy. Add the store check before switching, and the route above. Add generated music credits to `assets/sources.txt` in their own section, since the packer allows only one `## Audio` section.
- **Release builds are refused today** because the five old sounds are pending. This spec's checks use `withViewBuild`. Publishing waits for those reviews, which this item does not own.
- **`src/main.ts`.** Expose `walk.musicQA` beside `walk.audioQA`, only with `?qa` on localhost. It can select fixtures, read an event trace, delay or fail one stem, and render a player offline. The offline render uses an OfflineAudioContext at 48,000 Hz. It suspends at each chunk boundary, calls `pump(now)`, waits for the loads and resumes. A delayed stem is withheld until a stated audio time. Suspension rounds to 128-frame blocks. A trial in Chromium suspended at every 4 s boundary from 4 to 32 s, waited, resumed and changed no sample.

Run these existing tests after the changes: `tests/sound-asset-pipeline.test.mjs`, `tests/audio-system.test.mjs`, `tests/audio-mix-and-priorities.test.mjs`, `tests/subtitles-and-captions.test.mjs`, `tests/sound.test.mjs` and `tests/world-view-build.test.mjs`. Also run `check.mjs` and `coverage.mjs` in `tools/things/sound-asset-pipeline/`, and the captions inventory. `npm run check` tests types only.

### What each dependant receives

- **radio-broadcast-system and its 19 station items.** Records by genre, language and owner, with frames, title, fictional artist and the clean version. Station items build their catalogues from `query` and register them with radio. Attach the current and next tracks.
- **dynamic-score.** Families, four stems, bar-aligned changes, exits and stings. It owns when to play and how loud each stem is.
- **menu-and-title-music.** One theme and three calmer variations that name it as parent. Each has a seamless loop. It must first change the pause rule described under Player experience.
- **venue-and-event-music and music-and-dancing.** Instrumental versions, tempo, beat position, energy and mood.
- **busker-and-live-music.** Solo works for guitar, violin, steel drum, saxophone and voice, plus band works. It owns the performer and place.
- **festival-and-holiday-sounds and television-channels.** Brass-band and holiday works, and short themes and beds with exact lengths.

Subtitles-and-captions receives timed lyric lines, checked by a human. Credits-and-sources-screen receives the public credits.

Each owner adds a row to `demand.json` with item ID, use, count, genres, languages, lengths and required versions. The test compares its owners with the wishlist dependants.

## Coverage

I counted dependants from the wishlist data at revision `d59661e5`. Of 2,186 items, 27 name original-music-pipeline directly: 19 station items and the eight other owners in the production plan, which has a row for all 27.

There are no recorded songs in the project now. `public/assets/sound` has five MP3 files, and none is a music track. The pianos and portable keyboard in `src/west-music.ts` and the piano in `src/health-cafe.ts` play short synthesised phrases on the music bus, as does the picnic piano in `src/sound.ts`. All stay with their owners and are not counted as works.

This item delivers nine works, covering every kind of use.

| Reference work | Length | Proves |
|---|---:|---|
| Radio song, instrumental | 180 s | Query, chunks and station seeking |
| Radio song with voice and one explicit word | 180 s | Performer grants, lyrics, clean and instrumental versions |
| Score cue with four stems and sting | 120 s | Stems, loop and exit |
| Title theme | 90 s | Loop with tail |
| Calm title variation | 90 s | Parent theme and family |
| Station bed | 60 s | Speech bed and television use |
| Venue song | 180 s | Beat position and instrumental use |
| Busker solo | 120 s | Free tempo |
| Festival brass work | 120 s | Many parts from cleared instruments |

The nine mixes and the voice song's two extra versions need at most 37,200,000 bytes, counting every cue stem as stereo. Keep the committed set below 40,000,000 bytes.

The sung reference needs a real singer and signed papers. The other eight can use the in-house route, but still need a named human author and two listeners. Without these, works stay `staged`. The milestone can then prove the process with `qa-` fixtures, but `coverage.json` must list each missing approval and may not count a fixture as a finished work.

`demand.mjs` reports each owner's works by state, clean versions, languages, total seconds and radio pool test. Dependants stay unfinished until their own rows are filled.

## Art direction

This item draws nothing. Fictional artist names suit their genre and never joke about real performers.

## Milestones

```json
[
  {"title":"Write track records and pass the ownership and originality gates","goal":"Briefs, records, shares, grants, clean rules, melody comparison, review states and the demand table are checked by tools, with labelled fixtures for every pass and failure."},
  {"title":"Render, master and package tracks with stems, loops and clean versions","goal":"A pinned renderer and the import route produce matched versions, segments and stems at one track level, then package them into a verified music store with whole-track listening records."},
  {"title":"Serve hundreds of tracks through a small catalogue with per-track pages","goal":"The game loads one compact index, attaches track pages on demand, checks each track's own approval, serves immutable files and handles missing, withdrawn and expired music."},
  {"title":"Play synchronized cues with stem changes, loops and exits on the bar","goal":"One audio voice plays intro, loop, stems and sting from a single clock, with exact bar exits, bounded memory and a safe result for every late or missing part."},
  {"title":"Finish the nine reference works and prove every dependant's use","goal":"Nine works cover every use, all 27 dependants have demand rows and working queries, and an honest report lists each work that still needs human approval."}
]
```

## Acceptance checks

### Shared setup

This setup exists now in `tools/things/audio-system/check.mjs`. The services under test do not, and each milestone delivers its own. Do not use the capture harness: it replaces timers and `performance.now`, so it cannot judge sound or speed, and it forces a 56° view.

Use Ralph with Playwright Chrome on Metal, a 960 × 540 window, pixel ratio 1 and `?qa`. Fix `Date.now` at 2026-12-19T17:00:00Z, answer `**/conditions` with that clock and a null report, and store `waterloo.atmosphere.v1` as `{sky:'Clear',minute:720}`. Seed `Math.random` with 12345. Serve a build made by `withViewBuild` with `MUSIC_FIXTURES` and a temporary `MUSIC_STORE`.

Wait for `body.ready`, `walk.things.ready` and the end of the loading screen. Click `#audio`, then wait for `walk.sound.engine.ready`, a running `engine.ctx` and `engine.active`. The window must have focus. Call `walk.audioQA.fixture(true)`, then set the pose with `walk.audioQA.pose` and wait until it resolves. Time 0 in each live check is the first audio clock time after that. The index loads from the first `update`, which needs a frame longer than 0 s, so a frozen page must call `walk.step(1/60)`. Tool checks in milestones 1 and 2 run in Node. Their poses apply only to the paired pictures.

- **O, normal player camera:** east −13.771073584, south 49.693757157, yaw 0.46342, pitch 0.146. **O wide:** a separate camera at (−10.193976, 9.763, 52.377853) looks at (−13.771074, 7.763, 49.693757) with a 76° field of view.
- **P, normal player camera:** east −22.71, south 39.35, yaw 1.54, pitch 0.14 on LIB level 2. **P wide:** a separate camera at (−19.7, 9.2, 37.9) looks at (−24.45, 8.15, 38.69).

Wide coordinates are east, elevation and south in metres. The page script places the wide cameras, as the existing sound checks do.

The fixtures are generated tones in real chunk files, marked `qa-` and refused by a release build.

- **`qa-grid`** is a cue at 120 BPM in 4/4. Its intro is 192,000 frames, or 4 s. Its loop is 768,000 frames, or 16 s in 4 chunks. Its stereo sting is 96,000 frames, or 2 s. `low` is a 110 Hz mono sine, `pulse` is a mono click on each beat, and `harmony` and `lead` are stereo sines at 440 and 880 Hz. It can exit on every bar.
- **`qa-song`** is a 130 s stereo track of 6,240,000 frames. That is 32.5 chunks, so it has 33, and the last has 96,000 frames. It holds a 220 Hz tone, except from 30 to 31 s, where a 1,000 Hz tone stands for an explicit word. The clean version is silent in that second.
- **`qa-grid-b`** has the same shape as `qa-grid` at other pitches, so the two share no cached audio.
- **`qa-many`** is an index of 733 records. Its pages hold only silent rows.
- **`qa-bad-digest`, `qa-no-file`, `qa-staged` and `qa-expired`** each have the one fault in their name. The fixture build admits them so that the runtime's own checks are tested.

For every milestone, save a paired frame with the item on and off at O, O wide, P and P wide. "Off" is a view build of the commit before the milestone's first change. Freeze motion and the HUD. Every RGB byte must match within one level, and calls and triangles must be equal. In milestones 1 and 2 nothing new runs in the game, so the pictures prove only that.

### Checks

1. Milestone 1, with pictures at O and O wide, validates the complete valid fixture record in Node, then changes one field per run. Shares of 10,000 pass, and 9,999 and 10,001 fail. Remove each of the ten ownership lines in turn and require ten different named failures. `generated` authorship and a named performing rights society without permission must both stay `staged`. The paired pictures must meet the shared limits.

2. Milestone 1, with pictures at P, runs the melody comparison with two 32-note fixtures. With 12 matches expect 100 × 12 / 32 = 37.5% and no request for comparison. With 13 expect 40.625% and a request. Transpose one melody by 7 semitones and require the same result. An empty melody must request the human part only. The report must contain "outside music not checked by this tool". Require two different listener names, neither of them the author.

3. Milestone 1 edge case, with pictures at P wide, supplies a brief with "In The Style Of", an explicit radio track with no clean version, a traditional tune, and a record moved directly from `briefed` to `approved`. Require four failures and unchanged files. Delete one row of `demand.json` and require its owner's name. With all rows require 27 owners and 564 + 21 + 148 = 733 works.

4. Milestone 2, with pictures at O and O wide, renders the `qa-grid` score twice with the pinned renderer or its test tone source. Require equal bytes, or preserve the first render and record that the renderer does not repeat. Require an intro of 192,000 frames and a loop of 768,000 frames in all four stems, and one stereo sting of 96,000 frames. The stem sum must match the mix within 0.000001. Measure all 15 stem combinations, each at or below −2 dBTP. For the loop, compare passes two and three within 0.00001 and run eight cycles, or 8 × 768,000 = 6,144,000 frames.

5. Milestone 2, with pictures at P, packages `qa-song`. Require 33 rows, a last chunk of 6,240,000 − 32 × 192,000 = 96,000 frames, and equal frame counts for mix and clean. Before gain, both masters must match outside frames 1,439,520 to 1,488,480. Those are 30 × 48,000 − 480 and 31 × 48,000 + 480. Feed the level gate −23.01, −23.0, −22.0 and −21.99 LUFS and require fail, pass, pass, fail. A quiet 4 s opening must pass if the complete track passes.

6. Milestone 2 edge case, with pictures at P wide, tries loop remainders of 0, 47,999 and 48,000 frames and requires pass, fail, pass. Import a silent chunk and require a row without a file. Stop an import after its temporary write, then run it again and require one valid file. Start two imports together and require one winner. Change one byte of one chunk and require the listening record to become invalid. Encode one real rendered passage with quiet and loud sections, and report whether 0.98 and −50 dBFS suit it.

7. Milestone 3 at O and O wide starts the game with `qa-many`, and the driver holds the index reply for 2 s. Hold the forward key and require the player to move during that wait. Require one index request, no page request and no audio request. Then attach 64 pages in ID order, aborting each signal after its page loads. Attach page 65 and require only page 1 to be removed. In a fresh run keep all 64 holds, ask for page 65, and require `busy`, all 64 pages kept and zero audio pins. The bundled JavaScript must contain no fixture title, and the index at most 733 × 1,000 = 733,000 bytes. A second run rejects the index with a network error and requires `walk.things.ready` to resolve.

8. Milestone 3 at P prepares `qa-song` for radio with offset 1,392,000 frames, or 29 s. `musicQA` plays the lease through the existing `programme()` helper as a loop intent on the radio bus. The catalogue must select the clean version, and the mixer audit must accept its record. Offset 29 s lies in chunk floor(1,392,000 / 192,000) = 7. Record 4 s and require silence between 1 and 2 s of playback, allowing 10 ms at each edge, with the 220 Hz tone on both sides. Ask for the explicit venue mix in a fresh run and require the 1,000 Hz tone there. While it plays, call local `withdraw` at 3 s and require silence by 3.02 s plus one audio block. All versions must become unavailable and every pin must be zero. After a reload the track must be available again, since the build did not change.

9. Milestone 3 edge case at P wide runs separately with a blocked index request and with each of the four faulty fixtures. Require the named reason, no sound and working player movement each time. From Node, request a path with `..%2f`, a name in uppercase hex, a 63-character name and a listed file. The URL parser removes a plain `../` first, so it tests nothing. Expect three 404 replies and one 200 reply with the immutable cache header. For the listed file, require 200 to HEAD and 304 to its ETag. Require the five old sounds to keep the same pending status as before.

10. Milestone 4 at O renders `qa-grid` offline through `musicQA`, starting at audio time 1 s with all stems at gain 1. The intro ends at 1 + 4 = 5 s. Loop chunks start at 5, 9, 13 and 17 s, and the second pass starts at 21 s. Clicks must be on 24,000-frame spacing with zero frames of drift through ten passes, or 160 s. In a second render, call `setStem('lead', 0, 'bar', 1)` at 6.3 s. The fade must start at 7 s, have half gain at 7.5 s and end at 8 s. Then play the cue live for 24 s, past its first loop seam, with `walk.audioQA.record` on. `trace` must show one voice, and the player must report no underrun. Press the pause menu key and require `interrupted`, zero pins and a refused second use of the instrument.

11. Milestone 4 at O wide repeats the offline start and calls `leave('bar')` at 22.3 s. Bars in the second pass start at 21, 23 and 25 s. Require the sting at 23 s, silent loop stems by 23.02 s and the end at 23 + 2 = 25 s. In fresh runs request the exit 4,800 and 4,799 frames before 23 s. Expect 23 s and 25 s. Call `leave('now')` in another run and require no sting.

12. Milestone 4 edge case at P and P wide first renders offline, withholding the second loop chunk of `lead` beyond 9 s. Require silence in `lead` only, with a return at 13 s and unchanged clicks. Withhold the same chunk of `low` and require all stems to stop at 9 s with `underrun`. Live, block one stem's file before ready and require no sound and zero leases. Then run `qa-grid` and `qa-grid-b` together with their stings. Read `SoundAssets.stats()`: settled `local` must be at most 21,504,000 bytes. `maxLocal` should be at most 24,652,800. A third must return `busy`. In a fresh run, hold four `qa-song` leases of two different chunks each, or 12,288,000 bytes, and start one cue. It must start, and a second must return `busy`. After disposal require zero pins, jobs and voices.

13. Milestone 4 performance at O and P uses the real `performance.now` and calls `query`, `get` and `position` 10,000 times each on `qa-many` and an active cue. Drop one warm batch and take the median of five. Require at most 10 ms per batch for `get` and `position`, or 0.001 ms per call, and at most 1 ms per `query`, or 10,000 ms per batch. These limits are chosen, not timed. A still frame must cause no new request.

14. Milestone 5 at O plays the reference score cue and both title works live through their real queries, with the pause menu closed, and at O wide records the same output from a separate run. Loop each title work twice. Compare event times with the bar formula. At P play the bed, venue, busker, festival and both radio works for their full length. Each approved work must have its rights record, two listeners and measured level. Staged works may run only through the preview page of `review.mjs` and must be labelled as staged in the result.

15. Milestone 5 edge case at P wide makes two view builds with `withViewBuild`, one with `MUSIC_STORE` holding a stored fixture and one with an empty folder. The first index must list the fixture. The second must list only works whose files are committed, and no request may fail. Withdraw one title theme and require its variation to be reported for review, since it uses the same composition. Run all 27 dependant queries. Report real, fixture and empty results as three counts that sum to 27. The coverage report must list every missing singer, author, document and listener by role. Run one release build. Until the five old sounds are approved it must be refused for them, never for a music file.

16. Milestone 5 listening is done by two people on Ralph with sound switched on and the window in focus. Each hears every reference work once through speakers and once through headphones, then the five listed joins. They check level against speech, clicks, loop tails, bar exits, tags, words and resemblance. If no person is available, report it as missing and leave every affected work staged.

At each milestone run `tests/original-music-pipeline.test.mjs` and the existing tests listed under Interfaces.

## Out of scope

- Schedules, hosts, speech, advertisements, jingles, song order, dial positions and reception belong to voice-pipeline, radio-broadcast-system and the station items.
- Cue choice, danger rules and stem gains over time belong to dynamic-score.
- Buses, voices, ducking and volume belong to audio-system and audio-mix-and-priorities.
- Performers, stages and dancing belong to the busker, venue, festival and dance items.
- The other 724 planned works belong to the items in the demand table.
- Licensing existing commercial songs, music upload by players and live song generation are not part of the game.
