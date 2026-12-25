# Recognising people the player knows

## Summary

When the crosshair rests on someone the player has met, one small line beside their head says who they are to the player, such as "Priya · housemate". Someone the player has wronged without learning their name gets a line without a name, such as "the cashier you punched". A stranger gets nothing at all. The line appears after the crosshair has stayed on the person for a tenth of a second, and it is gone in the same frame in which the crosshair leaves them. It never shows a name, job or fact that the player has not learned. The player can switch the lines off.

Nothing in the game gives the player a tie such as housemate yet. "Priya · housemate" is therefore shown today only by the test control, and in play as soon as another feature writes such a tie. The lines that work with present play are acquaintance, friend and rival, and the deeds.

## References

All web pages were read on 24 December 2026 unless stated. No footage was watched or timed for this spec, because the computer it was written on cannot play video. Every timing is therefore marked "chosen" and is confirmed in the running game by the acceptance checks.

- [Game direction](../direction.md), [the wishlist entry](../wishlist/ui-audio.json), [crosshair-and-target-feedback](crosshair-and-target-feedback.md), [resident-model](resident-model.md), [relationships](relationships.md), [interaction-arbitration](interaction-arbitration.md), [subtitles-and-captions](subtitles-and-captions.md) and [settings-menu](settings-menu.md), read in December 2026. Take the rule against large labels, the person under the crosshair, the direction in which a name is known, and the plain dark caption style.
- [Red Dead Redemption 2 prompt research](https://gist.github.com/umaruru/1cdbfc302dda20d8c5601f0ce8f0e03c), a player's notes on the game's data, last active 4 April 2026. Focusing on a person shows "Stranger" or a role such as "Post Clerk" or "Gunsmith". Take the plain role noun. Do not take a label for strangers, because the want line forbids it.
- [People are Strangers](https://www.nexusmods.com/skyrim/mods/56744), a Skyrim mod. The page refused access, so only the search summary was read: names stay hidden until the person introduces themselves. Take the rule that a name is earned.
- [Watch Dogs pedestrians](https://watchdogs.fandom.com/wiki/Pedestrians). The page refused access, so only the search summary was read: the profiler shows a name, a fact, an age, a job and an income for everybody. Take it as the example to avoid.
- [Hanley, "An appreciation of Bruce and Young's (1986) serial stage model of face naming after 25 years"](https://repository.essex.ac.uk/1572/), British Journal of Psychology 102, 2011, pages 915 to 930. The abstract argues that people recall what they know about a person before they recall the name. Take the line that says what happened and leaves out the name.
- [Loftus and Harley, "Why is it easier to identify someone close than far away?"](https://link.springer.com/article/10.3758/bf03196348), 2005. Face detail is lost with distance. Only the abstract was available, so take the idea of a distance limit and no number.
- [Response times: the three important limits](https://www.nngroup.com/articles/response-times-3-important-limits/), Nielsen Norman Group, 1 January 1993. A response within 0.1 second feels instantaneous. Take 0.1 second as the longest wait before the line appears.
- [WCAG 2.2 contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), updated 16 November 2026. Text needs 4.5:1.
- [Xbox accessibility guideline 101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101), updated 2 December 2026. Text on a PC should measure at least 18 px at 1080p from ascender to descender and scale to 200%. Take both.
- Existing code inspected on 24 December 2026: [resident-model](../../src/things/resident-model/index.ts), [relationships](../../src/things/relationships/index.ts), [connections](../../src/connections.ts), [cabins](../../src/cabins.ts), [interface layers](../../src/things/ui-framework/thing.ts) and [the crosshair style](../../src/main.css).

## Player experience

I walk across a busy plaza and nothing floats over anybody. I talk to someone by the flowers and they say "Hey, I'm Alex", under the heading "Alex H.". I close the conversation and keep looking at them, and a small dark line beside their head says "Alex H. · acquaintance". I look at the flowers and it is gone at once. I look back and it returns.

Once a housing feature gives me a housemate, I turn at home to the person at the stove and read "Priya · housemate". It feels like recognising her, not like scanning her.

I punch a cashier and run. The next day I walk in again. When I look at the same person, the line says "the cashier you punched". We were never introduced, so the line does not give me a name. (Today's notice after a punch does name the victim. That notice belongs to `connections` and does not count as an introduction.) A week later that memory has faded and they are a stranger to me again.

In a good version the line is quiet, exact and immediate. It stays beside the head, never covers the face and never tells me something I could not know. In a bad version names flash as I sweep across a crowd, a line hangs in the air after I look away, a label shows through a wall, or a stranger is marked "Stranger" and the plaza turns into a list.

This item adds no press, no pause and no sound. It never moves the camera, pulls the aim or changes what a press does.

## Behaviour and numbers

### Whose line it is

Work once per presented frame, directly after crosshair-and-target-feedback has read its target from the final camera.

1. Read `target.person` from the crosshair service. It already covers up to 43 drawn street residents, uses the drawn pose, stops at 12 m and is blocked by walls, closed doors, floors, vehicles and glass.
2. Run the same person test on the drawn people whom that list does not contain. They come from two places. One is `actors`, a set of weak references exported by `src/things/resident-model/bodies.ts`, which holds every `Person` that has called `resident()`, such as the response crew. The other is the Lester household, Ivo, Maya, Nora and Bea. They never call `resident()` and are not in `actors`. Read them from `links.get(ctx.city)?.homes.actors`, with `links` from `src/things/game-clock/live.ts`, as resident-model itself does. Leave out everybody whose ID is in `crowd.selected`, the player's own avatar and dogs. A body is visible only if its group and all its parents up to the scene are visible. Also leave out drivers sitting in cars, which `cabins.ts` marks with `person.group.userData.resident`: they are drawn within 32 m, but nobody can be recognised through a car roof from the chase camera. A driver who has been pulled out joins `crowd.selected` and gets a line. Import the crosshair item's exported test and its constants instead of copying them. Test at most the nearest two with `view.clear`, as the crosshair does.
3. If both give somebody, take the one nearer to the lens. At equal depth take the crosshair's.
4. Turn the result into a resident ID, with `residents.resolve('city', number)` for a street resident and `residents.forBody(body)` for any other. No ID means no line.

People found only in step 2 get a line but no side arcs around the crosshair, because that item marks street residents only.

The person must be within 10 m of the player, measured horizontally between feet, for a line to appear. A line that is showing stays up to and including 10.5 m. Both are chosen. At 10 m a 1.75 m person is 1.75 × 518.7 / 14.7 = 62 px tall at 960 × 540 px and 55°, about the smallest at which a known face is believable. The 0.5 m difference stops a person who walks at the limit from flickering.

### What the line says

Read only the player's side: `residents.known('player', id)` and `relationships.read('player', id)`. Never read the other person's score, attraction or memories, and never show a job from the resident's data.

If `known` returns a name, the line is the name, a space, a middle dot, a space and one relation. The first rule that applies gives the relation.

| Order | Source | English | French |
|---|---|---|---|
| 1 | tie `partners`, while `partner` is still true | partner | partenaire |
| 1 | tie `housemates` | housemate | colocataire |
| 1 | tie `childOf`, the player is their child | parent | parent |
| 1 | tie `parentOf`, the player is their parent | child | enfant |
| 1 | tie `lodgesWith`, the player lodges with them | landlord | propriétaire |
| 1 | tie `hosts`, they lodge with the player | lodger | locataire |
| 2 | relation supplied by another feature | its own text, such as coworker | its own text |
| 3 | stage `partner` | partner | partenaire |
| 3 | stage `close friend` | close friend | ami(e) proche |
| 3 | stage `friend`, or tie `friend` | friend | ami(e) |
| 4 | a deed younger than one week | see the next table | see the next table |
| 5 | stage `rival` | rival | rival(e) |
| 6 | anything else | acquaintance | connaissance |

What can occur today: no code writes a tie for the player, because `register` accepts only ties between two registered residents. No caller sends the outcome `agree`, so stage `partner` cannot occur either. Friend, close friend and rival can arise from the player's side through kept and missed plans and replies in messaging-backend. The other rows are tested with the test control until a feature supplies them.

Lasting ties come first because they are what a person thinks of first. A recent deed comes before "acquaintance" because it says more. This order is chosen.

If `known` returns nothing and there is a deed younger than one week, the line is the nameless form. If there is neither, the person is a stranger. A stranger gets no element, no dot and no word.

| Deed | Nameless line | After a name |
|---|---|---|
| `punch` | the cashier you punched | you punched them |
| `throw` | the cashier you threw something at | you threw something at them |
| `car` | the person you hit with a car | you hit them with a car |
| `pulled` | the driver you pulled out of a car | you pulled them out of a car |
| `bag` | the person whose bag you took | you took their bag |

| Deed | French nameless line | French after a name |
|---|---|---|
| `punch` | la personne à la caisse que vous avez frappée | à qui vous avez donné un coup |
| `throw` | la personne à la caisse sur qui vous avez lancé un objet | sur qui vous avez lancé un objet |
| `car` | la personne que vous avez heurtée en voiture | que vous avez heurté(e) en voiture |
| `pulled` | la personne au volant que vous avez sortie d’une voiture | que vous avez fait sortir d’une voiture |
| `bag` | la personne dont vous avez pris le sac | à qui vous avez pris le sac |

The noun is what the player could see at that moment. It is "cashier" when the `action` of the resident's row in `crowd.selected` was `counter` at the moment of the deed, "driver" when they were pulled out of a car, and "person" otherwise. In French these are "la personne à la caisse", "la personne au volant" and "la personne". The noun is stored with the deed, so the cashier remains "the cashier you punched" when met on the street. The game's placeholder duty for street residents is `office`, which is why a duty is never used.

### Which deeds count

| Event | Source | Deed |
|---|---|---|
| A punch reaches a person | crosshair `hit` with kind `punch` | `punch` |
| A thrown object strikes a person | crosshair `hit` with kind `throw` | `throw` |
| The player's vehicle strikes a person | `Connections.collision`, only when `responsible` is true | `car` |
| The player pulls a driver out | `cabins.ts`, at the driver's incident | `pulled` |
| The player takes a satchel | `Connections.taken`, for the owner | `bag` |

`Connections.hit` is only ever called for a resident. Its local `dog` means that this resident is walking a dog, not that a dog was struck, so a dog walker's deed counts like any other. A miss, a blocked blow, a dog, a car, a wall and a collision the player did not cause record nothing. The saved incident receipts cannot be the source, because the description "Assault" covers a punch, a throw and a pulled driver alike.

Keep one deed per person, and let the latest replace the earlier one. A deed ends at an age of 10,080 game minutes, which is seven days. That is chosen to equal the cooling step in relationships. At 10,079 minutes it still shows, and at 10,080 it does not. Keep at most 64 people, chosen as far more than a player wrongs in a week, and drop the oldest when a 65th arrives.

### Timing

Times use the game's elapsed seconds, so they stop with the game. Both values are chosen. In a Laurel duty run the game advances up to five times faster than real time, so there the wait can be as short as 20 ms, which is accepted.

- **Appearing.** The line appears at full opacity in the first presented frame at which the same person has been under the crosshair for 100 ms without a break. This keeps names from flashing during a sweep and stays inside the 0.1 second limit. At 60 updates a second that is six updates after the first one, 6 × 16.67 = 100 ms. Compare with an allowance of 0.000001 s.
- **Leaving.** The line goes in the same presented frame in which the crosshair no longer rests on the person. The time is 0 ms: no hold, no fade and no transition. "Fades instantly" in the want line is read as this immediate removal. The crosshair's own arcs may linger for their 50 ms hold and 80 ms fade, but the line does not.
- **Changing person.** The first line goes at once. The second person's 100 ms start from zero.
- **Returning.** Coming back to the same person needs a new 100 ms.
- **Changing text.** If the player learns a name, does a deed or changes the language while a line shows, the text changes in the next presented frame without a new wait. An introduction is different. The conversation panel gives the activity a focus, which cancels the target, so a line can appear only after the panel closes and a new 100 ms has passed.

Reduced motion needs no different rule, because nothing animates.

### Where it sits

All sizes are in CSS px. The anchor is the projected world position of the `Head` bone, and the head radius is 0.12 m, chosen for an adult head.

1. Place the box to the right of the head, vertically centred on it, with its left edge 12 px beyond the edge of the head.
2. If the box would then overlap the 44 × 44 px clear aim square, move its left edge to 4 px beyond the square, which is 26 px right of the screen centre.
3. If that position leaves the viewport's 8 px margin or overlaps an occupied interface rectangle, mirror the same rule to the left.
4. If that fails too, centre the box above the head with a gap of 12 px, moved up if necessary to clear the aim square by 4 px.
5. If all three fail, show nothing in that frame. Keep the wait satisfied, so the line returns as soon as there is room.

While the line shows, keep the side it has unless that side fails, so it does not jump. Round to whole px and move the box with a transform. Do not smooth the movement, because a line that trails a walking person looks detached. The 12 px, 4 px and 8 px are chosen to leave the face and the aim point free.

At 5 m from the lens and 55° the head radius is 0.12 × 518.7 / 5 = 12.4 px, so the left edge is 480 + 12.4 + 12 = 504.4 px. When the head is near the middle, rule 2 raises that to 480 + 22 + 4 = 506 px.

### Setting

There is one switch, "Names of people you know", in French "Noms des personnes connues". It is on by default. It applies at once and is saved at once. Switched off, no line of either kind appears, while deeds are still recorded, so that switching it on again gives the right lines.

## States and edge cases

**When lines are hidden.** With a crosshair, a line may show only while the crosshair service reports `visible`. That already covers the map, a call or a conversation (both set `in-call`), a lift panel, the travel flight, a readable page, the free cursor and an open modal. Hiding is immediate, and the wait starts again on return. The crosshair shape `Off` and target marks `Off` do not hide the lines, because they are separate choices.

**Driving and being down.** No line shows while the player drives or lies unconscious. The crosshair's person test is off in both cases, and the second test follows it.

**Touch.** There is no crosshair on a touch device. There the line belongs to the person whom the context button would address. Show it only while the interact winner is `talk` or `hello` at rank 2 and `target.person` is present. The body must be `ready` and carry none of `paused`, `in-call`, `lifting`, `flying`, `reading` and `ui-modal`. The occupied rectangles keep it off the stick and the buttons.

**Walls, glass and doors.** Anything that blocks `view.clear` removes the line in that frame. A person behind a shop window gets no line, which matches the crosshair. An open door does not block.

**Two people in line.** The nearer clear one is named. There is never more than one line.

**The body changes identity.** Street bodies are reused. Compare resident IDs in every frame, never bodies. A body that takes another ID counts as another person, and the old line goes at once.

**Death.** If `residents.get(id).death` is set, show nothing and delete the deed. The player is not reminded of a dead person by a caption.

**A person who is down.** They keep their line. The anchor follows the head to the ground.

**No head bone or model still loading.** Use the point 1.6 m above the feet, or 0.25 m for a person who is down.

**Disguise and uniforms.** This item does not judge disguises. `resident-recognition-and-disguise` concerns whether residents recognise the player.

**Late results.** A deed names its victim by the ID at the moment of contact. If the ID cannot be resolved, drop the deed. An identity that loads later is picked up by the next frame's read, never by a stored callback.

**Older saves.** A save made before this item has no deeds, and none are made from old incident receipts, because those cannot say what the player did. People already met have lines at once.

**Bad or refused saves.** Reject a record with an unknown deed, an unknown noun, a non-finite minute, extra fields or more than 64 people. The feature host then keeps the stored text untouched, writes nothing for this item during that session, and the session starts with no deeds and the switch on. If storage refuses a write, keep the deed for the session. A deed dated after the present game minute counts as age zero.

**Missing services.** Declare `requires` as `crosshair-and-target-feedback`, `resident-model`, `relationships`, `interaction-arbitration`, `ui-framework` and `game-clock`. The feature host has no way to leave one feature out: a missing requirement or an error thrown in any `setup` stops every feature, and the game does not start. So `setup` must catch its own errors, remove what it added, log once and return an inert service whose `read()` gives no line and whose other functions return releases that do nothing. If `links.get(ctx.city)` is missing, go on without the Lester household. If `relationships.read` throws for one person, use "acquaintance" for a known name and log one warning for the session.

**Faults.** An exception in the frame listener hides the line, then passes on to the arbitration binding, which, once the crosshair item has added that listener, logs it once and removes it. The game continues without lines. Punches and other deeds call back into this item from combat code, so its deed callback must catch its own errors: an exception there would otherwise break the punch.

**Restart.** `walk.things.stop()` and `restart()` act on every feature. Stop removes the element, the listeners, the callback and the relation providers. Start reads the saved record and begins with no person and no wait. A callback from an earlier start does nothing.

**Time, weather and season.** None changes the rule. The solid ground of the box keeps the text readable in snow, low sun and darkness. Darkness does not hide a line, because the player can still see an outline and the crosshair still marks the person.

## Interfaces

### Files

Put the code in `src/things/person-recognition-labels/`: `index.ts` for the text rule, the wait, the placement and the record, `messages.ts` for both languages, `menu.ts` for the switch, `style.css`, `qa.ts` for the test control and `thing.ts` for the wiring. Put the browser check in `tools/things/person-recognition-labels/check.mjs` and unit tests in `tests/person-recognition-labels.test.mjs`. There are no Blender sources and no exported assets.

### What this item provides

```ts
type Act = 'punch' | 'throw' | 'car' | 'pulled' | 'bag'
type Noun = 'cashier' | 'driver' | 'person'
type Line = {id: string, text: string, named: boolean, side: 'right' | 'left' | 'above', rect: Rect}
type Labels = {
  read(): {line?: Line, enabled: boolean}
  subscribe(listener: (state) => void): () => void
  relation(owner: string, read: (id: string) => Reference | undefined): () => void
  suppress(owner: string, reason: string): () => void
}
```

`subscribe` reports a new, changed or removed line, and not movement. `relation` lets another feature give the word in row 2 of the relation table. When several answer, the owner whose name sorts first wins. A provider that throws is logged once and skipped. Its text must be at most 24 characters in each language, chosen so that a ten-character name and the relation fit on two lines. Longer text is ignored. Holds from `suppress` may overlap, and a second release does nothing.

No wishlist item lists this one as a dependency. These neighbours may use it:

- **photo-mode** calls `suppress`.
- **work-uniforms** and the job features may supply "coworker" or "boss" through `relation`.
- **familiar-faces** owns recognising people by sight without having met them. If it wants a line it adds its own rule here.
- **subtitles-and-captions** already names a speaker only through `known('player', id)`. The two therefore agree and share no code.

### What this item uses and changes

**crosshair-and-target-feedback** has a spec but no code yet and must ship first. Use `read()`, `target.person`, `visible`, the `hit` event and the exported person test. If that test is not exported when this item is built, export it from that item's `index.ts` without changing it.

**interaction-arbitration.** Register one listener with `binding.presented`, which the crosshair item adds. Because this item requires the crosshair, its listener registers later and runs after the crosshair's in the same call. `present` runs in `main.ts` after the final camera, so do not do this work in the feature's `update`, which runs before it.

**resident-model.** Use `known`, `resolve`, `forBody`, `get(id).death` and `minute()`, the present game minute, from the service, and import `actors` from `bodies.ts`, because it is not part of the service. This item writes nothing there. Milestone 1 also reads the Lester bodies through `links`, as described above, which needs no change to either file.

**relationships.** It is required although the wishlist does not list it. Talking makes resident-model store only that the resident knows the player. The `opening()` step in relationships marks both directions as met when `city` or `household` reports a familiarity of 1, and only then does `known('player', id)` return a name. `Connections.talk` queues that report and saves in the same call, so the name is known while the panel is still open. A resident who asks for space is marked as met too, because the panel heading shows the name.

**connections and cabins.** Add one optional callback to `Connections`: `wronged?: (event: {act: 'car' | 'pulled' | 'bag', id: number}) => void`. Call it directly after the existing `incident` call in `collision`, inside the same `responsible` condition (which has no braces today and needs them), directly after the one in `taken` with the owner's number, and directly after the driver's `incident` in `cabins.ts` with `800000 + d.id`. The other callers and the incident receipts do not change. In live play `damage-model/impacts.ts` calls `collision` and passes `responsible` as true only for the car the player drives or a contact the player set in motion. Punches and throws come from the crosshair's `hit`, so nothing is added to `Connections.hit`. That event arrives with milestone 2 of the crosshair item, which must ship before milestone 2 of this one.

**ui-framework.** Register one passive display in the `display` slot with its own `container` inside `#game`. Displays with a container are left out of automatic placement, and their rectangle still appears in `read().occupied`. `read()` measures every part of the interface in the page, so never call it in each frame. Read it once after a `layout` or `change` event of the framework's `subscribe` and keep the rectangles. Ignore this item's own rectangle when testing for overlap. Present new content only when the text changes, because each presentation lays out the interface. Show, hide and move the container directly.

**map-settings.** Today `src/map-settings.ts` holds one section, which the sound mix uses, and a second one throws. Milestone 3 of crosshair-and-target-feedback adds several sections, so it must ship before milestone 3 of this item. Then register a section "People" with the switch. Until then the lines are always on. When settings-menu ships, register the same switch there in `gameplay` and remove the section.

**Localized text.** Register the rows in the same form as `hud-core-readouts/messages.ts` and import them in `localized-text-system/messages.ts`. The name is a verbatim parameter.

**Saved record.** Version 1 holds exactly `{enabled: boolean, people: {[residentId]: {act: Act, noun: Noun, minute: number}}}`, where `minute` is the game clock's absolute minute. Save with `ctx.checkpoint()` after a deed or a change of the switch. Remove expired deeds when saving. At about 60 bytes a person, 64 people take about 4 KB.

Nothing is deleted or moved. The existing notices that name a stranger, such as the one after a punch, belong to `connections` and to the features that replace them.

### Test control

Add `walk.personLabelQA`, a getter in `main.ts` beside `crosshairQA`, available only on loopback with `?qa`. Milestone 1 delivers all of it except `deed` and `action`, which come with milestone 2.

- `reset({people, now?})` clears the line, the wait and the trace, and uses the given people for the session without saving. `people` maps a crowd number or resident ID to `{name?, tie?, stage?}`. A listed crowd number counts as identified even where `resolve` has no ID for it. Anybody not listed is a stranger. `reset()` returns to live data. The people given live only in memory and are lost on a reload or a restart, so call `reset` again after each. Saved deeds and the switch are not affected.
- `bodies(ids)` limits the second person test to the listed resident IDs, and an empty list turns it off.
- `clock(ms)` replaces the elapsed clock for the wait, and `clock()` returns to the game's.
- `deed(id, act, noun, age)` stores a deed of a stated age in game minutes.
- `action(id, value)` replaces a resident's crowd action when the noun is chosen.
- `snapshot()` returns the line, its rectangle, the head point and radius in px, the person's distance, the wait, the saved record and the number of DOM writes. `trace()` returns each change with its elapsed time.
- `measure()` returns the cost described in the performance check. It works only on an ordinary `?qa` page, because the capture harness holds `performance.now()` still within a tick.

## Coverage

The lines work wherever the player has control and a person is drawn, indoors and outdoors, across the whole map. Nothing is placed on the map, so there is no placement data, no instance count and no random variation.

The finished item covers every present source of a drawn person: street residents, counter staff and patrons, seated and talking residents, drivers who were pulled out, response crews, and the four actors of the Lester household. Drivers sitting in cars are left out. A new source is covered when its `Person` calls `resident()`. The town file holds 2,493 people with 56 different first names, the longest six letters, and one name is shared by up to 60 people. Street residents get their name from `firstName(id)` in `city-state.ts`, which gives one of 32 first names and an initial, such as "Alex H.", so 832 combinations. A few staff have a name without an initial, the longest being "Shift lead". Two people with the same name can therefore both be met, and their relations may even be the same. The line shows the stored name exactly as `known` returns it and adds no surname or number.

The last milestone visits one place for each source and reports as not passed any source that cannot be reached.

## Art direction

The line looks like a caption, not a name tag. It is a small dark box with one short white text and no icon, border, arrow, line to the person, portrait or colour code. The approved reference beside which it is judged is the present caption band of subtitles-and-captions.

- Text is Inter 600 at 16 px with a 22 px line, multiplied by the interface text scale from 1 to 2. Inter's ascender to descender is about 1.21 of its size, so 16 px measures about 19 px, above the 18 px guideline.
- The ground is solid `#172222` with white text, a contrast of 16.30:1 by the WCAG formula. It is solid because at 80% opacity over snow the contrast would fall to about 8.6:1 and the text would shimmer over a moving crowd.
- Padding is 4 px above and below and 8 px at the sides, and the corner radius is 8 px. The greatest width is 280 px times the text scale. Longer text wraps to a second line, balanced, and is never cut off. All are chosen to match the captions while staying smaller.
- A normal line such as "Priya · housemate" is about 160 × 30 px. That is 4,800 of 518,400 px, or 0.93% of a 960 × 540 px view. "Alex H. · acquaintance" is about 200 × 30 px, or 1.2%. Both widths are estimates. Two full lines are 280 × 52 px, or 2.8%.

The game's direction gives rooms small plates instead of large labels and puts lettering on objects. This line is interface text and not a sign in the world, so it stays small, appears only for the one person being looked at and is never drawn in the 3D scene.

The box is `aria-hidden` and takes no pointer events, because announcing every glance would flood a screen reader. In forced colours it uses the system text and canvas colours.

The item adds no triangles, no canvas draw calls and no textures, so its texture memory is 0 MB and there is nothing to compress. The line has one form at every distance, so a comparison of reduced and full detail does not apply. The page cost is one container with one text element.

## Milestones

```json
[
  {"title":"Name the people the player has met","goal":"Show one small line with name and relation beside the person under the crosshair after 100 ms, remove it in the frame the crosshair leaves, show nothing for strangers, and include people outside the street crowd."},
  {"title":"Remember what the player did to someone","goal":"Record punches, throws, collisions, pulled drivers and taken bags for a week, and show the nameless line for unmet people or the deed after a known name."},
  {"title":"Cover every person source, language and device","goal":"Add the switch, French, large text and touch, verify every source of drawn people across the map, and confirm stop, restart, faults and frame cost."}
]
```

## Acceptance checks

The author of this spec could not run the game. The poses come from specs whose authors measured them, and the expected numbers are calculated here. Unless a check says otherwise, open the game on loopback with `?qa`, use a 960 × 540 px viewport with a fine pointer, the capture harness with the case fields `when` 2026-09-17T17:03:00-04:00, `sky` Clear and `seed` 12345, and default settings. Those fields set the game's date, clock and random numbers. Replacing `Date.now` alone does not. Under the harness time moves only through `__take.advance(tick)` at 60 ticks a second. Neither `crosshairQA` nor `personLabelQA` exists today; each check names the milestone that needs them. Times may be late by one update of 0.0167 s, and px values may differ by 3. "Page" means a page screenshot, because the line is not part of the canvas. A wide view renders the canvas only and is read together with `snapshot()`.

The poses are:

- **F**: `walk.go(45.899, 42.648, 2.2 + π, 0.22)`, with Alex, resident 100064, 0.83 m ahead.
- **M**: `walk.go(46.151, 44.320, 2.95 + π, 0.22)`, with Alex 2.2 m ahead.
- **Q**, the wide camera for F and M: position (53.57, 10.54, 49.16), angles (0.785, 0.384), 56°.
- **N**: the Lester fixture of resident-model with `walk.go(461.62, -688.55, -0.91, -0.096)` and a chase distance of 2.7 m. Nora, resident p0003, stands at (462.8, 11.44, −689.15), 1.32 m away. Its wide camera is `walk.residents.renderPair(true)`, at (459, 15.23, −685) with 72°.

The N yaw and pitch and the figures in check 6 are calculated from `camera.ts` and have not been seen. At F and M call `crosshairQA.reset({persons: [100064]})` and `personLabelQA.bodies([])`. "Alex is Priya" means `personLabelQA.reset({people: {100064: {name: 'Priya', tie: 'housemates'}}})`.

1. **Milestone 1, normal view.** At M, Alex is Priya. After 200 ms expect exactly "Priya · housemate". Alex is 4.73 + 2.2 = 6.93 m from the lens, where the sight line is 1.71 m high. The head at 1.6 m is 0.11 × 518.7 / 6.93 = 8 px below the centre, at y = 278, with a radius of 0.12 × 518.7 / 6.93 = 9 px. The box would start at 480 + 9 + 12 = 501 px, inside the aim square, so expect the left edge at 506 px, the top at 278 − 15 = 263 px and a height of 30 px. In the page, the face must be uncovered and the text readable.
2. **Milestone 1, wide view.** In the state of check 1, render from Q. Expect the player and Alex in the image and the same `snapshot()` before and after. The recording camera must not change the person, and no text may appear in the canvas.
3. **Milestone 1, strangers.** At M, call `personLabelQA.reset({people: {}})`. Over 120 updates expect no line, a hidden container and zero DOM writes, while the crosshair still reports `person` 100064. The word "Stranger" must not exist in the item's messages.
4. **Milestone 1, timing.** At M, Alex is Priya and `clock(0)`. Present at 0, 50, 99 and 100 ms and expect the line only at 100 ms, at opacity 1. At 200 ms turn the camera by 0.2 rad, for which crosshair-and-target-feedback calculates 32.9 px of error against a limit of 25.5 px. Expect no line in that same presented frame, while the crosshair's arcs may still be fading. The computed style must have no transition or animation. Turn back at 210 ms and expect the line at 310 ms and not at 309 ms. Repeat with reduced motion and expect the same times.
5. **Milestone 1, a real introduction.** At F, use live data in a new save with `personLabelQA.reset()`. Expect no line. Press E once at 0 and release at 0.05 s. When the conversation opens, expect `known('player', id)` to return the name "Alex H.", with `id` from `residents.resolve('city', 100064)`, and no line, because `in-call` hides the crosshair. Close the panel with its close button. If Alex is still under the crosshair, expect "Alex H. · acquaintance" 100 ms after the crosshair returns and not before. Otherwise stand at M and expect it there. Reload without clearing the save, go to F, call `crosshairQA.reset({persons: [100064]})` again and expect the same line after 100 ms.
6. **Milestone 1, a person outside the crowd.** At N, call `crosshairQA.reset({persons: []})`, `personLabelQA.bodies(['p0003'])` and `reset({people: {p0003: {name: 'Nora', stage: 'friend'}}})`. First check that `walk.homes.actors[2]` is visible and that `walk.residents.service.forBody` gives p0003 for it. Her head is expected within 10 px of (479.9, 239.3) px at a depth of 4.01 m and a field of view of 59.55°. The radius is 0.12 × 471.9 / 4.01 = 14 px, so the box starts at 480 + 14 + 12 = 506 px and its top is 15 px above the head point that `snapshot()` reports, near 224 px. Expect "Nora · friend". In the wide view, expect Nora within 15 px of (480, 236) px. With `bodies([])` expect no line, which proves that the second test found her.
7. **Milestone 1, blocked sight, overlap and distance.** In a unit test with the geometry of M, make `view.clear` false and expect no line in that frame. Put a known person 3 m behind an unknown one and expect no line, then swap them and expect the known one. Move a known person outward and expect a line at 10.0 m, still at 10.5 m and none at 10.51 m. Move them back to 10.2 m and expect none, and a line again 100 ms after 10.0 m. In the same unit test put a seated driver, whose group has `userData.resident`, under the crosshair and expect no line. Then stand at the EIT push pose of check 15 in crosshair-and-target-feedback with the door closed. No resident can be brought there today, so add `crosshairQA.body(100064, …)` 1.5 m behind the leaf, with Alex as Priya. Expect a line only after the door is open. The synthetic body has no head bone, so the anchor is the point 1.6 m above its feet.
8. **Milestone 1, relation and placement rules.** In a unit test, go through every row of the relation table and expect its text. Give one person the tie `housemates` and the stage `rival` and expect "housemate". Place the head at x = 700 px with a 280 px box: the right side would end at 700 + 9 + 12 + 280 = 1,001 px, beyond 952, so expect the left side, ending at 700 − 21 = 679 px. Occupy both sides and expect the box above the head. Occupy that too and expect nothing.
9. **Milestone 2, the cashier, normal view.** At F, call `personLabelQA.reset({people: {}})` and `action(100064, 'counter')`. Punch once: press at 0 and release at 0.05 s. The hit is accepted between 0.133 and 0.32 s. If Alex is still under the crosshair, expect exactly "the cashier you punched" in the next presented frame. Otherwise call `crosshairQA.place(100064, 2.2, 0, 'standing')` and expect it after 100 ms. The line must not contain a name. Then clear the action and expect the same words. Give Alex the name "Sam" and expect "Sam · you punched them".
10. **Milestone 2, throw and wide view.** At M, call `personLabelQA.reset({people: {}})` and use `crosshairQA.place(100064, 3, 0, 'standing')`. Equip a full owned coffee with `equipProduct(page, 'coffee', true)` from `tools/things/physics-and-ragdoll/throws.mjs` and press T. The cup covers 3 m at 9 m/s in about 0.33 s. If it passes over Alex, bring `place` nearer and record the distance. Expect the deed `throw` at the time of the crosshair's `hit` and the line "the person you threw something at". Record from Q. A later bounce of the cup must not change the record.
11. **Milestone 2, other deeds and false ones.** In a unit test, send `car`, `pulled` and `bag` through `wronged` and expect their lines. In the running game, take Alex's satchel and expect "the person whose bag you took". Pull a driver out of a stopped car and expect "the driver you pulled out of a car". Drive into a resident and expect "the person you hit with a car" after getting out. No measured place exists for the satchel, the stopped car or the collision, so the builder finds one of each and records its coordinates in the check. Punch a resident who is walking a dog, for whom `crowd.dogs.visible` has the ID, and expect the deed `punch`. A miss, a punch on a car and a collision with `responsible` false must leave the record unchanged. A punch cannot reach a dog, and a throw at one never calls `Connections.hit`.
12. **Milestone 2, age, replacement and limit.** At M, use `deed(100064, 'punch', 'cashier', 10079)` and expect the line. With 10080 expect nothing. Then send a `throw` after a `punch` and expect only the throw. In a unit test record 65 people and expect 64, without the oldest. Set a death for one and expect no line and no record. Save, reload and expect the remaining deeds. Load a record with the deed `kick`, and expect no lines and the stored text unchanged.
13. **Milestone 3, French and large text, normal view.** At M, use the cashier deed, switch to French and set the text scale to 2. Expect "la personne à la caisse que vous avez frappée" in the next frame, on two lines, not cut off and at most 560 px wide. Expect the height to be 2 × 44 + 8 = 96 px. The box must clear the aim square, the prompt and the viewport margin. Sample the ground and expect `#172222` within 2 of 255 per channel.
14. **Milestone 3, switch, menus and touch.** At M with a line showing, open the map and expect it gone in the same frame. Switch off "Names of people you know", close the map and expect no line after 1 s. Reload without clearing `localStorage`, go to M, repeat both `reset` calls and expect the switch still off and no line. Switch it on, close the map and expect the line. Set the crosshair shape to Off and expect the line to stay. Hold two `suppress` leases, release one and expect no line, then release the other and expect it. Emulate touch at 844 × 390 px at F, and expect the line only while the context button offers to talk to Alex, without overlap with the stick or a button.
15. **Milestone 3, crowd in a wide view.** At the Arts Quad, `walk.go(57.8, 58.1, 1.438, 0.084)`, use the live crowd with `when` 2026-09-17T12:20:00-04:00. Choose two visible residents within 10 m from `crowd.selected`, name them through `reset` and record their IDs. All others are strangers. If fewer than two are that near, report the check as not passed at this place. Turn the camera once around in 12 s. In every frame there must be at most one line, always for one of the two, only after 100 ms on that person and never in a frame in which they are not the target. Record one still from 15 m above the player.
16. **Milestone 3, every source.** Visit a street resident, a person behind a counter, a seated resident, a pulled driver, a response crew member and a Lester resident. Only F, M and N have known poses, so the builder finds the others and records them. The crew is drawn only within 95 m, and the officer only when on foot. Give each a name through `reset` and expect the line. Aim at a driver sitting in a car and expect none. Take one normal page of each and one wide view of the indoor counter. Report as not passed any source that cannot be reached.
17. **Milestone 3, stop, restart and faults.** At M with a line showing, call `walk.things.stop()`, which stops every feature, and expect no element and no `wronged` callback. Call `await walk.things.restart()`, repeat both `reset` calls and expect the line after 100 ms and one record for one punch. In a unit test, make `setup` throw while it builds the element and expect an inert service, one log entry and no exception to the host. Make `relationships.read` throw and expect "Priya · acquaintance" and one warning. Make the frame listener throw and expect a hidden line, one log entry and an unchanged arbitration winner. Give a street body another resident ID between two frames and expect the first line gone in the second.
18. **Milestone 3, performance.** On Ralph at the Arts Quad pose, open an ordinary `?qa` page without the capture harness, call `walk.freeze()` so that the crowd holds still, and call `measure()`. Nothing has been timed yet. The walk through `actors` in every frame is the part most likely to cost time, so the builder records the measured value and the size of `actors` in milestone 1 before relying on the limit. It runs 110 batches of 1,000 evaluations with the current view, drops the first 10 and returns the 95th percentile of the batch means. Batches are needed because the browser clock is coarse. Expect at most 0.10 ms per evaluation, a chosen limit of 0.6% of a 16.67 ms frame. One hundred frames with a still person must make zero DOM writes, and a walking person at most one style write per frame. With the lines on and off, `renderer.info` must give the same draw calls and triangles for the frozen view.

## Out of scope

- The crosshair, its marks, the hit mark and the person test belong to `crosshair-and-target-feedback`.
- Names, meetings, ties and stages belong to `resident-model` and `relationships`. This item only reads them.
- Recognising a face seen often but never met belongs to `familiar-faces`. Whether residents recognise the player belongs to `resident-recognition-and-disguise`.
- Speaker names in captions belong to `subtitles-and-captions`, and dialogue and its choices to `conversation-interface`.
- What residents and witnesses remember, report or say about a deed belongs to `perception`, `reputation-and-gossip` and `witness-reporting`.
- Names on the map, on the phone and on doors, and a list of known people, belong to the features that own those screens.
- Labels on objects, animals, vehicles and buildings are not part of this item.
