Five milestones: track records with ownership and originality checks, rendering and packaging, a small catalogue for hundreds of tracks, synchronized cues with stems, loops and exits on the bar, and nine reference works.

Main references: GTA V and Red Dead Redemption music pages, Wwise and Audiokinetic loop guides, the Web Audio standard, Canadian and US copyright pages, SOCAN membership papers, a study of music copyright cases, VSCO 2 Community Edition and sfizz.

The spec was drafted on one computer and checked in the running game on another.

Checked in the game or its browser at revision d59661e5 (Chromium, on a Mac other than Ralph):
- Both test places, outside and in Dana Porter Library, are clear in their player and wide views, and the sound test tools put the player there.
- The pause menu stops the sound engine, and closing it starts the engine again.
- An offline render can stop at each 4 s boundary, wait and go on without changing a sample. The spec's tests depend on this.
- MP3 chunks from LAME decode to the exact frame count, mono and stereo.
- Decoding eight 4 s chunks two at a time takes 0.31 to 0.33 s.
- On a 44,100 Hz device, a plain join of two trimmed chunks can leave a one-sample error. One extra frame on each side removes it.

Checked in Node and in the code: chunk, memory, loop and exit sums, the plan of 733 works, station pools, the named files, tests and callers.

Corrected:
- Station pool sizes: the draft's two pools could run short, so the table now gives one-pool and two-pool counts.
- The player keeps a few neighbour frames when the device does not run at 48,000 Hz.
- Chunks add no MP3 padding, so the memory limit is exact.
- File sizes and row counts.

Still unconfirmed:
- Nothing in this spec is built, and no music was made or listened to.
- Fetching and decoding two crossing cues in time on Ralph, whether the encoder limits suit real music, and the catalogue's speed.
- A singer, authors, contracts and listeners are still needed. A qualified person must read the contracts.
