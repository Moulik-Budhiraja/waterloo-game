# Contacts app and call screen

## Summary

The phone gains a Contacts app with three tabs: Recents, Contacts and Keypad. Contacts lists every resident whose number the player has been given and every listed business, each with a picture. A person's page says how they met and what the player has learned about them. During a call a small card at the right of the play view shows the caller, the call time and controls for mute, speaker and hang-up while the player keeps walking, running or steering. Friends, the player's employer and people the player has hurt ring in, and each call can be answered, declined or ignored. Any line without a recording is written on the card.

## References

I read these sources on 24 December 2026. I could not play video or run the game on this computer. Timings marked "counted by" come from the named spec. My own values are marked "chosen" and need confirmation in the running game. Statements about existing code were traced in the source, not run.

- [Game direction](../direction.md) sets the GTA V benchmark, the ban on taking away movement, and the rule that text never hides.
- [GTA V phone crop](https://tenor.com/view/sennyk4-grand-theft-auto-emiok-senny-gta-5-gif-3620418726824614949), 3 March 2024, 113 frames at 20 fps, counted by [phone-in-hand](phone-in-hand.md) and [phone-shell](phone-shell.md). The card appears at frame 1 (0.05 s) and is level at frames 7 to 8 (0.35 to 0.40 s), so it settles in 6 × 50 = 300 ms. "Incoming" at frame 44 (2.20 s) becomes "connected" with a red end control at frame 45 (2.25 s), with no blank frame. Take the 300 ms rise and the single surface that changes in place.
- [GTA Wiki, Mobile Phone](https://gta.wiki/w/Mobile_Phone). In GTA V dead characters stay in the contact list, and in GTA IV a knock to the character ends the call. Take both rules.
- [Gamer Tweak, dialling numbers in GTA 5](https://gamertweak.com/dial-phone-numbers-gta-5), 10 August 2023. The keypad is reached from inside Contacts. Take that.
- [PC Gamer on Cyberpunk 2077's calls](https://www.pcgamer.com/seriously-cyberpunk-2077-stop-it-with-all-the-phone-calls-and-texts), 23 December 2020. Calls there answer themselves, cannot be declined and talk over a conversation. Avoid all three.
- [Apple, While on a call](https://support.apple.com/en-asia/guide/iphone/while-on-a-call-iph3c9951d7/15.0), iOS 15 edition. Mute, keypad and audio sit together, and another app can be used during the call. Take both.
- [Android call-style notifications](https://developer.android.com/develop/ui/views/notifications/call-style). An incoming call has Answer and Decline, an ongoing call has Hang up, and both rank above other notices. Take this.
- [Precise tone plan](https://en.wikipedia.org/wiki/Precise_tone_plan) gives ringing tone as 440 + 480 Hz, 2 s on and 4 s off, busy as 480 + 620 Hz at 0.5 s on and off, and reorder as that pair at 0.25 s on and off. [DTMF](https://en.wikipedia.org/wiki/Dual-tone_multi-frequency_signaling) gives the keypad rows as 697, 770, 852 and 941 Hz and the columns as 1209, 1336 and 1477 Hz.
- [Rogers community answers](https://communityforums.rogers.com/t5/Android/Rings-before-voicemail/td-p/347659) say that Canadian wireless phones go to voicemail after about 20 s. I read only a search extract, so it is a guide to scale.
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) sets 4.5:1 for text and 3:1 for essential symbols, as already used by phone-shell.
- Project sources: the specs for phone-shell, phone-in-hand, [phone network](phone-network-and-numbers.md), [voice pipeline](voice-pipeline.md), [resident model](resident-model.md) and [relationships](relationships.md), and the code under `src/things/` for the last four and the other features named here. phone-shell and phone-in-hand have no code yet. phone-calls and notification-system have wishlist entries only.

## Player experience

I am crossing the Arts Quad when the phone rings. A card rises at the right edge with Nora's face, her name and "Friend", because we have become friends. Still walking, I press Y and the same card says 0:00, with Mute, Speaker and End. My hand takes the phone to my ear and I keep my pace. I break into a run while she talks. When she hangs up, the card says "Call ended · 0:08" and goes away.

If I am busy I press N, or I do nothing and the ringing stops. The phone tile then shows a 1. In Recents her row says "Missed", and one press calls her back.

I open Contacts to find someone. The people I know come first, with portraits that look like them. Nora's page says "Traded numbers in person · Arts Quad · September 17, 2026", then what I know: she is a friend, and I carried her books. It does not tell me how much she likes me. Below the people is every listed business. I type "pizza" and six places remain.

The keypad beeps as I type. If I dial a number I was never given, I hear the fast busy signal and read "Can't connect to this number", whether the number is wrong, private or belongs to someone who has died.

If someone I hurt calls and I never learned who they are, the picture is a grey outline and the card shows only a number. When I answer, a tight voice says "You hurt me. I haven't forgotten that. Stay away from me", and they hang up on me.

In a good version the ring never costs me control and the picture is unmistakably the same person. In a bad version the phone page opens by itself and I stop in the road, or a contact page reads like a database of secrets.

## Behaviour and numbers

### Who appears in Contacts

People are the residents in `network.contacts('player')`. Businesses are the rows of `network.businesses()`. Read both again on each `contactsChanged` event and each time the page opens. A new branch sends no event, so it appears at the next opening.

A person stays in the list until the player removes them. Keep an own saved card for each granted resident with the ID, last known name, number, origin, grant instant and place. `network.contact` returns undefined alike for a person who died, left, was blocked or was removed, so read `grant`, described under Interfaces, to tell these apart. For death or absence, keep the card unchanged and show no reason. Calling them fails like any unreachable number. For a block, show the row with "Blocked" and an Unblock action. For a removal, delete the card.

A person whose number arrived only by caller ID (network origin `identified`) appears in Recents. They join the Contacts tab when the player presses "Add to contacts".

Sort people by name with `localeCompare` in the current locale, then by ID. Sort businesses the same way below the people. Show the headings "People" and "Businesses" with their counts. With no people yet, show "Trade numbers with someone to add them here." under People.

Create 24 rows at first and add 24 more when the scroll position is within 112 px of the end. The number is chosen for a panel of about five 56 px rows. The town file and the listings allow 2,493 + 217 = 2,710 rows, and street walkers outside that file add more, so there is no fixed upper limit.

### Search

One field above the list filters both groups on each input event. Normalise the query and the names with NFD, remove combining marks, convert ’ to ', and lower the case. A query containing a letter matches any name that contains it. A query of three or more digits with no letters, ignoring spaces, parentheses, hyphens and a leading +1, matches numbers that start with it. One or two digits are treated as text, so that "7" finds "7 Star Convenience". An empty query restores the list and the scroll position. No match shows "No one by that name or number".

I ran these queries over the 217 business names: "pizza" gives 6, "cafe" 10, "tim" 6 and "clinic" 3. The digits 519013 give 2 businesses, Browsers Café and Graduate House, and also Nora once her number, 519-013-1375, is granted.

### A person's page

Show in this order: a 96 px picture, the name, one relation line, the number, Call and Text, "How you met", "What you know", the last five calls with this person, then Block and Remove. Block and Remove ask once in place: the buttons "Remove" and "Keep" replace the row, with focus on Keep.

The relation line is the player's own side of the relationship, read with `relationships.read('player',id).stage`. Show "Partner", "Close friend", "Friend" or "Acquaintance", nothing for stranger, and "You don't get along" for rival. Never read or show the other person's side, any number, or a trait. Today it rarely passes Acquaintance: delivering Nora's books raises the player's liking of her by 1, and Friend needs familiarity 2, liking 3 and trust 1.

"How you met" has one line from the grant, in the pattern text · place · date, and omits any part that is unknown.

| Network origin | Text |
|---|---|
| meeting | Traded numbers in person |
| books | Met through Nora's books |
| job | Met on a job |
| identified | Called you |

The place is recorded when the grant event arrives. Use the active room's building name, else the nearest `city.stops` place within 60 m, else omit it. That list holds only Arts Quad, University Shops Plaza and UW Station. The 60 m limit is chosen to keep the whole Arts Quad under one name. Books grants use "Lester Street". Dates use the `instant` format of the localized text system.

"What you know" lists at most eight lines, newest first, and only facts from this closed list. Eight is chosen.

1. Favours the player owes, from `relationships.obligations('player',id,0,100)`: "You owe them a favour" or "You owe them {count} favours".
2. Favours owed to the player, from the same call with the two names exchanged: "They owe you a favour" or the counted form.
3. Shared events. Use `residents.recall(id,{person:'player'})` and keep a memory only if its channel is `direct`, its actor is `player`, and it is not marked pending. Event `books` with outcome `delivered` gives "You delivered their books". Event `incident` gives "You had a run-in". Show the same event kind once, with its newest date. Ignore every other event name, including the `phone` memory that each number exchange writes.
4. Facts told to the player through `disclose`, described under Interfaces: home, job, languages, birthday, family and taste.

With none, show "You haven't learned anything else yet." Never list a memory about anyone else, a fact that no one disclosed, or a victim's opinion.

### A business page

Show a 96 px tile with its category icon, the name, the category, distance and direction, the number, its opening state, and Call. The category comes from the tenant table in `src/things/map-icon-set/campus.ts`. A business missing from that table uses the icon `place` and no category word. Show "Open now" or "Closed" only for a business with a registered branch record. Nothing calls `registerBranches` today, and `network.open(key)` returns true without a record, so today the page shows no opening state until business-hours-and-staffing registers them.

Distance is the straight line from the player, rounded to 10 m below 1,000 m and to 0.1 km from there. The position is the coordinate pair in a `foods` key, or the centroid of the block with the same ID in `public/assets/campus.json` for `shops` and `blocks`. All 126 shop and 46 block IDs are in that file. Omit the line without a position. Three businesses are named Subway, so the line is needed. From (57.8, 58.1) the campus Subway at (−266.87, −233.25) is √(324.67² + 291.35²) = 436.2 m away, shown as "440 m northwest". Directions use eight equal sectors of 45° centred on north.

### Pictures

A person's picture is a portrait of the body the player sees in the street.

Resolve the body in this order.

1. If the crowd is drawing this person now, use that actor's own role and palette. Find it by comparing `residents.resolve('city',r.id)` with the ID for each `r` in `crowd.selected`. Save the two numbers on the contact card and use them later. `crowd.outfit(r)` picks the model from what the walker is doing, and draws some town residents, such as Lee (`p0026`), without their `appearance.model`.
2. The four Lester residents p0001 to p0004 use the models of `homes.actors`, loaded from Ivo.glb, Maya.glb, Nora.glb and Bea.glb, in their original colours.
3. A town resident uses `appearance.model` and `appearance.palette`. In the current file all 2,493 residents carry a model: 509 varsity, 501 reader, 502 runner, 513 pedestrian and 468 scholar.
4. Anyone else, or any failed load, gets the first letter of their name on a coloured tile.

Draw the head and shoulders into one shared 192 × 192 target with four samples. Aim at the Head bone plus 0.02 m up. The frame is 0.44 m high at a vertical field of view of 28°, so the camera stands 0.22 / tan 14° = 0.882 m in front. Turn it 12° to the person's left and add one key light at 45° above and one fill at a quarter of its strength. These values are chosen. Use a neutral pose with the arms down on a plain background in the person's tile colour.

The eight tile colours are #1c4e80, #7a3b52, #2f5d3a, #6b4a1b, #4b3f72, #8a3b1f, #1f5f66 and #5a4a42, chosen as muted colours. White on each measures 8.57, 8.16, 7.64, 8.01, 9.32, 7.70, 7.27 and 8.42 to 1. The index is the 32-bit FNV-1a hash of the ID modulo 8, which gives 2 for `p0003`, so Nora's tile is #2f5d3a.

Draw at most one portrait per rendered frame, after the main render and with the renderer's target and state restored, and only for a row that is on screen or for a ringing caller. A render target receives linear light without the game's exposure, so convert to sRGB while copying the result into a 192 × 192 canvas. Keep the 48 most recently used. A person known only by caller ID gets the grey outline on #3b4a4a until added to Contacts.

### Recents

Record a row when an outgoing call is admitted or a ring starts. Each row holds a stable event ID, the party, direction, outcome, instant and connected seconds. Outcomes are connected, no answer, missed, declined, busy, voicemail and failed. Keep the newest 100 rows. The cap is chosen, and is estimated at 100 × 160 B = 16 kB in the save.

Show newest first. Merge neighbouring rows with the same party, direction and outcome on the same Toronto date, and show the count, as in "Nora (3)". Each row has the picture, the name, an arrow with a word, and the time or date. Pressing a row calls. A 44 px "i" button opens the page. Missed uses #8f1d17 on the day background, 7.81:1, and #ffb4a8 at night, 8.22:1, always with the word "Missed".

The app badge is the number of missed calls newer than the last time the Recents tab was shown. It uses the shell's 99+ rule. Opening Recents clears it.

### Keypad

The page has a number field, twelve keys in three columns, Call and Delete. Keys are 80 × 48 px with 8 px gaps, which fills the panel's 256 px inner width. The page needs 324 px of the 346 px below the header and tabs.

A key acts on release inside the key, as every other button does, and adds one character. The number field is a real `<input>` in a `<form>`, with `inputmode="none"` so that no system keyboard opens, and it keeps the focus while this page is open. The UI framework stops every key event while a panel is open, and the keys 1 to 9 press the panel's first nine buttons unless an input has the focus. So read characters from the `input` event and Enter from `submit`, never from `keydown`. Accept 0 to 9, *, # and +. Hold the Delete button for 500 ms, a chosen long press, to clear the field. The field accepts 20 characters, enough for the 17 of "+1 (519) 013-1375". Format ten digits as 519-013-1375.

Each key plays its two DTMF tones for 100 ms at gain 0.02 each on the interface bus. Both are chosen, the gain near the existing interface tones of 0.031 and 0.044. Make this item's tones as instruments registered with `AudioService.register`, whose handles can be stopped. The existing `sound.engine.tone` fades over its length and cannot be stopped.

Below the field, show the match from `network.resolveDial('player',text)` as soon as it resolves: the contact's name and picture, or the service name. Call with an empty field fills in the last dialled number.

`resolveDial` returns a contact, the Kitchener service or the emergency service. The first two go to the call owner, Kitchener as "City of Kitchener". The third goes only to the handler from phone-emergency-calls. Until that handler exists, show "Emergency calls aren't available yet" under the field as soon as 911 is typed, keep Call disabled and make no call record. An unresolved number of ten digits plays the reorder tone, 480 + 620 Hz, for four cycles of 0.25 s on and 0.25 s off, 2.0 s in total, with "Can't connect to this number". Any other length keeps Call disabled with "Enter ten digits".

### The call card

One card shows one call. Its base width is 232 px with 8 px padding, leaving 216 px. The width is chosen for a 320 px phone. The first row has the picture, the name in 16/22 px type and one status line in 14/19 px. The second row has the buttons.

| Phase | Status line | Buttons |
|---|---|---|
| Incoming | Relation, or "Incoming call" | Answer (Y), Decline (N) |
| Dialling | Calling… | Mute (B), Speaker (V), End (N) |
| Connected | Time as 0:00 | Mute (B), Speaker (V), End (N) |
| On hold | On hold · 0:00 | Mute (B), Speaker (V), End (N) |
| Voicemail | Voicemail · 0:00 | Mute (B), Speaker (V), End (N) |
| Ended | Reason, and the time if it connected | Call back, only for a dropped call |

Two buttons are 104 px wide and three are 66.7 px wide. With a one-line name the card is 8 + 44 + 8 + 44 + 8 = 112 px high. The longest listed name has 50 characters and wraps, and the row grows. Every button shows an icon and a word, and on a keyboard also its key.

The time counts whole seconds from the answer, as 0:08, then 12:34, then 1:02:03 from one hour. It keeps counting on hold.

Place the card in the framework's `notice` slot at the right edge, starting 52 px below the safe top. The framework keeps it 8 px clear of occupied areas and the 44 px aiming square, and hides it if nothing fits. On a 320 × 480 phone I computed about 146 px of free height there from the layout code, so the 112 px card fits but not one with a two-line written line. When the measured card does not fit, apply these steps in order until it does: remove the picture, show a written line in place of the name (8 + 19 + 38 + 8 + 44 + 8 = 125 px), then show the words that fit and a More button that opens the call page. Never shrink the text, the status or a button.

The card rises 24 px and fades in over 300 ms, from the counted GTA V rise. Its buttons work from the first frame. Change the time by writing the status text node once per second. Call the framework's `present` only when the phase, line or buttons change, because it repaints the entry and can discard a press in progress. Changing phase never replays the rise. The card leaves over 160 ms. With reduced motion both are instant. "Ended" stays for 1.2 s after a normal end and 2.4 s after a failure, both chosen.

### Keys while playing

Y answers. N declines a ringing call and ends any other call. B toggles mute. V toggles speaker. I found one other use of these keys in `src/`: the Route 30 bus duty in `src/shift.ts` uses B to board and V to change view. Calls are held during that duty. The keys work only while a call exists, and each acts once on keydown. Ignore repeat, Ctrl, Alt, Meta, composition and editable fields. They do not stop movement, close a menu or move focus. The card always shows the current binding.

On touch the buttons act on release inside the same button. Handle `pointerdown` and `pointerup` for each pointer, as the stick does in `src/input.ts`, because a browser may not send the `click` that framework buttons use for a second finger while the stick is held. A touch that began before the card appeared does nothing to it. Ignore touches that begin in the card's first 250 ms, chosen as about one simple reaction time, so that a thumb already on its way cannot answer.

### One call from press to end

Outgoing, from the press at time 0:

1. At 0 the app asks the call owner to dial. The owner admits the line once. A refusal shows its reason at once and records "failed". An acceptance shows the call page, or the card if Contacts is closed, and records the row.
2. From 0 the ringing tone plays in the phone voice: 440 + 480 Hz at gain 0.02 each, 2 s on and 4 s off.
3. The call owner decides what happens: answered, voicemail, hold, busy, or no answer. Without a decision the ring ends after four cycles, 4 × 6 = 24 s, with "No answer". This is chosen from the reported 20 s.
4. On an answer the tone stops, the time starts at 0:00 in the same update, and the ear route starts.
5. Either side ends it. Later events for that call are ignored.

Incoming, from the accepted ring at time 0:

1. At 0 the card shows and the ringtone starts. The player's position, speed, aim, hand and focus are unchanged.
2. Y or Answer connects. The ringtone stops and the card changes in the same update. The person's first line starts 0.4 s later. The pause is chosen.
3. N or Decline stops the ring and hides the card in the same update. The caller goes to voicemail if the call owner offers it. The row says "Declined".
4. If nobody acts, the ring stops after 24 s with "Missed", and the badge grows by one.
5. If the caller gives up first, the result is also "Missed".

An answer and a hang-up in the same update are ordered by arrival. If the hang-up is first, the row is "Missed".

The ringtone is an original phrase of eight notes in each 2 s burst: 587, 880, 740 and 988 Hz at 0, 0.22, 0.44 and 0.66 s, repeated from 1.0 s, each 0.18 s long at gain 0.05 on the interface bus. Then 4 s are quiet. Do not copy a real or game ringtone. Attach each burst to subtitles-and-captions with category `call`, which already has the caption "[Phone rings]".

### Mute, speaker and hang-up

Mute is a state of the call, held by the call owner. It stops the player's own outgoing speech and does not silence the other person. The voice pipeline's `mute('microphone')` ends the current outgoing turn for good, so call it once if the player is speaking and refuse new outgoing turns until mute is off. The button then shows a crossed microphone, the word "Muted" and a white background. Each call starts unmuted.

Speaker changes the route from `phone` to `speaker` and back. The speaker point is the phone's position from phone-in-hand, or 1.0 m above the player's feet while the phone is stored. The voice pipeline ignores the `endpoints` argument of `reroute` today, so the call owner must supply `point` in the original request. If a reroute returns false and the voice is still live, keep the old route and leave the button unchanged. A reroute can also fail after it has let go of the old route, which ends that spoken turn. Then change the button, write the rest of that line on the card and start the next line on the new route. Speaker lowers the phone from the ear through phone-in-hand.

Use the speaker automatically when the ear route is refused: both hands full, a helmet, driving or cycling. Show the button as on.

End stops the voice, tones, ear route and call power in the same update.

### Written lines

Each spoken line has a text key. When the call port reports the line as voiced, the caption service shows it and the card does not. This item cannot ask the voice pipeline itself: its consumer row has no routes, so `prepare` and `speak` both throw. The voice pack holds no takes, so today every line is unvoiced. Then write the line on the card under the status, in 14/19 px type, with the speaker's words only. Hold it for its length in characters divided by 15 per second, a chosen subtitle speed, plus 0.6 s, limited to between 2 and 7 s. A 96-character line reaches the limit: 96 / 15 + 0.6 = 7.0 s.

Lines follow each other after 0.3 s, and the caller hangs up 0.5 s after the last. Both are chosen.

### Who calls the player

The ring rules live here, with three starter reasons to call. Later items add more through `requestCall`. Due times use the game clock. It runs at one game second per real second, and stands still while the player has fixed the time in the weather panel, so nothing new comes due then.

**Friends.** Once per Toronto date, consider each living resident from `relationships.contacts('player',{living:true})` who holds the player's number and whose own stage toward the player is friend, close friend or partner. Let u be the FNV-1a hash of `friend/{date}/{id}` divided by 2³². They call that day if u < p, where p is 0.10 for a friend, 0.20 for a close friend and 0.35 for a partner. The minute is 600 + floor(u / p × 660), from 600 (10:00) at u = 0 to 1259 (20:59) as u approaches p. Choose the earliest call of the date when the date starts or the game loads, and drop it if its minute has passed. The rates are chosen. The game has no sleeping state yet, so these hours stand in for it. Skip the call if that person's body in `crowd.selected` or the visible `homes.actors` is within 60 m of the player. A person who is not drawn counts as far away. Skip it also if the newest `recall(id,{person:'player',kind:'conversation'})` memory or connected call is less than 180 minutes old.

**The employer.** If `city.state.data.employment` has phase `booked`, a `day` equal to today and the clock reaches minute 845 (14:05), Aunty’s Kitchen & Cluck Clucks calls once. The shift starts at 840 and the roster counts a miss at 855. Drop it at 855 or if `city.atTill()` is true.

**Someone the player hurt.** When a resident gains an `incident` memory whose channel is `direct` and whose actor is the player, schedule one call for that incident. Only assaults and vehicle collisions name a victim, so a taken bag, a stolen car and shoplifting cause no call. Let u be the hash of `victim/{case}/{id}`. The delay is 20 + floor(u × 100) minutes, from 20 to 119. If it would ring outside 08:00 to 21:59, ring at the next 08:00 plus floor(u × 60) minutes. The victim must have no `death`, must not be `absent` in `residents.current`, and must hold the player's number or have met the player before the incident. `present` there only says that a body is drawn now. Each victim calls at most once in 7 days.

| Caller | Line 1 | Line 2 |
|---|---|---|
| Friend | Hey, it’s {name}. I was thinking about you. / Salut, c’est {name}. Je pensais à toi. | No emergency. Come say hi when you’re around. / Rien d’urgent. Viens me voir quand tu passes. |
| Employer | This is Aunty’s Kitchen. You were booked for 14:00. / Ici Aunty’s Kitchen. Tu commençais à 14 h. | Sign in by 14:15 or I’ll have to call Lee. / Pointe avant 14 h 15, sinon j’appelle Lee. |
| Victim | You hurt me. I haven’t forgotten that. / Tu m’as fait mal. Je ne l’ai pas oublié. | Stay away from me. / Ne t’approche plus de moi. |

In English with Nora, the friend call lasts 0.4 + 3.333 + 0.3 + 3.6 + 0.5 = 8.133 s. The employer call lasts 0.4 + 4.0 + 0.3 + 3.4 + 0.5 = 8.6 s. The victim call lasts 0.4 + 3.133 + 0.3 + 2.0 + 0.5 = 6.333 s, where 18 / 15 + 0.6 = 1.8 s is raised to 2.0 s.

When the first line of a friend's call has finished, commit one relationships outcome of kind `call`, which the service limits to one warm contact per day. Commit in the next update, never inside a resident-model listener, where a commit returns `invalid`. The employer and victim calls change no relationship. If phone-calls commits an outcome for the call, do not add one.

### When a call may ring

Hold a request, without ringing, while any of these is true: a blocking menu, conversation, map, lift, custody, bus or other work duty, photo mode, fast travel, a forced fall, or another call. Also hold it while the notification queue refuses it. Check again when the state ends. Drop it at its expiry. A request that never rang leaves no row, except that one held by another call leaves "Missed · While on a call".

Leave a chosen 10 minutes of game time between incoming calls that are not urgent. If two requests are ready, take the higher priority, then the earlier due time, then the ID in ASCII order. Priorities are urgent 3, employer 2, victim 1 and friend 0.

While driving, only urgent requests ring, as the notification system's wishlist entry asks. Others wait until the player is on foot or expire. A connected call continues on the speaker when the player gets into a car.

A phone that is flat, in airplane mode, suspended or without signal does not ring and records nothing. If the clock skips past due times while the phone could have received calls, record only the one with the highest priority as missed.

### Reasons shown

| Network or call reason | Text |
|---|---|
| no service, coverage, lift, unreachable | No signal, or for the other end, Can't be reached right now |
| flat, shutdown | Phone is out of power |
| airplane | Airplane mode is on |
| suspended | Phone service is suspended |
| busy | The line is busy |
| closed | They're closed right now |
| no answer | No answer |
| permission, expired, unavailable, unknown | Can't connect to this number |
| paired | Another phone is in use |
| emergency | Ended for an emergency call |
| knockdown, travel, custody | Call dropped |

A busy result also plays 480 + 620 Hz at 0.5 s on and 0.5 s off for four cycles, 4.0 s.

## States and edge cases

- **Call phases.** The phases are none, incoming, dialling, connected, hold, voicemail and ended. Only the call owner moves between them. The card ignores an older revision than the one it shows. A command names the call ID and revision, and a stale command does nothing.
- **Panel open.** The Contacts app has a call page with larger versions of the same controls and the keypad. Hide the card while that page is on screen. Over another app or menu, keep the card in the notice slot. Today the framework hides every small readout and stops the keys while a panel is open, so this needs the `live` addition under "What changes in existing code". Closing it does not hang up. P during a call opens the call page.
- **Ringing over a menu.** A ring that started in play continues if the player opens a menu, and the keys keep working there except in an editable field.
- **Phone in the hand.** The call card replaces the shell's Hand glance during a call.
- **Conversation.** An incoming call never interrupts a face-to-face conversation, and an outgoing call cannot be started during one.
- **Knockdown.** A forced fall, unconsciousness or custody ends the call with "Call dropped". A stumble, jump, sprint or shove does not.
- **Fast travel.** When a departure is accepted, end the call before the camera starts to rise. A rejected departure does not touch the call.
- **Lost, sold or dropped phone.** The network reports `shutdown` or `paired`, which ends the call. Contacts and recents follow the player to the new phone.
- **Signal loss.** The network ends the call. Show the reason for 2.4 s with Call back. Nothing redials by itself when signal returns.
- **Pause and hidden page.** Pause the ring clock, call clock, tones and written lines, and resume them from the same point. The voice pipeline ends a spoken turn when the page is hidden or loses focus and does not resume it, so start that line again from its beginning.
- **Blocked or removed during a call.** The network's review ends the call. Keep the row in Recents.
- **Same first names.** 2,493 residents share 56 first names, so the second line of a row shows the relation and how they met.
- **Day, weather and season.** The panel follows the shell's day and evening colours. The card always looks the same.
- **Failure to draw a portrait.** Use the letter tile, report once, and try again next session.
- **Failure to save.** Keep the session's rows and retry through the save service. Never repeat a grant, call or outcome.
- **Restart in a call.** Record the row at the start with outcome "failed" and update it at each phase change. After a reload the call is gone, no sound or pose returns, and its row shows the last known outcome.
- **Stop and late results.** On teardown, end ringing, remove the keys, card, tones and app, and release only this item's requests. Tag each portrait load and request with a generation, and discard results from an older one.
- **Setup errors.** A setup error in one Thing stops every feature and the map. `ctx.get` throws for an ID that is not in `requires`, and an uninstalled ID in `requires` stops the start. So never list an optional item there. Optional items attach through the hooks below, and a missing one is reported as unavailable.

Saved data, version 1, world scope: up to 100 recent rows, the contact cards with their model and palette numbers, the IDs added from caller ID, the instant Recents was last seen, the facts disclosed to the player, the last friend date, and up to 64 handled incident IDs with their victim's last call instant. A card is estimated at 120 B, so 2,493 cards would take 299 kB. Reject a malformed payload through `accepts`. An old save builds cards from `network.contacts('player')` with no place. Live calls, search text and portraits are not saved.

## Interfaces

### What this item provides

Put the Thing in `src/things/phone-contacts-and-call-screen/thing.ts` with ID `phone-contacts-and-call-screen`. Require its five wishlist dependencies, phone-shell, resident-model, voice-pipeline, phone-calls and phone-network-and-numbers, and also relationships, ui-framework, game-clock, audio-system, subtitles-and-captions, localized-text-system and save-state, which exist today.

- `openContact(id)`, `openKeypad(digits?)`, `openRecents()` and `callBusiness(key)` go through the shell's `open`. phone-maps-app uses the last one.
- `summary(id)` returns `{name, relation, met}` with the same privacy rules, for person-recognition-labels.
- `requestCall(owner, request)` returns accepted, duplicate, blocked, unavailable or invalid. A request has a stable event ID, caller ID, kind `friend`, `employer`, `victim`, `mission` or `service`, priority 0 to 3, due and expiry instants, line text keys and fields, and a `withheld` flag. An unknown kind is invalid. `cancelCall(owner,event)` withdraws it. The owner receives rang, answered, line finished, declined, missed, dropped and expired once each, in order. mission-contacts, outings-with-friends, social-family-visits and fines-and-collections will use this. `replaceReason(kind,owner)` lets a later item such as employers-and-workplaces take over one starter reason.
- `nextDue(from,to)` returns the first allowed request in a range for wait-and-sleep-interface.
- `disclose(owner,event,{id,topic,value})` records a fact that the player heard or read. Topics are home, job, languages, birthday, family and taste. The value is a text reference. Nothing calls it today, and the conversation items will.
- `attachEmergency(owner,handler)` accepts one handler for 911. It receives the dial event, supplies the call view and may add up to four answer buttons, for phone-emergency-calls.
- `attachPolicy(owner,read)` lets phone-settings-and-quick-controls supply silent, do-not-disturb and ringtone choices. Silent keeps the card. The default is sound on.
- `bindPortrait(owner,provider)` lets face-generator or phone-camera-photos supply a picture for an ID. The newest player photo comes first, then the face provider, then the built-in portrait.
- `pick(owner,filter)` opens the list as a chooser and returns one ID or nothing, for phone-banking-app.
- `read()` and `subscribe(fn)` give the card view, badge count and revision.

Every call above rejects a second holder of a single slot and an unknown topic or kind. Call listeners after the state change, each inside its own `try`, so that a failing one cannot stop the others.

### What it uses

- **phone-shell.** `registerApp` with local ID `contacts`, icon `contact`, routes `contacts` (root), `recents`, `keypad`, `person`, `business` and `call`, operations local, call and emergency, and the badge. The shell reserves this Contacts slot. Use the mount's `present`, `push`, `back` and `cleanup`, and `offerNotice` for ringing.
- **notification-system.** It comes later, and `offerNotice` returns unavailable without it. Until then, present the card directly in the framework's `notice` slot. When the queue exists, it permits the ring and places the card, and this item supplies the priority, the public text "Incoming call" and the authorised name.
- **phone-in-hand.** phone-shell needs it, so it is installed first. The call owner gives it the accepted route, and this item reads its position and refusals through the shell. If its ear route is refused, the card works the same without an ear pose.
- **resident-model.** `get`, `current`, `recall`, `resolve`, `subscribe` and `loadIdentity` for a paged ID.
- **relationships.** `read`, `contacts`, `obligations` and `apply`.
- **messaging-backend.** Text opens the shell's Messages app at the thread. Until phone-messages-app exists, call the existing `city.devices.conversations.open()`, which opens the list of people and not one thread.

### Hooks needed from phone-calls

phone-calls has no spec. This item needs this call port from it.

```ts
type CallView = Readonly<{
  id:string, generation:number, revision:number, direction:'in'|'out',
  party:string, kind:'resident'|'business'|'service', withheld:boolean,
  phase:'incoming'|'dialling'|'connected'|'hold'|'voicemail'|'ended',
  route:'phone'|'speaker', muted:boolean, seconds:number,
  reason:string, line?:Reference, voiced?:boolean
}>
```

The operations are `read`, `subscribe`, `dial(party,event)`, `offer(request)`, `answer`, `decline`, `hangUp`, `mute(on)` and `route(value)`, where the last five take the call ID and revision. phone-calls is the only owner of admission, answers, voicemail, hold, voices and the final release. It says in `voiced` whether the current line has a recording. This item never calls `prepare` or `speak`.

`port.ts` in this item adapts the names that phone-calls ships. If an operation is missing, it uses the built network service: `admit` with `incoming:true` for an offer, `complete` for an answer (which releases the line itself with reason `closed` if the business is closed), `release` for an end, `watch` for a lost line, and written lines in place of a voice. Without a decision an outgoing call ends with "No answer" after 24 s. The fallback never invents an answer. List what it supplies in `read().fallback`.

### Changes to the phone network

Make these small additions in `src/things/phone-network-and-numbers/` and extend its tests.

1. `grant(holder,subject)` returns `{origin, instant, event, state}` with state `granted`, `blocked` or `removed`, or undefined if there never was a grant. The saved events already hold these values.
2. `callback(key,from,to,active)` accepts a listed business as `to`. Today `available` requires a living resident. Accept `business(to)` with `open(to)` there and in the incoming test inside `permitted`.
3. In `apply`, let an accepted command with origin `meeting`, `books` or `job` replace a grant whose origin is `identified`. Today the first grant always stays, so a caller would never move to the Contacts tab after a real exchange.
4. `branch(key)` returns the registered state or undefined.

A victim who does not hold the player's number rings through the existing `callback(key,'player',victim,true)`, turned off when the call ends. A key works once, so use the call's event ID. When an unwithheld call from someone outside Contacts starts to ring, commit one `callback` command with origin `identified` from the caller to the player. A withheld call commits nothing and shows "No caller ID" with no call back.

### What changes in existing code

- `options()` in the network Thing adds the plain rows Contacts and Business directory to the phone home. Hide both while this app is registered and keep them, with their text keys, as the fallback.
- `tools/things/phone-network-and-numbers/check.mjs` presses Contacts at line 231 and expects "Nora · 519-013-1375". Change it to open Nora's row and read both there. Keep the old assertion for the fallback.
- `tools/things/capture-harness/schema.mjs` accepts only eleven key letters, without B, N, V and Y or those that check 2 types. Change the class to `Key[A-Z]`, add Backspace, and extend `schema.test.mjs`.
- `src/things/ui-framework/thing.ts` needs one addition in milestone 2: a definition option `live:true` for one HUD entry in the `notice` slot. While a panel, map or lift is open, `layout` still places that entry clear of the panel, it is not made inert, `run` accepts its buttons, and the keyboard filter passes the four call keys to it unless an editable field has the focus. If no place is free beside the panel, put the card over the panel's header.
- `src/main.ts` gains `walk.contactsQA` beside `walk.phoneQA`, on loopback with `?qa`, for tests outside the capture harness.
- The scripted pages stay with their owners and look the same: custody's legal aid and customer calls, `learning.ts` "Call Jin", `shifts.ts` "Call shift lead" and "Call out", and the Optometry desk. They hold no line, so they never show the card.
- `city.numbers` keeps `offer`, `topic`, `finish` and the QA fields. The audio mixer keeps reading `listenAnswered`, which already excludes ringing.

## Coverage

The app works everywhere on the map, in Waterloo and Kitchener, on foot, seated, on a bicycle, in a vehicle, indoors and outdoors.

I ran the directory code in this folder. It lists 217 businesses: 126 shops, 45 food points and 46 campus or city desks. All 217 keep a row, a page and a Call action. The population file has 2,493 residents, 534 of them under 18, and any of them can become a contact by the same grants. Street walkers outside that file, and residents created later by the city's paging, use the same path through `loadIdentity`.

Variants of the card are the six phases, three kinds of picture, two languages, text scales from 1 to 2, and touch or keyboard. The Coverage tool `node tools/things/phone-contacts-and-call-screen/audit.mjs` prints every business with its number, category, position and picture source, and every resident model with its portrait source. It must report no missing name or number, and it lists missing categories and positions.

## Art direction

The card is opaque #172222 with white text, 16.30:1, with an 8 px corner radius. The framework's own `#172222f5` is slightly transparent. Answer is white on #1f7a45, 5.35:1. End and Decline are white on #b3261e, 6.54:1, with a 1 px white border because the red measures only 2.49:1 against the card. Mute and Speaker are white on #3b4a4a, 9.27:1. When on, they turn to #192123 on white. Focus uses the gold #ffcf36 ring, 11.05:1 on the card. Shape and word always carry the meaning too.

Use Inter as the framework defines it: 16/22 for names, 14/19 for status and labels, 20/25 for page headings. A label may wrap, and the button row grows to its tallest button.

Draw nine new 16 px icons as single-path SVGs: answer, end, microphone, crossed microphone, speaker, keypad, incoming, outgoing and missed. Use the solid, rounded shapes of the map icon set, at 20 px on buttons and 16 px in rows.

Portraits must read as the same person seen in the street: same model, palette, skin and hair. Leave out rain, held things and the foot shadow.

There is no world geometry, so no distance variant is needed. The card and pages add no draw calls, triangles or textures. A portrait costs one extra render of one body. By calculation the shared 192 × 192 target with four samples uses 1.33 MB, and forty-eight canvases hold 7.08 MB of ordinary memory. Dispose the temporary body's cloned geometry and material straight after the copy. Creating a `Person` adds a weak reference to the global `humans` set. Delete that reference, never call `resident`, `owner` or `identify` on the body, and never add it to the city scene, because the animation audit counts bodies in that scene.

## Milestones

```json
[
  {
    "title": "Contacts, pages, portraits, search and keypad",
    "goal": "Replace the two plain phone rows with the Contacts app. It lists granted people and all listed businesses, shows portraits, how they met and known facts, searches, and resolves numbers on the keypad. Call is shown but disabled."
  },
  {
    "title": "Outgoing calls and the moving call card",
    "goal": "Place calls through the call port, show the call card with mute, speaker and hang-up while the player moves and over open menus, write lines that have no recording, and keep Recents."
  },
  {
    "title": "Incoming calls from friends, the employer and victims",
    "goal": "Ring through the notification hook with answer, decline, missed and suppression rules, caller ID, the badge and the three starter reasons to call."
  },
  {
    "title": "Every business, screen, language and dependent item",
    "goal": "Finish coverage for the whole directory, all screen sizes, French and large text, saves and restarts, the hooks for later items, and the performance budget."
  }
]
```

## Acceptance checks

Run `node tools/things/phone-contacts-and-call-screen/check.mjs N ../proof` for the checks through milestone N, writing to a new folder. The tool uses `run` from the capture harness with a fixed case for each check. The harness replaces the clock, random numbers and timers and advances 60 ticks per second. An input listed at a tick takes effect in the next tick.

Unless a check says otherwise, use device desktop, viewport 960 × 540, `when` 2026-09-17T12:00:00-04:00 (a Thursday), sky Clear, seed 37, a new save with $45, text scale 1 and en-CA. Pose Q is `[57.8, 58.1, 1.438, 0.084]` at the Arts Quad, ground 5.207 m. Record two cameras: `player`, and `wide`, a fixed camera at (61.632, 7.267, 58.612) whose angles the tool computes to look at (57.8, 6.407, 58.1). Only the `player` picture contains the card and the phone page. The `wide` picture shows the 3D world alone. Wait for `game`, `fonts`, `terrain`, `pose` and this item's own gate `phone-contacts-and-call-screen/ready`.

Milestone 1 registers a capture adapter with `registerCapture`. Its fixture sets contacts, blocks, removals, a death, disclosures, relationship stages and portraits. Contacts use an ordinary `trade` command with origin `meeting`, from the person to the player, instant equal to `when`. A friend stage uses two `visit` outcomes with different receipts through `relationships.apply`, because a direct commit cannot move the player's own side. Milestone 2 adds a scripted far end with an answer time, lines, a hold or an end time, labelled "test" in the trace. Milestone 3 adds call requests at a tick, an incident memory and the clock control. The scripted steps run in the Thing's own `update`. `observe` returns the card view and rectangle, badge, recents, tones and player position on every tick. Sound is off in the harness, so the tone rows are tones asked for, not heard.

The harness fixes the minute, which stops the game clock. Where a check runs in game minutes, the fixture calls `walk.clockQA.live()` and then `walk.clockQA.unpin()` in `prepare`. From then on 3,600 ticks are one game minute. Longer waits use `walk.phoneQA.advanceTo(instant)`.

1. **Milestone 1, Contacts at Q, player and wide views.** Grant p0003. At tick 30 press P, open Contacts at tick 90 and Nora at tick 150. Take stills at 120 and 210 in both cameras. Expect "People 1" and "Businesses 217", with 1 + 23 = 24 rows created. Nora's page shows her portrait on #2f5d3a, 519-013-1375 and "Traded numbers in person · Arts Quad · September 17, 2026". Q is √(12.46² + 15.14²) = 19.6 m from the point (45.34, 42.96). The Arts Quad stop is the crowd seat nearest that point. Record its real distance, which must be under 60 m. "What you know" shows "You haven't learned anything else yet." The portrait must show the model, hair and plum top of Nora.glb. The wide view shows the student standing still and no portrait body.

2. **Milestone 1, search, distance and keypad.** At Q with p0003 granted, open Contacts at tick 60. Type "pizza", "cafe", "519013", "zzz" and "subway", clearing the field with Backspace each time. Expect 6, 10, 3, 0 and 3 rows. Open the one with number 226-007-6338 and expect "440 m northwest". On Keypad type 5190131375. Expect Nora's name and picture and the field "519-013-1375". The trace has ten tone pairs, the first 770 + 1336 Hz for 5. Type 911 and expect "Emergency calls aren't available yet", Call disabled and no recent row.

3. **Milestone 1, edge case, no hidden information.** Run four cases at Q on the keypad: 519-013-1375 never granted, granted then removed, granted with Nora then dead, and the unassigned number 519-999-9999. Expect the same disabled Call in all four in milestone 1, and the same text "Can't connect to this number" from milestone 2. In the dead case Nora's row and page remain, with no mention of death. In a fifth case she is blocked, and her row says "Blocked". The fixture also gives Nora a memory about p0004 and a trust of 2 toward the player. Neither appears in the page or accessibility text.

4. **Milestone 2, an answered call while walking, player and wide views.** Grant p0003. Script an answer 6 s after dialling with the two friend lines. Open Contacts, call Nora by tick 150 and press Escape at tick 180. Hold W from tick 240 to tick 900. Let D be the dial tick from the trace. Expect one ringing burst from D to D + 120, an answer at D + 360, and the status 0:00 in the same tick. The first line appears 24 ticks later. Repeat the case without pressing Call. The player's position must match within 0.001 m on every tick from 240 to 900, so this item must not use `Math.random`, whose seeded sequence is shared. Take stills during the first line in both cameras. The card shows the name, picture, time, line and three buttons, clear of the 44 px centre square. The wide view shows the student walking with the phone at the ear. In another case open the phone's Home during the call. The card stays visible beside or over the panel, and B turns mute on.

5. **Milestone 2, controls on a small touch screen.** Use device phone, 320 × 480, with a connected call scripted to stay open. Hold the stick from tick 60 to tick 600. With a second finger tap Mute at 120 and 180, Speaker at 240 and 300 and End at 420. Expect mute on, mute off, speaker, ear, then "Call ended" with the time. Each changes once within 2 ticks of release, and the stick never drops. In a second case press where the card will appear, 10 ticks before it appears, and release 20 ticks after. Nothing may activate. All buttons measure at least 44 × 44 px, lie inside the safe area and stay 8 px clear of the stick, jump, sprint, phone, primary and interact buttons.

6. **Milestone 2, edge case, loss of signal.** At Q connect a call. At tick 300 the fixture calls `walk.phoneQA.place({place:'E2',level:0,grade:1,x:0,y:0,z:0,tunnel:true})`, which the coverage code rates 0 bars. Expect the call to end within 2 ticks with "No signal", the voice and tones stopped, the ear route released, and Call back present for 2.4 × 60 = 144 ticks. Restore with `place()` at tick 420 and send the old answer again. Expect no change, no redial and one row in Recents.

7. **Milestone 3, a friend's scheduled call.** Use `when` 2026-09-20T12:06:00-04:00, a Sunday, at Q, with the running clock, and Nora a friend who holds the player's number and has no conversation memory. The hash of `friend/2026-09-20/p0003` gives u = 0.01930. That is below 0.10, so the minute is 600 + floor(0.1930 × 660) = 727, which is 12:07. Hold W from tick 3540 to 3900. Expect the ring within 2 ticks of 3600. Press Y at 3720. Expect connected within 2 ticks on the same card, visible throughout. The lines last 8.133 s, so the call ends 488 ticks after the answer, within 2 ticks, with "Call ended · 0:08". Exactly one `call` outcome is committed. The player's position matches a case without the friend stage within 0.001 m. Take stills in both cameras at 3620 and 3760.

8. **Milestone 3, no answer and decline.** At Q request a friend call at tick 60 and do nothing. Expect ringtone bursts starting at ticks 60, 420, 780 and 1140, and the end at 60 + 24 × 60 = 1500 with "Missed" and badge 1. Open Recents and expect badge 0. In a second case press N at tick 180. Expect silence and no card within 2 ticks, and the outcome "Declined" with badge 0. In a third case the caller cancels at tick 200, and Y follows in the same tick. Expect "Missed" and no connection.

9. **Milestone 3, the employer and a victim.** Use `when` 2026-09-17T14:04:00-04:00 with the running clock and `walk.clockQA.seedOwners({shift:true})`, which books the player for today. Expect Aunty’s Kitchen to ring at minute 845, tick 3600, with 548-071-2064 on its page and its restaurant icon. Answer and expect 8.6 s of call. Repeat with phase `reserve`, as after "Call out", and expect no ring. `syncShift` turns `working` back into `booked` away from the till, so do not test that phase. For the victim use `when` 2026-09-17T12:00:00-04:00 and a fixture with case `check/incident` from the player to p0003, who has met the player and has no grant. The hash gives a delay of 20 + 61 = 81 minutes. Ask `nextDue` and expect 13:21. Force its due time to tick 60. Expect a grey outline and the number 519-013-1375, the lines "You hurt me. I haven’t forgotten that." and "Stay away from me.", and the end after 6.333 s, 380 ticks. Afterwards Recents offers "Add to contacts". Repeat for a victim who never met the player, and with event `report` in place of `incident`, and expect no request.

10. **Milestone 3, edge case, competing calls.** At Q queue a friend, a victim and an employer request, all due at tick 60, with the phone's Home open from tick 30 to tick 300. Expect no ring before 300, then the employer alone. End it at once. The next may start only after 10 minutes of game time, reached with `advanceTo`. Repeat the hold with Nora's conversation page at 308 Lester Street, opened as the phone network's `check.mjs` opens it. Skip 8 hours over three due requests and expect one missed row, from the highest priority, and none in airplane mode. Send a request during a connected call and expect "Missed · While on a call" with no sound or second card. With a call connected at University Shops Plaza, go to the nearest parked car, enter it with `walk.city.drive.enter` and expect the call to continue on speaker. In another case send `walk.activityTest.signal('down','world',{status:{down:true}})` and expect "Call dropped".

11. **Milestone 4, screens, languages and large text.** Show each phase at Q in en-CA and fr-CA, at text scale 1 and 2, in 320 × 480, 480 × 320, 768 × 1024 and 960 × 540, by day and at `when` 2026-09-17T22:00:00-04:00. Use Nora and "Yunshang Rice Noodle & Yang’s Braised Chicken Rice". Expect no clipped or ellipsised text, except the specified case with More, whose page shows the full name. Measured contrast is at least 4.5:1 for text and 3:1 for symbols. Tab reaches every control, and each has one accessible name. Take one wide still at each size.

12. **Milestone 4, the whole directory.** Run the audit. Expect 217 businesses with 217 distinct keys and numbers, and portrait sources for all 2,493 residents. In the game open and call the first, the last, all three Subways and one desk with the scripted far end. Then call once from each of University Shops Plaza `(268.4, −239.2)`, 308 Lester Street `(461.62, −688.55)`, on E2 level 1 at `(88.591, −69.318)`, loaded as pose E in [phone network](phone-network-and-numbers.md), on the seat nearest Q and on the bicycle at the nearest rack. Each call connects, the card's rectangle stays inside the safe area, and the wide picture shows the player there. Record the size of the save with all residents granted.

13. **Milestone 4, save, restart and later items.** Make 101 calls with the fixture and expect 100 rows, with the oldest gone. Stop the Thing during a portrait load and restart it, then finish the old load. Expect no late picture, no duplicate app and no leftover key handler. Attach a test emergency handler with four options, silent policy, portrait provider, replaced friend reason, contact chooser and mission request. Expect each to work, a second emergency handler and an unknown request kind to be refused, and the default behaviour to return after removal. A reload stops a harness run and its fixtures vanish, so test it in a plain Playwright page with `?qa`: grant p0003 and connect a call through `walk.contactsQA`, call `walk.things.flush()` and reload. Expect no sound, card or ear pose, one row for that call, and the same contacts and badge.

14. **Milestone 4, performance at Q, player and wide views.** Freeze the scene and compare no call with a connected call after portraits are ready, reading `walk.info()` straight after `walk.render()` until two readings agree. Expect 0 added draw calls, triangles and textures. After 48 portraits and disposing the app, geometry and texture counts return to the starting values. Then open the game outside the harness, which replaces `performance.now`. Run `walk.contactsQA.bench()`: five batches of 10,000 idle updates after one warm-up, with a median under 10 ms per batch. The connected update may change the page only once per second and on real changes. Building and copying one portrait must take under 8 ms, median of 48, on Ralph. Both limits are chosen and neither has been measured. Milestone 1 records the portrait time, and if it is over 8 ms, draw portraits only while a phone page is open.

## Out of scope

- Whether people answer, voicemail, hold, call-backs and calls between residents belong to phone-calls. Recorded voices belong to voice-pipeline.
- Choosing answers to a caller belongs to the conversation items. The starter calls need no reply.
- 911 dispatch, false reports and the responders belong to phone-emergency-calls.
- The banner queue, history, do-not-disturb and alert priority belong to notification-system.
- Ringtone choice and silent mode belong to phone-settings-and-quick-controls.
- Text threads belong to phone-messages-app. Taking a photo belongs to phone-camera-photos.
- The handset model and ear poses belong to phone-in-hand. The frame and Home belong to phone-shell.
- Call waiting, group calls, video calls and contacts typed in by the player are not included.
