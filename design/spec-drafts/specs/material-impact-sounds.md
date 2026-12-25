# Impact sounds by material and weight

## Summary

This item gives every solid object one shared set of impact, scrape and roll sounds in twelve material families, which are wood, sheet metal, metal pipe, glass, plastic, ceramic, cardboard, paper, fabric, rubber, concrete and soil. Each hit takes its loudness from the energy of the contact, its brightness from the struck mass and speed, and its pitch from the weight of the object. A dropped phone, a thrown bottle, a kicked blue box and a person landing on a car hood use the same rules and still sound different. The physics service supplies most contacts, and owners that move objects without the solver report contacts directly. A synthesised set works from the first milestone, and approved recordings replace it.

## References

No sound may be copied from a game or film. The author could not play video or audio, so no footage was timed, and statements about recordings come from their pages, not from listening.

Behaviour and method:

- [FoleyAutomatic, van den Doel, Kry and Pai, SIGGRAPH 2001](https://www.cs.ubc.ca/labs/lci/papers/docs2001/van-foleyautomatic.pdf). Strike energy sets the size of the force, and contact hardness sets its duration. Contact speed moves the scrape spectrum, and rolling adds a low-pass filter. Take those links. Its authors found their rolling less convincing than their scraping, so this item uses recorded roll loops.
- [Perception of material from contact sounds, Klatzky, Pai and Krotkov, 2000](https://www.cs.ubc.ca/labs/lci/papers/docs2000/pai-KlaPai00.pdf). Listeners sorted sounds into rubber, wood, glass and steel mostly by decay, at log values of 0.46, 0.50, 2.10 and 2.65. Take these for the synthesised set.
- [The Sound of Grand Theft Auto V, Alastair MacGregor, GDC 2014](https://gdcvault.com/play/1020587/The-Sound-of-Grand-Theft), with [slides](https://media.gdcvault.com/GDC2014/Presentations/MacGregor_Alastair_The_Sound_of.pdf). The slides list collision as its own audio category. Take the single shared collision set.
- The physics-and-ragdoll spec counted silent GTA V clips. Its counts, such as a lamp strike at 0.20 s then 0.30 s, show several contacts a few tenths of a second apart in one fall. That is the reason for the follow-up rule below.

Recording candidates. These pages showed CC0 1.0 on 24 December 2026. The sound pipeline must confirm the rights again before use.

| Family | Page | Uploaded | What it holds |
|---|---|---|---|
| Metal pipe | [Bibow 426849](https://freesound.org/people/Bibow/sounds/426849/) | 28 Apr 2018 | Hollow steel pipe dropped on concrete, 8 impacts, 52.656 s, 96 kHz 24-bit |
| Sheet metal | [zaneclampett 263620](https://freesound.org/people/zaneclampett/sounds/263620/) | 8 Feb 2015 | Sheet metal thud, 2.813 s, 48 kHz 24-bit |
| Glass | [qubodup 189319](https://freesound.org/people/qubodup/sounds/189319/) | 25 May 2013 | Bottles clinking and set into a plastic container, 19.259 s, 96 kHz 24-bit |
| Glass roll | [giddster 805564](https://freesound.org/people/giddster/sounds/805564/) | 11 May 2025 | Bottle rolling on concrete, 4.113 s, 44.1 kHz |
| Plastic | [martian 201503](https://freesound.org/people/martian/sounds/201503/) | 25 Sep 2013 | Plastic garbage bin kicks, 49.464 s, 48 kHz 16-bit. The stairwell echo makes it a guide, not a master |
| Plastic, small | [oscardcuestas 190016](https://freesound.org/people/oscardcuestas/sounds/190016/) | 31 May 2013 | A real phone falling 3 inches, 14.005 s, 48 kHz 24-bit |
| Ceramic | [bbrocer 382648](https://freesound.org/people/bbrocer/sounds/382648/) | 2 Mar 2017 | Plate handled while eating, 45.169 s |
| Cardboard | [VSokorelos 346169](https://freesound.org/people/VSokorelos/sounds/346169/) | 22 May 2016 | Cardboard box dropped on concrete, 2.972 s, 44.1 kHz 24-bit |
| Paper | [EmiLeigh 205911](https://freesound.org/people/EmiLeigh/sounds/205911/) | 9 Nov 2013 | Papers dropped, 1.555 s, 44.1 kHz 16-bit |
| Rubber | [rutzter 393657](https://freesound.org/people/rutzter/sounds/393657/) | 22 May 2017 | Inflated rubber ball on concrete, 32.437 s, 48 kHz 24-bit |
| Soil | [leonelmail 504626](https://freesound.org/people/leonelmail/sounds/504626/) | 30 Jan 2020 | Heavy body fall on dirt, 1.633 s. It is a 128 kbit/s MP3, so use it as a guide only |

No opened candidate covers wood, fabric or a concrete scrape. [Clothes dropping, 325924](https://freesound.org/people/lizanejordaan/sounds/325924/) is non-commercial, so it must not be used. Record these or find new CC0 or CC BY sources. The [Freesound licence page](https://freesound.org/help/faq/) explains the terms.

Local fact. [Region of Waterloo cart information](https://www.engagewr.ca/carts) says garbage and organics move to carts in March 2026, while recycling stays in blue boxes run by [Circular Materials](https://www.circularmaterials.ca/resident-communities/waterloo-region/). The "kicked recycling bin" is therefore a light, open plastic box. Both facts come from search summaries.

## Player experience

A phone knocked from your hand onto the sidewalk clacks once, bright and small. On grass it gives a dull pat. A bottle thrown at a wall is much louder and carries further. A kicked blue box gives a hollow thump, rattles where it lands and scrapes briefly before it stops. A bottle that lands on its side rolls with a thin ringing sound that slows down with it.

When a person lands on a car hood, the metal booms under a soft thud of clothing. An elbow or a leg may follow as a smaller knock. A bad version sounds like fifteen objects falling. On the windscreen the same body gives a glass thump. On concrete there is mostly clothing and weight with no ring.

The same take never plays twice in a row. Small distant hits disappear, and heavy ones carry down the street. Walls and closed doors muffle hits. With audio off, the game plays the same.

## Behaviour and numbers

### Families

The wishlist entry names these twelve families, with metal counted as two. Each family has a resonance cutoff and a level trim. All values are chosen. The cutoffs place hard materials above soft ones, following FoleyAutomatic. The trims stop soft objects from sounding like struck metal. Both need a listening pass.

| Rank | Family | Cutoff f0, Hz | Trim, dB | Synth decay constant D | Synth base, Hz |
|---|---|---|---|---|---|
| 1 | sheet (sheet metal) | 8,000 | 0 | 447 | 180 |
| 2 | pipe (metal pipe and solid metal) | 9,000 | 0 | 447 | 620 |
| 3 | glass | 12,000 | 0 | 126 | 1,500 |
| 4 | ceramic | 10,000 | 0 | 60 | 1,100 |
| 5 | plastic | 5,000 | −2 | 8 | 260 |
| 6 | wood | 3,500 | −1 | 6 | 220 |
| 7 | cardboard | 2,200 | −5 | 3 | 140 |
| 8 | concrete | 7,000 | −2 | 6 | 400 |
| 9 | rubber | 1,200 | −5 | 2.9 | 110 |
| 10 | paper | 3,000 | −8 | noise only | none |
| 11 | soil | 700 | −5 | noise only | none |
| 12 | fabric | 900 | −8 | noise only | none |

The D values for steel, glass and rubber are 10^2.65 = 447, 10^2.10 = 126 and 10^0.46 = 2.9, reading the paper's logarithm as base 10. The other D values are chosen to sit between these.

### Finding the family

Never add these families to the seven physics materials (hard, wall, road, turf, flesh, paper and rubber). Those control friction and bounce. Keep a separate registry. For each side of a contact, use the first rule that answers.

1. An explicit assignment for the body and part, then for the body, then for the owner.
2. The damage-model surface profile. `model.surface(handle, part, point)` returns a key or nothing, and `model.readPart(key)?.profile` names the profile. Glass, tempered and laminated give glass. Metal gives sheet. Steel gives pipe. Wood and plastic keep their names. Upholstery gives fabric. Masonry gives concrete. Drywall gives wood, chosen because a stud wall sounds hollow and dull. Do not use this rule for the owner `cars`, as explained below.
3. The ground kind or room finish, for a contact with a `terrain/` or `plan/` body, when its owner offers one. Asphalt, concrete, pavers and ice give concrete. Tile gives ceramic. Wood gives wood. Steel gives sheet. Carpet gives fabric. Gravel, stone dust, dirt, mud, grass, sand, snow, turf, litter and bed give soil. No owner offers this today. ground-material-behaviour, which defines these kinds, is a spec with no code. Until it is built, use the rule that `floorType` in `src/sound.ts` uses indoors, which is carpet in the building with ref LIB and tile in every other room.
4. The ground code, for a `terrain/` body outdoors. The physics event does not carry it. Read `terrain.surfaces?.groundAt(x, z)?.code` at the contact point and fall back to `terrain.surface(x, z)`. Codes 0, 3, 4 and 5 (none, concrete, pavers, asphalt) give concrete. Codes 1, 2, 6 and 7 (grass, litter, bed, turf) give soil. Code 8 (tile) gives ceramic.
5. The world body. All of these have the owner `world`, and the start of `id` names the kind. `glass/`, a `glassLens/` id and a `glass` part give glass. `entry/`, `room/…/leaf/` and `furniture/` give wood. `vehicles` and `coach` give sheet. `walls`, `headers`, `closure`, `outdoor`, `parcels` and outdoor `plan/` floors give concrete.
6. The physics material. Hard, wall and road give concrete. Turf gives soil. Flesh gives fabric. Paper gives paper. Rubber gives rubber.

`waterline/` contacts are ignored. Water belongs to water-spray-and-splash-effects. An unknown body falls through to rule 6. A material name that rule 6 does not list gives concrete, with one warning for each name. Count rule 5 and rule 6 results in the trace so missing assignments can be found.

Assign these current objects in code. The phone, laptop, card and wallet are plastic, plastic, plastic and fabric. The key is pipe. The satchel and pack are fabric. Books, cups, cones and wrapped food are paper, and rigid bowls are plastic. A thrown product has the owner `throws`, its unit as `id` and its product name as the part, so assign it by owner and part. Rigs use one owner for each bone, such as `rig/Hips`, with the person as `id`. Assign every owner that starts with `rig/` to fabric because every person is clothed.

**Cars.** A car body has the owner `cars` and one part named `chassis`, and its physics material is `road`, so rule 6 would wrongly give concrete. Assign the owner `cars` to sheet. The solver shape is one box from 0.16 m above the wheels' ground up to the roof height, over the full length of the car. There is no lower hood surface, so a body that lands on the front of a family 0 car stops 1.493 m above the ground. The damage model calls every high contact ahead of or behind 1.2 m the windscreen, and every other high contact a side window, so its zones would make a hood sound like glass. For a contact on the top face, where the normal in car axes has a vertical part of at least 0.7, use this item's own zones along the car's local z, with the nose at negative z. Scale z by 2.368 ÷ the family's half length. From the nose to −0.9 m is hood sheet, −0.9 to −0.2 m is windscreen glass, −0.2 to 0.9 m is roof sheet, 0.9 to 1.5 m is rear glass, and beyond 1.5 m is trunk sheet. These limits are chosen from the box length, and the builder must compare them with the drawn car first. A side contact is glass when it is more than 0.15 m above the box centre and within 1.2 m of it along z, which are the damage model's side window limits. Any other side or end contact is sheet. Never call `model.surface` for the owner `cars`, because that call can create damage records for a car that has none. Read the car's pose from the service that sent the event. A parked car that no moving body has come near is still a world wall, and rule 2 finds its panel.

### Strength

Use the summed `impulse` J in N s and the `closing` speed v in m/s from the impact event. The strike energy is E = ½ × J × v, in joules. Do not use the event's `energy` field, because it covers only the strongest contact point. J already includes the mass that the solver pushes through joints and extra contacts.

With no rebound, a 1 kg object falling 1 m lands at √(2 × 9.81 × 1) = 4.429 m/s. J is 4.429 N s and E is 9.81 J, equal to m × g × h. With a rebound e, E is ½mv²(1 + e). At e = 0.8 that adds 10 × log10(1.8) = 2.55 dB of energy, which the level curve below reduces to about 1 to 2 dB.

The struck mass is μ = J ÷ v, in kg. For a combined group it is (sum of J)² ÷ (2 × sum of E), which gives the same result for one contact. Ignore a contact when v is below 0.15 m/s or E is below 0.0005 J. Both limits are chosen. They remove settling noise while keeping a 5 g card at 0.45 m/s, whose E is 0.0005063 J.

### Level

- For E up to 1 J, L = −12 + 8 × log10(E) dB.
- For E above 1 J, L = −12 + 4 × log10(E) dB.
- Clamp L to 0 dB. Both branches give −12 dB at 1 J.

The curve is chosen so that a key stays audible and a car crash does not swamp the mix. At 0.0005 J, L is −38.41 dB. At 0.1 J it is −20, at 10 J it is −8, at 100 J it is −4, and at or above 1,000 J it is 0. E = 0 never reaches the logarithm because of the gate.

Both materials speak. The lead voice plays at L plus its trim. The second voice plays at L plus its trim minus 6 dB, chosen so that the surface colours the hit without hiding the object. The lead is the moving body. A solver body counts as moving when its mode is awake, or when it is driven or held and its speed is above 0.05 m/s. In a direct report, side `a` moves unless it says otherwise. If both or neither body moves, the lead is the lower rank number. Fabric is an exception. It gives the lead to sheet, pipe, glass, plastic, wood or cardboard, because a clothed body makes a hollow object ring. When both families match, play one voice at the lead level.

Convert dB to gain with 10^(dB ÷ 20). Register voices on the effects bus with r = 2 m and R = clamp(16 × E^0.25, 8, 96) m. R is chosen so stronger hits carry further. It is 8 m at the gate, 16 m at 1 J and 90 m at 1,000 J, and reaches 96 m at 1,296 J. The audio system applies distance, walls and echo, so do not apply distance here.

### Tone and pitch

The low-pass cutoff is F = √(f0 lead × f0 second) × q, clamped from 200 to 16,000 Hz. The factor is q = μ^−0.4 × (v ÷ 2)^0.2, clamped from 0.4 to 2.5. The exponents are the inverse of Hertz contact time at a fixed contact curvature, where duration grows with mass to the 0.4 and falls with speed to the 0.2. The geometric mean and the clamps are chosen so that grass dulls a phone and a heavy hit keeps some middle range. F is lowest for fabric on soil at q = 0.4, which is √630,000 × 0.4 = 317 Hz. The highest product is glass on glass at q = 2.5, or 30,000 Hz, which clamps to 16,000 Hz. Both voices use one second-order low-pass filter each with Q 0.707.

Light takes serve μ below 5 kg and heavy takes serve 5 kg or more. The 5 kg split is chosen to separate things a person throws from bodies, furniture and cars. Playback rate is (m ÷ mref)^(−1/3), clamped from 0.8 to 1.25, where m is the voice's own body mass. For a released rig, m is 75 kg, not the share of one bone. Use mref 0.3 kg for light takes and 20 kg for heavy takes. An immovable surface uses rate 1. The cube root follows size for objects of one shape. The clamp is chosen to keep recordings natural.

### Worked cases

Masses for the phone, cup and person come from the inventory and physics data. The box and bottle masses and the rebound values are chosen. The body row is an ideal case where all 75 kg stops at once. The running solver will give smaller first hits.

| Case | v, m/s | J, N s | E, J | L, dB | Lead, dB | Second, dB | F, Hz | Lead rate | R, m |
|---|---|---|---|---|---|---|---|---|---|
| 0.18 kg phone from 1 m onto concrete, e 0 | 4.429 | 0.797 | 1.766 | −11.01 | plastic −13.01 | concrete −19.01 | 13,772 | 1.186 | 18.4 |
| Same phone onto grass | 4.429 | 0.797 | 1.766 | −11.01 | plastic −13.01 | soil −22.01 | 4,355 | 1.186 | 18.4 |
| 0.5 kg glass bottle at a wall, e 0.2 | 9 | 5.4 | 24.3 | −6.46 | glass −6.46 | concrete −14.46 | 15,189 | 0.843 | 35.5 |
| 0.35 kg paper cup at a wall, e 0 | 9 | 3.15 | 14.175 | −7.39 | paper −15.39 | concrete −15.39 | 9,422 | 0.950 | 31.0 |
| Shoe kicks 2 kg blue box, e 0.2 | 4 | 9.6 | 19.2 | −6.87 | plastic −8.87 | rubber −17.87 | 1,982 | 0.800 | 33.5 |
| 75 kg body onto a hood, e 0 | 5 | 375 | 937.5 | −0.11 | sheet −0.11 | fabric −14.11 | 1,073 | 0.800 | 88.5 |

### Grouping and repeats

A group is the pair of objects plus the pair of families. An object is the handle's `owner` and `id` together, because every laboratory fixture shares the owner `lab` and every thrown item shares `throws`. The exception is a rig. Its bones have different owners and share an `id`, so use the `id` alone when the owner starts with `rig/`. Treat all `terrain/` bodies as one object, so that a tile edge does not split a fall. Add J and E for all contacts of a group in one physics step, and play them as one hit. The first hit plays at once, so grouping adds no delay.

Ignore contacts between two bones of the same rig. Also ignore a rig that is not released. Walking feet are driven bodies that can send impacts, and the footstep and landing sounds in `src/sound.ts` already cover them. A rig is released when `solver.falls?.player` is set for the id `player`, or when `solver.falls?.owns(residentId)` is true for a resident. A car or thrown item that strikes a standing person still plays, because the other body supplies the motion.

After a hit, a later contact of the same group within 0.35 s plays only if its E is at least 10% of the largest in that window. Allow three such follow-ups per window, at least 0.06 s apart. These values are chosen so that the knees, hip and shoulder of one fall are heard while trembling bones stay silent. At 9.9% stay silent, and at 10% play. After 0.35 s without a played hit, start a new window.

For a pair without a rig, the minimum spacing is a chosen 0.04 s instead of 0.06 s, so quick bounces are heard. The 10% rule and the limit of three still apply. The physics service reports one impact per episode, and an episode ends after two clear steps, so a resting object is already silent.

### Scrape and roll

While something listens, the physics service emits `slide` in every step for each touching part pair that slips by more than 0.00001 m/s, and `roll` for each that turns by more than 0.00001 rad/s. Only `slide` carries a `slip` speed. A touching pair that sends no `slide` in a step has a slip of 0. Neither event has a force or an episode number. Read the centre speed from the `velocity` in `read(handle)`. The rig rules under Grouping apply here too.

- A scrape starts after slip has been at least 0.15 m/s for 3 steps, or 0.025 s. It stops when slip has been below 0.08 m/s for 0.05 s.
- A roll starts when the body turns, its centre moves at least 0.2 m/s and slip is below 25% of that speed, for 3 steps. It stops below 0.12 m/s for 0.05 s. A pair is a scrape or a roll, never both.
- Scrape level is −6 + 20 × log10(min(1, s ÷ 4)) + clamp(3 × log10(m), −6, 6) dB plus the family trim, clamped to 0 dB. Here s is slip in m/s and m is body mass in kg. Roll uses −10 instead of −6 and centre speed for s.
- Playback rate is s^0.3, clamped from 0.7 to 1.4.
- Scrape filters use F with q = 1. Roll filters use half of that, because FoleyAutomatic adds a low-pass filter for rolling.

All values here are chosen. A 1 kg object scraping at 1 m/s gives −18.04 dB before trim at rate 1. At 0.15 m/s with 0.5 kg it gives −35.42 dB at rate 0.7. A 1,480 kg chassis at 12 m/s reaches 0 dB at rate 1.4.

One loop plays per moving object, as Grouping defines an object. It uses the family of the moving body, or the lower rank if both move. The other surface acts through the filter. For a rig, use the fastest part that touches and the whole person's mass of 75 kg, because `read(handle).mass` gives only that bone's share. Car wheels need no rule. They are suspension forces in `wheels.ts` and never send contacts, and vehicle-audio owns tyres. Change gain through `setGain` and position through `move` each frame.

### Files and memory

Each family needs 6 light takes of at most 0.5 s, 4 heavy takes of at most 1.0 s, one 2 s scrape loop and one 2 s roll loop. That is inside the pipeline limit of 4 to 8 takes per set. Mono audio decoded at 48 kHz costs 192,000 bytes per second.

- Per family, 6 × 0.5 + 4 × 1.0 + 2 + 2 = 11 s, or 2,112,000 decoded bytes.
- All twelve families have 12 × 12 = 144 sounds and 132 s. That is 1,584,000 encoded bytes at 96 kbit/s MP3.
- Decoded together they would use 25,344,000 bytes. Limit this item to 12,000,000 bytes of the pipeline's 32,000,000 byte local pool.
- Load the twelve light sets first. They use 12 × 576,000 = 6,912,000 bytes. The remaining 5,088,000 bytes hold any six heavy sets at 768,000 bytes, or a mix with loops at 384,000 bytes each. Release the least recently used set first.

The pipeline's pool does not release held sets for this item. It evicts only prefetched entries and otherwise rejects with `budget`. This item must therefore close its own leases before it asks for another set, and treat `budget` as a missing recording. `prepare` also rejects with `disabled` until sound is on and the core bank is staged. Turning sound off closes every lease, so request the light sets again after it is turned on.

The pipeline's `select` serves only sets of 4 to 8 takes. The light and heavy sets qualify. A scrape or roll set has one sound, so play that lease's buffer directly.

The 12,000,000 byte limit is chosen to leave room for other local sounds. Master to −24 LUFS ±1 with a true peak at or below −2 dBTP, as the pipeline requires.

### Synthesised set

Use this whenever a recording is not approved, loaded or decoded. Build four light variants of 0.3 s and one 1 s noise loop for each family with plain arithmetic, on first use, from a fixed seed. Each ringing variant sums four partials at base × 1, 2.76, 5.40 and 8.93, which are the ratios of a free bar. Each partial decays with time constant D ÷ frequency, clamped from 0.004 to 0.35 s. For glass at 1,500 Hz it is 126 ÷ 1,500 = 0.084 s. For sheet at 180 Hz, 447 ÷ 180 = 2.48 s clamps to 0.35 s. For rubber at 982 Hz it is 0.003 s and clamps to 0.004 s. Skip partials above 16,000 Hz. Give every variant a noise burst with a 0.012 s decay. Paper, soil and fabric use only noise, with decays of 0.05, 0.04 and 0.07 s, chosen for a rustle, a pat and a flop.

End each variant with a 0.005 s fade. Shift each partial by up to ±3% per variant so the four differ. Heavy hits use the light variants at 0.6 times the normal rate, clamped to no less than 0.48. The full set uses 12 × (4 × 0.3 + 1) × 192,000 = 5,068,800 bytes. These bytes are generated by this item and are not in the pipeline's pool, so report them separately from the 12,000,000. Generate at most one family per frame. The time to generate a family has not been measured, so milestone 1 must measure it. If one family takes more than 2 ms on Ralph, which is a chosen limit, generate one variant per frame instead. A hit for a family that is not generated yet uses the nearest generated family by rank and adds one to `fallback`.

### Voices

This item may hold 16 of the audio system's 48 slots, with 12 for hits and 4 for loops. The split is chosen to protect speech and sirens. When 12 hit voices are active, a new hit replaces the one with the lowest gain × min(1, 2 ÷ distance), but only if the new value is higher. Drop the second voice of a pair before any lead voice. Decide which voices are active from solver time and take length, not from the audio clock, so that a replay gives the same answer at any speed.

Register with `mix: {role}` and the matching priority. Use the role `player` (25) for hits caused by the player, `environment` (15) for other hits of 100 J or more, and `ordinary` (10) for the rest. These are the ranks in `audio-mix-and-priorities/policy.ts`. Use the event's `instigator` to decide who caused the hit. It is `player` for the player's throws.

`start()` can return true and the voice can still lose its slot when the audio system commits the frame. Count that as dropped, not as an error.

## States and edge cases

**Timeline.** The event reaches this item in the frame of the contact. The physics service calls listeners synchronously inside its update, and the audio system commits starts at the end of the same frame. Keep the listener short. It copies the event's fields into a list, and this item's own `update` does the lookup, grouping and playback. The target is an audible start within 0.05 s of the frame that shows contact, chosen as three frames at 60 Hz. A long frame can contain many steps. Schedule each hit with a delay equal to its step time minus the first step time in that frame, up to 0.1 s. Drop later ones. The delay runs on the audio clock, so a check that steps the game faster than real time must read the trace and not the sound.

**Audio off, muted or paused.** Drop hits and never queue them. Stop loops and let them start again from new events after the gate opens. Family lookup and grouping may stop while muted.

**Missing files.** A failed, late or unapproved recording uses the synthesised variant for that hit. A late recording serves the next hit and never plays on its own. If synthesis fails, skip the sound and log once per family.

**Failures at startup and later.** One feature cannot fail alone at startup. `createHost` in `src/things/feature-modules/index.ts` stops every feature and the map when any `setup` throws, and `ctx.get` throws for a feature that is not in `requires`. So list every feature this item reads in `requires`, and never let this item's own `setup` throw for a missing sound, a failed synthesis or an unreadable file. Catch those and use the fallback. An error in `update` releases only this feature and its dependants, so catch errors for each hit and log once for each kind. If a call to the damage model, ground lookup or pipeline throws or returns nothing, continue to the next lookup rule or the synthesised set. If the audio system refuses a start, drop the hit. When ground kinds or room finishes are not built, rule 3 gives no answer, which is not an error.

**Bodies removed.** When the last touching pair of a loop sends `contactEnd`, or the body sends `sleep` or `removed`, stop the loop with the audio system's 0.02 s ramp. As a safeguard, stop any loop that receives no matching event for 0.1 s of game time. A hit already playing finishes at its last position.

**Both bodies.** This item never changes velocity, damage, noise heard by residents or object state. Both bodies speak, except when their families match.

**Walls, glass, doors and floors.** Place the voice at the contact point, moved 0.05 m along the contact normal toward the lead body. This stops the struck wall from muffling its own hit. The audio system handles real obstructions, so a hit upstairs is muffled below.

**Breaking objects.** Breakage-and-debris is a spec with no code today, so nothing sends pieces yet. When it is built, the object that breaks makes one contact sound here, and its shatter or collapse sound belongs to destruction-and-fire-sounds. Pieces then report as new bodies, with one group per parent so that they share the follow-up limit.

**Duplicate reports.** Keep the last 256 keys of source and episode. A second report with the same key is ignored. When full, forget the oldest key.

**Bad input.** Reject a report with a non-finite number, negative mass or speed, or an unknown family. Return false and log once per owner.

**Teleport, travel, restart and save.** Clear groups, keys and loops on travel, reload and lab reset. Save nothing. After a restart, old callbacks must not start sounds. Check the current run token before every start. A lab reset also replaces the physics service, as Interfaces explains. An arrival makes the audio system drop every shot that is still playing.

**Slow or fast frames.** Results depend on physics steps, not frames. The same replay at 30, 60 and 144 Hz must give the same hits, levels and takes. Group and choose takes in the order of physics step, then episode name, and never in the order of frames.

**Multiple tabs or viewers.** Each viewer hears its own local result, with no network messages.

## Interfaces

Put code in `src/things/material-impact-sounds/`, tools in `tools/things/material-impact-sounds/` and sound files in `public/assets/things/material-impact-sounds/`. Register a Thing named `material-impact-sounds` in `src/things/feature-modules/catalog.ts`. In milestone 1 its `requires` list holds audio-system, sound-asset-pipeline, physics-and-ragdoll, damage-model and ground-surfaces. Milestone 3 adds held-props-and-grips and inventory-and-ownership. All seven are installed today. It returns this service.

```ts
type Family='sheet'|'pipe'|'glass'|'ceramic'|'plastic'|'wood'|'cardboard'|'concrete'|'rubber'|'paper'|'soil'|'fabric'
type Side={owner:string,body?:string,part?:string,family?:Family,mass?:number,moves?:boolean}
type Contact={source:string,episode:string,time:number,point:[number,number,number],
  normal?:[number,number,number],a:Side,b:Side,speed:number,impulse?:number,instigator?:string}
interface Impacts{
  assign(match:{owner:string,body?:string,part?:string},family:Family):()=>void
  resolve(side:Side):{family:Family,rule:1|2|3|4|5|6}
  report(contact:Contact):boolean
  slide(key:string,state:{point:[number,number,number],speed:number,mass:number,a:Side,b:Side,kind:'scrape'|'roll'}|null):void
  observe(fn:(cue:{kind:'hit'|'scrape'|'roll',families:Family[],energy:number,point:number[],take:string})=>void):()=>void
  stats():{hits:number,merged:number,dropped:number,loops:number,fallback:number,bytes:number,rules:number[]}
}
```

`mass` is in kg, `speed` in m/s, `impulse` in N s and `time` in seconds on the clock of the current physics service's `time`. When `impulse` is missing, use mass × speed, with the mass of the moving side. `moves` is true for `a` and false for `b` unless given. `assign` returns a function that removes the assignment. A second assignment to the same match throws. A caller must catch that inside its own `setup`, because a throw there stops the whole game. Call each `observe` listener inside a `try`, and log a listener that throws.

**Inputs.** Listen to `impact`, `contactEnd`, `sleep` and `removed` from the physics service all the time. Copy the event and whether each rig is released at that moment. Listening to `slide` or `roll` makes the solver build extra reports for every touching pair. Every 0.25 s, check `states()` for a body within 32 m of the listener that counts as moving under the rule in Level. Leave out rigs that are not released, because the bodies of walking people are always driven. Subscribe while there is one, and also at once when a played hit has a moving body. Unsubscribe after 1 s without one. `states()` freezes a full copy of every body, and its cost in a busy street has not been measured. Milestone 2 must measure it, and check 13 includes it.

**The physics service can change.** `walk.bodyLab.reset` builds a second `PhysicsService`, and `clear` returns to the live one. A listener on the old service then hears nothing. Compare `ctx.get('physics-and-ragdoll')` with the bound service on every update and rebind when it differs, as damage-model does. That happens after the first laboratory frame has been solved, so `walk.impactQA.reset` below also binds at once.

**Dropped props.** A phone or bag knocked out of a hand is not a physics body. `Grips` moves it down over at least 0.34 s, longer if its path is blocked, and emits `dropped` at release and `settled` once at rest. The only cause today is `city.impact`, when its holder is struck, bitten or knocked down. The player has no control that drops a phone. Subscribe with `grips.subscribe({type:'settled'}, fn)` and `{type:'dropped'}`, and call `report` with the inventory mass, converted from grams to kg. Neither event holds a height. Keep the `dropped` pose for each unit, and use h = `dropped.pose[13]` − `settled.pose[13]` in metres, with v = √(2 × 9.81 × h). At h = 0 the gate silences it. At 1 m, v is 4.429 m/s. Do not use the animation's own end speed, which depends on its easing. Use `source` "grips" and the event's unit, token and sequence as the episode. The other side is the ground at the resting point, found with rules 3 and 4. A reload saves a flight but does not send `dropped` again, so skip a `settled` event that has no kept pose. A carried satchel that the player puts down with T goes through `encounters.drop`. It is placed at once with no `settled` event, so it stays silent.

**Thrown items.** Food and drinks that the player throws are already solver bodies with the owner `throws`, so the `impact` subscription covers them. The older projectile path in `src/connections.ts` runs only when the solver has no `throws`, which cannot happen in a started game. Do not add a report for it. No thrown item is a bottle, so check 2 uses a stand-in.

**Sounds that exist today.** Keep the sports contact tone and the food and book tones in `src/life.ts`, the landing, elevator and door tones in `src/sound.ts`, and the door tones in `src/things/door-handling/`. Their future owners replace them. When a released player rig lands, suppress this item's first rig and ground hit if an audio cue with owner `legacy` and kind `foot` started less than 0.05 s earlier, chosen as three frames. The interior-shell-kit provider `foley` sends the marker `impact` when a wall is damaged. This item must not listen to it, because the solver impact already plays.

**Audio.** `register` fixes the radius, priority and caption of a sound, and `start` cannot change them. Each hit needs its own R, so register each hit under a fresh key, start it once and dispose of the handle when it ends. Do not keep 16 permanent handles. Each loop keeps one handle until it stops, and `setGain` and `move` steer it. Use the instrument form, because rate and filter must be set on the nodes inside it. Loop sources must accept later rate changes. Call the pipeline's `select` before `start`, with the pair's group as the selection actor so that takes do not repeat. `select` returns undefined when the next take is missing, or while an earlier choice for the same actor and set has not been admitted. Use the synthesised variant then. This item must pass its own started cues from the audio service's `observe` to the pipeline's `observe`, and call the pipeline's `cancel` for a shot that was lost. `src/sound.ts` does this only for its own footsteps, and without it `select` works once for each pair.

**Captions.** `classify()` in `tools/things/subtitles-and-captions/inventory.mjs` throws on a registered asset, oscillator or buffer source that it does not know. Add a branch for this item's files in the same change, and a `caption` on every pipeline delivery. A caption reaches the screen through the cue's `textKey`, and there is no separate call to send one. Register with the existing key `subtitles-and-captions.sound.impact` for the lead voice of hits of 10 J or more, or of any hit caused by the player at 1 J or more. Leave the key out for quieter hits, second voices, scrapes and rolls. Both limits are chosen so that captions do not hide speech.

**Direct dependants.** Four wishlist items depend on this one. None of them has code today.

- weather-audio may call `report` for hail or branches, and owns rain.
- doors-and-openings-foley owns latches, hinges and slams. It uses `assign` for door materials and suppresses the generic hit for a door closing in its own frame.
- combat-and-body-foley owns punches, voice, and extra layers for falls. It uses `observe` to add to the fabric voice.
- destruction-and-fire-sounds owns shatter and collapse, and sends pieces through `report`.

**Other callers.** breakage-and-debris, breakable-street-props, sports-equipment-physics, residential-window-family and vehicle-damage-and-deformation name contact sounds in their specs. None has code today. When built, each must use this service and not add its own contact sound. Solver bodies are heard already, so it calls `report` only for motion outside the solver. residential-window-family plans to send its fracture here. Only the strike and first landing belong here, and the fracture belongs to destruction-and-fire-sounds. ground-material-behaviour supplies its `kind` to rule 3.

**QA controls.** Milestone 1 adds a getter named `impactQA` to the `walk` object in `src/main.ts`, beside `bodyLab`. Follow the pattern of `gripQA`.

**Tests affected.** Add `tests/material-impact-sounds.test.mjs`. Run it with `sound`, `audio-system`, `audio-mix-and-priorities`, `sound-asset-pipeline`, `subtitles-and-captions`, `damage-model` and `feature-modules` in `tests/`. `npm test` does not include the physics tests, so run `node --test src/things/physics-and-ragdoll/*.test.mjs` as well. `tools/things/sound-asset-pipeline/coverage.mjs` already lists this item with the words material, strength, contact, roll and scrape, so asset tags must include them.

## Coverage

| Part of the entry | Where it is met |
|---|---|
| Impact, scrape and roll | Strength, and Scrape and roll |
| All named materials, with metal as sheet and pipe | The twelve families |
| Scaled by mass and speed | E, μ, F, rate and R |
| Dropped phone | Grips `dropped` and `settled`, check 6 |
| Thrown bottle | Solver impact on a stand-in, check 2 |
| Kicked recycling bin | Plastic blue box stand-in, checks 4 and 7 |
| Body landing on a car hood | Rig grouping and car zones, check 8 |
| Every physics object | `impact` subscription and rule 6 |
| Every destruction item | `report`, `assign` and duplicate keys |

A node script counted these in `public/assets/campus.json` on 24 December 2026, using the third field of each props row.

```text
blocks 2391  streets 7344  areas 1070  trees 16206  shops 126  rooms 127  foods 45  tiles 141
props 1106 {"signal":42,"stop":144,"rack":184,"bus":67,"bench":151,"lamp":326,"bin":55,"table":58,"shrub":74,"bench-compact":2,"table-cafe":3}
```

The prop kinds use these families, which add up to all 1,106 rows. Signal, stop, rack and lamp are pipe, 696 in total. Bus shelters are glass, with pipe for named frame parts, 67. Bench, bench-compact, table and table-cafe are wood, 214. Bins are sheet, 55. Shrubs are soil, 74. Most props reach the solver as `outdoor/…` world walls with no kind in the event, and trees have no kind there either. Find the prop with the damage-model surface first. If that returns nothing, use the nearest row of `campus.props` within 1.5 m of the contact, a chosen distance, and otherwise rule 5.

The item applies in Waterloo and Kitchener, outdoors, in all rooms and on all loaded levels. It adds no placed objects. All 12 food products, all four car bodies, the player and every resident have a family by assignment. The final milestone counts rule 5 and rule 6 results over the whole map and replaces wrong ones.

## Art direction

This item adds zero triangles, zero draw calls and 0 MB of textures at every detail level. It changes nothing visible apart from the existing caption line.

The sound should be dry and close. Record outdoors or in a treated room, because the audio system adds the echo. Use real local objects, such as a blue box, a street sign, a takeout cup and a car hood. Metal may ring, but not like a bell. Heavy hits need weight below 150 Hz and must still read on laptop speakers. Leave no silence at the start of a take and no room noise at the end. Takes of one set must differ in contact, not only in pitch.

## Milestones

```json
[
  {"title":"Play every physics impact by material, weight and speed","goal":"Resolve both materials of each solver impact, compute level, tone and pitch, and play grouped hits from the synthesised twelve-family set with voice limits, captions, tracing and QA controls."},
  {"title":"Add scrape and roll loops","goal":"Start, steer and stop pooled loops from solver slide and roll contacts, with stable thresholds, clean endings and extra solver reports only when a moving body is near."},
  {"title":"Cover held props, vehicles and falling people","goal":"Add direct reports for props dropped by a hit, hood, windscreen, roof and trunk zones on cars, one grouped sound for a whole falling person, duplicate protection and the QA controls that drop a phone and a settled person."},
  {"title":"Ship recordings for the hard families","goal":"Deliver approved light, heavy, scrape and roll recordings for sheet, pipe, glass, ceramic, plastic and concrete with memory limits and synthesised fallback."},
  {"title":"Ship recordings for the soft families","goal":"Deliver approved light, heavy, scrape and roll recordings for wood, cardboard, paper, fabric, rubber and soil under the same memory limits."},
  {"title":"Finish coverage across both cities","goal":"Assign every current prop, product, vehicle, room and ground surface, connect every existing caller, and verify the whole map, lifecycle and performance."}
]
```

## Acceptance checks

These checks have not been run. They were traced in code and data only.

Use the shared setup of the physics-and-ragdoll spec. F is 588.2 m east and 172.3 m south, feet at −2.1355 m, yaw 0 and pitch 0.18, on the Waterloo Park pitch. P is 618.171241 m east and 200.297193 m south, feet at −2.685314 m, yaw −2.232796 and pitch 0.18. Open the game with `?qa` on localhost at 960 × 600. S is 21 m east and −21 m south, yaw 0 and pitch 0.18, on the South Court pavers, whose ground code is 4 in the shipped ground data. The normal view is the following camera at 55°, `walk.bodyLab.record('normal')`. The wide view is `record('wide')`, 72° at offset (10 + min(1, t), 9, 9) m, looking at (0, 0.7, −3) m, so it drifts by up to 1 m in the first second. Positions below are (east, up, south) offsets in metres from the starting feet, along the map axes at every yaw. "The slab" is a fixed 3 × 0.1 × 3 m plate with its top at 0.4 m, centred at (0, 0.35, −4). "The lane" is a fixed 12 × 0.1 × 3 m plate with the same centre and top. Both are assigned to concrete.

What exists today is `walk.bodyLab`, with `reset(start, seed)`, `place`, `command`, `advance`, `grid`, `traceSteps`, `record` and `clear`. Its reset sets noon and Clear, hides other people, and freezes the frame loop. It does not set the date, and no rule here reads it. Commands run only while `traceSteps` keeps snapshots, which reset turns on. Boxes and spheres are placed with `place({id, position, mode, mass, gravity, velocity, spin, parts})` and always get the owner `lab`, so assign them by `lab` and `id`.

Milestone 1 adds `walk.impactQA`. It has `reset(start, seed)`, which awaits the laboratory reset, binds this item to the new service at once and clears its groups, `assign`, `report`, `trace`, `synthOnly(value)`, `enable(value)`, `fault(name)`, `ready()`, which resolves when the synthesised set is built, and `bench`. Milestone 3 adds `dropPhone()` and `dropRig(position)`. The trace lists each voice with step, families, J, v, E, L, gain, F, rate, R, take and rule, and also lists silent decisions with their reason. Gains are before distance. Allow ±0.1 dB, ±1% in F and rate, and one physics step (1/120 s) in time, chosen for solver rounding. Before each check run `walk.sound.enable(true)` after a click on the page, call `impactQA.reset(place, 138)` and await `ready()`, unless stated. The capture harness starts its browser muted, so listening checks need a browser with sound. In a listening check, call `advance(1/60)` once for each displayed frame. In the laboratory the audio listener keeps its last place, so judge distance by the trace.

1. Milestone 1, F normal view. Place 2 kg spheres of radius 0.2 m at (−1.4, 1, −3) and (0, 1, −3), without gravity. First register their physics material with `walk.bodyLab.service.material('impact-check', {friction: 0, restitution: 0.5})`, because no existing material has that rebound. Assign both to pipe. At 0 s send the first east at 4 m/s. Contact is at (1.4 − 0.4) ÷ 4 = 0.25 s. J is 1 × 4 × 1.5 = 6 N s and E is ½ × 6 × 4 = 12 J. Expect one voice, L −12 + 4 × log10(12) = −7.68 dB, gain 0.413, F 8,790 Hz, rate 0.8 and R 29.8 m. Reset and repeat at 8 m/s. Expect contact at 0.125 s, 12 N s, 48 J, −5.28 dB, gain 0.545 and F 10,100 Hz. "Send" means an impulse command at the sphere's centre of 2 kg times the speed. Save a normal view at contact.

2. Milestone 1, F wide view. Fix a 2 × 2 × 0.1 m wall, assigned to concrete, with its near face 1.8 m north of the centre of a 0.5 kg sphere of radius 0.04 m, placed at (0, 1, −2). Assign the sphere to glass. Turn gravity off. Leave both on the default material `hard`, whose rebound of 0.2 is the smaller of the two and so is the one the solver uses. At 0 s send the sphere at the wall at 9 m/s. Contact is at (1.8 − 0.04) ÷ 9 = 0.196 s. Expect 5.4 N s and 24.3 J. Expect glass at −6.46 dB and concrete at −14.46 dB, F 15,189 Hz, and rates 0.843 and 1. Save the wide view.

3. Milestone 1, F normal view, limits. Use `report` with a 1 kg wood side and a concrete side. Leave 1 s between reports. Speeds of 0.149 and 0.151 m/s give E of 0.01110 and 0.01140 J. Expect silence, then a sound. A 0.004 kg side at 0.499 and 0.501 m/s gives 0.000498 and 0.000502 J. Expect silence, then a sound. Report 10 m/s with impulses of 0.2, 200 and 1,000 N s, which give 1, 1,000 and 5,000 J. Expect L of −12, 0 and 0 dB, and R of 16, 90.0 and 96 m. Send NaN speed, −1 kg and an unknown family. Expect false three times and no voice.

4. Milestone 1, F normal then P wide view, material pairs. At each pose report a 2 kg plastic side struck by rubber at 4 m/s with 9.6 N s, with `moves` true on both sides. Expect plastic at −8.87 dB, rubber at −17.87 dB and F 1,982 Hz. Then report all 144 ordered pairs of the twelve families at 1 kg and 2 m/s with 2 N s, one every 0.4 s. E is 2 J and L is −10.80 dB. Expect 12 single-voice hits for matching pairs and 132 two-voice hits. Side `a` leads, except that fabric gives the lead to sheet, pipe, glass, plastic, wood and cardboard. Every F must equal √(f0 a × f0 b), because μ is 1 kg, v is 2 m/s and q is 1. Then report the whole list a second time. No pair may use the same take in both runs. The two runs cover 2 × 144 × 0.4 = 115.2 s of game time.

5. Milestone 2, F normal then wide view. Put a 1 kg cube of side 0.2 m with mode `driven`, assigned to plastic, on the lane at (−5, 0.5, −4). Only a driven body accepts a `drive` command, and each command needs an end pose and an end time. Drive it east at 0.06 m/s from 0 to 0.5 s, which is silent but lets the 0.25 s poll see it move. Then drive at 1 m/s to 1.5 s and 2 m/s to 2.5 s, and send nothing more. It travels 0.03 + 1 + 2 = 3.03 m and stays on the lane. Expect no scrape for the first 2 steps after 0.5 s and a start by 0.534 s. Before trim expect −18.04 dB at rate 1, then −12.02 dB at rate 1.231. With the plastic trim these are −20.04 and −14.02 dB. Expect the loop to end by 2.58 s. In new runs, hold slip at 0.10 m/s from rest for 1 s and expect silence. Slow from 0.2 to 0.10 m/s and expect the loop to continue. Slow to 0.07 m/s and expect an end after 0.05 s. Then place a free 0.5 kg sphere of radius 0.1 m, assigned to glass, at (−5, 0.5, −4) with velocity (1, 0, 0) m/s and spin (0, 0, −10) rad/s, which is rolling without slip because 10 × 0.1 = 1. After 0.5 s expect only a roll, at −22.94 dB with the centre speed at 1 m/s. If the traced speed s has fallen, expect −22.94 + 20 × log10(s). Remove the sphere at 1 s and expect silence within 0.03 s. Remove every fixture, advance 2 s, and expect this item to hold zero slide and roll listeners. The laboratory's own `*` listener does not count.

6. Milestone 3, F normal view, then S normal view. This check uses the live game, not the laboratory, because `Grips` falls only in the ordinary update and lands on the real ground, never on a laboratory plate. Call `bodyLab.clear()`, `walk.go(x, z, yaw, pitch)` for F or S and `walk.freeze()`, then step with `walk.step(1/60)`. Call `impactQA.dropPhone()`, which opens the phone through its normal control, waits until the inventory places it in a hand, and then calls the game's `city.impact(undefined, episode)` with a new episode, as a real hit does. Nothing in today's game can force this, and `walk.gripQA` uses a separate `Grips`, so this item cannot hear it. Expect one `dropped` and one `settled` event for the phone, 0.34 s apart within two frames if nothing blocks the fall, and one hit in the frame of `settled`. Other carried things may fall too and make their own hits. Read h from the trace. For h = 1 m the rule gives v 4.429 m/s, E 1.766 J and plastic at −13.01 dB. At F that means soil at −22.01 dB and F 4,355 Hz, and at S concrete at −19.01 dB and F 13,772 Hz. For the traced h, compute E = 0.18 × 9.81 × h and use the formulas. Report the same source and episode again and expect false. Open the phone and put it away without a hit, and expect no sound.

7. Milestone 3, P wide view, a kicked blue box. Kicking is not built, so an impulse and a report stand in for it. Place a free 2 kg box of 0.5 × 0.35 × 0.4 m (east, up, south), assigned to plastic, on the lane at (−5, 0.575, −4). At 0 s command a 9.6 N s impulse at its centre, 30° above horizontal toward the east, and report a rubber shoe contact at 4 m/s and 9.6 N s with both sides moving. Expect one kick at −8.87 dB. The box leaves at 9.6 ÷ 2 = 4.8 m/s, with an upward part of 2.4 m/s and 4.157 m/s east. It lands after 2 × 2.4 ÷ 9.81 = 0.489 s, 4.157 × 0.489 = 2.03 m further east, still on the lane. With a rebound of 0.2 the landing has 2 × 2.4 × 1.2 = 5.76 N s and 6.912 J, so if it lands flat expect plastic at −10.64 dB and concrete at −16.64 dB. If it lands on an edge, check the formulas against the traced J and v. Expect a scrape or silence after that. No loop may remain 0.1 s after the box sleeps.

8. Milestone 3, F normal then wide view, a body on a hood. Place `{car: 'free', id: 'hood', family: 0, position: [0, 0, −5.6], yaw: π, speed: 0}`. The nose then points south, toward the camera, and local z −1.6 m on the hood is at south −5.6 + 1.6 = −4.0 m. The car's solver box is flat at 1.493 m. At 0 s call `impactQA.dropRig([0, 2.767, −4])`, which this milestone delivers. No current control does this, because `falls.settle` needs a plate at (0, 0.4, −3) and `grid` fixes its positions. `dropRig` puts a 75 kg rig in the settled face-down pose, level and lying east to west across the car, with its lowest point at the given position, and releases it with `bindRig` and `knockDown` as `grid-lab.ts` does. The gap is 2.767 − 1.493 = 1.274 m. It reaches √(2 × 9.81 × 1.274) = 5.0 m/s after 5.0 ÷ 9.81 = 0.510 s. Expect sheet to lead and fabric second, on the hood zone. Expect no more than one first hit and three follow-ups in the first 0.35 s, at least 0.06 s apart, for the body and car group. The first L must match its traced J and v and must not exceed 0 dB. A free car has no gravity, so it may drift down onto the pitch. That contact is a separate group. Reset and drop at south −5.05 m, which is local z −0.55 m, and expect glass to lead. Reset without the car and drop onto the slab from 0.4 + 1.274 = 1.674 m, and expect fabric to lead concrete. The body may appear to float above the drawn hood. That comes from the car's collision box and is not a failure of this item. Finally walk and jump for 5 s in the live game, and expect this item to play no rig sound. Save normal and wide views of the hood contact.

9. Milestone 4, F normal view and F wide view. Audit the hard families. Expect 6 × 12 = 72 sounds, each with approved rights, −24 LUFS ±1, a peak at or below −2 dBTP, and no more than its stated length. Repeat checks 1 and 2 and expect recorded takes at the same gain, F and rate. Make 60 equal glass hits 0.4 s apart. All 6 light takes must play and none may repeat at once. Block the glass files with a fault and repeat check 2. Expect the synthesised take in the same frame. Release the files during a hit and expect no extra sound. The pipeline approves no sound until its whole manifest is marked `reviewed`, and today it is `pending`. Until sound-asset-pipeline finishes that review, `select` cannot serve these files. Then run the playback part with synthesised takes, audit the files offline, and list the milestone as waiting on that review. If a person can listen, they must name the hard families in at least 15 of 18 random hits, chosen as three hits per family with a few honest mistakes. If nobody can, report "not listened" and measure that the time to fall by 20 dB is longest for sheet and pipe, then glass, then ceramic, then plastic and concrete.

10. Milestone 5, F normal view and P wide view. Audit the soft families as in check 9. The full catalogue must be 144 sounds and at most 132 s. Play all twelve families in turn at light and heavy strength, with scrapes and rolls. Resident decoded bytes for this item must stay at or below 12,000,000 after each release. A set that is playing must not be released. Repeat the body on the slab and the phone on grass. Neither may ring, which means each falls by 20 dB within 0.15 s, a chosen limit. The review rule in check 9 applies here too.

11. Milestone 6, P normal and F wide views, coverage. Run the node coverage tool over every prop, product, car body, room finish and ground code. Expect 1,106 props, split as 696 pipe, 67 glass, 214 wood, 55 sheet and 74 soil, plus any additions reported by name. Expect 12 products and 4 car bodies with rule 1 or 2. Expect no prop, product or car that uses rule 6. None of the dependants or other callers is built, so send one sample `report` in the name of each and send it twice. Expect one contact sound for each episode. List any of them that has been built since and check its real call.

12. Milestone 6, F normal view, edge cases. Replay check 7 at 30, 60 and 144 Hz and with one 0.4 s frame. The three steady rates must give identical hits and takes. The long frame may drop hits delayed by more than 0.1 s and must list them. Mute effects during a scrape, wait 1 s and unmute. Expect silence, then a new loop only if the box still moves. Call `bodyLab.clear()`, then `walk.go` to P during a reported hit, and expect no old sound after arrival. Call `walk.things.restart()` 20 times, which restarts every feature because one cannot restart alone, and expect no extra voices, listeners or assignments.

13. Milestone 6, F wide view, performance. Use the physics spec's load of 16 one-kilogram cubes of 0.4 m and four 75 kg rigs, by calling `bodyLab.grid()` at each integer second. Turn off step snapshots with `traceSteps(false)`. Commands then stop working, but `grid()` does not use them. Run one warm batch and 20 batches of 30 updates at 60 Hz, once after `impactQA.enable(true)` and once after `enable(false)`, in the same session. The p95 increase must be at most 0.3 ms per update, chosen as under 2% of a 16.67 ms frame. Nothing has measured this cost yet. It includes the slide and roll reports and the `states()` poll. If it is over, report the cost of each. Expect at most 16 voices from this item. Report 200 hits in one frame and expect at most 12 hit voices, no error and no late hits in the next frame. Compare still images with the item on and off, and expect zero added draw calls and triangles.

At every milestone run `npm run check` and the tests named in Interfaces.

## Out of scope

- Footsteps and shoe sounds belong to surface-footstep-foley.
- Shattering, splitting, collapse and fire belong to destruction-and-fire-sounds.
- Punches, cries, breathing and extra clothing layers belong to combat-and-body-foley.
- Latches, hinges, sliding doors and slams belong to doors-and-openings-foley.
- Engines, tyres, skids and horns belong to vehicle-audio. Panel hits and chassis scrapes belong here.
- Gunshots, bullet passes and blasts belong to gunfire-and-explosion-sounds.
- Splashes belong to water-spray-and-splash-effects, and rain belongs to weather-audio.
- Throwing, kicking and carrying controls belong to throw-objects, kick-objects and carry-and-throw-street-props.
- Distance, walls, echo, bus volume and final limiting belong to audio-system and audio-mix-and-priorities.
- Friction, bounce, damage and what residents hear are not changed by this item.
