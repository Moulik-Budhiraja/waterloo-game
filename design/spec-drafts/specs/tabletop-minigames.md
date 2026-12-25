# Seated and precision game shell

## Summary

Every game played at a table, board or cabinet runs inside one shared session. The player presses E, sits or steps up, sees the game from a close camera, and plays with the mouse and a few keys. Residents play against them with their own skill, pace and temper, put real cash on the table, notice cheating and sometimes walk away. The player can get up at any moment, and the consequences come from the people at the table. The pool, table tennis and foosball tables already on the map run through it at the end of this item. Later items such as darts, chess and euchre add only rules and props.

## References

All pages were read on 23 December 2026. No footage was played or timed. Every feel value is therefore marked "chosen", or comes from shipped code or a named page. The list after the checks names the values to compare with footage.

- [Red Dead Redemption: how to cheat at poker, Game Rant](https://gamerant.com/red-dead-redemption-how-to-cheat-at-poker/), 20 August 2023. The player may cheat only while dealing, balances a cursor in the centre of a meter with the stick, and is caught when the cursor "glows red for too long". Take the held balance and the immediate end of the match when caught.
- [Red Dead Redemption 2 mini-game guide, TechRadar](https://www.techradar.com/how-to/red-dead-redemption-2-mini-game-guide-how-to-win-money-at-poker-blackjack-and-five-finger-fillet), undated. Opponents often bet everything on weak hands. Take opponents who make human mistakes.
- [How to beat poker in Red Dead Redemption 2, PokerListings](https://www.pokerlistings.com/blog/how-to-beat-poker-in-red-dead-redemption-2), undated. Opponents range from "maniacs to tight players", and stakes differ by place. Take stable styles per person and stakes that depend on who is playing.
- [How to play darts in GTA 5, SegmentNext](https://segmentnext.com/how-to-play-darts-in-gta-5/), 19 September 2013. The right mouse button steadies the aim once per round. Take that. A search excerpt said that steadying lasts a few seconds and the sway is worse afterwards, so the durations here are chosen.
- [GTA IV minigames, gta.cz](https://www.gta.cz/eng/gta4/article/minigames/), undated. Pool is free with an optional bet, and bowling is played by moving the mouse back and then quickly forward. Take the back-and-forward mouse stroke and optional stakes. The double press to leave is chosen.
- [GTA V Enhanced darts at the Yellow Jack Inn](https://www.youtube.com/watch?v=bN0bjN827W0), listed as 60 frames per second. For the later comparison; not watched.
- [A Statistician Plays Darts](https://www.stat.cmu.edu/~ryantibs/darts/index.html), Tibshirani, Price and Taylor, Journal of the Royal Statistical Society, 2011. It models a thrower as a two-dimensional normal error. A search excerpt gives the authors' standard deviations as 64.6 and 26.9 without a unit. Millimetres are inferred from the size of a board. Take this error model and the 64.6 mm beginner.
- Shipped code: `src/west-pool.ts`, `src/eng-ping.ts`, `src/rally.ts`, `src/west-foosball.ts`, `src/life.ts`, `src/camera.ts`, `src/input.ts`, and the built services in `src/things/`.

## Player experience

You walk up to a table where someone is sitting. The E prompt says "Sit". You press it, sit, and the camera settles over your right shoulder so that you see the table, your hands and the other person's face. A small dot moves with the mouse. You click a piece to pick it up and click a place to put it down. Your opponent looks at the table, thinks for a second or three, and plays. If you hold the right mouse button you can look around the table and at their faces.

At a dartboard, a pool table or a beer pong table the same buttons aim and act. Darts drift slowly in your hand. Holding the right button steadies the drift for a moment, once in each turn. On a pool table you hold the left button, draw the mouse back, and push it forward to strike. In table tennis and foosball the mouse moves the paddle or the rod and a click hits.

Before a match starts, you can click your own cash on the rail to put money down. The other person matches it, or shakes their head because it is more than they will risk. The money lies in the middle until somebody wins.

Press E and you begin to push your chair back. If nothing is being played, you stand up at once. If a match is under way, the others look up, and a second press leaves. Money already on the table stays with them. They remember it.

A sore loser grumbles, then snaps at you, then gets up and leaves. If you palm a card badly, someone watching your hands stops the game and says so. The match is over and your stake is shared out. Sometimes a hot-tempered loser accuses you when you did nothing. You can play on, click the pot to hand the money back, or get up.

**A good version** always feels like the same game. Controls and camera behave identically at every table, and opponents are the same people you meet elsewhere.

**A bad version** cuts to a menu, freezes the city, shows a "Quit game?" box, offers "Accuse" or "Deny" as buttons, makes each opponent equally good, returns lost money when the player walks off, or leaves the player stuck in a chair.

## Behaviour and numbers

### Session, match and turn

A **session** begins when the player takes a place and ends when the player leaves it. A session contains zero or more **matches**. A match contains **turns**, or runs in real time for games such as table tennis. Session phases are `entering`, `lobby`, `playing`, `settling`, `accused` and `leaving`.

One player session exists at a time. Residents may play each other without the player, and those matches use the same session object without camera, input or HUD.

### Taking a place

1. The shell's provider offers each free place within 1.77 m at priority 160, the resolver's level for operated points. Priority alone does not beat an ordinary seat at 120, because the resolver compares how directly each offer is aimed at first. The shell therefore hides the chair's or table's own action point through the existing `life.usable` test while its place is registered. It also refuses a place with a resident within 0.494 m, as `Life` does for chairs. Standing tables keep their shipped reach: 1.511 m for pool, 1.283 m for foosball and 1.589 m for table tennis.
2. The label is "Sit" for a seat and "Step up" for a standing table. It never names a stake, an opponent or an outcome.
3. At the press (0 s), the shell reserves the place, asks player-activity-state for a `use` token and moves the body with the seat placement extracted from `Life`. Only `life` and `transport` may change the activity service's seated fact, so the shell never writes one. The place is final, and others can observe it, when the token is granted.
4. The camera reaches the game view 0.45 s after the press, using S(u)=u²(3−2u). This is chosen.
5. Game input opens at 0.45 s. A click made earlier is ignored and is not stored. A move key held through the press does not stand the player up.

If the token, the place or the camera is refused, the shell releases whatever it had already taken, in reverse order, and the player stays where they were.

### Camera

The camera uses four named views. Distances are in metres and angles are vertical fields of view. All are chosen from the geometry below.

| View | Used by | Eye | Look at | Field of view |
|---|---|---|---|---|
| `table` | cards, chess, mahjong, bingo, crosswords | 0.50 behind, 0.42 above and 0.34 right of the seated head | table centre at surface height | 55° |
| `board` | darts, beer pong, fishing | 0.90 behind and 0.35 right of the standing body, 1.70 above the floor | target centre | 40° |
| `cue` | pool | 1.10 behind the cue ball on the shot line, 0.55 above the cloth | 0.60 beyond the cue ball at cloth height | 50° |
| `screen` | arcade and video games | 0.75 from the screen centre on its normal | screen centre | angle at which the screen fills 80% of the frame height |

Standing table tennis and foosball keep the shipped views: `cam.table` with turn 1.06 rad and pitch 0.519 rad for table tennis, or 0.469 and 0.763 in a narrow window, and yaw offset 0.424 rad with pitch 0.838 rad for foosball.

The `table` view fits an opponent. With a seated head 1.20 m high and 0.65 m from the centre of a table 0.76 m high, the eye is 1.62 m high and 1.15 m from the centre, ignoring the side offset. The centre is atan(0.86 ÷ 1.15) = 36.8° below level. The top of the opposite head, 1.32 m high and 1.80 m away, is atan(0.30 ÷ 1.80) = 9.5° below. The difference of 27.3° is inside the half angle of 27.5°. For a larger table, move the eye back along its own line, up to 0.60 m, until the opposite head top is within 27.3° of the view centre. Past that, raise the look point.

The mouse wheel switches between `table` and a **lean** view, whose eye is 0.12 m in front of and 0.08 m above the player's head at 45°. The change takes 0.20 s. The near-body fade in `Life` works from the camera arm length, so the view must supply its own eye distance for the player's head to be hidden.

While the right button is held in the `table` view, the mouse turns the view up to 40° left or right and from 25° up to 10° down, at the normal gains of 0.004 rad and 0.0036 rad per unit. Releasing it returns the view in 0.20 s.

Walls limit the eye through the normal camera collision. If the eye would be closer than 0.35 m to the player's head, use the lean view.

### Input

| Input | Turn-based pick | Aim | Stroke | Paddle | Keys |
|---|---|---|---|---|---|
| Mouse move | moves the dot | moves the target point | aims, then draws the cue | moves paddle or rod | none |
| Left click | picks, then places | throws on press | hold, draw, push | hits on press | game action 1 |
| Right button | hold to look around | hold to steady | cancels a held stroke | hold for spin or grip | game action 2 |
| Wheel | lean view | none | cue tip height | next rod | none |
| Space | hurries others | hurries others | hurries others | none | game action 3 |
| W A S D or arrows | moves between legal places | none | none | none | direction |
| E | leave | leave | leave | leave | leave |
| M or Escape | map, as everywhere | same | same | same | same |

A game names one input class per phase and cannot rebind E, M or Escape. A game that needs typed words opens a `ui-framework` `menu` panel with a `field` item. There E types a letter and Escape closes the panel first. A bare text input would let Escape through to the map. In the pool adapter the wheel does nothing, because the shipped physics has no spin. Spin and grip also wait for `game-table-tennis`.

**Dot.** The dot moves 1 CSS pixel per mouse unit and stays at least 24 px from every window edge. It starts at the projected centre of the table. It is 8 px wide, and grows to 12 px over something that can be picked.

**Pick and place.** Press picks the nearest legal object whose projected bounds, grown by 6 px, contain the dot. If two qualify, the one nearer the camera wins. A picked piece lifts 6 mm. A second press on a legal place moves it, and a press on nothing puts it back. A press that travels more than 6 px before release is a drag and places on release. A move is final, and visible to everybody, at the placing press or release.

**Aim.** The dart leaves on the press and goes exactly where the target point is at that instant. The visible drift is the whole error. The horizontal drift is

`A × (0.62 sin(2π × 0.47 t + a) + 0.38 sin(2π × 1.13 t + b))`

and the vertical drift uses 0.41 Hz and 0.97 Hz with phases c and d. The four phases come from the match seed. The amplitude is `A = 9 mrad × (1.5 − s) × D × H`.

- `s` is the player's skill divided by 100. It is 0.50 until `activity-proficiency` exists.
- `D` is the drift multiplier from `impairment-effects`, held between 1 and 3. It is 1 until that item exists.
- `H` is 1 normally, 0.25 while steadied and 1.5 for the 1.0 s after steadying ends.

At a darts distance of 2.37 m and skill 50, the amplitude is 9 mrad, or 21.3 mm. Steadied it is 5.3 mm on each axis, inside the 6.35 mm radius of the inner bull. Both peaks together give 7.5 mm, which just misses it. The best case is 4.5 × 0.25 = 1.1 mrad and the worst is 13.5 × 3 × 1.5 = 60.8 mrad, or 144 mm on each axis. One axis alone stays inside the 170 mm scoring radius; both peaks together give 204 mm and miss the board. All values are chosen.

Steadying begins on the right press and ends on release or after 2.0 s. It works once per turn. If the left click lands during steadying, the dart uses the steadied position.

**Stroke.** Press the left button to fix the shot line. Moving the mouse back draws the cue 1 mm per unit, up to 250 mm. Moving forward returns it. The strike happens when the draw returns to zero after reaching at least 20 mm. Ball speed is 1.6 times the mean forward hand speed over the last 50 ms, held between 0.4 and 9.4 m/s. The upper limit is the shipped break speed. The shipped practice speed of 2.28 m/s needs 1,425 mouse units per second. Releasing the button, or pressing the right button, before the strike cancels with no foul.

**Paddle.** The mouse moves the paddle 1 mm per unit within the player's side. A click swings. The table tennis contact window stays as shipped, which is the larger of 0.345 s and 0.562 − 0.015 × hits seconds before the ball arrives. A click outside the window swings and misses, and is not stored.

**Balance.** This class is used for cheating by hand. The player holds the left button on their own cards or pieces. A hidden position moves away from the centre at `0.9 × x + 0.5 × n` units per second, where x runs from −1 to 1 and n is a seeded value between −1 and 1 that changes every 0.4 s. Each mouse unit pushes it 0.004. The act takes 1.6 s. Exposure is `0.15 + 0.85 × (time with |x| above 0.5) ÷ 1.6`. If |x| stays above 0.5 for 0.6 s in total, exposure becomes 1.00 at once. The player reads x from their own hand, which rolls up to 12° and shows up to 15 mm of the hidden card. Releasing early puts the card back and keeps the exposure earned so far. All values are chosen.

**Touch.** Dragging moves the dot by the finger's movement, a tap is a left click, and a second context button beside `#primary` does the right-button action. Milestone 1 registers it with `touch-hud-layout` as role `auxiliary`, mode `body`, and publishes it only during a session. The interact button is E. Tap limits stay at 414 ms and 11 px, or 5 px for a pen.

### Resident skill

A game names a skill key such as `game/pool`. Skill runs from 0 to 100, the same scale as `sports-rules`, and is read from the resident's saved values under `JSON.stringify(['skill', key])`, as `sports-rules` stores it. If none is saved, it is `15 + 70 × u`, where u is a draw seeded by the resident ID and the key. The range is 15 to 85. It is saved the first time the resident finishes a match against the player. Let S be skill ÷ 100.

- **Choice.** The game rates its legal moves from 0 to 1. The resident picks the best with chance `0.35 + 0.63 S`, from 0.35 to 0.98, and otherwise the second or third best with equal chance. A game with a stronger method, such as a chess search, uses S to set its depth instead and says so.
- **Precision.** Each resident throw or shot has a normal error with standard deviation `27.3 × (4.2 ÷ 27.3)^S` mrad on each axis. At 2.37 m this is 64.7 mm at S 0, 25.4 mm at 0.5 and 10.0 mm at 1. The first is Tibshirani's beginner, the second is close to his 26.9 mm author and the last is chosen. Impairment multiplies the deviation by the same D as the player's.
- **Reflex.** In real-time games a resident fails to return the ball with chance `0.30 − 0.26 S`, from 0.30 to 0.04 (chosen). The shipped rally partner never misses, so Milestone 6 adds an optional miss rule to `src/rally.ts`. Without it, the rally behaves as now.
- **Pace.** Thinking time is `0.8 + 2.4 c × (1.25 − 0.5 S)` seconds, where c from 0 to 1 is the position's difficulty. It is 0.8 s for a trivial move, and in a hard position 3.8 s for a beginner and 2.6 s for an expert.

A game may set a **played skill** lower than the true skill, for example a pool hustler. It never exceeds the true skill and changes only between matches.

Holding Space during other people's turns runs thinking and hand movements four times as fast. It never skips a visible move or changes a draw.

A player who has not acted for 20 s is looked at, and after 45 s the opponent says something. Each further 60 s counts as one delay for temper. The turn is never taken away.

### Temper

Each resident has a temper h from 0 to 1. It is `temper(id)` from `personality-traits`, or the base `resolve` from `character(id)` in `src/encounters.ts` when that answers `undefined`, as it does for someone without a resident record. Each resident also has an irritation I from 0 to 1 toward the player in this session. It starts at 0, or at the value left from the last session less 0.02 per game minute.

Each event adds its base value times `0.5 + h`, and the result is held between 0 and 1.

| Event | Base |
|---|---|
| Lost a point to the player | 0.04 |
| Lost a match to the player | 0.15 |
| Lost money in that match | 0.25 × smaller of 1 and stake ÷ $20 |
| The player delays, as defined above | 0.05 |
| The player gets up during a match | 0.35 |
| Believes the player cheated | 0.40 |
| Won a match against the player | −0.10 |
| The player hands the money back | −0.20 |

Negative values are not multiplied. Actions follow from I:

- From 0.35 the resident grumbles, sighs or shakes their head after a loss.
- From 0.60 they put pieces down hard, speak sharply and announce that the next match is the last.
- From 0.85 they leave at the end of the match.

Without points, a resident with h 0 who loses $20 matches gains 0.20 each time and leaves after the fifth. One with h 0.9 gains 0.56 and leaves after the second.

The shell never makes anyone fight. It sends a provocation of `I × (0.5 + h) ÷ 1.5` to `fight-or-flight-response`, and that item decides. Until it exists, the resident leaves.

### Finding opponents

Today no resident can be seated at a chosen chair or kept there. `Crowd.find` rebuilds the list of nearby bodies every 0.228 s, so a position written into it is lost. Milestone 3 adds the `crowd.guests` hook under Interfaces. Every opponent is a real city resident with a numeric ID, never a body made by the table.

If a place is free and the player sits alone, an idle resident in the same room or within 8 m, who can see the table, decides once after 4 s with chance `0.25 + 0.50 × interest`, using `interest` from `character(id)`. Idle means a resident in `crowd.selected` who is not a rider, not in an encounter, not already guided, and not a `counter` patron. The first to accept walks over by a `navigation` route and `guide`. On arrival the shell swaps the guidance for a guest on the same step. Without a route, that resident does not come. One new resident may decide every 15 s. Until then the player practises alone. A resident never joins during a match, or while on duty, travelling to an appointment or injured.

The player cannot open a conversation while a session token is held. After leaving, a standing guest within 2.95 m can be talked to as usual; `Life` does not offer talk with a seated resident.

### Stakes

`wagering` owns any stake agreed in conversation and passes terms to the shell. The shell also has one small physical way to stake.

1. In the lobby, the player clicks their own cash on the rail. Each click raises the offer through $2, $5, $10 and $20, and the next click returns it to $0. Notes and coins on the rail show the amount.
2. The offer is final 2.0 s after the last click. Every opponent then answers within 1.2 s. A resident accepts when the amount is at most their limit. The limit is 15% of the cash they carry, times `0.5 + r`. Here r is `0.5 + risk ÷ 100`, with `risk` from −40 to 40 from `modifiers(personId)` in `personality-traits`. The limit is therefore 9% to 21% of the cash.
3. If everybody accepts, each person puts in the same amount. If one refuses, that person shakes their head and the match is played for nothing.
4. The match starts when the pot is complete. With $0 it starts 2.0 s after everybody is seated.

With $60 in the wallet the limit is 6,000 × 0.15 × 1.0 = 900 cents, so $5 is accepted and $10 is refused.

Money moves through `economy` in whole cents. Only an account's own owner can be debited, so each deposit is a separate transfer from that person's cash account into one permanent escrow account `['tabletop-minigames','escrow','table']`. The shell opens it once with actor `world` and 0 cents. The economy never compacts openings, so an account per match would grow the save for ever. The match ID goes in each command's reason and the saved record. Matches between residents alone are never staked. If a later deposit fails, earlier ones are returned and the match is played for nothing. At the end, one transfer empties the escrow. A shared pot is divided in whole cents, and spare cents go one each to the winners in seat order.

A resident wallet has no opening balance today. When a resident is first asked for a stake, the shell posts one through `economy.open`, with actor `world`, a separate producer and an amount of 2,000 + 500 × floor(17 u) cents, where u is seeded by the resident ID. This gives $20 to $100. The account's instrument is that resident's inventory wallet, so the wallet must exist and be in their possession. Otherwise the economy answers `unauthorized` or `missing`, and that resident refuses every stake. A second opening for the same wallet is refused, so it cannot repeat. When a wallet owner such as `wallet-and-id-cards` supplies opening cash, remove this step.

### Getting up

- **Lobby.** One press of E ends the session. The player returns to where they stood before sitting 0.35 s later, and movement works from then. Any offer on the rail returns first.
- **During a match.** The first press starts pushing the chair back. The others look up within 0.3 s. A second press within 2.0 s leaves. Otherwise the player settles back and play continues. The extra press is chosen because one stray key would otherwise lose real money.
- **While accused.** One press leaves.

Leaving a match forfeits the player's deposit to the other players in equal shares. An unstaked match is recorded as abandoned. If more than one opponent remains and the game allows it, they play on.

The exact order is: close input, settle or refund the escrow, publish the result, end the use token, release the camera, free the place, stand up. If money cannot be settled, the player still stands, and the saved record retries it. No new stake is offered until it has settled.

A resident who leaves mid-match forfeits in the same way. A resident's departure caused by an emergency voids the match instead, and every deposit is returned.

### Cheating

A game declares which acts are cheats and where the hands are. For each act, every opponent with a clear line of sight to the player's hands makes one check with chance

`exposure × (0.4 + 0.6 S) × attention`

Attention is 1.0 when watching the player, 0.5 while thinking about their own turn and 0.2 while drinking or talking. A check succeeds when its draw is below the chance, as everywhere in this spec. Bystanders within 3 m use S 0.5 and attention 0.5, up to four of them, nearest first. Sight is one `perception.probe` per witness with detail `motion`; other details can fail indoors, where the light can read 0. Sample three points, one on each hand and one on the hidden piece, 0.05 m above the surface, so one arm cannot hide them all. The witness's eye is 1.15 m high seated or 1.58 m standing, and sees 55° to each side and 45° up and down. Walls, posts, doors and panels block sight. The live scene treats real glass as opaque today, so nobody notices cheating through a window until `perception` marks it clear.

- **Seen.** The witness stops the match 0.9 s after the act and accuses the player. This is a proven accusation.
- **Not seen.** The act adds a quarter of the same chance to that opponent's suspicion. At 1.00 they make an unproven accusation at the next turn and their suspicion returns to 0.
- **Innocent.** After the player's third staked win in a row, and each further one, each loser accuses with chance `0.30 × h × I`. This accusation is unproven.

**Proven.** The match ends immediately. The player's deposit is shared equally among the others, who also get their own deposits back. The accuser and everyone who saw it receive a memory of it. The player cannot join these people at any table for 1,440 game minutes. The clock runs at real speed, so this is one real day unless time is skipped. The accuser gains the "believes the player cheated" irritation and a provocation is sent.

**Unproven.** The match stops for up to 8 s while the accuser speaks and the others look on. The player answers by acting:

- Making a legal move, or doing nothing for 8 s, means playing on. The accuser leaves with chance I, after the irritation is added. If they stay, the match resumes.
- Clicking the pot hands every deposit back and voids the match.
- Pressing E gets up and forfeits, as above.

When `conversation-interface` exists, spoken answers may also end this phase with one of the same three results.

Residents can cheat too. The game that owns the rules decides when, and shows the act on their hands. During the act and for 3.0 s afterwards, clicking that resident's hands accuses them. If the act was real, they are treated as proven. If not, the clicked resident gains the 0.40 irritation and play continues.

### Sound and readout

The shell sounds only a chair moving and cash touching wood, with existing effects. A single HUD `balance` line shows the turn or the amount in the pot, such as "Your turn · $10". The HUD takes message references, not text, so the shell adds English and French messages for this line, "Sit" and "Step up". It clears on leaving. Scores belong on the object: pegs, a slate or a screen.

## States and edge cases

| Event | Result |
|---|---|
| Player is hit, falls, or loses support | The activity service does not end a `use` action for a plain hit, so the shell listens to `damage-model` for the player and to activity changes. Session ends at once, match void, all deposits returned, body goes to its reaction |
| Arrest or custody | Same, and the custody item takes the body |
| Fight, fire or alarm at the table | Match void, residents respond through their own items |
| Opponent dies, is injured or is unloaded | Match void; the guest is removed |
| Map opened | Whole game pauses as today and `Controls.clear` runs, so a held stroke, steady or balance is cancelled without a foul; the session, timers and drift resume unchanged. Fast travel from the map is refused while a token is held, as today, so the player gets up first |
| Window loses focus | A held stroke, steady or balance is cancelled without a foul; pointer returns on the next click |
| Phone call | It rings; the activity service refuses to answer while any session token is held, so answering waits until the player gets up |
| Closing time or room streaming out | Play ends at the next match end, or void if the room must unload now |
| Table or chair broken or moved | Match void, place removed |
| Vehicle, train or bus moves | Places move with it; a lost place voids the match |

**Rain and outdoor tables.** Residents do not start an outdoor match in rain or snow and leave at the end of the current one. The player may stay. A game may refuse a dark table.

**Reload.** A match in progress is not restored. On the first update after loading, any escrow in the save is returned to its depositors, and no result or irritation is recorded. It cannot run in setup, where `ctx.checkpoint()` does nothing. The player starts at the game's usual start, not beside the table. Guests are not saved, so that resident returns to ordinary life. This is chosen because games differ too much to save in one shell. Skills, irritation with its time, bans and unsent money commands persist. Record at most 256 irritation rows and drop the smallest first.

**Crash between transfers.** The shell and the economy save separately, so either may be ahead after a crash. Before sending each command, save the match ID, terms, deposits, intended payout and the whole command: serial, actor, reason, place, instant and legs with their revisions. After a restart, send it again exactly. The economy answers `duplicate` with the original receipt only when it is identical, so nobody is paid twice. A repeated opening answers `duplicate` without a receipt.

If the answer is `busy`, retry once per second and keep the record. If it is `stale`, nothing was committed: save the command with current revisions under the same serial and send that. A `committed` result can carry durability `pending` or `unavailable`; the money has moved, so do not send another payment. Any other refusal of a deposit means the match is played for nothing. Any other refusal of a payout, or `protected` or `conflict` at any time, stops new stakes and leaves free play working.

**Late answers.** Every session has a generation number. A resident arrival, camera answer, asset load or game callback that carries an older generation is ignored and its reservation is released.

**Stop and restart.** `walk.things.stop` stops every feature, so Milestone 1 gives this service its own `enabled` switch for tests. Switching off voids the match, returns deposits, releases the token, camera, input capture, HUD line, guests, provider and places, and leaves the player standing. The shell catches every error from a game's callbacks, does the same for that session and refuses that game until reload. Other tables still work. An error escaping `update` would release the whole shell until reload, and one in setup stops every feature and the map.

**Seats.** `Life.stand` returns the player to where they stood before sitting. It stays seated only if that point has no floor. If that point is blocked, the shell adds a search for the nearest free point within 1.2 m at 16 angles (chosen). If none is free, stay seated in the lobby and try again on the next press.

**Two actions at once.** A finish on the same step as a press to leave counts as finished. An accusation and a finish on the same step count as the accusation. A void beats everything except a payout already committed.

**Hands.** A game declares 0, 1 or 2 hands. If the player holds something that cannot be put away, the activity service refuses with `hands` and the player stays standing. The item in hand cannot be used during a session, and left click never punches.

**Contact between bodies.** Seated players and residents do not push each other. A person at a standing table keeps their normal body. A passer-by who walks into one is stopped, and neither loses their place.

## Interfaces

Put the code in `src/things/tabletop-minigames/`. The service ID is `tabletop-minigames`. It requires `save-state`, `game-clock`, `player-activity-state`, `interaction-arbitration`, `resident-model`, `economy`, `inventory-and-ownership`, `hud-core-readouts`, `ui-framework`, `localized-text-system`, `perception`, `navigation`, `damage-model`, `personality-traits` and `touch-hud-layout`. All exist. An unknown or failed requirement stops every feature, so never list or `get` an item that has no code. `fight-or-flight-response`, `wagering`, `conversation-interface`, `activity-proficiency` and `impairment-effects` connect later by calling the shell or by editing it.

### Provided

- `register(definition)` returns a removal function. A definition has `id`, `skill`, `hands`, `places` range, `view`, `input` per phase, `realtime`, `start(match)`, `legal(place)`, `rate(place)`, `act(place, action)`, `think(place)`, `cheats`, `suspend()`, `resume()` and `stop(cause)`. It reports by calling `turn`, `point`, `finish(order)` and `fail` on the match it was given. A duplicate ID is an error, and so is an unknown view, input class or HUD use. `addTable` also throws for a game that is not registered.
- `addTable({id, game, seats, centre, surface, area, playable})` returns a removal function. Room tables are built when the room loads, so the builder calls this then and pushes the removal on `r.cleanup`. Seats are world poses with a facing. `area` is the free polygon on the top.
- `sit(tableId, place)`, `leave(cause)`, `invite(tableId, residentId)`, `seatResidents(tableId, ids)` and `void(matchId, cause)`.
- `terms(tableId, {cents, source, id})` lets `wagering` set an agreed stake. It then overrides the rail for that match, and the rail is not offered.
- `read()` returns the session, phase, match, turn, pot, players, their visible irritation band and generation. True skill and played skill are not included.
- `skill(residentId, key)` and `setPlayed(matchId, residentId, value)`.
- `drift(owner, fn)` lets impairment items supply D. The largest value wins.
- `subscribe(fn)` sends `entered`, `matchStarted`, `turn`, `point`, `cheatSeen`, `accused`, `finished`, `voided`, `left` and `residentLeft`. Each has a session ID, match ID, serial and game time. Each match has exactly one of `finished` and `voided`.
- `finished` carries order, score, stake, seed, cause (`played`, `quit`, `caught`) and the use token, so one match can credit skill once. Listeners run after the step, must only queue work, and have their errors caught.

### Used

- **player-activity-state.** Register the intent `use` for this owner. The service refuses `begin` while any action is held, so end the lobby token and begin the match token on the same step, and the reverse after a match. Use one token for the lobby and one per match, with subtype `table/` plus the game ID and movement `anchored`. Commit the match token at a normal finish and then finish it. A void or a quit cancels it, so neither gives skill credit. The lobby token is always cancelled. The service refuses `stand` while a token is held, so end it first. Do not hold menu focus during play, because that blocks looking.
- **interaction-arbitration.** Register one provider for places, one continuation at priority 240 for E with intent `cancel`, and one primary continuation with intent `use` for left press, hold and release. Both carry the token.
- **src/input.ts.** Add `takePointer(owner, sink)`, which returns a release function and routes relative mouse movement, touch drags, the wheel, the right button and the keys listed above to one owner. `Controls.capture` already exists as a test fixture field, so do not use that name. The right button has no action today, and the arrow keys turn the camera in `tick`, so both need routing. The existing `clear()`, called on blur, hide and opening the map, calls the sink's `cancel`. A second owner is refused. The camera receives only the movement that the sink passes back.
- **third-person-camera.** Its spec gives `requestView(owner, mode, pose, generation)`. Until it has code, set the same poses through `Chase` in `src/camera.ts` with an optional `view` field beside the existing `table` field, and restore yaw, pitch and distance on exit. Its `lawn` frame is a working example. `Chase.place` clears `table` and `lawn` on travel and must clear `view` too.
- **resident-model.** Read `get(id).values`, and send one `commit(producer, serial, revisions, changes, initiator)` per match under the producer `tabletop-minigames`. Rebuild it if the answer is `stale`. It may hold a `skill` change `{kind,id,key,value}` and a `fact` `{kind,id,provider,key,version,value}` with key `tabletop/record` that is updated in place with games won and lost. Only `quit`, `cheated` and `accused` add an `observation`, because memories about the player are never trimmed. An observation has `kind`, `id`, `subject`, `actor`, `source`, `channel` (`direct` for players, `sight` for a bystander), `event`, `place`, `outcome` and `objects`, which must be known inventory items or empty. Never commit inside one of its listeners. The player cannot hold a `skill` row.
- **economy.** Use `wallet`, `balance`, `open`, `transfer` and `receipt` under the producers `tabletop-minigames:stakes` and `tabletop-minigames:openings`, each with consecutive serials. A transfer needs `producer`, `serial`, `actor`, `reason`, `place`, `instant` and legs of `{id, cents, revision}` that add up to 0. The actor of a deposit is the account's owner, and the actor of a payout is `tabletop-minigames`. Player cash is `['player','cash','purse']`.
- **hud-core-readouts.** Use `attach('tabletop-minigames', 'table', 'balance')` with `publish(revision, value)`, `clear(revision)` and `remove()`. Revisions must increase. A value has message references for `name` and `value`, an `urgency` and a `lifetime` of `active`. Put the messages in `src/things/tabletop-minigames/messages.ts` and import them in `src/things/localized-text-system/messages.ts`.
- **perception.** Use `probe(pose, sample)` for sight of the hands, with world `waterloo`, revision 0, actor `player` and the three points described under Cheating. Pass the guest's own pose, not an ID.
- **src/crowd.ts.** Add one optional `guests` function that returns extra residents as `{id, x, y, z, a, action, rank}`. `find` adds them before ranking and drops any other row with the same ID. Action `seated` gives the seated pose and `talk` the standing one. `personal-records` and `job-locksmith` describe the same hook; the first to ship owns it.
- **navigation.** Use a route and `guide(id, handle, heading)`, as `src/things/messaging-backend/travel.ts` does. Guidance ends by itself if the resident fights or flees.
- **personality-traits** is built: use `temper(id)` and `modifiers(id).risk`. **fight-or-flight-response** has a spec but no code. Use the values named above.
- **relationships** and **reputation-and-gossip** do not react to these events today. Relationships knows no table game outcome, and gossip carries only the station shove story. A match changes neither until later work reads the facts above.

### Hooks for dependent items

| Item | Uses |
|---|---|
| game-pool | `stroke`, `cue`, `setPlayed` for hustlers, `terms`; replaces the pool adapter |
| game-darts | `aim`, `board`, `drift` |
| game-euchre-and-cards, game-mahjong | `pick`, `balance`, `cheats`, partners as teams in `finish` |
| game-chess | `pick`, `think` with its own search, and stop at any depth |
| game-table-tennis | `paddle`, `seatResidents` for the queue; replaces the table tennis adapter |
| game-foosball-air-hockey | `paddle` with rods, `point` for the crowd; replaces the foosball adapter |
| game-arcade-cabinets, game-video-games | `keys`, `screen`, one to four places; scores go to `personal-records` |
| game-beer-pong | `aim`, `point` to trigger drinking, `drift` |
| game-trivia-night, game-bingo, game-karaoke | shared session with a host resident, `pick`, text field or `keys`, no turn order |
| game-crosswords | `pick` and a text field, one place, no opponent |
| hobby-fishing | `aim` and `paddle` for the reel, `board`, one place that follows the bank, no opponent |

### Existing code

| Present behaviour | After this item |
|---|---|
| `poolTable`, `pingPong` and `foosball` call `activity.interact` | Calls stay. Each action point gains an optional `table` description with its ID, model and draw function. `life.usable` hides such a point while the shell has a place for it, so the old drill works before Milestone 6 and whenever the shell is switched off |
| Pool break and "sink the yellow" | Solo practice in the shell, with the stroke input replacing the 3.9 s automatic shot. `Billiards.hit(angle)` has fixed speeds, so it gains an optional speed |
| Table tennis partner, one shared `Person` with a fixed fixture ID | Kept only as a solo partner. It is one body for all tables, so it is hidden when a real resident joins, and has no wallet or temper |
| Rally ends when the player is over 0.609 m from the end | Kept, reported as `left` |
| Foosball score kept only on pegs | Kept, drawn from the match score. The shipped count returns to 0 on the goal after 5 |
| `cam.table`, sport yaw, pitch and delay in `src/life.ts` | Kept for the fallback path |
| Seat entry and `stand` in `src/life.ts` | Extract the seat block into `Life.sit(player, point)`, which does not exist yet, and call both from the shell |

Tests that touch this code are `tests/west-foosball.test.mjs`, `tests/rally.test.mjs`, `tests/west-grebel.test.mjs`, `tests/west-renison.test.mjs`, `tests/city-mkv.test.mjs`, `tests/west-village.test.mjs`, `tests/engineering.test.mjs` and `tests/resident-model.test.mjs`. These eight must pass unchanged. The last one lists every source file that constructs a `Person`, so the shell must not construct one. `src/shops-dice.ts`, `src/city-arcade.ts` and `src/porter-practice.ts` stay as they are.

## Coverage

A source search for calls to the three table functions gives this inventory.

| Kind | Calls | Files |
|---|---|---|
| Pool | 13 | city-mkv-room (2), city-rev-dining, city-wmrc-pavilion (2), west-grebel-games (2), west-jerome-commons, west-jerome-residence, west-renison-luxton, west-v1-commons (2), west-watson |
| Table tennis, indoor | 10 | city-mkv-room, city-rev-dining, city-wmrc-pavilion, eng-study, west-grebel-games, west-jerome-commons, west-jerome-residence, west-renison-luxton, west-v1-commons, west-watson |
| Table tennis, outdoor | 2 | `quadGames` in eng-ping, in the Arts Quad |
| Foosball | 4 | city-mkv-room, west-grebel-games, west-jerome-residence, west-renison-luxton |

The total is 13 + 10 + 2 + 4 = 29 tables. Five of the pool calls pass the practice flag. A builder that runs on several floors makes several tables, so table IDs include the building reference, level, kind and order, and the coverage tool counts what is built. The two outdoor tables, computed from `porterPoint`, are `quadGames[0]` at 23.774 m west, 82.751 m south with yaw 1.34542 rad, and `quadGames[1]` at 20.594 m west, 83.609 m south with yaw 1.33842 rad.

Until the owning game items arrive, these tables use three short house matches, which are adapters over shipped physics:

- **Pool:** players take turns at the shipped yellow-ball shot. A pot scores 1, and the first to 3 wins. The layout resets after each shot. `Billiards.pots` also counts the white ball, so the adapter scores only when the yellow is gone. Tables that were not practice tables hide the other balls.
- **Table tennis:** the shipped rally. Whoever fails to return loses the point. The first to 5 wins.
- **Foosball:** players take turns to shoot. The first to 5 goals wins, which matches the five pegs. A goal counts for the end that it scores for.

No chess set, dartboard, card table or video cabinet was found in the source. Their items call `addTable` when they place them.

## Art direction

The shell has no meshes, textures or materials, so its budget is 0 triangles, 0 draw calls and 0 MB of textures at every distance. Cash on the rail comes from shared cash props; until those exist, show the amount only in the turn line. The plain test table loads only with `?qa`.

## Milestones

```json
[
  {"title":"Sit down, see the table and get up","goal":"Register the service, places, sessions, use token, camera views, input capture and pick input, and show them on a plain test table with a solo game that can be entered, played, paused and left cleanly."},
  {"title":"Aim, stroke, paddle and balance","goal":"Add the precision inputs with visible drift, steadying, mouse stroke and hand balance, so that each can be played alone on the test table with repeatable results."},
  {"title":"Residents who play well or badly","goal":"Add the shared crowd guest hook and seat real residents as opponents with saved skill, human error, thinking pace and a temper that changes their behaviour and makes them leave."},
  {"title":"Money on the table and leaving a match","goal":"Add rail stakes, escrow, payout, forfeits, voided matches and recovery after a reload, with every cent accounted for."},
  {"title":"Cheating and accusations","goal":"Let opponents and bystanders notice cheating from what they can see, accuse the player rightly or wrongly, and act on the answer."},
  {"title":"Every existing table in the city","goal":"Run all 29 pool, table tennis and foosball tables through the shell with residents and stakes, keep the old drills as fallback, and meet the frame budget."}
]
```

## Acceptance checks

These checks were worked out from code and arithmetic. `tableQA` does not exist today, so each becomes possible with its milestone. Only places and cameras were visited in the game, at revision d59661e5.

**Common setup.** Use a fresh page with `?qa`, empty storage, 960 × 540 px at pixel ratio 1, clear weather, and a capture harness case with `when: "2026-12-19T12:00:00-05:00"` and `seed: 17`. Replacing `Date.now` alone does not set the game clock. Wait for `body.ready` and `walk.things.ready`, call `walk.freeze()`, await `walk.streaming.drain()`, then call `walk.update(0, true)` and `walk.render()`. Leave the table before every `walk.go`, which does not end a token. Milestone 1 delivers `walk.tableQA`, which exists only with `?qa`. A reload removes everything it built, so a check that reloads calls `fixture` and `resident` again with the same IDs. It provides:

- `fixture(game)`, which builds the test table. Its centre is 57.8 m east, 58.1 m south, with a top 1.0 m square and 0.76 m above a level floor at G = `walk.plan.terrain.at(57.8, 58.1)`. G is 5.207 m. The paving there is clear and varies by 0.035 m across the table's corners, so the fixture levels its own floor. The player's seat is at 57.8 east, 58.75 south facing north, and the other seat is at 57.8 east, 57.45 south facing south.
- `resident(id, {skill, temper, attention, cents})`, delivered in Milestone 3, which seats a real city resident through `crowd.guests` and, from Milestone 4, opens their wallet with that amount, `draws([...])`, which supplies the next random values in order, `send(events)`, which plays timed input through the real input code, `advance(seconds)`, which steps the game and does nothing while it is paused, `enable(on)`, which works the service's switch, `refuse(kind)`, which refuses one camera request, `state()`, `trace()`, `money()` and `camera(eye, target, fov)`, which renders from an independent camera.
- `place(tableId, side)`, delivered in Milestone 6, which travels to a real table.

Start at S: `walk.go(57.8, 59.6, 0, 0.18)`, on the Arts Quad path, 0.85 m from the seat and inside the 1.77 m reach. People walk there and can take E with "Talk", so `fixture` keeps them 3 m away. The wide camera W has its eye at (62.3, G+3.0, 62.6), its target at (57.8, G+0.9, 58.1) and a 50° field of view.

1. **Milestone 1, normal view.** At S, open the solo pick fixture and press E at 0 s. At 0.45 s the phase is `lobby` and the camera eye is at 57.8 + 0.34 = 58.14 m east, 58.75 + 0.50 = 59.25 m south and G + 1.20 + 0.42 = G + 1.62 m, within 0.03 m. The field of view is 55°. The table top, the player's hands and a marker 1.32 m high at the other seat are in the frame, and the player's head does not cover the table centre.
2. **Milestone 1, wide view.** From W, capture before E, at 0.20 s, at 0.45 s and after leaving. The player sits with the pelvis on the seat and afterwards stands at S again. No limb passes through the table.
3. **Milestone 1, pick.** After check 1, move the dot to the piece at the table centre, click, move to the marked square and click. The trace shows one pick and one move, and the piece lifts 6 mm between them. Repeat as a drag of 40 px. It gives the same move. A click at 0.30 s after E gives no pick.
4. **Milestone 1, edge case.** Repeat ten times: press E, wait 1 s, press E, wait 0.35 s, hold W for 1 s. Each time the player stands and moves. At the end there are 0 held tokens, 0 captures, 0 reserved places and 0 HUD lines. Then make the camera refuse once. The player remains standing at S with the same zero counts.
5. **Milestone 1, pause.** Press M in the lobby, call `tableQA.advance(5)`, and press M again. (`walk.update` runs even when paused.) The phase, dot position and match clock are unchanged. Choose a travel place on the open map: nothing moves, because the token refuses travel. Hold the left button on a piece and press M. The trace shows one `cancel` and no move. Close the map and blur the window during another hold. The result is the same.
6. **Milestone 2, normal view of aim.** Open the aim fixture, with a target 2.37 m away. Set all four phases to 0 and skill to 50. In a first run of 60 s sampled at 60 Hz, without steadying, the largest horizontal drift is no more than 9 × 2.37 = 21.3 mm. Start again and hold the right button from 10.0 s. From 10.0 to 12.0 s the drift on each axis is no more than 5.3 mm, from 12.0 to 13.0 s no more than 32.0 mm, and after that no more than 21.3 mm. A second right press in the same turn changes nothing. Click once. The mark lies within 1 mm of the target point at that step.
7. **Milestone 2, stroke.** Open the stroke fixture. Hold left, move back 200 units over 0.40 s, then forward at a steady 1,425 units per second. The strike happens after 200 ÷ 1,425 = 0.140 s, and ball speed is 1.425 × 1.6 = 2.28 m/s within 0.05. A forward speed of 10,000 units per second gives 9.4 m/s. A draw of 19 units gives no strike. A release at half way gives no strike and no foul.
8. **Milestone 2, wide view and edge case.** From W, perform one balance act with n forced to 0 and x starting at 0. The hand stays level and exposure is 0.15. Repeat with x forced to 0.8 throughout. After 0.6 s the act ends with exposure 1.00, and the hand visibly rolls and shows the card.
9. **Milestone 3, normal view of skill.** Seat a resident with skill 50 at the aim fixture. Force the error draws to one standard deviation horizontally and zero vertically. The mark is 27.3 × (4.2 ÷ 27.3)^0.5 = 10.71 mrad, or 25.4 mm, from the target, within 0.2 mm. Skill 0 gives 64.7 mm and skill 100 gives 10.0 mm. With difficulty 1, thinking takes 0.8 + 2.4 × (1.25 − 0.25) = 3.2 s at skill 50. The resident's face and hands stay in view.
10. **Milestone 3, wide view of temper.** First advance 2 s with a resident seated and still. Through at least eight rebuilds of `crowd.selected` they keep the same ID and chair, and appear once. Then, from W, seat a resident with temper 0.5, whose multiplier is 1.0, and let the player win one-point matches with no stake. Each adds 0.04 + 0.15 = 0.19. After wins 1 to 5, irritation is 0.19, 0.38, 0.57, 0.76 and 0.95. The resident grumbles from win 2, announces a last match after win 4, and walks away after win 5.
11. **Milestone 3, edge case.** Let a resident without a forced skill finish one match, and wait for the save with `walk.things.flush()`. Reload, build the fixture again and seat the same resident without a forced skill. The skill read before and after the reload is identical and between 15 and 85. Hold Space during a 3.2 s thinking time. It ends in 0.8 s with the same move and the same number of draws. Remove the resident during a match. The trace has one `voided` and no `finished`.
12. **Milestone 4, normal view of a stake.** The player has 4,500 cents, and the resident has 6,000 with r at 0.5. Click the cash twice and wait 2.0 s. The $5 stake is accepted, because the limit is 900 cents. The one escrow account was opened with 0 cents. The wallets hold 4,000 and 5,500 and the escrow 1,000. Win. The balances are 5,000, 5,500 and 0, a total of 10,500 as at the start. Repeat from the start with three clicks. The $10 stake is refused, with no transfer.
13. **Milestone 4, leaving, wide view.** From W, start a $5 match and press E once. The resident looks up, and after 2.0 s play continues. Press E twice, 0.5 s apart. The player stands within 0.35 s of the second press. The balances are 4,000 and 6,500, and the escrow is 0. The trace order is input closed, payout, `finished` with cause `quit`, token ended, camera released, place free, `left`.
14. **Milestone 4, edge case.** Call `walk.things.flush()` after both deposits but before the end, and reload. After the first update, both balances are 4,500 and 6,000, the escrow is 0, and the player stands at the game's usual start with no token. Build the fixture and seat the resident again. Stop the page between sending the payout and marking it done, and reload. The payout appears exactly once in the economy statement. Hit the player through `damage-model` during a match. Both deposits return.
15. **Milestone 5, proven, normal view.** In a $5 match, the resident has skill 50 and attention 1. Exposure 1.00 gives a chance of 1.00 × (0.4 + 0.3) × 1 = 0.70. Force the draw to 0.69. The accusation starts 0.9 s after the act, and the resident looks at and faces the player. The balances are 4,000 and 6,500. Leave. After `walk.city.elapse(1439, 'test')` the resident, seated again, still refuses the player. After two more minutes they accept. Repeat from the start with the draw at 0.70. There is no accusation and suspicion is 0.175.
16. **Milestone 5, unproven, wide view.** From W, force an unproven accusation three times. A legal move resumes the match when the leaving draw is 0.99. A click on the pot returns both deposits. E leaves and forfeits $5. No option text appears on screen.
17. **Milestone 5, edge case.** Put an opaque panel between the witness and the player's hands. A cheat with exposure 1.00 is not seen, and suspicion stays 0 because no check is made. Replace it with a fixture scene, added through `perception.registerScene`, whose barrier has the material `clear`. The result is that of check 15. Real windows still block sight. Repeat the unblocked case with the lights off. The result is the same. Then have the player win three staked matches honestly against a resident with temper 0. The accusation chance is 0.30 × 0 × I = 0, and none occurs.
18. **Milestone 6, normal view outdoors.** Call `walk.go(-20.113, 81.573, 2.909, 0.18)`, the north end of the eastern Arts Quad table, `quadGames[1]`, and press E. The shipped table tennis camera appears. With a resident of skill 100 and reflex draws of 0.03, that resident misses at once, because 0.03 is below 0.30 − 0.26 = 0.04. The player's scripted clicks land in every contact window. After five points the match finishes 5 to 0. Then run the same table with the miss rule off: the partner never misses, as shipped.
19. **Milestone 6, wide view.** With the match of check 18 running, render from an independent camera with its eye 4.0 m east and 4.0 m north of the table centre, 2.5 m above the ground, aimed at the centre. Both people hold bats, stand at their ends and do not touch the table.
20. **Milestone 6, coverage.** Run `node tools/things/tabletop-minigames/coverage.mjs`, which the milestone adds. It lists every built table and must include all 29 source calls: 13 pool, 12 table tennis and 4 foosball. For each, use `place`, play one point and leave. Every row ends with the player standing and no held token. Any table whose place is blocked is an error. The tool waits for each room to stream in, and confirms that its tables are removed after leaving.
21. **Milestone 6, edge case.** Call `tableQA.enable(false)` and use one table of each kind. The old drill runs. Call `tableQA.enable(true)`. The shell offer returns and there is only one offer per place. The eight listed test files pass.
22. **Milestone 6, performance.** Before building, record the calls and triangles in the view of check 18. At revision d59661e5 on another Mac than Ralph, with the old drill running, it took 47.2 ms per update, 1,080 calls and 10.44 million triangles by `renderer.info`, already above the triangle ceiling. Run this check outside the capture harness, which replaces `performance.now()`. In the view of check 18, take 600 steps with the shell idle and 600 with a match running, after 120 warm-up steps. Time the shell's own update with `performance.now()` around each batch of 60 steps. The chosen limits, not yet timed, are 0.5 ms per step in the slowest batch while playing and 0.1 ms while idle. The shell adds 0 draw calls and 0 triangles to the table's own. Report total calls and triangles against the 1,500 and 5,000,000 ceilings of `performance-budget`; the shell must not raise either.

**Values to compare with footage or by hand in the running game:** entry, exit and view change times; the four camera poses; drift size and frequency; steadying and its after-effect; stroke scale and speed factor; the balance act; thinking times; and the double-press window. For darts, count frames in the linked video from the steady press to the first reduced drift, from there to its end, and from the throw press to board contact.

## Out of scope

- Rules, props, sounds and full opponents of each game belong to the items in the table of dependent items.
- Bets agreed in conversation, bets on other events, unpaid debts and lasting grudges belong to `wagering`.
- Skill growth belongs to `activity-proficiency`, and records and high scores to `personal-records`.
- Drunkenness belongs to `intoxication-states` and `impairment-effects`.
- Fighting after an accusation belongs to `fight-or-flight-response`, and police and witnesses to their own items.
- Tables, chairs, boards, cards and cues belong to `tabletop-and-bar-games-equipment` and the furniture items.
- Casino and lottery play belongs to `lottery-and-gambling`.
- Team sports on courts and fields belong to `sports-rules`.
