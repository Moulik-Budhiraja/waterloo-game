# Social media posts, videos and going viral

## Summary

Residents post photos and short videos of their lives and of what they see, follow each other and react. A bystander's clip of you in a fight can reach about three quarters of the city's accounts within an hour. Everyone who watched far enough to see your face can recognise you afterwards, and one of them may pass the clip to police. A clip shows only what the phone's lens saw, so a mask, distance or a turned back protects you. You have your own accounts, start with no followers, and can go viral by the same rules as everyone else. This item owns accounts, follows, public posts, views, reactions and the hand-over to police, while `phone-social-feed` draws the app.

## References

I read the web pages below through a text tool on 24 December 2026, except where noted. This computer cannot play video, so I counted no new footage. Frame counts here come from the finished specs named beside them.

- **Feed in a city game.** The [Snapmatic page](https://gta.wiki/w/Snapmatic), last edited 29 November 2026, describes a GTA VI feed of photo and video posts with captions, comments, likes and profiles, including accounts for businesses and the police. Use the same visible parts with our own names, icons and text.
- **What the player can do there.** [Beebom](https://beebom.com/gta-6-how-social-media-works/) and [Ofzen](https://www.ofzenandcomputing.com/how-social-media-works-in-gta-6-explained/), both 18 November 2026, describe residents' clips with account names and engagement icons. Ofzen says story mode has no player posting. The wishlist asks for it, so player posting here goes beyond that reference.
- **How posts spread.** [Goel, Anderson, Hofman and Watts](https://5harad.com/papers/twiral.pdf) studied a billion diffusion events. Popularity came mostly from the largest single broadcast, not from long chains of sharing. Spread a post by widening its audience in steps, not by simulating chains. I could not open the paper itself on this computer, so this rests on the search summary of its findings.
- **How fast posts age.** [Graffius](https://www.scottgraffius.com/blog/files/lifespan-halflife-of-social-media-posts-update-2026.html), 23 January 2026, reports the median time to half of all engagement over 5.6 million posts: 52 minutes on X, 86 on Facebook and 1,096 on Instagram. A city-wide clip here gets half its views in about 30 minutes, a little faster than X, because the item asks for an hour.
- **How many people take part.** [Online Business Canada's 2025 report](https://canadiansinternet.com/2025-report-social-media-use-canada-statistics/) gives an account to 95% of online Canadian adults and 2 h 21 min of use a day. [Nielsen Norman Group](https://www.nngroup.com/articles/participation-inequality/), 8 October 2006, gives 1% heavy contributors, 9% occasional ones and 90% who mostly read.
- **Police and pictures.** On 22 December 2026 [CTV reported](https://www.ctvnews.ca/kitchener/article/police-looking-to-identify-man-after-hate-motivated-incident-on-bus/) that Waterloo Regional Police released a photo to identify a man after an incident on 17 December. Use a public appeal days after an unsolved incident.
- **Counted timing from finished specs.** [Reputation and gossip](reputation-and-gossip.md) counted a message draft at 2.052 s and a glance at a post at 1.730 s. [Phone in hand](phone-in-hand.md) sets the reach to phone contact at 0.24 s. Use these values unchanged.
- **Project sources.** I read [direction](../direction.md), [perception](perception.md), [phone network](phone-network-and-numbers.md), [phone shell](phone-shell.md), `src/things/reputation-and-gossip/news.ts`, `src/things/perception/` and `src/things/messaging-backend/gossip.ts`. Population numbers come from `public/assets/population.json`.

## Player experience

You start a fight outside a bar at one in the afternoon. A student across the road lifts a phone. If you notice, you can turn away, cover your face, leave or go and talk to them. You keep full control the whole time.

A minute later the clip is up. Open the feed and there you are, with a caption, a view count and comments from people who watched it. The count climbs each time you look. By two o'clock most of the city has it. A stranger at the bus stop glances at you twice and says where they saw you. An officer who has seen the clip can recognise you as you walk past.

If you wore a mask, the same clip is just as popular and nobody knows it was you. If the student was too far away, viewers know there was a fight and what you wore, and nothing more.

You can post too. Film a jump on a borrowed bike and it may stop at forty viewers or cross the city. People follow you because they watched something of yours to the end. Post a video of your own robbery and you have handed out the evidence yourself.

On quiet days the feed is a window on the town: a goose on a bench, somebody's shift ending, a birthday. Each post comes from an activity that the game committed for that resident.

**Good:** the clip starts late because the witness needed time to get the phone out, so it shows the end of the fight and not the first punch. **Bad:** every offence produces a perfect video from nowhere.

**Good:** a shopkeeper who never opened the app treats you normally. **Bad:** the whole city knows your face the moment a counter passes a threshold.

**Good:** view, like and follower counts appear on posts and profiles, as they do on a real app. **Bad:** a hidden fame score or a wanted star appears because a post was popular.

## Behaviour and numbers

### Time and repeatable draws

All feed work runs on whole minutes of the game clock. "Minute" below means `floor(instant / 60000)`, counted from the UTC epoch, and phases and draws use that number. Local time is Toronto time and is used only for sleep, shifts and dates. Within a minute, handle accounts in ID order. A post is first shown in the minute after it is published.

Every chance uses `u(text)`, so the same city gives the same result after a reload. Start `h` at 2166136261. For each character, set `h = imul(h xor code, 16777619)`. Then apply, on unsigned 32-bit values: `h ^= h>>>16`, `h = imul(h, 0x85ebca6b)`, `h ^= h>>>13`, `h = imul(h, 0xc2b2ae35)`, `h ^= h>>>16`. Return `h / 4294967296`, which is at least 0 and below 1. As a test, `u('p0001/account')` is 0.581429. A draw succeeds when `u < p`, so 0 never succeeds and 1 always does.

### Accounts

A resident aged 13 or over has an account when `u(id+'/account')` is below 0.95, or below 0.75 from age 65. The first number is the Canadian figure above. The second is chosen because the 95% covers only adults who are online. Age 13 is chosen as the usual minimum age. The current population has 2,493 people, 2,189 of them aged 13 or over, and this rule gives 2,014 accounts.

`u(id+'/tier')` below 0.01 makes a heavy poster, below 0.10 an occasional one and otherwise a reader. That gives 10, 159 and 1,845 accounts.

These 2,014 are the **town accounts**. They come from `ctx.city.workers`, which is the population file's people. Take the list there, because `Residents` has no call that lists every ID, and `identityPage` can add other identities later. Every view, like and follower total in this spec counts town accounts only.

Most people you can see are not in that file. Walkers, seated people, riders, drivers and patrons have role identities such as `["walk",...]` or `["response","A"]`. Only the four household residents `p0001` to `p0004` and the counter staff `p0054`, `p0026`, `p0018` and `p0021` are population people with bodies. So give a role identity a **street account** the first time it must film, post or recognise somebody. It uses the same age and account rules. It starts with no follows. When asked whether it opened a post, replay its sessions from the minute the post reached step 3, with the same phase, sleep and draw rules. Save only the street accounts that authored something or were asked. They never use the allowance or change a total. All of this is chosen, so that strangers in the street can know you while totals stay repeatable.

A display name is the resident's first name plus a handle built from an interest or street, chosen from fictional word lists. Handles are unique, 3 to 20 characters long and never change by themselves.

One service account, called "Regional Police", exists from the start. Business accounts belong to the business owners' items.

### Follows

Build the starting graph once:

1. Every household or friend relationship between two account holders is a follow in both directions. There are 1,315 such pairs today.
2. Sort accounts by tier, then `u(id+'/rank')`, then ID. This is the popularity order.
3. Each account makes `4 + floor(9 * u(id+'/follows'))` further choices, which is 4 to 12. Choice `i` takes position `floor(u(id+'/follow/'+i)^3 * accounts)`. Drop repeats and the account itself.

The cube is chosen because it gives a few local stars and many small accounts. The result is 18,103 follows. The median account has 6 followers, the 90th percentile has 14, the largest (`p0281`) has 922 and twelve accounts have none.

Later follows come from views, described under Reactions. An unfollow happens only when the relationship's trust drops below 0 or either person blocks the other. The feed owns its block list. `PhoneNetwork.block` covers calls and messages, so blocking in one does not change the other. A block stops both people from being served the other's posts and removes both follows. A block on the original author also hides reshares.

### Making a clip

`witness-reporting` decides who films. It does not exist yet. Until then, this item calls `film` itself. It registers one `Perception.listen(id, filter, fn)` for each resident with a body within 25 m of the player and removes it when they leave. There is no listener for everyone's notices. When a notice of type `instant` or `begin` arrives, use this fallback for an adult or teenager who sees the act and is not part of it:

| Condition | Value | Source |
|---|---:|---|
| Distance to the act | 3 to 25 m | Chosen. Closer is unsafe, and farther shows little. |
| Chance to film an act worth 4 points | 0.35 | Chosen so a crowd of five usually has one camera (1 − 0.65⁵ = 0.88). |
| Chance to film an act worth 2 points | 0.20 | Chosen as a lesser event. |
| Chance to film a stunt | 0.20 | Chosen to match. |
| Clips at once for one episode | 3 | Chosen to limit work and repetition. |

Point values are those in reputation and gossip. The acts that reach perception today are the station shove, strikes, projectiles, vehicle hits and crashes, bag and purchase transfers, entries and swings. Reputation and gossip records only the station shove, at 2 points. This item therefore maps the act kinds to points itself. An act worth 4 points and a vehicle stunt have no live producer, so they need a fixture until their owners report them. A fall can use `landingResolved` from `JumpFlight.onFlight`, whose `drop` is in metres, once that feature exposes its service here.

Keep each listener short: note the act and return. Perception detaches a listener that throws. A person who is fleeing, fighting, asleep, driving, on a call or without a powered phone never films.

One timeline covers the filming, measured from the witness noticing the act:

| Time | Event |
|---:|---|
| 0 ms | Decide and turn towards the act. |
| 600 ms | Reach for the phone. Chosen as a short moment of surprise. |
| 840 ms | Hand meets phone, 0.24 s after the reach. |
| 1,600 ms | Phone is up and recording begins. The 760 ms for raising and opening the camera is chosen. |
| 3,000 ms after the act ends, or 15,000 ms after recording began | Recording stops, whichever comes first. The 15 s cap is chosen to keep clips short. A shove or strike is a single instant, so it ends when it begins. |

A resident whose phone was already recording has no delay. `phone-use-behaviours` reports that state. Without that owner, nobody is already recording.

Cancel before 1,600 ms leaves nothing. Losing the phone, falling, fleeing or dying while recording ends the clip at that instant. Keep it if it is at least 1,000 ms long and the phone survives. Discard it otherwise. If the act is over before recording begins, the clip is an aftermath clip and has no action. For an instant act noticed at once, recording runs from 1,600 to 3,000 ms, so an aftermath clip lasts 1.4 s.

### What a clip knows

The clip records evidence through a sensor pose given to `Perception.probe`. The pose has `camera: true` and `mic: true`, sits at the phone, 1.45 m above the witness's floor through `eye` (chosen as chest-to-chin height), and points at the act. Its `horizontal` half angle is 21.3° and its `vertical` half angle is 34.7°. These follow from a 26 mm equivalent lens held upright: atan(18/26) = 34.7° and atan(0.6923 × 9/16) = 21.3°. The lens length is chosen as a common main camera.

Probe at recording start, every 200 ms and at the end. A 15 s clip has 76 probes. Fifteen seconds at the perception stream's 30 Hz would need 451 and would add nothing a viewer could use.

Perception's own limits decide each detail:

- In clear daylight with `Q = 1`, a face is readable to 10 m, clothing to 20 m, and motion to 40 m.
- Rain or snow multiplies `Q` by 0.75, so a face is readable to 7.5 m. Fog gives 0.5 and 5 m. Clear glass gives 0.8 and 8 m. Tinted glass gives 0.5 and 5 m.
- A wall, closed door or floor in the way gives nothing to see. Sound still follows perception's hearing rules.
- A face must be turned within 60° of the lens. A mask removes the face value.
- At `Q = 0`, motion is readable to 4 m and a face to 0 m.

Outdoors, `Q` also follows the light that the scene gives. The light factor is `clamp((sun altitude + 6) / 16)`, and it is halved in shade, where a face is readable to 5 m on a clear day. The distances above are for full light.

The acts perception sends today carry no face **value**, and the station shove carries no face point at all. So the feed builds its own player sample for each probe: a torso point for motion, a clothing point at the torso with detail `appearance`, and a face point 1.58 m above the feet, with detail `face` and normal `(−sin heading, 0, −cos heading)`. This copies the private `Actions.face`. Its value is the fixed text `player/face`, chosen until `resident-recognition-and-disguise` owns faces. The player cannot wear a mask today. The sample's `mask` flag exists, and only a fixture sets it until that item does.

An action enters the clip when the witness's own notice names it and a lens probe within 100 ms contains the acting person's torso. A plate enters only with the characters perception returned.

Reduce the probes to a small record: start and length, place, weather, action intervals, first readable moment and value for each face, clothing, partial plate and heard words. Call the first readable moment of the subject's face `F`. Never copy the witness's private account into the clip, since their eyes may have seen a face which the lens missed.

A photo is one probe with length 0, and `F` is 0 or absent.

### Posting

After recording, the witness first gets safe. They wait until they are 20 m from the subject or 30 s have passed (both chosen). They then post with a chance of 0.60, or 0.10 if they trust the subject at 1 or more (both chosen, since friends protect each other). A resident who does not post still has the clip, and `cctv-and-recorded-evidence` can ask for it.

Writing uses the counted message timeline: reserved at 0 ms, first letter at 250 ms, finished at 1,068 ms and submitted at 2,052 ms. Then the file uploads.

| Item | Size or rate | Source |
|---|---:|---|
| Text post | 1,024 bytes | Phone network default request |
| Photo upload | 3,000,000 bytes | Chosen for a compressed phone photo |
| Video upload | 1,000,000 bytes per second of clip | Chosen, 8 Mbit/s |
| Photo view | 500,000 bytes | Chosen, a reduced copy |
| Video view | 250,000 bytes per second watched | Chosen, 2 Mbit/s |
| Speed at 3 and 4 bars | 10 and 20 Mbit/s | Chosen steps |

The network reports only 0, 1, 3 or 4 bars. Outdoors gives 4, and indoors at or above the entrance level gives 3. Transfer time is `bytes * 8 / speed`, so a 15 s clip of 15,000,000 bytes takes 12 or 6 s. At 0 or 1 bar data is refused. Fix the speed when the transfer starts.

**The player's transfers** go through the network. Call `admit` with channel `data` and an event key of the post ID and attempt number, then `complete` when the time is up. The post becomes public only after `complete` returns true. `admit` charges the bytes at the start, and `release` does not refund them, so a failed upload still costs its data. A finished key returns `duplicate`, and the same key with other bytes returns `conflict`. Losing signal deletes the handle without a direct error. Watch for `statusChanged` with reason `coverage` through `subscribe('player', fn)`, and also treat a false `complete` as a loss.

**Residents' transfers** cannot use `admit`, which accepts only the player with the owned handset. Use the feed's own timer with the same speeds, 4 bars outdoors and 3 indoors. Check `self(id)` and `busy(id)` before starting. Residents have no data plan.

The caption comes from templates filled with facts in the clip: act, place and time. It can name the subject only if the author has met them, and only in a clip where `F` exists. The template set has at least 12 captions for each content row below, so that repeats are rare. Localize them through the existing text system.

### Interest

Each post has an interest `I`, the chance that a person who finishes it likes it.

| Content | Base |
|---|---:|
| Daily life or text | 0.06 |
| Animal, weather or landmark | 0.10 |
| Aftermath with no action | 0.15 |
| Act worth 2 points | 0.25 |
| Stunt: vehicle airtime of 0.8 s or more, or a fall of 3 m or more survived | 0.35 |
| Act worth 4 points | 0.45 |

All bases are chosen so that ordinary posts stay small and dramatic ones usually spread. Multiply by 0.3 if the clip has motion only, by 0.5 if a video is under 3 s (so a 1.4 s aftermath clip has 0.075), and by 0.7 for each earlier public post with the same episode in the last 24 hours. Clamp to 0.02 to 0.60. Before any repeat factor the smallest product is 0.06 × 0.3 × 0.5 = 0.009, which clamps to 0.02. The largest is 0.45.

### Reading sessions

An account opens the feed on minutes where `(minute − phase) mod period` is 0. The phase is `floor(period * u(id+'/phase'))`.

| Age | Period |
|---|---:|
| 13 to 24 | 30 min |
| 25 to 34 | 40 min |
| 35 to 49 | 50 min |
| 50 to 64 | 70 min |
| 65 and over | 100 min |

A session lasts at most 5 minutes and shows at most 12 posts. At 5 minutes, 2 h 21 min a day is 28 sessions, or one each 34 waking minutes. The periods are chosen around that value, with younger people checking more often. Before the sleep and work rules below, the city averages 45.4 sessions a minute, and the busiest minute has 65.

A session happens only if the resident is awake, alive, has a working phone with data and is not driving, talking, fighting or fleeing. No feature runs residents' daily routines today, so the fallback is the normal case: treat 23:00 to 07:00 as sleep for everyone, including the 307 people whose shift is 22:00 to 06:00 (chosen for simplicity). During a shift from the population file, Monday to Friday, allow a session when `u(id+'/break/'+minute)` is below 1/3, chosen as a quick look during work. When `daily-routine-planner` exists, ask it first. A skipped session does not come back later.

This replaces the quarter-hour reading times of the gossip fallback for public posts only. Reputation and gossip allows a verified completion from the app to be used instead of its schedule.

### Which posts appear

A session takes unseen posts in this order: posts from followed accounts, then other public posts by score, then by newest and by ID. The score is `E * 0.5^(age / 52 min)`, where `E` is the engagement below, or 0.30 before any view. The 52 minutes is the half-life measured on X. A post leaves non-follower lists after 1,440 minutes. A follower can still be served it for 7 days.

### Going viral

A public post reaches followers whenever they open the app. It reaches everybody else in steps:

| Step | Total non-followers it may be shown to |
|---:|---:|
| 0 | 40 |
| 1 | 240 |
| 2 | 1,040 |
| 3 | Everyone |

The sizes are chosen to grow by 40, 200 and 800. At the start of each minute, after counting the views finished in the previous minute, test the current step. Test once its allowance is used and finished views reach half of its total, or 30 minutes after the allowance is used. Followers of the author, and of anyone who reshared it, do not use the allowance. Engagement is `E = (likes + 2 × comments + 3 × reshares) / finished views`. People who left early are not counted. If `E` is at least 0.30, open the next step. Otherwise stop showing the post to non-followers for good.

With zero finished views, `E` is 0 and the post stops. On average `E` is 1.5 × `I`, so the threshold corresponds to an interest of 0.20. Luck matters at the first step. I calculated 60 repeat posts by `p0001` at 13:00 for several values from the population file, with keys `luck/<I>/0` to `luck/<I>/59`. At `I` = 0.15 none reached everyone, at 0.20 ten did, at 0.25 forty-one, at 0.35 fifty-six and at 0.45 all sixty.

### Watching and reacting

Opening a post counts one view per account. For each viewer and post, use the text `post/viewer/` followed by `finish`, `leave`, `like`, `comment`, `share`, `follow`, `follow-player` or `tip`:

- **Finish:** chance `min(0.95, 0.5 + I)`. Someone who does not finish leaves after `u(.../leave) * length`.
- **Face seen:** the watched time is at least `F`. A person who left before `F` never learns the face.
- **Like:** chance `I`, for finished views only.
- **Comment:** chance `I / 10`, for finished views only.
- **Reshare:** chance `I / 10`, for finished views only.
- **Follow the author:** chance `I / 25`, for finished views only.
- **Follow the player:** chance `I / 50`, for finished views only, when the player is tagged.

The ratios are chosen so that comments and reshares are rarer than likes and follows are rarer still. A photo or text view finishes after 1,730 ms. A video finishes after 1,730 ms or its length, whichever is longer. Commit the result at the start of the next minute. Losing the phone, sleep, death or a block before then cancels it.

A reshare adds its 3 points and shows "reshared by" to that person's followers who have not seen the post. It does not open a separate audience or restart the 24 hours. The viewer still learns directly from the original, at depth 1. This follows the finding that broadcasts do most of the work and keeps gossip's limit of three relays intact.

A comment uses only facts the viewer reached. An account that has met the player and saw the face may tag the player's main account, with a chance of 0.10 per comment (chosen). The author can also tag at posting. Nobody else can.

### Worked example

Post a 15 s clip with key `fight`, author `p0001`, `I` = 0.45 and `F` = 4 s at 13:00 on Tuesday 13 October 2026, using the fallback routines. I calculated these totals from the population file with the rules above. They do not come from the running game.

| Minutes | Opened | Finished | Saw the face |
|---:|---:|---:|---:|
| 5 | 187 | 136 | 187 |
| 15 | 534 | 468 | 531 |
| 30 | 1,080 | 980 | 1,068 |
| 60 | 1,553 | 1,456 | 1,538 |
| 180 | 1,930 | 1,822 | 1,906 |
| 360 | 2,013 | 1,902 | 1,989 |

Steps open at minutes 2, 8 and 35. Half of the final views have happened by minute 28. After an hour 1,553 / 2,014 = 77% of accounts have opened it. It ends with 851 likes, 83 comments and 93 reshares. "Finished" here is the number committed by that minute, so it can trail the other columns.

Posted at 22:30, the same clip has 1,146 views at 23:00 and stays there until 07:00. It reaches 1,988 by 10:30. A shove with key `shove` and `I` = 0.25 stops at minute 2 with `E` = 8/32. It has 51 views after an hour and 55 after a day, because followers of its author and resharers still see it.

### Recognising the player

`match(viewer, pose, sample)` probes the present person as gossip's `matchInputs` does, with the feed's own player sample. The viewer needs a pose, so only somebody with a body near the player can match. Almost all of them have street accounts. It compares the readable face value with faces that viewer reached. Return the subject only if exactly one matches. A mask, a turned head, darkness or distance returns null. A clip that shows no face returns null forever, whatever its view count.

The match has strength 1 for the first 1,440 minutes after the view, 0.5 until 10,080 minutes and 0 from then on. These are the ages used by reputation and gossip.

`resident-recognition-and-disguise` and `reactions-to-player` decide the reaction. Until they exist, a free resident within 8 m who matches at strength 1 turns their head for 1.5 s and says one line about where they saw you. Limit this to once per resident per 1,440 minutes and one person every 30 s around the player. All four values are chosen to keep it noticeable and rare. A resident never leaves their task for it. No service turns heads for residents today. Milestone 5 builds the turn with `playLayer(body, {kind:'gaze', mask:masks.head, ...})` from character animation. The line is shown through `ctx.city.notify`, and the player does not need to select or talk to anyone.

The count of town accounts holding the face, divided by town accounts, is available to other systems. In the example it is 1,538 / 2,014 = 76.4%. Never show it as a score.

### Police

Police learn of a clip in two ways. Neither is a 911 call, and neither changes a wanted level by itself.

1. **A tip.** For an act worth −2 or −4, a viewer who saw a readable face sends a tip when `u(post/viewer/tip)` is below 0.005. A viewer who trusts the subject at 1 or more never does. On average that takes 200 viewers. Police open it 5 minutes later. In the example `p2374` opens the clip at minute 6 and tips when that view is committed at minute 7, so police have it at 13:12.
2. **The desk.** An officer looks at any harmful clip that reaches step 3, 10 minutes after the step opens. In the example that is 13:45, and the tip came first.

All four values are chosen so that a viral crime usually reaches police within the hour, while a clip that stops at 40 viewers usually does not.

On intake, copy the clip record to this item's own police intake list. No police case store or officer roster exists today. The record carries the same limits: no face in the clip means no face for police. Every police identity then holds the face for `match`. Today that is only the station officer, `["response","unit"]`, who counts as always on duty. When `police-response` exists, it takes the intake list, decides whether to open a case, and gives the face to officers off duty at the start of their next shift.

If the subject is still unnamed 2,880 minutes after intake, the "Regional Police" account posts a still from the clip and asks who this is. Two days is chosen as a shorter form of the five days in the CTV report. The appeal has interest 0.30 and spreads by the same rules. A viewer who has met the subject, saw the face and has trust 0 or less replies with the name with a chance of 0.25 (chosen). No appeal appears without a readable face.

### The player's accounts

The player can have up to three accounts, chosen as a main, a work and an anonymous one. Each has a name, a handle, a follower list and posts. All begin with none. The accounts share one phone, and nothing public links them.

To post, choose a saved photo or clip, or text, then an optional caption, then Post. The press highlights the button, the release submits, and moving off the button before release cancels. A second press while the upload runs does nothing. The draft stays on the phone until the network accepts it. The upload then follows the table above while the player walks, drives or puts the phone away.

The post's interest comes from what the camera recorded, by the same table. A caption cannot raise it. The clip may show the player's face, which works as evidence like any other clip.

A resident whom the player follows is notified at their next session. They follow back with a chance of 0.80 for a friend, 0.40 for someone they have met and 0.10 for a stranger (chosen). The player can like, comment, reshare, follow, block and delete. A player's reaction counts the same as anyone else's.

Watching costs data from the player's plan. Charge a view once, when it starts, with the event key `view/post`, for its full length. Watching the same post again is free, because the network ignores a repeated key. Opening the feed list costs nothing, so its row must not call `Connections.remote`, which charges 1,024 bytes. The network keeps a usage row and saves for every charge, so residents' views never go through it. Show a new-follower or comment notice at most once every 10 minutes, with a count for the rest (chosen to avoid spam). A tag in a post is shown at once. All of them respect do-not-disturb and driving mode once `phone-shell` supplies those settings. Until then, hold notices while the player drives.

### Residents' daily posts

Heavy posters try 5 times a day, occasional ones once every 3 days and readers once every 30. That is 50 + 53 + 61.5, or about 164 attempts a day. The rates are chosen so that the city has something new every few minutes in the daytime.

Place each attempt at a drawn free minute between 07:00 and 23:00. Look at what the resident did in the last 120 minutes, as reported by providers registered with `source`: finished a shift, ate, met a friend, saw an animal, walked past a landmark, attended an event or got caught in the first snow. Choose the most recent one not yet posted by them. If there is none, skip the attempt.

Few providers can exist today. Only the household delivery commits an `activity` to residents, and there is no daily routine service. Until `daily-routine-planner` reports activities, most attempts are skipped and the feed is quiet. That is correct. Do not fill the gap with invented posts. Milestone 6 delivers a fixture provider for its checks. A photo needs a lens probe if the resident is on the live map. For a resident simulated off screen, use the committed activity and place, and mark the post as text.

Never invent a visit, a companion or an event. Never include a private group's news. Residents aged 13 to 17 post without their home address or school name.

### Storage and cost

Keep at most 300 posts, and at most 7 days except for the player's own latest 100. Remove the oldest first. A clip record is at most 1,024 bytes.

For each viewer keep one byte of flags and four bytes of person index and minute: 5 bytes. Above 256 viewers switch to one row per resident, with 1 byte of flags and 2 bytes of minutes: 2,493 × 3 = 7,479 bytes. Allow 30 such posts. When a 31st appears, reduce the oldest to a list of who saw the face, which is 312 bytes. Matches from that post then use the post's own age.

The worst case is 30 × 7,479 + 270 × 1,280 + 300 × 1,024 = 877,170 bytes. Storing the view data as base64 raises the total to 1,067,160 bytes. Allow 200 saved street accounts of 64 bytes each, which adds 12,800 and gives 1,079,960. Drop the oldest one without a post first. Refuse to save more than 1,100,000. These limits are chosen.

Each `ctx.checkpoint()` copies and writes the feature's whole record at once. Nobody has measured that cost at this size. So never save per view. Save when a post, block, follow by the player, tip or intake changes, and otherwise at most once per 10 game minutes (chosen). A reload replays the missing minutes and gets the same result. Milestone 1 must measure one save of 1,080,000 bytes before keeping this plan, and split the viewer rows into a second record if it takes more than 8 ms (chosen).

Do not write views into resident memory. A resident keeps only 32 ordinary memories, and committed events are never removed. The feed's own rows are the record of who saw what.

Handle at most 64 views in one update. The busiest minute has 65 × 12 = 780, so it needs 13 updates.

## States and edge cases

- **Post states** are draft, uploading, public, stopped, expired and deleted. A stopped post stays on the author's profile and still reaches followers.
- **Lost signal, flat battery or used-up data during upload.** Forget the network handle, which the network may already have deleted, and return to draft. A resident retries at their next session, up to 3 times. The player gets a Retry button and one notice. A retry uses a new attempt number in its key and pays for the data again.
- **Late network result.** Ignore a completion whose post was cancelled, deleted or already public.
- **Phone destroyed or stolen before the upload ends.** The clip is gone unless the phone survives. If it is stolen, the thief's phone holds it and the author cannot post it.
- **The player stops the witness.** Talking, paying or threatening is decided by those owners. They call `withhold(clip)` before submission. Nothing calls it today. The player can talk only to somebody in `crowd.selected`, which needs a numeric city ID, so a witness made by an activity cannot be talked to. Afterwards the author can delete the post.
- **Deletion.** New views stop at once and a view in progress is cancelled. People who saw it keep what they learned, and police keep a copy they already took.
- **Several clips of one episode.** Each spreads separately with the 0.7 repeat factor. Reputation counts one act, using its strongest account. Police keep the best evidence of each type.
- **Correction.** If the act's owner withdraws it, label the post corrected, stop the steps and pass the correction to those who saw it. A face stays familiar without the accusation.
- **Death.** A dead resident's account stays visible with its posts and makes no new action.
- **Player's own view.** It counts once. It never teaches the player anything through resident memory, because the player has no resident record.
- **Nobody else has an account.** The post stays at step 0 with 0 views and never divides by zero.
- **Population changes.** A new person in the population file gets an account and follows on arrival. A role identity gets only a street account. A removed resident's views stay in the totals.
- **Time skip.** Give the clock a `participate` entry with a tiny snapshot, and do the work in `subscribe`, as gossip does. Process each minute in order, with the routine state for that minute. A skip and normal play must give the same totals. Do not show a queue of banners after a skip. Show one summary.
- **Save and reload.** Save accounts, changed follows, posts, viewer rows, notices, tips and appeals with their due minutes. An unfinished recording is lost. An unfinished upload returns to draft. A session in progress restarts at its first unfinished post.
- **Damaged save.** `accepts` rejects the feed's record, `waterloo.thing.1.social-media-feed`. Rebuild the starting graph and keep the rest of the save. The save service protects the damaged record and ignores later writes to it, so new feed progress lasts only until the next reload. Say so once in the feed.
- **Failure at startup.** An error in this feature's `setup` stops every feature and the map, not just the feed. Catch expected problems, such as a missing hook or empty population, and start with an empty feed. An error in `update` releases only this feature and those that require it.
- **Slow or failing subscribers.** Queue events for `subscribe` and deliver them after the minute's work, with each call in its own `try`. A failing listener is removed with a diagnostic.
- **Unknown kinds.** `source` and `subscribe` throw for a kind not listed in this spec, so a spelling mistake is found at once.
- **Clock moved back by a debug tool.** Do nothing until the saved minute is reached again.
- **Pausing the game** stops the clock, so views stop too.

## Interfaces

Put the code in `src/things/social-media-feed/` and the tools in `tools/things/social-media-feed/`. Register a Thing with ID `social-media-feed` that requires `resident-model`, `relationships`, `perception`, `game-clock`, `save-state`, `phone-network-and-numbers` and `reputation-and-gossip`. Add it to `src/things/feature-modules/catalog.ts`. None of this code exists yet.

### What this item offers

| Call | Use |
|---|---|
| `account(id)`, `profile(handle)` | Name, handle, counts and posts |
| `feed(id, cursor)` | The next 12 rows for an account |
| `film(witness, episode, subject)` | Start a clip, returning a handle or a reason |
| `withhold(clip)`, `clip(handle)` | Stop a post, or read the limited evidence |
| `post(account, draft)`, `remove(post)` | Publish or delete |
| `open`, `close`, `like`, `comment`, `reshare`, `follow`, `block` | App actions |
| `evidence(id, post)` | What that viewer reached, with the time |
| `match(id, pose, sample)` | Subject and strength, or null |
| `reach(subject)` | Current holders of the face, for other systems |
| `subscribe(kind, fn)` | Posted, step opened, viewed, tipped, police intake, appeal, followed |
| `source(kind, provider)` | Lets an owner supply real activities to post about. Kinds are `activity`, `visit`, `animal`, `landmark`, `weather` and `event`. |

Every write takes a key and returns the first result if repeated. A batch reads current revisions when it runs, never when it was queued.

### What it needs from others

- **`perception`:** `probe` and `listen` exist. The player sample does not, so this item builds it as described above. `probe` returns nothing when the observer's ID is the actor's. Do not use `track` for a phone lens. It would add an unknown person to the event's memory write, which could reject the write for every witness.
- **`reputation-and-gossip`:** connect with `news.channel('post', adapter)`. The adapter's `reserve` returns false, so gossip drafts no public post itself and this item is the only transport. In `recover`, import saved posts and their readers once. Private groups stay on the `thread` channel, which messaging already holds. No `post` adapter exists today. Gossip carries only the station shove and marks it as not recorded, so in normal play it has no public post to hand over. The built network accepts readers only from its own sends. Ask its owner to add `learn(viewer, root, post, at)`, so that a feed view can count towards group standing. Until then, feed views give recognition and police evidence, and group standing changes only through gossip's own channels.
- **`phone-network-and-numbers`:** `can`, `admit`, `complete`, `release`, `subscribe`, `self` and `busy`. All exist. The first four work only for the player's own handset. A resident with no simulated handset counts as reachable, as that spec states, and their transfers use this item's timer.
- **`phone-shell` and `phone-social-feed`:** the app screen, post button and notices. Until they exist, add a "Feed" row to the current phone using `ctx.city.show`, in the way `groupMessages` does. That panel has one block of text and a list of buttons, with no columns. Each post is one text line with author, place, age and counts. Its buttons are Newer, Older, Profile and Back, and a post's own page adds the reactions. The phone does not open in custody or while an activity forbids it.
- **`phone-camera-photos` and `photo-subject-recognition`:** the player's pictures and what they show. Until they exist, the player can post text and place only, and tests use the clip fixture.
- **`witness-reporting` and `phone-use-behaviours`:** who films and how it looks. Until then, use the fallback above. The witness stands facing the act with no phone in view.
- **`suspect-identification`, `police-response` and `wanted-level`:** what police do. Until then, keep the intake in this item and let officers use `match`. Do not dispatch, chase or raise a wanted level.
- **`notification-system`:** banners. Until then, use `ctx.city.notify`, which shows one line for 4 s.

Of the items in this list, only `perception`, `reputation-and-gossip` and `phone-network-and-numbers` are built.

### Items that depend on this one

- **`reviews-and-ratings`** declares this dependency. It can attach a review to a post with `source('visit')`, using the visitor's committed receipt, and read `reach` for a venue.
- **`phone-social-feed`** draws `feed` and `profile` and sends the app actions.
- **`hobby-content-creation`** reads the player's views and followers and adds money or sponsors.
- **`news-outlets`** subscribes to step 3 and may write about a clip. It keeps its own account.
- **`cctv-and-recorded-evidence`** asks for unposted clips through `clip`.
- **`animal-services`** can publish a lost-pet post with an image from the pet's record.
- **`video-sharing-site`, `photo-export-and-sharing` and `event-first-snow`** publish through `post` or `source`.

### Code affected

Attaching the `post` channel changes what `tools/things/reputation-and-gossip/check.mjs` sees in its `feed` and `block` cases. Both test the fallback, and both would fail once `reserve` returns false. No switch turns off one module, so milestone 1 adds `feedQA.detach()`, which removes only the channel, and those two cases call it before they start. Add the connected case to this item's tool. Saved gossip rows with an empty group are posts, and `recover` imports them.

The current phone calls `groupMessages` in `src/connections.ts`, a single hook that messaging uses. Add a separate `feed` hook and row in `phone()` and leave that one alone. In `src/main.ts`, add a `feedQA` getter to `window.walk` beside `gossipQA`. Register the fixtures with `registerCapture` in the capture harness. Nothing else in the current source publishes a public post.

## Coverage

The feed covers every resident of Waterloo and Kitchener in the population file. It adds nothing to the map. Location appears as the place name perception supplies, and as "Nearby" when there is none.

Filming works wherever perception has a scene: streets, open interiors and vehicles with a cabin model. A witness in an unloaded area cannot make a clip, since no lens evidence exists. They can write a text post from their own account of a committed event.

Cover each row of the interest table, each age group, each of the three tiers, day and night, and a weekday and a weekend. Languages follow the localized text system. The numbers above scale with the population. The four step sizes stay fixed up to 10,000 accounts, where 1,040 is still about a tenth of the city.

## Art direction

This item adds no model, texture or sound: 0 triangles, 0 draw calls and 0 MB. The app's look belongs to `phone-social-feed`. In the temporary phone list, use the current phone type and spacing, one line per post, with counts at the end of the line. Aligned columns wait for `phone-social-feed`. Use fictional names and text only, with no real platform's name, icon or colours.

## Milestones

```json
[
 {"title":"Give residents accounts, follows and a readable feed","goal":"Build the account and follow graph from the population, store posts with states and saves, and show feed rows and profiles in the current phone."},
 {"title":"Record honest clips through a witness's phone","goal":"Run the filming timeline, probe through the lens, keep only what it saw, and publish the clip after a real upload."},
 {"title":"Spread posts across the city","goal":"Run reading sessions, the four audience steps, views and reactions, with identical results in normal play, after a skip and after a reload."},
 {"title":"Let the player post and gain followers","goal":"Give the player up to three accounts with posting, following, reactions, deletion, notices and data use under the same spreading rules."},
 {"title":"Make viewers and police recognise the player","goal":"Match faces only for people who reached them, react to the player, deliver tips and desk intake to police, and publish appeals."},
 {"title":"Fill the feed with real daily life at city scale","goal":"Create daily posts from committed activities, connect the dependent items, and meet the save and frame budgets with the full population."}
]
```

## Acceptance checks

Use Chrome at 1152 × 720 with `?qa` on the local address. Run each check as a capture harness case with `seed` 73, `sky` `Clear` and `when` `2026-10-13T13:00:00-04:00` unless it says otherwise. Replacing `Date.now` alone does not set the game's date. With `?qa` the shown time can be held while the clock service does not move, so advance game time only with `feedQA.advance(minutes)`, which calls `clock.skip`.

**Scene S** is the station scene from the reputation spec: the player at (44, −425) metres east and south, floor height 6.341439 m. **Normal view** is `walk.go(44,−425,−0.96,0.19)` with the follow camera. **Wide view** puts the camera at (44, 11.341439, −417) looking at (49, 7.341439, −428), which is a yaw of −0.427 and a pitch of −0.320 radians. Witness A stands at (48.5445, −427.3345). Pin people from `tools/world/findings/spec-reputation-and-gossip/station.json`.

Nothing named `feedQA` exists today. Each milestone delivers the part its checks use, and fixtures must be applied again after a reload:

- **Milestone 1:** `advance`, `detach`, `block`, `damage` (spoils only the feed's saved record) and the graph trace.
- **Milestone 2:** `record` (a resident is already recording), `force` (fixes a draw), `mask`, `breakPhone` and `scene`. `scene` registers a perception scene with light 1 or a tinted layer, as gossip's fixture does with `pane`. Without it, shade at S would cut the face limit to 5.0 m. Also measure the real light at S and record it.
- **Milestone 3:** `inject(key, author, interest, length, F)`, with fallback routines and no other posts.
- **Milestone 4:** fixture clips for the player. Signal is set with the existing `walk.phoneQA.place`.
- **Milestone 5:** `evidence` (gives or clears what one identity reached) and `pose` (passes an observer pose to `match`).
- **Milestone 6:** `activities` (a provider of committed activities), `fill` and `pause` (stops only the feed's update work).

Expected totals come from my calculation on the population file, not from a run. No check here has been run.

1. **Milestone 1, normal view.** At S, open the phone and choose Feed at 0 s. Expect 2,014 accounts, 10 heavy, 159 occasional and 1,845 readers in the trace. `u('p0001/account')` is 0.581429. The panel shows at most 12 rows, and movement works again on the frame after closing.
2. **Milestone 1, wide view.** From the wide camera, open the profile of `p0281` at 0 s and `p0001` at 2 s. Expect 922 and 9 followers. No text overlaps or leaves the panel. The whole graph has 18,103 follows and a median of 6 followers.
3. **Milestone 1, edge case.** At S, block `p0281` from `p0001`, save at 1 s and reload. Neither can be served the other's posts. Both follows are gone. Then call `damage` and reload. The starting graph returns with 18,103 follows, the player's money is unchanged, and the feed says that new progress will not be kept. Block again and reload: the block is gone, because the save service protects the damaged record.
4. **Milestone 2, normal view.** At S with full light, set A to be recording from 0 s. Press E at 2.0 s to shove `owner10`, who stands 0.875 m away. The horizontal distance is √(4.5445² + 2.3345²) = 5.109 m. The lens is 0.13 m below face height, so the distance is 5.111 m, inside the 10 m face limit. Before the shove the player faces A within 8°, inside the 60° limit, so `F` is 0. The shove turns the player towards `owner10`, 58° from A, which is still just inside. Expect the action, the face and `F` in the clip. The shove is an instant, so recording ends 3.0 s after it, at 5.0 s.
5. **Milestone 2, wide view.** From the wide camera, repeat without a recording already running and force the draw to film. Recording begins 1.600 s after A notices. The shove is over, so the clip has no action. It ends at 3.000 s, lasts 1.4 s and has interest 0.15 × 0.5 = 0.075. A is outdoors with 4 bars, so its 1,400,000 bytes take 1.4 × 8 / 20 = 0.56 s. Replace it with a 15 s fixture clip: the upload takes 15 × 8 / 20 = 6.0 s, and the post is absent from every feed until then.
6. **Milestone 2, edge case.** At S, repeat check 4 with a fixture layer of tinted glass between A and the player. The face limit is 10 × 0.5 = 5.0 m, below 5.111 m, so the clip has clothing and no face. Repeat with the fixture mask and clear air: again no face. Break A's phone 0.5 s into recording: no clip exists, since 500 ms is below 1,000 ms.
7. **Milestone 3, normal view.** At S, inject key `fight`, author `p0001`, interest 0.45, 15 s and `F` = 4 s at 13:00, with fallback routines and no other posts. Advance with the feed open. At 13:05, 13:30 and 14:00 expect 187, 1,080 and 1,553 views. Steps open at 13:02, 13:08 and 13:35.
8. **Milestone 3, wide view.** From the wide camera, repeat check 7 with one skip to 14:00 and once more with a save and reload at 13:20. Both give 1,553 opened, 1,456 finished and 1,538 who saw the face, with the same viewer IDs. At 19:00 expect 2,013 views, 851 likes, 83 comments and 93 reshares.
9. **Milestone 3, edge case.** At S, inject key `shove` with interest 0.25. It stops at 13:02 with 32 finished and `E` = 8/32 = 0.25, below 0.30. At 14:00 it has 51 views and by 13:00 the next day 55. Then, in a fresh city with `when` at 22:30, inject `fight`. Expect 1,146 views at 23:00 and still 1,146 at 04:30, then 1,988 at 10:30.
10. **Milestone 4, normal view.** At S, post the fixture stunt as the player with key `player-1` and interest 0.35. Press Post at 0 s and release at 0.1 s. The 15 s clip uploads in 6.0 s, so it is public within the 13:00 minute. Expect 1,532 views at 14:00 and 2,012 at 19:00. The player gains 28 followers from finished views by 19:00, with tags disabled.
11. **Milestone 4, wide view.** From the wide camera, begin the upload at 0 s, close the phone at 0.3 s and hold W from 0.5 s to 3.5 s. The player walks normally and the upload finishes at 6.0 s. The data balance drops by exactly 15,000,000 bytes when the upload starts, and opening the feed adds nothing. Watching the clip costs 15 × 250,000 = 3,750,000 bytes more. Watching it again costs nothing.
12. **Milestone 4, edge case.** At S, press Post, move off the button and release at 0.3 s. Nothing is posted. Post again, and use `walk.phoneQA.place` to drop to 1 bar 4 s into the 6 s upload. The post returns to draft with one notice and one Retry button, and the 15,000,000 bytes are not refunded. Restore the signal and retry: the upload succeeds under a new key and charges 15,000,000 bytes again. In a fresh city, post key `player-2` with interest 0.06. It stops at 13:02 with 22 finished and 40 views.
13. **Milestone 5, normal view.** After check 7 reaches 14:00, stand at S with yaw −1.60 and full light. A, 5.109 m away, and `owner10`, 0.875 m away, are then each about 29° from the player's facing. Turn both to face the player. Clear A's evidence: `match` for A returns null. Give A the face from `fight`: `match` returns the player at strength 1. A turns their head for 1.5 s and one line appears. Give `owner10` the same evidence 10 s later: `match` returns the player, but nothing is said, since 30 s have not passed.
14. **Milestone 5, wide view.** From the wide camera, run check 7 as a harmful act, with full light. The station officer, `["response","unit"]`, starts about 43 m from S, so pass `match` a fixture pose at A's position facing the player. `p2374` tips at 13:07, and intake is at 13:12. The officer's `match` is null at 13:11 and returns the player at 13:12. No call, dispatch or wanted level appears. With tips disabled, intake moves to 13:45, 10 minutes after step 3 opens at 13:35.
15. **Milestone 5, edge case.** At S, repeat with no face in the clip. At 14:00 it still has 1,553 views, but 0 people hold the face, and `match` is null for A and `owner10` after they open it. No tip or appeal is sent. With a face, use a fixture scene with Rain, light 1, no shelter and no obstacles, and pass a viewer pose 8 m in front of the player, facing them. The limit is 7.5 m, so `match` is null. At 7 m it returns the player. With an unnamed subject, the appeal appears 2,880 minutes after 13:12, at 13:12 on 15 October.
16. **Milestone 6, normal view.** At S, start with `when` at 07:00, run a day with the `activities` fixture and read the feed at 12:00, 17:00 and 22:00. Every daily post links to an activity by its author in the 120 minutes before it. Over 30 days the average is 164.5 attempts a day within 10%, so 148 to 181. Remove the fixture and run another day: attempts still happen, and no post is invented. Repeat with real routines when `daily-routine-planner` exists.
17. **Milestone 6, wide view with performance.** From the wide camera, load 300 posts, 30 of them with full viewer rows, and run the busiest minute. Take the median of 21 batches of 100 `walk.update(1/60)` calls with the feed running and with `feedQA.pause`. A step of 0 would not call any feature's update. The feed adds at most 0.05 ms when idle. An update with 64 views takes at most 1 ms, and the minute finishes within 13 working updates. The two times are chosen to stay below gossip's 2 ms batch. Neither has been measured, so record the paused time on the same computer first.
18. **Milestone 6, edge case.** Skip from 07:00 to 23:00 with the same 300 posts. The feed's own processing takes at most 400 ms in total (chosen, so a skip still feels instant, and not timed). Measure the same skip with the feed paused first. The save section is at most 1,100,000 bytes. Create a 31st city-wide post. The oldest shrinks to 312 bytes of viewers, and `match` still works for a person in it. Attach a test provider for `reviews-and-ratings` and check that one visit creates one post, even when submitted twice.

## Out of scope

- The app's screens, icons and animations, which belong to `phone-social-feed`.
- Taking pictures, filters and selfies, which belong to `phone-camera-photos`.
- Filming animations and phones in residents' hands, which belong to `phone-use-behaviours`.
- Who calls 911, dispatch, chases, arrest and wanted level.
- Direct messages and group chats, which belong to messaging.
- Live streaming, sponsorship and income, which belong to `hobby-content-creation`.
- News articles and long videos.
- Edited or fake videos, bots and paid promotion.
- Any connection to a real social network or to other players.
