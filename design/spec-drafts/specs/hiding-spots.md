# Hiding in stalls, closets, under desks and behind things

## Summary

The player can get out of sight in five kinds of place: a washroom stall, a supply closet, the floor under a lecture-hall desk, the ground behind a dumpster or low hedge, and the inside of a tall hedge. While hidden, the player waits and watches through a gap as searchers walk past.

Searchers do not know where the player is. They go to the place where they last saw or heard the player, look around, and check a few spots near it. Obvious spots are checked from farther away than unlikely ones. A spot they saw the player enter is always checked first and always opened. A player who breaks contact and hides some distance away is not found. A player who dives into the nearest stall with an officer ten steps behind is.

This item owns the list of spots, getting in and out, what can be seen and heard of a hidden player, and the choice of which spots a searcher checks. It does not decide who searches or what happens after an arrest.

The two dependencies, `crouch-and-sneak` and `traversal-markup`, have no spec yet. This spec works from their wishlist entries and gives a fallback for each. Most of the real places do not exist yet either. Today the map has lecture-hall desks and 1 m hedges that work, two blocks of washroom stalls that nobody can enter, and no supply closet, dumpster or tall hedge. The first four milestones therefore use a test stage, and the last two use the real map.

## References

Web pages were read as text on 24 December 2026. No footage was played or timed for this spec. Every duration below is marked "chosen", and the intervals to count from footage are listed at the end of this section.

**Games**

- [Endure and Survive: the AI of The Last of Us](https://www.gamedeveloper.com/design/endure-and-survive-the-ai-of-the-last-of-us). Enemies share one record of the player's last known position with its time. They search places they can walk to but cannot currently see. If the player gets more than 5 m from the place they expected, they converge on the old position and start searching. This spec takes the shared record and the search from the last known place.
- [Old stealth guide for the older Assassin's Creed games](https://thehiddenblade.com/charlottes-new-eyes-old-stealth-guide-stealth-older-assassins-creed-games). Guards follow to the point where they last saw the player, and go and check a corner or haystack they saw the player use. In the later games they also search common hiding places. This is the rule in the wishlist entry.
- [Hiding in crates, a Hitman player discussion](https://steamcommunity.com/app/1659040/discussions/0/685240979008082515/). Players report that anyone who sees you enter a crate knows you are there, and that leaving and entering again unseen clears it. This spec uses both halves.
- [Hiding in a locker, an Alien: Isolation player discussion](https://steamcommunity.com/app/214490/discussions/0/619568192687313812/), read only as a search summary. The player leans back and holds a breath at the right moment. This spec does not use that timed prompt, because the direction asks for outcomes that follow from the world and not from a button test.

**Real sizes**

- [Ironwood on toilet partitions](https://ironwood-mfg.com/blog/commercial-toilet-partition-dimensions/). A typical stall is 36 in wide and 60 in deep. A standard 58 in door over a 12 in floor gap ends 70 in above the floor. In metres these are 0.914, 1.524, 1.473, 0.305 and 1.778.
- [Alpine Enclosures on dumpsters](https://alpineenclosures.com/articles/commercial-dumpster-sizes-enclosure). A 4-yard front-load dumpster is 6 ft 3 in to 6 ft 11 in wide, 4 ft 6 in to 4 ft 10 in deep and 4 ft 6 in to 5 ft 3 in high. It quotes hauler guidance of 2 to 3 ft of clearance at the sides and rear, or 0.61 to 0.91 m. A crouching body fits in that gap.

**This project**

- [Noise and visibility](noise-and-visibility-profile.md) has a spec and is not built. Its planned `modify` with a `cap` of 0, `subscribe` and hidden body points do not exist in code.
- [Perception](perception.md) is built. A standing eye is 1.58 above the feet. Movement is seen to 4 + 36q metres, where q is light × point visibility × weather × what the line passes through. The cone is 55° to each side and 45° up and down. A latch is heard at 6 m, a running step at 12 m and fabric at 2 m. A door adds 8 m to a sound's path, a wall 16 m and a floor 24 m. Today every caller describes the player with a torso at 1.38 and, in some cases, a face at 1.58, whatever the posture.
- [`src/raked.ts`](../../src/raked.ts), [`src/davis-plan.ts`](../../src/davis-plan.ts) and [`src/davis-halls.ts`](../../src/davis-halls.ts) hold the lecture-hall desks. [`src/response.ts`](../../src/response.ts) holds the only searcher in the game today, the station officer.

**Still to count from footage** (for a person who can play video): entering and leaving a stall, a locker and a haystack; the pause before a guard opens a hiding place; the length of a guard's look; and the full length of a search.

## Player experience

**Getting away.** I turn two corners with a constable behind me and slip into a washroom. I press E at a stall. My hand pushes the door, I step in, and it closes and latches. I see the room through the crack beside the door. Footsteps come in, stop, and go out again.

**Too close.** The next time I do not lose her first. She sees the door close. She walks straight to it, waits a moment and pushes it open. I had that moment to run and did not use it.

**Feet.** She did not see me go in, but she is searching nearby. She bends to look under the doors. My shoes are on the floor, so she knocks. If I had pressed crouch and pulled my feet up, she would have moved on.

**Lecture hall.** I crouch at the end of a row in a Davis hall, slide in behind the desk and lie flat under the seats. From the stage nobody can see me, because the desk has a solid front. Someone who walks up the aisle and stops at my row can look straight along it and see me. I listen to the steps and hope they pass.

**Dumpster and hedge.** Behind a dumpster there is no prompt. I crouch and the steel is between us. If I stand up, my head shows. Inside a tall hedge, I push through the branches and stand among the trunks. The leaves rustle as I go in, and somebody near enough hears it.

**Leaving.** I press E or simply walk. Nothing holds me in the spot.

## Behaviour and numbers

Distances are metres and times are seconds of game time. "Chosen" means there is no measured source, with the reason beside it.

### Two families of spot

| Kind | Family | How it hides | Obviousness O |
|---|---|---|---|
| `stall` | enclosed | closed door and panels, open at the floor | 0.7 |
| `closet` | enclosed | closed full-height door | 0.6 |
| `desk` | enclosed | solid desk front, open at the row end | 0.4 |
| `hedge` | enclosed | leaves on every side, thin where the player went in | 0.3 |
| `cover` | open | an object lower than a standing person | 0.9 dumpster, 0.3 low hedge |

The obviousness values are chosen. Their order is what matters: a dumpster in a lane is the first place anyone would look, and few people think of the inside of a hedge.

**Enclosed** spots have an anchor where the body is held, and an entry. **Open** spots have neither. The player crouches behind the object and ordinary sight lines decide. An open record exists only so that searchers know where to look.

### What makes a valid spot

A record is refused, with a reason, when any of these is not met:

- **Stall.** Clear inside width at least 0.80 and depth at least 1.40. Panel tops at least 1.70, because a standing resident's eye is at 1.58. The door opens.
- **Closet.** Clear floor at least 0.60 × 0.60 and 1.75 high. The door is solid. Coat closets with 0.60 of empty rod also qualify, as the [entries spec](entries-halls-and-laundry.md) states.
- **Desk.** Underside at least 0.65 above the floor. The front panel starts no more than 0.15 above the floor and reaches at least 0.55. The next row is at least 1.00 behind. A clear box 0.50 wide, 0.28 high and 1.75 long lies along the row floor, starting 0.15 in from the row end. Seat posts and pedestals must stay out of it, and seats may be above it.
- **Hedge.** At least 1.80 high and 1.00 thick.
- **Cover.** At least 0.95 high, because a crouched face is at 0.90, and at least 0.60 of free ground behind it.

All limits are chosen from the body heights in the noise spec, with 0.05 to 0.20 of margin. The box is chosen for a student lying flat.

In Davis the seats stand 0.59 to 0.60 behind the desk line. In `taskSeat` in `raked.ts` each post is 0.409 in front of its seat, so it stands 0.19 behind the desk, and the pan's underside is at 0.36. The space straight behind the desk is therefore full of posts, and the clear box is under the seats, from 0.55 to 1.05 behind the desk line. The highest part of the seat arm over that box has its underside at about 0.29.

A desk with an open front is not a hiding place, so several existing kinds are refused. The flat tables in [`src/teaching.ts`](../../src/teaching.ts) have legs and no panel. The fixed desks in `raked.ts` have a panel that starts at 0.488 − 0.199 = 0.289. Desks with their own drawing start at 0.541 − 0.173 = 0.368 in `coutts-classes.ts`, 0.491 − 0.184 = 0.307 in `stc-desks.ts` and 0.496 − 0.2185 = 0.278 in `optometry-annex.ts`. The curved desk in `coutts-cove.ts` has only a strip from 0.625 up. The `swivel` chair in the raked rooms of `teaching.ts` and the small Arts halls has a central pedestal, which leaves about 0.33 behind it, so those rows fail the box. The [lecture-hall kit](lecture-hall-kit.md) plans a panel that drops only 0.226 from the desk underside, which is also refused. The audit reports such desks to their owner.

### Offering the prompt

The prompt appears only when the player is crouched or hunted. Otherwise E does what it normally does at that place: it opens the door or sits the player down.

- **Hunted** means that a searcher is active within 40 m, or that somebody noticed the player in the last 10 s. Both limits are chosen.
- The player must be within 1.20 of the entry and within 60° of facing it.
- Register with [interaction arbitration](interaction-arbitration.md) in the `interact` slot at priority 165. That is above operated points (160) and seats (120), and below vehicle doors and lifts (180). Arbitration compares aim before priority: a directly aimed offer beats an indirect one whatever its number. So give the offer a point in the open entry (for a desk, the middle of the row end 0.45 above the floor). A player who aims straight at a seat still sits down.
- While hidden, offer "Leave" as a continuation at priority 240, which ranks above every other offer.
- The entry labels are "Hide in the stall", "Hide in the closet", "Hide under the desk" and "Hide in the hedge". Add all five labels to the localized text system.
- A spot holds one body. If a resident is in the stall, or sits within 0.80 of any part of the desk's clear box, there is no prompt. Seated class members are in `room.patrons`, not only in the crowd, so check both.

The player may also do it by hand. Anyone standing inside a stall or closet with its door closed is hidden in the same way, whoever closed the door.

### Getting in

Time runs from the accepted E press. All times are chosen: 1 to 2 s is long enough to be caught in the act and short enough to use while being chased.

| Kind | Body crosses the threshold | Out of sight | Sound | Settled |
|---|---|---|---|---|
| `stall` | 0.45 | 1.45, door shut | latch at 1.55, 6 m | 1.70 |
| `closet` | 0.50 | 1.60, door shut | latch at 1.65, 6 m | 1.80 |
| `desk` | 0.30 | 0.80 | fabric at 0.40, 2 m | 0.90 |
| `hedge` | 0.40 | 1.10 | rustle at 0.60, 6 m | 1.30 |

- **Press.** The spot is reserved. The player's body moves from where it stands to the anchor. It is moved by this feature, as with sitting down, because collision blocks the way to a desk. Nothing in the game can hold a body this way today, so milestone 2 adds a hold to `src/life.ts` (see Edits).
- **Hold and release** change nothing.
- **Cancel.** A movement key pressed before the threshold turns the body round. It is back outside after as much time again as had passed. After the threshold the entry finishes.
- **Running in.** At 4.0 m/s or more when E is pressed, every time is multiplied by 0.7 and the latch becomes a slam heard at 12 m. A running stall entry is out of sight at 1.45 × 0.7 = 1.015 and settled at 1.19.
- **Blocked.** If somebody stands in the way at the threshold, the body returns and the reservation ends.
- **Buffer.** E presses during the entry are ignored. A movement key that is already held when the player settles counts as a wish to leave.

### Waiting

- **View.** For stall, closet, desk and hedge the camera moves to a gap within 0.25 s: the crack beside the stall door at 1.50, the closet door's edge at 1.50, the row end under the desk at 0.45, and a gap in the leaves at 1.50. Mouse look turns up to 60° to each side and 35° up or down. The player's own body is not drawn in this view, but its shadow and its shoes under a stall door remain for everyone else. Behind cover the camera is the normal one.
- **Feet.** In a stall, the crouch key lifts the feet onto the seat in 0.40, with a fabric sound of 2 m, and pressing it again puts them down. A crouched head is then at 0.42 + 1.20 = 1.62, below the panel top at 1.778.
- **Hands.** The phone and other quiet one-hand actions still work. An active player-activity operation refuses most other actions, including the phone, so this feature holds no operation while the player waits.
- **No time limit and no meter.** The player can stay as long as they like.

### Getting out

E, or any movement key held for 0.25, starts the exit. The hold is chosen so that a tap meant for something else does not give the player away.

| Kind | Can be seen from | Free to move |
|---|---|---|
| `stall` | 0.10 | 1.00 |
| `closet` | 0.10 | 0.90 |
| `desk` | 0.20 | 0.70 |
| `hedge` | 0.20, with a 6 m rustle | 0.90 |

The body ends at the record's `out` pose. If something stands there, try 0.60 to each side of it. If all three are blocked, the door opens but the player stays inside, can be seen, and can try again. The player is never pushed through a body.

### What can be seen

Once an enclosed player is out of sight, the cover reader added to perception (see Edits) hides the player's body except through the spot's **window**. It works alone. When the noise spec's `modify` is built, its `cap` must not also be set to 0, because that would close the windows too.

While the player is hidden, the reader also replaces the body points. Callers send 1.38 and 1.58 above the player's feet. A stall or closet keeps those heights standing, and the stall uses 1.07 and 1.32 with the feet up. A hedge uses the standing heights. A desk uses 0.20 and 0.25, the prone heights in the noise spec, with its prone factor 0.35. A window is an upright rectangle in the world. An observer can see the hidden player only if all of these are true:

1. The straight line from the eye to the torso or face passes through a window.
2. Perception finds the part of that line from the eye to the window clear of walls, doors and other objects.
3. The eye is within the window's `reach`, if it has one.
4. Perception's own cone and range allow it, using the posture factor for that body.

Testing only as far as the window is necessary. Collision for the Davis halls is a tall line round each whole bank of seats, up to 1.055 above the top step. Tested to the body, that line would hide everybody in the bank from everybody outside it. While a desk spot is occupied, the barriers of its own bank are ignored for this test. Those barriers belong to `raked()` and must be tagged there.

Davis has a second problem. Level 1 of DC is at 3.965, and both halls are pits below it: row 1 is at 2.377 and row 11 at 3.965. Perception puts a solid floor at 3.965 across the whole level, pits included, because no Davis file fills `floorVoids`. A line from the aisle down to a body under a desk crosses that floor, so nobody would ever see it. A sound made in a row is also 24 m quieter to anyone whose ears are above 3.965. Light read below 3.965 is outdoor daylight, not the hall's light map. For a desk spot in a pit the reader therefore also ignores that room's own floor, for sight and sound, and reads light at 3.965 + 0.10 above the middle of the window. Do not add the pits to `floorVoids`: navigation treats those as holes and would lose every route in the halls.

| Kind | Window |
|---|---|
| `stall` | none while the door is shut, and the doorway while it is open |
| `closet` | none while the door is shut, and the doorway while it is open |
| `desk` | the row end, from 0.18 behind the desk line to 0.18 before the next one, from 0.27 to 1.30 above the row's floor |
| `hedge` | the 0.60 × 1.20 place where the player went in, with a `reach` of 1.2 |

A desk body lies on its back along the row, under the seats and 0.80 behind the desk line, with its head toward the aisle. The face is 0.40 in from the row end at 0.25 high, and the torso is 0.75 in at 0.20 high. A person standing in the aisle beside the row sees the torso. One a few metres up or down the aisle does not, because the line misses the window. If the row's other end is also open to walkable floor, give it a second window of the same size.

**Shoes.** With feet on the floor, a stall has one extra point: a shoe 0.04 above the floor and 1.00 behind the door. It shows that somebody is inside, never who. The line from an eye at height h and distance D crosses the door at 0.04 + (h − 0.04) / (D + 1). It must be at or below the 0.305 gap.

- Standing, with h = 1.58, the shoe shows from D = 1.54 / 0.265 − 1 = 4.81 or farther. Closer than that, the door hides it.
- Stooping, with h = 0.60, it shows from D = 0.56 / 0.265 − 1 = 1.11 or farther. A searcher who stoops 1.20 from the door sees it.
- Beyond 12 m it is ignored. That limit is chosen.

Residents who are not searching pay no attention to shoes. An occupied stall is normal.

### What can be heard

All sounds go through perception's normal rules. A stall latch is heard at 6 m in the open. A sound made inside a closed stall or closet has 8 m added by the door, so winded breathing, which carries 4 m, is not heard through it. Under a desk or in a hedge nothing is added, and the same breathing gives the player away within 4 m.

A sound that a searcher hears during a search moves the last known place to the source of the sound. The list of spots is made again from there, keeping the ones already checked.

### Which spots a searcher checks

A search starts when its owner reports that a searcher has lost the player. Two facts go in: **L**, the place where that searcher last saw or heard the player, and whether the entry was seen. Nothing in a search may read the player's position. The existing test "Loss at the pier produces identical searches regardless of hidden destination" protects this rule and must keep passing.

**Certain.** A spot is certain for a searcher when one of their probes saw the player's torso or face between the E press and being out of sight. Entry is probed ten times per second for this. It is also certain when they had noticed the player within 1.0 s before the press and L is within 2.0 of the entry. Searchers in one group share certainty at once, because police have radios. If the player leaves and nobody sees it, the spot stays certain until it has been checked once. If the player leaves, and enters it again unseen after that check, it is not certain.

**Near.** Any other spot is checked when its walking distance d from L is no more than

C = 2.8 + 6.5 × O

| O | 0 | 0.3 | 0.4 | 0.6 | 0.7 | 0.9 | 1 |
|---|---|---|---|---|---|---|---|
| C in metres | 2.80 | 4.75 | 5.40 | 6.70 | 7.35 | 8.65 | 9.30 |

The two constants are chosen. At a chasing speed of 3.4 m/s, the 7.35 m for a stall is 2.2 s of running, so a lead of a few seconds is enough. Walking distance is the `metres` of a [navigation](navigation.md) `quote`, so a stall behind a wall is as far as its route. If there is no route the spot is not checked.

`quote` is asynchronous, runs in a browser worker, and throws "Navigation pending" until its data is ready. Ask for all candidates within 9.30 in a straight line as soon as the search starts, and use the replies that arrive before the end of the 2.0 look at L. A missing reply counts as no route, except for a certain spot, which needs none. The distance function is a parameter of the planner: tests, the stage and the station officer use the straight line, because navigation knows only campus ground and rooms.

**Order.** Certain spots come first. The rest follow in rising order of d / C, so a dumpster can come before a closer hedge. Equal values are ordered by record ID.

**Limits.** A search checks at most 4 spots and lasts at most 45 s from the loss of contact. Both limits are chosen. Searchers in one group never take the same spot, except that two may go to a certain one.

**Sequence.** Walk to L. Look around for 2.0. Walk to each spot's `check` pose in turn. Then end with `finished`. Between spots, searchers notice the player by ordinary perception.

### Checking a spot

Each check starts with a pause of 0.60 at the check pose. It is the player's warning and last chance to run. All times are chosen.

| Kind | Not certain | Certain |
|---|---|---|
| `stall` | Stoop for 1.00. If shoes show, knock for 0.30, wait 2.00 and open in 0.50. If not, move on. | Open in 0.50 |
| `closet` | Open in 0.50. If empty, look for 1.00 and close in 0.40. | Open in 0.50 |
| `desk` | Look along the row for 1.00. | The same |
| `hedge` | Listen and look for 2.00 without touching it. | Part the branches in 0.80 |
| `cover` | Walk round to the check pose and look for 1.00. | The same |

A stall with shoes showing is therefore opened 0.60 + 1.00 + 0.30 + 2.00 + 0.50 = 4.40 after the searcher arrives. A certain stall is opened after 1.10, and a certain hedge after 1.40. The latch does not stop a searcher, because stall doors can be opened from outside in an emergency.

A door or parted hedge finds whoever is inside. A look finds the player only if a probe sees them through a window or past the cover. After a check, that spot is not checked again in the same search unless a new sound puts L within 2.0 of it.

### Being found

`found` is sent once with the spot, the searcher and how. The cover reader stops hiding the player. The searcher steps back to 1.20 from the entry and leaves a path 0.60 wide, so the player can run. What the searcher then does belongs to its owner.

If the player stays put for 6.0 s after being found, the owner may call `release(spot, 'pulled')`. The body comes out along the normal exit. This is needed because an arrest requires a clear walking line to the player, and collision never gives one under a desk. Without it a found player could lie there for ever.

### Both bodies

The hidden body keeps its collision but does not push or get pushed. Residents walk past the spot, never through it. The crowd's `separate` step moves the player even while the body is held, so put the body back on its anchor in every update. A searcher at a check pose is an ordinary body and the player can shove past. A moving car that hits a dumpster moves it, and the player behind it is hit by ordinary physics.

## States and edge cases

A spot is `free`, `reserved`, `occupied`, `opened` or `lost`. The player's side is `out`, `entering`, `hidden`, `found` or `leaving`.

| Event | Result |
|---|---|
| Owner room, wall or prop unloads or is rebuilt while occupied | The player is placed at `out`, standing, in the next update. The spot is `lost`. For a room, learn this from `room.cleanup`, which runs on unload, and make its records again from `rooms.rendered`. |
| A dumpster is pushed while the player crouches behind it | Nothing special. The cover has moved, and the record moves with it. |
| A hedge is cut or a panel is broken | The record is validated again. If it fails, the player is visible at once and free to walk. |
| Hit, knocked down, set on fire or arrested while hidden | The new owner takes the body. The hold, cover reader and view end in the same update. |
| Player already carries something with two hands | No prompt. |
| Player is winded | Entry works. Breathing follows the sound rules above. |
| Searcher disappears or its owner stops | Its search ends without `finished`, and its claims on spots are freed. |
| Two searchers reach one spot | The first claims it. The second goes on to its next spot. |
| Building closes for the night | The player may stay hidden. The access owner decides about alarms and staff. |
| Pause, map or phone open | Game time and the search follow the normal pause rules. The body stays hidden. |
| Teleport or fast travel | The spot is freed, and no exit is played. Detect it as a jump of more than 0.5 from the anchor, or a change of room. The player controller already owns `p.onTeleport`. |
| Late reply from navigation | Ignored if the search has ended or L has changed since the request. |
| Listener throws | It is dropped and reported once. |

**Saving.** Hidden state and searches are not saved, and this feature keeps no save data. The game does not save the player's position either. After a reload the player stands at the usual start place, the Arts Quad unless a job, home or custody sets another, and is not hidden.

**Failure.** If the records file is missing or invalid, the feature starts with no spots, reports it once and leaves the rest of the game running. `setup` must catch its own errors and must not throw, because one feature that throws stops every feature and the map. An unknown spot kind, search action or release reason is refused with a reason, never ignored.

**Restart.** Stopping removes every offer, cover reader, hold, window, view, search and test body, and stands a hidden player at `out`.

## Interfaces

Code goes in `src/things/hiding-spots/`, with the descriptor in `thing.ts`. Tools go in `tools/things/hiding-spots/` and generated records in `public/assets/things/hiding-spots/`. Require `perception`, `navigation`, `player-controller`, `player-activity-state` and `interaction-arbitration`. The host has no optional requirement, so do not list an unbuilt item.

### The record

```ts
type Spot={
  id:string, kind:'stall'|'closet'|'desk'|'hedge'|'cover', world:string, level?:number,
  obvious:number,                       // 0 to 1
  out:{x:number,y:number,z:number,yaw:number},
  check:{x:number,y:number,z:number,yaw:number},
  anchor?:{x:number,y:number,z:number,yaw:number}, // enclosed only
  windows?:{a:[number,number],b:[number,number],base:number,top:number,reach?:number}[],
  door?:string, bank?:string, owner:string
}
```

IDs are stable and made from the owner, room and place, such as `DC/1/DC 1350/6/south`. A number that is not finite, a duplicate ID or an unknown field is refused with a reason.

### Provides

- `register(owner, spots)` returns a handle with `replace` and `remove`. Washrooms, closets, dumpsters and hedges use it.
- `near(point, metres)` returns records.
- `current()` returns `{state, spot?, feet?}` for the player.
- `search(owner, {id, group?, last, certain?, pose, walk})` starts a search and returns a handle with `heard(point)`, `stop()` and `step()`. `step()` returns the next pose and action for that searcher. The owner moves the body, so existing movement and animation stay where they are.
- `release(spot, reason)` starts the exit for a found player.
- `subscribe(owner, fn)` sends `entered`, `hidden`, `checking`, `found`, `left`, `lost` and `finished`, each with a time and serial. Listeners record the event and act in their own update.

### Uses, and what stands in until they exist

| Item | Use | Until it exists |
|---|---|---|
| `traversal-markup` (no spec) | The shared record for hiding spots on every asset | The record above in this item's own registry. An adapter reads the shared form later. |
| `crouch-and-sneak` (no spec) | Crouched posture, body heights and the crouch key | The prompt appears only when hunted. Only the test control can crouch. Feet can be lifted only by the test control. |
| `noise-and-visibility-profile` (spec only) | `subscribe`, body points and posture factors | The cover reader supplies the points, with factor 0.6 crouched and 0.35 lying down. "Hunted" uses only active searchers. |
| `third-person-camera` (spec only) | An owner's view | Set the camera after `chase.tick` in `src/main.ts`, in the same place and way as the dish-drop view. |
| `door-handling` (built, but no stall or closet door uses it) | Stall and closet doors | The test stage has its own simple leaf. |
| `back-of-house-rooms` (spec only), `commercial-washrooms`, `dumpsters-and-donation-bins` and `cedar-hedges` (no spec) | Real places | The test stage. |
| `sprint-and-stamina` | Winded breathing | No breathing sound. |
| `police-response`, `wanted-level` | Searchers | The station officer and the test searchers. |

### Edits to existing files

- **Perception.** Add `setCover(read?)` beside `setPopulation`. `read(sample)` returns nothing, or the hidden body points, the windows, the layers to ignore and the place to read light. `probe` applies it before `resolve`, with the four sight conditions above, and passes sounds through the same ignored layers. `prepare` goes through `probe`. `delayed` calls `resolve` itself, so apply it there too. An actor of `'player'` is not enough to choose the points: the station runner, an injured resident and a shove victim are all sent under that actor. Replace only a `torso` or `face` point within 0.10 horizontally of the player's body. If the sample has one, also hide its `hand`, `object` and `contact` points within 1.0. Leave every other point alone. Ignored layers are barrier objects or a floor's `slab/` ID, so the reader must work inside `src/things/perception/scene.ts`, where the barriers are known. With no reader installed the results do not change.
- **`src/life.ts`.** `step` holds the body while the player is seated or in an anchored gesture. Add an optional `held?:()=>boolean` beside that test. While it is true the player controller does not run, so this feature reads the movement keys itself.
- **`src/main.ts`.** Add one view hook beside the dish-drop view, after `chase.tick`. It sets the camera and hides `avatar.group`. `walk.update(0,true)` does not call feature updates, so the hook must not depend on one in the same call.
- **`src/raked.ts`.** Tag the barriers of each bank and publish each desk row's line, floor height, ends and panel sizes. Drawing and collision do not change.
- **`src/response.ts`.** Add an optional `search` port beside `perception`. When the officer goes from `follow` to `search`, ask it for a plan. If there is no spot in range, keep today's behaviour exactly: walk to `last` and close after 7 s. If there is one, follow the steps for up to 45 s. The officer walks in straight lines, so only offer spots for which `clear(phys, officer, check, true)` is true. Both `clear` and his movement use the campus ground height, so he can check outdoor spots only, never a room or the stage. On `found`, return to `follow` with `last` at the player and his 12 s age limit restarted. The arrest rules, the bag and custody do not change. After 6.0 s call `release`.
- **Player activity.** Register a new owner, `hiding-spots`, with a rule for `use`. Begin one `use` operation with owner-controlled movement for the entry and finish it when the player settles. Begin another for the exit. Do not use `enter` and `exit`: they are for vehicles, and `exit` is refused without a support. Hold none while waiting. Add no new body value. A cancelled token, from a knock-down or an arrest, ends the spot.

### Callers and tests to run

These call perception about the player or player sounds and need no edit: `src/connections.ts`, `src/cabins.ts`, `src/recovery.ts` and `src/things/door-handling/world.ts`. `src/things/reputation-and-gossip/` and `src/things/messaging-backend/` use the service too. Its spoken news is limited to the station shove, so being found in a spot starts no gossip. `src/things/night-light-rendering/` and `src/things/environment-state/` import `liveScene` or `crosses` directly, so keep both signatures.

Run these after each milestone:

- `tests/response.test.mjs`, `tests/davis.test.mjs`, `tests/davis-contact.test.mjs`, `tests/activities.test.mjs`, `tests/recovery.test.mjs`, `tests/teaching-access.test.mjs` and `tests/sun-moon-ephemeris.test.mjs`
- `perception.test.mjs`, `accounts.test.mjs` and `coverage.test.mjs` in `tools/things/perception/`
- `news.test.mjs` and `spoken.test.mjs` in `tools/things/reputation-and-gossip/`
- for milestone 6, `tests/arts.test.mjs`, `tests/coutts.test.mjs`, `tests/stc.test.mjs` and `tests/optometry.test.mjs`

A search of the wishlist found no item that lists `hiding-spots` as a dependency. `police-response`, `wanted-level`, `heist-steal-the-mascot` and `childrens-play` can use `search` when they are built.

## Coverage

Every place on the map in the wishlist entry ends in one of three results: working, refused with a reason, or waiting for a named owner.

| Place in the wishlist entry | Today | At the end of this item |
|---|---|---|
| Washroom stall | Two rows of three in [`src/city-gallery-service.ts`](../../src/city-gallery-service.ts), each one solid block. Every other washroom found is a closed door or a sign | Waiting for `commercial-washrooms`, with the stage proving the rules |
| Supply closet | A code search found none | Waiting for `back-of-house-rooms` |
| Under a lecture-hall desk | Raked halls with solid-front desks | Every valid desk row works |
| Behind a dumpster | A code search found only the survey category, and its manifest, `public/assets/things/street-furniture-survey/placements/dumpsters-and-donation-bins/manifest.json`, lists 0 placements | Waiting for `dumpsters-and-donation-bins`, with the stage proving the rules |
| Inside a tall hedge | None. The five mapped hedges and the Arts Quad hedge are 1 m high | Waiting for `cedar-hedges`. Low hedges work as cover. |

**Desks.** `raked()` halls with a desk are built in `arts-halls.ts` (AL 105 and 124), `coutts-classes.ts`, `coutts-halls.ts`, `davis-halls.ts`, `optometry-annex.ts`, `stc-halls.ts` and `teaching.ts`. Optometry sets a `desktop` without `table`, so look for either. Each row gives one spot at every end within 0.30 of the side of an aisle in the `aisles` list. The two Davis halls have 11 rows in 2 banks each, and one central aisle, so they give 2 × 2 × 11 = 44. The carpet slopes at the outer ends are not in that list, so those ends get a window and no spot. Halls with their own `desktop` drawing must publish real panel sizes, or their rows are refused. From the sizes under "What makes a valid spot", only Davis is expected to pass today. The audit decides. MC 2065 and MC 2066 have chairs without desks and give none.

**Low hedges.** Put a cover record on each side of every hedge segment, one for each 4 m or part of it. The two hedges between Tatham Centre and South Campus Hall have segments of 4.68, 2.27 and 11.21 m, which give 2 + 1 + 3 = 6 a side, or 12.

`node tools/things/hiding-spots/build.mjs` writes the outdoor records. `node tools/things/hiding-spots/audit.mjs` prints the count for each building and kind, every refusal with its reason, and the places still waiting for an owner. Indoor records are made when a room is built.

## Art direction

This item adds almost nothing to look at. Real stalls, closets, dumpsters and hedges belong to their owners.

- **Bodies.** Hands push the stall door at 1.00 above the floor. Under the desk the student slides in feet first and lies on the back beneath the seats. No part goes through a seat post, the panel or the next row's step, or into the aisle. This pose does not exist and must be made. In the hedge the arms part the branches first. Use the project's student and animation system.
- **Views through a gap.** The gap frames the picture with out-of-focus dark edges: the stall panel, the closet door, the desk underside or leaves. The edges cover 15 to 35% of the picture and never the centre. Use the real nearby surfaces where the camera can see them. Add no vignette, icon, meter or text.
- **Searchers.** The pause, the stoop, the knock and the parted branches must each be readable from 10 m by outline alone.
- **Test stage.** Plain matte grey solids, clearly not part of the campus. They exist only in the test mode.

Compare the stall with the Ironwood sizes and the dumpster with the Alpine sizes above.

## Milestones

```json
[
  {"title": "Spot records and the test stage", "goal": "Validate and index spot records, refuse bad ones with a reason, and build a local-only stage with one stall, closet, desk row, dumpster and tall hedge."},
  {"title": "Getting in, waiting and getting out", "goal": "Move the player into and out of each enclosed spot with prompts, cancel, sounds and the view through a gap, never trapping them."},
  {"title": "Out of sight and out of hearing", "goal": "Make observers see a hidden player only through a window, show shoes under a stall door, and send sounds through perception."},
  {"title": "Searchers check the right spots", "goal": "Plan each search only from what the searcher saw or heard, check certain and nearby spots in order, and find or miss the player."},
  {"title": "Davis desks and the station officer", "goal": "Hide under the real desks in DC 1350 and DC 1351, and let the station officer search spots without changing today's arrests."},
  {"title": "Every hall, hedge and later owner", "goal": "Cover every raked hall and mapped hedge, report refused and missing places by owner, and meet the frame budget."}
]
```

## Acceptance checks

**Test control.** None of this exists today. Milestone 1 adds `walk.hide`, only on a loopback address with `?qa`.

- `stage(on)` builds or removes the test stage. `place(x, z, yaw, pitch)` stands the player on its floor, because `walk.go` always uses the ground height below. `spots(filter)` lists records and refusals. `read()` returns states, events with times, windows, searches and CPU samples.
- From milestone 2: `enter(id, {speed})`, `feet(up)`, `leave()`, `crouch(on)` and `hunted(on)`. `advance(seconds)` calls `walk.freeze()` and then `walk.update(1/60)` for that much game time. That moves the feature's times but not the clock on the wall, which the capture harness sets from `when`. `body(on)` keeps the player's body drawn in the gap view.
- From milestone 3: `observer(id, {x, z, yaw, stoop})` and `probe(id)`, which returns perception's debug rows. Perception has a test service, `walk.perception`, whose `scene({light: 1})` gives every point light 1 and keeps the real walls. It is a separate copy, so install the cover reader on it as well, and on the installed service.
- From milestone 4: `searcher(id, {x, z, yaw, group})`, which walks at 1.93 m/s, `lose(id, {x, z})`, which sets L and starts the search, and `clear()`.

**Stage.** It is a flat test floor at height 8.60 from x −32 to −6 and z −962 to −941, in the asphalt lot used by the noise spec. Read every 0.5 m, the ground there is 7.61 to 8.445, highest at (−32, −941), so the floor clears it by 0.155. That matters because perception treats a line below the ground as blocked. No outdoor barrier, wall, furniture, parcel or parked vehicle in the collision data lies in this area. Heights in the checks are above the stage floor unless stated.

The floor is a static physics body, placed as in `src/things/movement-test-courses/`, because `phys.height` knows only the ground. Panels, desk, dumpster and hedge also go into a copy of the `phys.outdoor` grid, and door leaves into `phys.closure`, because perception does not read physics bodies. Restore both grids when the stage closes. Navigation has no route on the stage, so distances there are straight lines. All entries face north except the desk's, which faces east.

| Piece | Centre | Size, width × depth × height | `out` pose | `check` pose |
|---|---|---|---|---|
| `stall` | (−28, −946) | 0.914 × 1.524 × 1.778, door at z −946.762 | (−28, −947.96) | the same |
| `closet` | (−24, −946) | 1.20 × 0.90 × 2.40, door at z −946.45 | (−24, −947.35) | the same |
| `desk` | row line z −946, x −22.25 to −19.25 | Davis desk with four `dc-swivel` seats 0.595 behind it, next row line at z −944.889 | (−18.45, −945.45) | the same |
| `dumpster` | (−15, −946) | 2.08 × 1.42 × 1.372 | none | (−13.30, −944.74) |
| `hedge` | (−9, −946) | 4.0 × 1.2 × 2.0 | (−9, −947.60) | the same |

**Common setup.** Desktop Chrome on Ralph, 1152 × 720, scale 1, empty storage, `?qa`. Use the capture harness with `when: '2026-10-13T13:00:00-04:00'`, `sky: 'Clear'` and `seed: 73`. Block `**/conditions`. `when` sets the game's date and clock, and `seed` its random numbers. Replacing `Date.now` alone does neither. Await `walk.things.ready`, then await `walk.go(x, z, yaw, pitch)`. On the stage, call `stage(true)` and `place` after it. Then wait for the event named in each check. Yaw 0 faces north and π faces south. Turn the normal population off, except where stated.

PLAYER is the normal game camera, or the gap view while hidden. WIDE is an entry in the harness's `cameras`, with `at` and `angles`. It reuses the player's camera object and the same scene, so a body hidden for the gap view is missing there too. Call `body(true)` in every wide check with a hidden player. STAGE-WIDE is at (−18, 14, −962), aimed at (−18, 9, −946), which should frame all five pieces.

These positions and results were worked out from code and map data. None has been seen in a running game.

1. **Milestone 1, player view, the stage.** Await `walk.go(-20, -952, 3.1416, 0.1)`, call `stage(true)`, then `place(-20, -952, 3.1416, 0.1)`. The player stands on the stage floor and faces five separate pieces. `spots()` lists five valid records, with obviousness 0.7, 0.6, 0.4, 0.9 and 0.3.
2. **Milestone 1, wide view, sizes.** STAGE-WIDE. The measured stall is 0.914 × 1.524, with a gap of 0.305 under the door and a panel top at 1.778, within 0.005. The dumpster top is at 1.372 and the hedge top at 2.0.
3. **Milestone 1, edge case, refusals.** Register a stall with a 1.60 panel top, a desk with a panel that starts at 0.289, a 1.0 m hedge as `hedge`, a duplicate ID and a pose containing `NaN`. All five are refused with different reasons, and the first five records remain. Remove the records file and restart: the map loads, there are no spots and one report is logged.
4. **Milestone 2, player view, into the stall.** `place(-28, -947.96, 3.1416, 0)`, which is the stall's `out` pose facing its door, and call `hunted(true)`. The prompt is "Hide in the stall". Press E at 0. `hidden` is sent at 1.45, the latch sounds at 1.55 and the state settles at 1.70, each within 0.03. The gap view then shows the lot through the crack, with 15 to 35% of the picture covered by dark edges. Hold W for 0.25 s: the body can be seen 0.10 later and is free 1.00 later.
5. **Milestone 2, wide view, all four entries.** STAGE-WIDE, with `body(true)`. Enter and leave the stall, closet, desk and hedge. They settle at 1.70, 1.80, 0.90 and 1.30. No frame shows a hand, foot or head through a panel, and the body never jumps more than 0.15 between frames at 60 frames per second. That limit allows 9 m/s.
6. **Milestone 2, edge case, cancel, run and block.** Enter the stall and tap S at 0.30: the body is outside by 0.60 and the spot is free. Enter again and hold S from 0.60, after the 0.45 threshold: the entry settles at 1.70, the exit starts then, and the player is free at 2.70. `enter('stall', {speed: 5})` is hidden at 1.015, settles at 1.19 and slams at 12 m. Pin a body at `out` and both places beside it, then leave: the door opens, the player stays inside and can be seen, and nobody is pushed. Turn `hunted` off while standing: no prompt appears.
7. **Milestone 3, player view, hidden and heard.** Pin observers north of the stall at (−28, −951) and (−28, −954), yaw π. Enter the stall. Both see the entry. After 1.45 neither can see the player. The latch sound is placed 0.05 outside the door, at z −946.812 and 1.00 high, because a point in the door itself could count the closed door and lose 8 m. Its path is √(4.188² + 0.58²) = 4.23 to the first observer, who hears it. To the second it is √(7.188² + 0.58²) = 7.21, more than 6, so they do not.
8. **Milestone 3, wide view, the desk row.** STAGE-WIDE, with `body(true)`. Enter the desk. The torso is at (−20.0, −945.20), 0.20 high, and the face at (−19.65, −945.20), 0.25 high. An observer at (−18.45, −945.45), yaw 1.731, looks along the row. The line to the torso crosses the row end 0.80 / 1.55 = 0.516 of the way, at z −945.321, which is inside the window from −945.82 to −945.069. Its height there is 1.58 − 1.38 × 0.516 = 0.87, between 0.27 and 1.30. It points 41° down, inside the 45° limit, so `probe` reports the torso. The face is about 47° down and is not reported. An observer at (−20, −950), yaw π, sees neither.
9. **Milestone 3, edge case, shoes and cover.** In the stall with feet down, an observer at D = 4.0, (−28, −950.762), does not see the shoe: 0.04 + 1.54 / 5 = 0.348, more than 0.305. At D = 6.0, (−28, −952.762), they do: 0.04 + 1.54 / 7 = 0.260. `feet(true)` hides it. In neither case is the player's face or torso reported. Then stand the player at (−15, −944.74) behind the dumpster, with an observer at (−15, −952). Standing, the face at 1.58 is above the 1.372 top and is seen. With `crouch(true)`, the line to the torso at 0.65 is at 0.72 where it leaves the dumpster, so the player is hidden.
10. **Milestone 4, player view, followed.** Pin a searcher at (−28, −953), yaw π. Enter the stall while they watch, then `lose` at (−28, −949.5). The stall is certain. They walk to L, look for 2.0, go to the stall, pause for 0.60 and open the door 1.10 after arriving. `found` is sent once. The searcher stands 1.20 from the door, and the player can run out past them.
11. **Milestone 4, wide view, not followed.** STAGE-WIDE. Hide in the stall unseen. `lose` at (−12, −960). The distances to the check poses are 20.0 for the stall, 17.4 for the closet, 15.9 for the desk, 15.3 for the dumpster and 12.8 for the hedge. The limits are 7.35, 6.70, 5.40, 8.65 and 4.75. No spot is checked, and `finished` is sent 2.0 after the searcher reaches L. Repeat with the player in the closet: the searcher's path and times are identical.
12. **Milestone 4, wide view, order.** `lose` at (−12, −949) with nobody hidden. The dumpster is √(1.30² + 4.26²) = 4.45 away, and 4.45 / 8.65 = 0.515. The hedge is √(3.00² + 1.40²) = 3.31 away, and 3.31 / 4.75 = 0.697. The desk is √(6.45² + 3.55²) = 7.36 away, beyond 5.40. The dumpster is checked first, although the hedge is closer, then the hedge, and then the search ends.
13. **Milestone 4, edge case, feet, sound and two searchers.** Hide in the stall unseen, feet down, and `lose` at (−28, −949.5). The stall is 1.54 from L. It is opened 4.40 after the searcher arrives. Repeat with `feet(true)`: the searcher stoops, moves on 1.60 after arriving and does not find the player. They then check the closet, 4.54 from L and within 6.70. Next, enter the stall with a searcher at (−28, −951) facing north, so that they hear the latch but do not see the entry. L moves to the door, and the stall is checked. Last, `lose` two searchers of one group at the same place: they never claim the same uncertain spot.
14. **Milestone 5, player view, under a Davis desk.** Start a harness case with `pose` at (2.346, −335.366), yaw −2.772, and `level: '1'`. The player stands on DC level 1, in the central aisle of DC 1350 at row 6 of 11, where the row floor is at 3.171. Call `hunted(true)` and aim at the middle of the row end, 0.45 above the row floor. The prompt is "Hide under the desk". After E, the torso is at (2.917, −333.894) and the face at (2.725, −334.186), under the first seats, and the view looks out along the floor to the aisle. Sitting down on that seat still works after `hunted(false)`.
15. **Milestone 5, wide view, the hall.** WIDE at (2.277, 4.30, −335.915), in the aisle about 1.2 above its floor, yaw −2.888 and 0.457 down, aimed at the face, with `body(true)`. A view from higher up the hall is blocked by row 7's desk. Pin three observers facing the torso. The one at the row end, (2.435, −335.411), yaw −2.834, sees it: the line points 39° down and crosses the window 0.57 of the way along it and 0.81 above the row floor. The one 5 m toward the stage in the aisle, (7.312, −337.845), yaw 2.303, does not, because the line misses the window. The one 3 m up the aisle, (0.154, −334.272), yaw −1.707, does not, for the same reason. Then leave, and stand the player in that row. `probe` gives the same result with the cover reader installed as without it.
16. **Milestone 5, edge case, the officer and the arrest.** Run `tests/response.test.mjs`: every existing test passes unedited, including the pier search. That test builds `Response` with no perception, so the `search` port must be optional there too. Add a test with a false outdoor `cover` record, O 0.9, at ground height 5 m from `last` on a clear line. The officer checks it, `found` returns the case to `follow`, and the search lasts no more than 45 s. Add another with a found player who does not move: `release` runs after 6.0 s and the normal arrest follows. With no spot in range, the officer's positions and the 7 s close match the parent commit at every step. In the game, repeat a chase at the station: no spot is registered there, so nothing changes.
17. **Milestone 6, player view, a low hedge.** At (102.52, 89.80), yaw 2.035, use the noise spec's observer at (93.0, 94.57), yaw −1.106. Everything up to 1.08 above the player's feet is hidden from there. With `crouch(true)`, the player is hidden. Standing, with the torso at 1.38, they are seen. A searcher who loses the player within 4.75 of the nearest hedge record walks round and looks.
18. **Milestone 6, wide view, coverage.** Run the audit. DC reports 44 desk spots. The two central hedges report 12 cover records. Every hall that uses `raked()` with a `table` or a `desktop` is listed as working or refused with a reason. The stall, closet, dumpster and tall hedge rows each name the item they are waiting for. For each building with working desks, enter and leave the first and last spot. Record one with WIDE in the aisle beside its row end, about 1.2 above the row floor, and `body(true)`. From farther up, the next row's desk hides the body.
19. **Milestone 6, edge case, unload and restart.** Hide under a Davis desk and rebuild the room as `src/repairs.ts` does, with `walk.rooms.unload(room)`, then `load` and `enter`: the player stands in the aisle in the next update, and the row's spot is listed once. Hide again, save and reload: the player stands at the usual start place, is not hidden, and no error is logged. Return to the hall, hide again and call `walk.things.stop()`, then await `walk.things.restart()`. There is no leftover cover reader, hold, view, prompt or search, and each record is present once.
20. **Milestone 6, performance.** On the stage, `place(-20, -952, 3.1416, 0.1)`, PLAYER, with the normal population on. After 10 s of warm-up, measure 60 s idle, then 60 s with the player hidden and four searchers restarting their searches. Time only this feature with the real clock. The harness replaces `performance.now`, so use `Performance.prototype.now.bind(performance)`. Idle, the median is at most 0.05 ms and the 95th percentile at most 0.10. While searching they are at most 0.30 and 0.80. All four limits are chosen and nothing has been timed. In ordinary play this item adds no draw calls and no textures.

## Out of scope

- Who searches, wanted levels, search zones and radar cones: `police-response`, `wanted-level` and `wanted-display-and-search-radar`.
- Arrest, custody and what an owner does with a trespasser: their existing owners and `crime-burglary`.
- Crouching and crawling, including under parked cars: `crouch-and-sneak` and `prone-crawl`.
- Climbing into a dumpster, which belongs to `dumpsters-and-donation-bins`. The wishlist entry for this item asks only for hiding behind one.
- Stalls, closets, dumpsters, hedges and new desks themselves: their own items.
- Attacking a searcher from a hiding spot: `sneak-takedown`.
- Hiding objects or other people, and residents who hide from danger.
- Disguises and blending into a crowd: `resident-recognition-and-disguise`.
