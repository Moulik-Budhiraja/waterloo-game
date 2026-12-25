# Wind and rain on open water

## Summary

Every ready creek, pond and lake shows the weather on its surface. Still air gives a mirror, light air gives fine ripples, and stronger wind raises short chop that is larger where the wind has crossed more water. Gusts from the shared wind field cross a lake as dark cat's-paws as they bend the grass. A shower covers the water in rings. In late October and November fallen leaves float, drift downwind and collect along the lee shore, and on frosty nights a thin skin of ice grows out from the bank.

## References

All pages were read on 24 December 2026. No footage was timed for this spec, because this computer cannot play video.

- [Ghost of Tsushima gust clip](https://media.tenor.com/LdRM1sAqbsIAAAAM/ghost-of-tsushima-goldeye75.gif), 10 frames per second, undated. The wind-field spec counted the sweep: start at frame 34, peak at 39, end at 56, so 0.5 s of rise and 1.7 s of release. Take the same envelope for a cat's-paw, with no added lag.
- [Beaufort scale](https://en.wikipedia.org/wiki/Beaufort_scale), living page. Below 0.3 m/s the water is "like a mirror". From 0.3 to 1.5 m/s there are ripples like scales, from 1.6 to 3.3 small glassy wavelets, from 3.4 to 5.4 crests begin to break, and from 5.5 to 7.9 white horses are fairly frequent. Take the order of the looks. These ponds have too little fetch for white horses that early.
- [Cox and Munk, 1954](https://userpages.umbc.edu/~martins/phys650/Cox%20and%20Munk%20Glint%20paper.pdf), read only through a search summary because the scan could not be opened. The mean square slope of a wind-roughened sea is 0.003 + 0.00512·U, with U in m/s. Slicks reduce it two or three times. Take the slope law.
- [A study citing Kahma and Donelan, 1988](https://arxiv.org/html/1509.05467v1), read through a search summary. The first visible ripples appear at about 1 m/s, and the fastest-growing waves are 7 to 10 cm long. Take the onset and the ripple length.
- [Capillary waves](https://en.wikipedia.org/wiki/Capillary_wave), living page. No water wave travels slower than 0.23 m/s, which happens at 1.7 cm. Take the dispersion law.
- [Apsley, Manchester wave statistics slides](https://personalpages.manchester.ac.uk/staff/david.d.apsley/lectures/hydraulics3/slidesWaveStatistics.pdf), read through a search summary. Fetch-limited height is gH/U² = 0.0016·(gF/U²)^½, capped at 0.2433. The matching period law used below, gT/U = 0.286·(gF/U²)^⅓, comes from general knowledge and no page read here confirmed it, so it is marked chosen.
- [Monahan and O'Muircheartaigh, 1980](https://journals.ametsoc.org/view/journals/phoc/10/12/1520-0485_1980_010_2094_opldoo_2_0_co_2.xml). The share of sea covered by whitecaps is 3.84 × 10⁻⁶ · U^3.41. Take the growth and reduce it for short fetch.
- [Thorpe, Langmuir circulation, 2004](https://ftp.soest.hawaii.edu/kelvin/OCN665/papers/thorpe_arfm_2004.pdf), read through a search summary. Streaks lie along the wind, about 5 m apart below 5 m/s and 10 m above 10 m/s, and gather floating leaves within about 5 minutes. Take the streaks and the gathering.
- [Red Dead Redemption 2 graphics study, 19 June 2020](https://imgeself.github.io/posts/2020-06-19-graphics-study-rdr2/). Its water layers a sharp screen reflection over an environment map. Take that principle.
- `public/assets/campus.json`, for outlines, trees and fetch. Counts and distances below came from scripts run on that file.
- `src/things/temperature-and-comfort/curve.ts` and `src/things/seasonal-phenology`, both executed for the dated ice and leaf numbers below.

## Player experience

At half past six on a clear July morning the player stands on the bank of Columbia Lake. The trees across the water hang upside down in it, sharp enough to count. After seven a breath of wind arrives, and the picture trembles and then breaks into fine scales.

By early afternoon small waves travel away from the wind. The water is smooth near the windward bank and the chop is longer towards the lee shore. Every few seconds the grass on the far bank bends, and a dark ragged patch slides over the lake at the same speed. The player can see a gust coming before it reaches them.

When a shower starts, rings open all over the water and the reflection turns to pewter. They end with the rain.

In early November yellow and brown leaves lie on Laurel Lake. A few drift across the open water, and most have collected in a loose raft along the downwind bank. On Laurel Creek they come down with the current and catch at the slow edges.

On a frosty November morning a clear rim of ice, about a stride wide, follows the bank of the pond. By early afternoon it is gone. At the end of the month the ice reaches out tens of metres, with leaves locked in it. The middle of Columbia Lake is still open. The creek does not freeze.

In a good version the water agrees with the wind on the grass, flags and trees, calm water is truly flat, and small waves become a sheen with distance.

A bad version has any of these faults. The same ripples run at every wind speed. Waves run against the wind or slide sideways. A reflection wobbles in still air. A tiled pattern shows. Rings appear on ice or under a bridge. Leaves glide up onto the grass. Ice appears as a white sheet from one frame to the next.

There is no player action, meter or prompt. The player affects the surface only through the existing swimming wake, leaves pushed aside and thin ice opened.

## Behaviour and numbers

Write S(u) for u²(3 − 2u) with u clamped to 0 to 1, as the wind-field spec does. Positions are metres east x and south z.

### Which bodies

The item claims the `look` field of every `ready` outdoor body from water-bodies-system with `claim(id, 'water-surface-weather', ['look'])`. It then draws that body's surface with one shared shader. Pools that a building registers indoors are not claimed. Pending and failed bodies keep the painted water in `src/graphics.ts`, which has no wind response.

### Local wind

All wind comes from `ctx.get('wind-field')`. The item never invents a calm, a gust or a direction. Use two speeds at each water point.

- **Mean speed Ū** is the length of the field's mean vector, times the shelter gain at that point, times the bank factor, times the slow variation.
- **Gusted speed U** is Ū plus the gust excess, times the patch factor M. The excess is the field's gust G times its headroom, with the same gain and bank factor. Cap U at 25 m/s.
- **Shelter gain** is the field's own (1 − 0.7H)(1 + 0.25C), from 0.3 to 1.25. Sample it at the water surface.
- **Bank factor** is 0.6 for a creek under 8 m of wet width and 1 for everything else. This is chosen, because the wind field knows buildings but not banks.
- **Slow variation** is 1 + 0.15·(2N − 1), where N is smooth value noise from 0 to 1 on 60 m cells fixed to the ground. It is chosen.
- **Patch factor M** breaks a gust into cat's-paws. It is S((N₂ − 0.25) / 0.45), where N₂ is value noise with cells 40 m along the wind and 24 m across it, plus a second octave at one third of the size and 0.35 of the weight, renormalised to 0 to 1. The noise pattern moves with the wind direction at 10 m/s, which is the field's band speed, so a patch keeps its outline as it travels. M is 0 at N₂ ≤ 0.25 and 1 at N₂ ≥ 0.70. The sizes are chosen, because the field's front is an endless straight line.

M can only remove part of a gust. Apart from the ±15 percent slow variation, no point exceeds the speed that the wind field reports there.

The wind field's envelope is used unchanged: rise S(t/0.5) and release 1 − S((t − 0.5)/1.7). Ripples follow U with no added lag. Chop follows Ū, eased with a time constant of 8 s, because waves half a metre long cannot grow in half a second.

### Fetch

Fetch F is the distance the wind has crossed over water. For lakes and ponds cast five rays upwind from the point at −30, −15, 0, 15 and 30 degrees to the nearest shore or island. Take their mean weighted by cos² of the offset. For creeks use min(10, w / |sin a|) m, where w is the wet width and a is the angle between wind and flow. When |sin a| is below w / 10, use 10 m.

On today's outlines, over a 5 m grid and 16 wind directions, the largest value in Columbia Lake is 344.4 m, at (−1005, −590) for wind blowing towards direction 13 (east 0.38, south −0.92). It is 292.5 m for wind blowing east, at (−950, −490), and 310.2 m for wind blowing south, at (−1155, −160).

### Slope of the surface

The total mean square slope of the wind waves is

`s² = S((U − 0.5) / 1.5) × (0.003 + 0.00512 U) × (1 − e^(−F/3))`

The first factor is chosen: exactly flat water up to 0.5 m/s, visible ripples near 1 m/s and the full law from 2 m/s. The last factor is chosen and gives the smooth strip along a windward bank: 0 at the bank, 0.63 at 3 m and 0.96 at 10 m.

| U, m/s | s² at F = 225.7 m | Root mean square slope | What it looks like |
|---|---|---|---|
| 0 to 0.5 | 0 | 0 | mirror |
| 1 | 0.00211 | 0.046 | scales, reflection trembling |
| 2 | 0.01324 | 0.115 | rippled, trees still readable as dark bands |
| 5 | 0.02860 | 0.169 | textured blue, no image |
| 9.7222 | 0.05278 | 0.230 | dark cat's-paw at full crest |
| 25 | 0.13100 | 0.362 | storm |

### Chop

Work out the height H, period T and length L from Ū and F, with g = 9.81 m/s²:

- H = min(0.0016·√(gF/Ū²), 0.2433) · Ū²/g.
- T = 0.286·(gF/Ū²)^⅓ · Ū/g (chosen, see References).
- L = gT²/2π.
- The chop share of the slope is V = min((πH/2L)², 0.6·s²(Ū)) · S((L − 0.30)/0.20). The first term is the slope variance of a wave with an rms height of H/4. The 0.6 limit is chosen so that ripples always remain. Below 0.30 m the waves count as ripples.
- When Ū or F is 0, set H, T, L and V to 0 without evaluating the formulas.

The ripple share is s²(U) − V. It is always at least 0.4·s²(Ū), because U is never below Ū.

| Ū, m/s | F, m | H, m | T, s | L, m | V |
|---|---|---|---|---|---|
| 2.5 | 225.7 | 0.019 | 0.52 | 0.42 | 0.00323 |
| 5 | 225.7 | 0.038 | 0.65 | 0.66 | 0.00836 |
| 10 | 225.7 | 0.077 | 0.82 | 1.05 | 0.01327 |
| 12 | 292.5 | 0.105 | 0.95 | 1.40 | 0.01375 |
| 25 | 310 | 0.225 | 1.24 | 2.38 | 0.02200 |

Waves are drawn as slopes only. The mesh stays flat, and `waterAt().surface` does not change, so wading, swimming, floating objects and the shoreline behave as water-bodies-system defines them. The largest possible wave (25 m/s over 344.4 m) has H = 0.237 m and its crest 0.12 m above that level, inside the 0.15 m damp band.

### Wave tiles

Draw the waves from three repeating slope tiles, rendered on the GPU once per frame.

| Tile | Size | Texels | Wavelengths |
|---|---|---|---|
| Ripple | 2 m | 256 × 256 | 0.04 to 0.30 m |
| Short chop | 8 m | 256 × 256 | 0.30 to 1.0 m |
| Long chop | 32 m | 256 × 256 | 1.0 to 4.0 m |

Each tile is the sum of 48 sine waves: 16 directions 22.5° apart and three wavelengths per direction, spread evenly in the logarithm of wavelength. Round every wave vector to the tile's grid so that the tile repeats. Phases come from `random(713)` in `src/geo.ts`.

Each wave keeps its own fixed length, direction and frequency, ω = √(gk + 7.3 × 10⁻⁵·k³), with k in radians per metre. A 0.10 m ripple travels at 0.40 m/s, a 0.5 m wave at 0.88 m/s and a 1.5 m wave at 1.53 m/s. Wind changes only the weights, so no pattern slides or stretches when it turns. A wave's weight is cos² of its angle to the eased mean direction, and 0 beyond 90°.

Normalise each tile to a mean square slope of 1. In the water shader multiply the ripple tile by √(ripple share). Split V between the chop tiles with b = S((L − 0.7)/0.8), so the short tile takes 1 − b and the long tile takes b. Read each tile twice, at scale 1 and at 1/1.31 with an offset of (0.37, 0.71) of a tile, each times √½. The second reading hides the repeat.

Store slope x, slope z and slope x² + slope z² in each tile, and build mipmaps. At any distance the lost detail is σᵤ² = mean of squares − square of mean. Feed σᵤ² into the reflection as roughness.

When wind waves cover a moving creek, keep the water-bodies normal pattern that travels with the current, multiplied by S(speed/0.05). At zero current it is exactly flat.

### Streaks

At Ū from 3 to 5 m/s, and with F from 40 to 100 m, faint smooth lines appear along the wind. Multiply the ripple share by 1 − 0.35·a·c. Here a = S((Ū − 3)/2)·S((F − 40)/60). The stripe c is S of a sine across the wind with a 7 m spacing, bent by up to 2 m of value noise on 30 m cells. The spacing is chosen between the published 5 and 10 m and is constant. Creeks never reach 40 m of fetch and have none.

### Whitecaps

The covered share is W = min(0.014, 3.84 × 10⁻⁶·Ū^3.41) · S((Ū − 7)/3) · S((L − 0.8)/1.0). The two extra factors are chosen, because the source law is for the open sea.

| Ū, m/s | F, m | W |
|---|---|---|
| 5 | 225.7 | 0 |
| 10 | 225.7 | 0.0015 |
| 12 | 292.5 | 0.0092 |
| 25 | 310 | 0.0140 |

Draw them inside the water shader. Divide the ground plane into 2.5 m cells that drift downwind at 1.5 m/s. In each period of 1.2 s a cell fires with probability W/0.01413. A cap is a broken ellipse, 0.9 m across the wind and 0.25 m along it, which rises for 0.2 s and fades for 1.0 s. Its area is 0.177 m². A mean visible strength of one half gives 0.177 × 0.5 / 6.25 = 0.01413 at probability 1, so the probability never exceeds 0.991. Its colour is linear (0.71, 0.84, 0.85) times daylight, as in the present swimming foam.

### Reflection and colour

Use one reflection law on all claimed water. Let c be the cosine of the angle between the view and vertical, and let σ be √(σᵤ²/2), the rms slope along the view that the pixel cannot resolve. The share of reflected light is

`R = 0.02 + 0.98 · (1 − c)^(5·e^(−2.69σ)) / (1 + 22.7·σ^1.5)`

This fit for rough water comes from general knowledge and is marked chosen. At σ = 0 it is the ordinary mirror law. Seen from 8 degrees above the water (c = 0.14), with every wave unresolved, R is:

- 0.481 on a mirror;
- 0.313 at 5 m/s;
- 0.262 at the crest of a gust from 5 m/s;
- 0.190 at 25 m/s.

A gust therefore dims the reflected sky by 16 percent, which makes a cat's-paw dark. R never exceeds 1.

- Turn the reflected ray upwards by σ·(1 − c) radians, because tilted faces reflect higher sky.
- Blur the reflection with five samples across ±σ in elevation, weighted 1, 4, 6, 4 and 1.
- The colour under the reflection stays as water-bodies-system defines it: its deep colours and its opacity 1 − e^(−κd). Silver Lake keeps its two body colours from `src/park-water.ts`.
- The sun and moon glints keep today's exponents of 705 and 487 on a mirror. On rough water widen the highlight to a slope variance of 0.00035 + σᵤ² and multiply its peak by √(0.00035 / (0.00035 + σᵤ²)).
### Mirror

The sharp picture of the far shore comes from a planar reflection, as Silver Lake has today: 512 × 288 pixels, redrawn when the camera moves and at least every 66 ms.

- Silver Lake keeps its own reflector and rules.
- One shared reflector serves the other lakes and ponds. In each frame give it to the nearest ready lake or pond that has at least 1,500 m² of water and passes the `silverView` test. Generalise that test to take an outline, a level and the outline's bounds, because today its bounding box is fixed to Silver Lake. Never draw two planar water reflections in one frame. The glass mirrors `courtMirror` and `atriumMirror` in `src/eng-court.ts` are separate and may draw as well. When both qualify, the nearer body wins, and it keeps the reflector until another body is at least 10 m nearer.
- The shared reflector rests while the mean of s² over its body is above 0.045, because no image can be read then. With no shelter, wind blowing east reaches that at about 8.4 m/s on Columbia Lake and 8.6 m/s on Laurel Lake. It starts again below 0.040. Fade over 0.26 s, as the present code does.
- Keep the present limits: it fades out from 35 to 72 m above the water, turns off when the average frame time passes 55 ms and turns on again below 27 ms.
- Shift the planar image by the resolved slope: 0.436 of the image height per unit of slope along the view and 0.091 of the width across it. These are today's 0.024 and 0.005 divided by today's amplitude of 0.055. In a calm the shift is exactly 0.
- Phones (as today) and creeks (which slope) use the environment probe and have no planar image.

**Dawn.** From June to August the wind field holds simulated or offline air at 0 from 06:00 to 07:00, with ramps in the hour on either side. The lakes are mirrors then. In other months, and with a reported wind, a mirror appears whenever the local speed is 0.5 m/s or less.
### Rain rings

After claiming a body's look, call `rainRings(p, time)` from rain-rendering in the water shader and add its slope to the wave slope. That function owns the ring size (up to 0.30 m), life (1.30 s), density, drizzle factor, gain and distance fade. Rain-rendering then removes its own patch from that body, so exactly one shader draws rings.

- Add (0.024·q·g)² to σᵤ², using rain-rendering's shared q and gain. At the manual Rain rate q is 0.7566, so the term is 0.00033.
- Multiply both by crown transmission, by 0 under solid cover such as a bridge deck, and by 1 − i on ice, where i is the ice mask below.
- Snow, hail and ice pellets make no rings here, because rain-rendering reports none for them.

### Floating leaves

**How many.** Take every deciduous tree within 12 m of a body's edge, at distance d and with height h, both in metres. Its share is 200 · (h/12) · (1 − d/12) · R₁₀. R₁₀ is the leaf release over the last 10 days, from `between(key, from, through).leaf` of seasonal-phenology, clamped to 0 to 1. Both ends are instants in milliseconds. `from` is the same local time 10 calendar days earlier, found with the game clock's `resolve`, because 240 hours would give 0.2766 and not 0.2778 across the November clock change. Round the sum for the body and cap it at 2,000. The 200 and the 10 days afloat are chosen.

The sum of (h/12)(1 − d/12) over today's 445 deciduous tree and water pairs is 196.22. It is 42.035 for Clair Lake, 28.849 for Columbia Lake, 21.136 for Laurel Lake and 15.935 for Silver Lake.

In 2026 the autumn offset is +1 day, so the generic leaf fall runs from 16 October to 21 November.

| Date in 2026, 13:00 | R₁₀ | Leaves on Laurel Lake |
|---|---|---|
| 6 October | 0 | 0 |
| 20 October | 0.1123 | 475 |
| 5 November | 0.2778 | 1,174 |
| 29 November | 0.0544 | 230 |
| 5 December | 0 | 0 |

The largest campus case is Clair Lake at 200 × 42.035 × 0.2778 = 2,335, which the cap reduces to 2,000.

**Where.** Each leaf has a fixed seed made from the body, the tree and its index. It lands within 6 m of the point on the water nearest its tree. In a snapshot 30 percent of the leaves are on open water and 70 percent lie in rafts (chosen).

- A raft leaf lies where the line from its landing point along the drift direction meets the shore. It is set back from the edge by 1.5·r² m, with r a uniform random number, so rafts are densest at the bank.
- An open leaf lies at a uniform random fraction of the same line. Where streaks are active, move it halfway to the nearest smooth line.
- In a creek, follow `flowLine` downstream for up to 200 m. A raft leaf stops at the first bank point where the speed is under 0.05 m/s, and if there is none it is treated as open.

**How they move.** A floating leaf moves at the body's flow plus 2 percent of the local U, which is the water-bodies rule for floating things. That is 0.05 m/s in a 2.5 m/s wind and 0.10 m/s at 5 m/s. It turns by up to 20 degrees per second in proportion to that speed over 0.10 m/s, and it tilts with the chop slope. In still water and still air it does not move at all.

- On reaching a shore an open leaf joins the raft. The oldest raft leaf of that body then sinks, fading over 4 s, and a new leaf lands on the open water, fading in over 0.5 s. The count therefore stays constant.
- When the mean direction has turned by more than 45 degrees for 60 s, raft leaves let go at random over the next 120 s and drift to the new lee shore.
- A leaf never leaves the water. If a step would cross the outline, it stops at the last wet point.
- A swimmer, wader or duck within 0.8 m pushes leaves outward at up to 0.5 m/s, falling to 0 at 0.8 m. A `splash` event pushes leaves within twice its radius.
**Drawing range.** Draw leaves as objects up to 60 m from the camera, with at most 3,000 in one view, nearest first. From 50 to 60 m cross-fade each leaf into a coverage tint. The tint is computed on a 1 m grid from the same leaf positions.

### Ice skins

Ice here is a look. Thickness, strength and walking belong to water-bodies-system.

**Thickness shown.** Let h be the still-water thickness in cm.

- Take `waterAt(...).ice` for the date. Between 00:00 and 06:00 local time blend linearly from yesterday's value to today's, so ice grows overnight and never jumps at midnight. Yesterday's value comes from the published water-bodies formula, run over `anchors(date)` from 1 October. When another item owns `ice` or the lab sets it, use its value directly.
- A frosty night adds a rim before the lakes begin to freeze. Sum the temperature curve in hourly steps, each read at its middle, from the last 15:00 station time (fixed UTC−5): N grows by each degree-hour below 0 °C, shrinks by three times each degree-hour above it, and never falls below 0. The rim is n = min(0.6, 0.06·N) · (1 − S((Ū − 3)/3)) cm. The cap, rate and wind limit are chosen. A script over the 2026 curve gave 0 at 15:00 on every day before 29 November, so the daily reset never removes visible ice then.
- Use the larger of the two.

**Where.** Ice reaches a distance of 4h² m from the shore. At a point d metres from the shore, use d′ = d·(0.6 + 0.4N₃), with N₃ value noise on 8 m cells. The local thickness is t = max(0, h − √d′/2) cm and the ice mask is i = S(t/0.15). At t = 0 the mask is 0.

Water moving at 0.30 m/s or more has no ice. From 0.05 to 0.30 m/s multiply h by 0.23, which is the ratio of the two water-bodies coefficients, 0.46/2.0. The night rim needs water slower than 0.05 m/s.

| Date in 2026 | h, cm | Reach, m | Laurel Lake (30.3 m to the middle) | Columbia Lake (90.7 m, counting its island as shore) |
|---|---|---|---|---|
| 13 November, 08:00 | 0.60 | 1.4 | rim | rim |
| 13 November, 13:00 | 0 | 0 | open | open |
| 29 November, noon | 2.771 | 30.7 | closed | wide margin |
| 30 November, noon | 4.010 | 64.3 | closed | ragged open middle |
| 6 December, noon | 4.078 | 66.5 | closed | ragged open middle |
| 7 December, noon | 5.484 | 120.3 | closed | closed |

**Look.** Ice up to 1 cm is clear and dark. Its opacity over the water is 0.15 + 0.65·S((t − 1)/11), so it is 0.15 when thin and 0.80 at 12 cm, where water-bodies calls it pale and still. Its colour is linear (0.62, 0.70, 0.73). Its own roughness is a slope variance of 0.0009 when thin, rising to 0.0064 at 12 cm with the same S. A needle pattern with slopes up to 0.02 marks the first centimetre. White crack lines 1 to 3 cm wide fade in from 4 to 6 cm on 6 m cells. Multiply wave slopes, whitecaps, streaks, rings and the swimming wake by 1 − i.

**Bodies and leaves.** Leaves inside ice of i above 0.5 stop where they are and stay until it melts. A person, animal or floating object that moves through ice under 12 cm opens it: add a disc of 0.6 m radius every 0.5 m along its path. The disc clears in 0.3 s and closes again over 600 game seconds. Keep the 64 newest discs. The ice gives no push, slowing or damage. The `holes` of falling-through-ice are always open.

## States and edge cases

- **Body states.** On `bodyReady`, claim the look and draw. If the claim is refused, leave that body alone, list the holder in the trace and try again at the next `bodyReady` or game hour. On unload, release the claim, buffers and leaves.
- **Wind starts, stops or turns.** Ripples follow at once, and chop eases over 8 s. After a jump in game time of more than 30 s, fast travel, a reload or a `snap()`, all eased values take their targets immediately.
- **Reported wind of exactly 0.** The water is a mirror in every month.
- **Weather change.** Rings fade with rain-rendering's gain, although wet paving remains.
- **Warm rain on a skin.** Rings appear on the open part only.
- **Season jump.** Leaves and ice are rebuilt for the new date in one step.
- **Reload.** Nothing is saved. Counts, rafts and ice return the same for the same date and wind. Drifting leaves and opened ice return to the snapshot, which is accepted.
- **Pause.** Waves, leaves and discs use game elapsed time and stop. Redrawing the same time gives the same picture.
- **Chosen time of day.** When the player picks a time in the weather panel, the game clock stops there, but elapsed time runs on. Waves and leaves keep moving. Gusts stay where they are, on the water as on the grass, because the wind field reads the clock.
- **Second camera.** The planar image is drawn only for the main game camera, as today. The capture harness moves that same camera to each fixed view, so its pictures do show the planar image. Any other camera sees the probe.
- **Probe pass.** `render()` in `src/main.ts` hides Silver Lake while the cube probe is drawn. Hide all claimed water and floating leaves there too, so water never reflects itself.
- **Indoors.** Windows and open doors show the outdoor water unchanged.
- **Bridges and covered water.** Today both campus creek bridges are uncut ground with no drawn water, and no mapped building covers water. Once `footbridges` cuts a strip, wind and leaves pass under the deck and rain does not. No planar image is needed there.
- **Camera under water.** Waterline-camera and surface-swimming decide that view.
- **Level changes.** When `levelChanged` moves a shore by more than 0.5 m, recompute shore distance and fetch for that body. Raft leaves move with the new edge at the next update.
- **Shelter changes.** A damaged or replaced building makes the wind field publish a new revision. Refill the affected gains.
- **Late work.** Every shelter, fetch or leaf job carries the body, its revision, the wind sector and a generation number. Drop a result when any of them is old. On stop, abort through `ctx.signal`.
- **Partial failure.** The feature host does not isolate parts. An error that leaves `setup` stops every feature and the map, and one that leaves `update` stops this item and everything that requires it. So the parts `surface`, `planar`, `caps`, `rings`, `leaves` and `ice` each catch their own setup, update and draw errors, and shader errors through `renderer.debug.onShaderError`. If one fails, dispose what it made, report it once and keep the others. If `surface` fails, release every claim, so water-bodies draws its own look and rain-rendering puts back its rings, and restore the present Silver Lake material. If `rings` fails, keep the roughness term. If `planar` fails, use the probe.
- **No float render targets.** If the GPU cannot render to half-float, compute the three tiles once on the CPU at time 0 and scroll two copies of each downwind at that tile's middle wave speed. Report this in the trace.
- **Lost graphics context.** Release the tiles and reflector, then rebuild on restore from time, date and seed.
- **Restart.** A second start gives the same picture and the same counts of listeners, buffers and materials as the first.

## Interfaces

The code goes in `src/things/water-surface-weather/`, with `thing.ts` as the entry. Its `requires` list is `water-bodies-system`, `rain-rendering`, `wind-field`, `environment-state`, `game-clock`, `seasonal-phenology` and `temperature-and-comfort`. The first two are specified and have no code yet, so they must land first: water-bodies-system through its milestone 2 for milestone 1 here, and rain-rendering through its milestone 4 for milestone 4 here. An unknown id stops every feature at startup, so add `rain-rendering` to the list only in milestone 4. Until then the new Silver Lake shader keeps whatever ring code rain-rendering has put in it.

### What it provides

| Name | Contract | For |
|---|---|---|
| `surface(x, z, out?)` | `{meanSpeed, speed, fetch, slope, height, period, length, direction, foam, ice, rain, revision}`: speeds in m/s, `slope` as total mean square slope, `height` and `length` in m, `ice` as the mask 0 to 1; `undefined` off claimed water | all neighbours |
| `chop(x, z, time)` | vertical offset of at most H/2 and a slope, for bobbing only; it does not move the water level | small-watercraft, ducks-and-waterfowl, shorelines-and-docks |
| `lap(x, z)` | H at the nearest shore, times 1 − i | ambience-parks-and-water, weather-audio |
| `floatLeaf({x, z, kind})` | adds one leaf that landed on water; replaces the oldest drifting one at the cap; returns false off water | wind-blown-debris, fallen-leaves |
| `leafSource(owner, fn)` | replaces the count rule with `fn(bodyId, instant)`; one owner at a time; returns a release function | fallen-leaves |
| `iceLook(owner, bodyId, draw)` | hands the ice layer of a body to another item; returns a release function | lake-and-pond-ice |
| `shore` attribute | distance to the shore in metres on the water mesh | shorelines-and-docks, water-spray-and-splash-effects |

### Who decides

- **lake-and-pond-ice.** The water-bodies spec lets both that item and this one claim `look`, and refuses a second claim. This item keeps `look`. Lake-and-pond-ice claims `ice` for thickness and calls `iceLook` for appearance. While it holds `iceLook`, its mask replaces i, its drawing replaces the ice look here, and this item draws only the open water. Until then the rules above apply.
- **rain-rendering** decides the shape, number and strength of rings. This item decides where water is open enough to show them.
- **wind-field** decides speed and direction.
- **fallen-leaves** decides leaves on land and, through `leafSource`, how many reach water. This item moves and draws them once afloat.
- **surface-swimming** owns strokes and wakes. Keep `userData.swim` on Silver Lake, and add the wake slope to the wave slope in the shared shader.
- **puddles-and-pooling** owns water on pavement.

### What it uses

- **water-bodies-system:** `waterAt`, `bodies`, `shore`, `flowLine`, `claim`, and the events `bodyReady`, `levelChanged`, `iceChanged`, `splash`, `waterEntered` and `waterLeft`. It also needs the claimed water's meshes. That spec promises `look` but names no way to reach a mesh, and one mesh can hold several bodies, because it batches them by look and tile group. Milestone 1 here therefore adds `dress(owner, fn)` there. It calls `fn({mesh, bodyIds})` for each batch whose bodies all have that owner's look, when the batch is built or rebuilt, and runs the returned cleanup before the batch is dropped. Bodies with different look owners never share a batch.
- **wind-field:** `placement()` for the mean, headroom, gust and gain, and `subscribe`. The gust has to be exact at every pixel, so add one read-only field, `bands`, to the object that `placement()` returns. It lists, for each of the one or two active bearings, the direction, its weight, the camera's retarded time and the onset and amplitude of 24 consecutive 12 s cycles. When a forced pulse is active it lists the pulse. When the frame is `steady` it is empty, because `placement()` may then return an older cached frame. A pinned environment wind also gives a steady frame with a gain of 1 everywhere, so it has no gusts or shelter. The far plane is 1,250 m, so ±125 s of retarded time needs at most 22 cycles. The shader evaluates the same envelope. Factor the draw out of `band()` in `src/things/wind-field/field.ts` without changing any value. All present wind tests must pass unedited.
- **rain-rendering:** `rainRings`, its uniforms, `probe` and `current()`.
- **game-clock:** `now`, `at` and `resolve`.
- **seasonal-phenology:** `identify`, `between`, `at` and `subscribe`.
- **temperature-and-comfort:** `anchors(date)` and `curve(instant)`, both on its service today. Read them directly: the environment's own temperature follows the chosen sky when that is manual.

### Existing code

| Today | After this item |
|---|---|
| `silverMirror` in `src/park-water.ts`, called at `src/main.ts` line 202 | still works alone, because the lake tests call it without features. It keeps its name, arguments, level, reflector, every uniform (including `surfaceNoise`, which the tests dispose), the `receiver(..., 'water')` night lighting, `userData.swim`, `userData.reflections`, spillway pool, light lens and haze. While `surface` runs, the feature swaps in a shader whose shared wave code replaces `ripples()` and the amplitude |
| Silver Lake's outline-only geometry | built as today, then swapped by the feature for the body's 4 m grid and 1 m shore ring, so shore distance can be interpolated. The spillway pool keeps its outline vertices, because `tests/park-spillway.test.mjs` requires exactly that count |
| `lake(gfx, silver)` at `src/main.ts` line 203 | receives an undrawn probe mesh with the old outline geometry and its own `ShaderMaterial` with a `clock` uniform and `defines`, which `lake` writes. Call it once there and not in `setup`, because wind readers cannot be removed; its receipts, drift and 0.055 to 0.0742 `dry` value stay exactly as `tests/wind-field.test.mjs` and the wind spec check them, but `dry` no longer drives the picture |
| `silverView` and `silverPlanarWeight` | keep their signatures and call the general versions with Silver Lake's outline and level |
| `tests/park-spillway.test.mjs`, `tools/park-lake.mjs`, `tools/things/sky-and-atmosphere/water.mjs`, `tools/things/world-streaming/check.mjs` and `scale.mjs` | unchanged; they read names and uniforms that are kept |
| the `walk` object and the probe pass in `src/main.ts` | gain a `waterWeatherQA` getter beside `windQA`, and hide claimed water and leaves as they hide `silver` |
| painted water in `src/graphics.ts` | unchanged, for pending and failed bodies |

The 0.055 floor in today's shader keeps Silver Lake from ever being a true mirror. The new wave code must not have it.

### Test controls

None of these exists today. Milestone 1 delivers `walk.waterWeatherQA` on local `?qa` pages and, on harness pages, `registerCapture('water-surface-weather', adapter)` with `prepare`, `ready`, `observe` and `dispose`. The harness prepares adapters in alphabetical order, so this one runs before `wind-field`. Its `ready('settled')` must therefore call `snap()`, and a case lists `wind-field/published` before `water-surface-weather/settled` in `wait`.

- `wind(fixture)` sets the wind during a run. Milestone 1 also adds `prepare` to `walk.windQA`, because today only the capture adapter can reach it.
- `stepTo(ms)` takes an absolute instant. In steps of at most 1/60 s it calls `walk.windQA.stepTo`, then advances this item's elapsed time, waves, leaves and planar fade. `windQA.stepTo` alone moves only the clock and the wind's own readers. The harness's ticks move elapsed time but not the instant, because its chosen minute stops the clock.
- `snap()` writes every settled value itself, sets the planar fade to its target and redraws the planar image. No feature update runs while the game is frozen, and the fade grows only from one drawn frame to the next.
- `state(x, z)` returns everything in `surface`, plus the chop share `V`, the reflectance at a given c, shore distance, ice reach and, from milestone 4, the ring slope, read back from a one-pixel float target drawn with the same shader code.
- `view(name)` shows `slope`, `speed`, `reflectance`, `ice` or `none` as flat colour.
- `enabled(part, on)`, `fail(part)`, `ready(bodyIds)`, `reset()` and `counters()` cover the parts, resources, planar updates and triangles.
- `patches(false)` sets M to 1 and the slow variation to 1.
- `foam(share)` is added in milestone 3 and forces W, or releases it with `null`. `cover({x, z, size})` is added in milestone 4 and marks a square as under a solid deck for this item's rings.
- `leaves({body, count})` and `leafTrace(index)` are added in milestone 5. `skin({body, cm})` is added in milestone 6 and sets h directly.
- `detail('normal' | 'supersampled')` takes 16 samples per pixel and draws leaves as objects at every distance.

Rain is forced through `walk.rainQA.force`, which rain-rendering delivers. It changes only that item's input, so select the Rain sky first.

## Coverage

- **Campus:** all 54 mapped water areas (202,611 m²) and 27 stream lines (6,463 m) that water-bodies-system makes ready.
- **Waterloo and Kitchener:** the 318 creek lines, 187 water polygons and 83 stormwater facilities of Waterloo, and the 466 creek reaches, 169 facilities and 125 other features of Kitchener. Each uses the same rules from the moment its body becomes ready. Until its terrain exists it stays pending and painted, which is listed and not a failure.
- **Placement data:** outlines and ribbons from water-bodies-system, trees from the `trees` rows of `campus.json`, and city trees when city-tree-inventory has code. Tree type 2 is evergreen and drops no leaves here.
- **Leaf trees:** 445 deciduous pairs on campus, among them 72 at Columbia Lake, 70 at Clair Lake, 40 at Laurel Lake, 39 at Silver Lake and 21 at Strauss Lake.
- **Variants:** a leaf is maple-shaped 40 percent of the time, oval 35 percent, lobed oak 15 percent and narrow willow 10 percent (chosen). Its colour is yellow 35 percent, brown 30, orange 20 and red 15 (chosen). After 5 days afloat every leaf is brown.

## Art direction

**Silhouette.** Ripples are fine and slightly irregular, never parallel corduroy. A cat's-paw has a soft, torn front and a longer tail. Whitecaps are small broken flecks, never lines of surf. Ice has a wandering edge.

**Material.** Use the water-bodies mesh and one shared material. Linear leaf colours are yellow (0.42, 0.26, 0.03), orange (0.38, 0.13, 0.02), red (0.24, 0.03, 0.02) and brown (0.13, 0.07, 0.03). A wet leaf has a roughness of 0.35. No text or markings are used.

**Leaves.** Each leaf is a curled card of 4 triangles, 0.07 to 0.14 m long. Eight shapes, two of each kind, sit on one 512 × 512 atlas in a 4 × 2 grid of 128 × 256 cells, which fills the sheet exactly. Paint them in `tools/things/water-surface-weather/` and export to `public/assets/things/water-surface-weather/`.

**Ice texture.** One 512 × 512 normal map holds needles in the left half and cracks in the right half.

**Detail with distance.** The mesh and tiles are the same at every distance. Mipmaps and the leaf cross-fade do the rest, and nothing pops.

**Budget, worst case in one view:**

| Resource | Amount |
|---|---|
| Triangles added | 3,000 leaves × 4 = 12,000, plus 3 tile passes × 2 = 12,006 |
| Draw calls added | 3 tile passes, 1 coverage pass and 1 leaf draw = 5; the water draws themselves belong to water-bodies-system |
| Three wave tiles, RGBA16F with mipmaps | 3 × 256 × 256 × 8 × 4/3 = 2,097,152 bytes |
| Leaf atlas (BC7 or ASTC 4×4) and ice map (BC5 or ASTC 4×4), with mipmaps | 2 × 512 × 512 × 4/3 = 699,051 bytes |
| Shared reflector, RGBA16F as three r180's `Reflector` makes it, with an assumed 32-bit depth | 512 × 288 × 12 = 1,769,472 bytes |
| Vertex data: gain, root of fetch, root of shore distance and open sky, four half-floats | 40,000 vertices × 8 = 320,000 bytes |
| Leaf instances | 3,000 × 48 = 144,000 bytes |
| Leaf coverage tint, 128 × 128 R8 around the camera | 16,384 bytes |
| **Total** | 5,046,059 bytes, or 4.81 MiB; the chosen limit is 5 MiB |

The 40,000 vertices follow from the water-bodies limit of 80,000 triangles, which on a grid is about two triangles per vertex. The planar pass is limited separately in check 24.

Fill shelter and fetch at up to 1,000 vertices per frame, nearest first, and only when the mean direction has turned by more than 5.6 degrees, a body loads or the wind geometry changes. A full refill of 40,000 vertices takes 40 frames. The 1,000 is chosen and not timed: time one batch at Columbia Lake first, and lower it if it takes over 0.5 ms. The tile passes and leaf updates are not timed either. Blend from old to new values over 2 s.

**Reference.** Render beside the present Silver Lake in clear light, and put the campus bench of art-reference-set on the bank for scale. Until that set is approved, use the existing `campus-bench.glb`, labelled provisional.

## Milestones

```json
[
  {"title":"Water that answers the wind","goal":"Claim the look of every ready body and draw ripples and chop from the shared wind, shelter and fetch, with flat water in still air, on lakes, ponds, creeks and Silver Lake."},
  {"title":"Mirror and rough reflections","goal":"Reflect the far shore sharply on calm lakes, dim and blur the reflection by surface slope, and share one planar reflector between the campus lakes."},
  {"title":"Cat's-paws, streaks and whitecaps","goal":"Run the wind field's gusts over the water as dark ragged patches, add smooth lines along the wind and break small crests on long fetches in strong wind."},
  {"title":"Rain rings on open water","goal":"Take over rain rings on claimed bodies from rain-rendering, with none under decks and exactly one shader drawing them."},
  {"title":"Floating autumn leaves","goal":"Float leaves from nearby trees by date, drift them with wind and current, collect them on the lee shore and tint distant rafts to match."},
  {"title":"Ice skins from the banks","goal":"Grow a night rim and an early-winter skin from the shore by date and temperature, still the water beneath it, lock leaves in and open it where bodies pass."},
  {"title":"Every body, failures and performance","goal":"Cover every ready body on the map, recover from each failed part, match full detail at distance and hold the budget."}
]
```

## Acceptance checks

These checks were traced in code and data. None has been run.

**Shared setup.** Use Ralph, Chrome with Metal, 1440 × 900 at pixel ratio 1, the capture harness's 56° vertical field of view, seed 713, `when` `2026-10-06T13:00:00-04:00` and `sky` `Clear`. Yaw 0 faces north, π/2 faces west, and a positive pitch looks down. Positions are (east, south) in metres. Player views use the normal player camera with the player standing on the ground. Other views use a `fixed` camera that ignores the player's aim. Drive the page from a script with the harness's `prime`, `settle`, `boundary` and `draw`, as `tools/things/wind-field/check.mjs` does, because a case file cannot call test controls. Each new `when`, `sky` or `device` is a separate case. Freeze residents and traffic. Call `waterLab.calm()` so that floating objects from other items stay still, `patches(false)` unless stated, and then `snap()`. Wait for `waterWeatherQA.ready` on the named bodies and for the harness to report the view ready. Never wait for a number of frames. "Step" means `waterWeatherQA.stepTo`. "Wind E 5" means `waterWeatherQA.wind` with `base` [5, 0], which blows towards the east, and a pulse of amplitude 0. "Wind 0" means `base` [0, 0]. Call `snap()` after each change unless stated. "Rain sky" means `sky` `Rain`. The wind field's gain is 1 at every creek and lake point below. Tolerances are 2 percent of a value, unless stated.

Named poses:

- **Columbia player:** player at (−968, −509.2), yaw π/2, pitch 0.2.
- **Columbia wide:** camera at (−950, −480), y 14.6, yaw π/2, pitch 0.2.
- **Point A:** (−1000, −509.2) on Columbia Lake, 24.1 m from the shore, with a gain of 1 and an eastward fetch of 225.7 m.
- **Creek player:** player at (−196.10, 13.40), yaw 1.9029, pitch 0.31.
- **Laurel player:** player at (−140, 329) on grass, yaw π/2, pitch 0.3. The bank is 3.6 m ahead, at x = −143.6.
- **Laurel wide:** camera at (−130, 329), y 11.11, yaw π/2, pitch 0.3.
- **Quay and Quay wide:** cameras at (1087.094, −4.821, 376.925), yaw −2.774, pitch 0.10, and at y 0.179, pitch 0.25, given as east, up and south. The water starts 19 m away.
- **Lake shore:** player at (1093.018, 392.320), yaw −2.774, pitch 0.65. **Ring camera:** (1097.864, −4.267, 404.925), yaw −2.774, pitch 0.9.

1. **Milestone 1, player view.** At Columbia player set Wind E 0, 1, 2 and 5 in turn. At point A `slope` is 0, 0.00211, 0.01324 and 0.02860. The arithmetic for 5 is 1 × (0.003 + 0.0256) × (1 − e^(−75.2)) = 0.0286. The water goes from flat to scales to a full texture. With Wind E 5, 11 pictures 0.1 s apart show waves moving towards the player.
2. **Milestone 1, chop numbers.** At point A with Wind E 5, H is 0.0384 m, T 0.650 s, L 0.659 m and V 0.00836. At (−950, −490) with Wind E 12, F is 292.5 m, H 0.105 m and L 1.40 m. At (−980, −509.2) with wind [0, 5], F is 55.1 m, against 243.5 m with Wind E 5. Fetch tolerance is 3 percent.
3. **Milestone 1, wide view.** At Columbia wide use Wind E 5. The west bank is 227 m away, where 3 m of water is under one pixel, so check the smooth strip by number. At (−1174, −480) F is 3.09 m and the slope is 0.0286 × (1 − e^(−1.03)) = 0.0184. At (−1160, −480) F is 18.5 m and it is 0.0285. Allow 5 percent for interpolation. A second fixed camera at (−1160, −480), y 14.6, yaw π/2, pitch 0.6 with `view('slope')` shows the strip. In the normal wide picture no repeating grid is visible.
4. **Milestone 1, creek.** At Creek player use Wind E 5. At (−203.66, 16.01) the mean speed is 5 × 0.6 × 1 = 3.0 m/s. Fetch is 5.83 / 0.9454 = 6.17 m. The slope is 0.01836 × (1 − e^(−2.056)) = 0.0160, and there is no chop because V is 0. The pattern that moves with the current is still visible at 0.415 m/s.
5. **Milestone 1, edge case.** At Columbia player change from Wind E 5 to [0, 5] without `snap()`. Over 30 s of steps no wave crest slides sideways or stretches in a 10-pictures-per-second capture. After 24 s, which is three time constants, the eased chop value is at least 95 percent of the way to its new one. Then set Wind 0 and `snap()`: every wind slope is exactly 0. `tests/wind-field.test.mjs`, `tests/park-lake.test.mjs` and `tests/park-spillway.test.mjs` pass unedited.
6. **Milestone 2, player view at dawn.** At Columbia player set `when` to `2026-07-15T06:30:00-04:00` and use the wind fixture with `source` `offline` and no base. Mean speed, slope and planar shift are exactly 0. The far trees and buildings appear upside down in the water. For five clear tree tops, chosen from the picture, the reflected top lies within 3 pixels of where the harness projects the same point mirrored in the plane y = 2.57.
7. **Milestone 2, wide view.** At Quay wide set Wind 0, then Wind E 5. In a calm, the reflection of the far bank is sharp. At 5 m/s only broad dark and light bands remain. The reported reflectance at c = 0.14 with all waves unresolved is 0.481 and then 0.313, each within 0.005. `counters()` shows at most one planar body in every frame.
8. **Milestone 2, edge case.** At Columbia player set `when` to `2026-07-15T08:30:00-04:00` with `source` `offline`. The mean is 2.5 m/s towards the east and the slope at A is 0.0158, so the mirror is gone. Then hold Wind E 10, where the lake's mean s² is 0.0533, above 0.045: over 2 s of steps with a picture at each, the shared reflector stops updating and the probe takes over with no visible jump. Return to Wind E 2: updates resume. Repeat Wind 0 in a `phone` case: no planar reflector exists and the water is still flat.
9. **Milestone 3, player view and timing.** At Columbia player use `base` [5, 0] and a pulse with origin (−1000, −509.2), amplitude 1 and `startMs` equal to the case's instant in epoch milliseconds. Step to 0, 250, 500, 1,350 and 2,200 ms after it. At A the speed is 5, 7.3611, 9.7222, 7.3611 and 5 m/s. The crest is 5 + 17 × 5/18 = 9.7222. The slope at 500 ms is 0.0528. The reflectance at c = 0.14 falls from 0.313 to 0.262. At (−980, −509.2) the crest comes 20 / 10 = 2.0 s later, at 2,500 ms.
10. **Milestone 3, wide view.** At Columbia wide use the same pulse with origin (−1200, −480) and `patches(true)`. Step through 20 s with 10 pictures a second. Dark patches with ragged outlines move from west to east at 10 ± 0.5 m/s and keep their outlines. They are separate patches, not one straight bar. In `view('speed')` no pixel exceeds 5 × 1.15 + 4.7222 = 10.47 m/s, because the slow variation applies to the mean only.
11. **Milestone 3, edge case.** With Wind E 12, foam at (−950, −490) is 0.0092 ± 0.0005. Count firing cells through `counters()` over 60 s of steps in a 20 × 20 m square with `foam(0.0092)`: the mean firing share is 0.0092/0.01413 = 0.65 ± 0.03. With Wind E 5 no cap fires anywhere. With Wind 0 and a forced pulse of amplitude 1, the water stays flat.
12. **Milestone 4, player view.** At Lake shore, with the Rain sky, set Wind 0 and `rainQA.force` with kind rain, 3.6792175 mm/h and gain 1, then `rainQA.snap()`. Rings cover the near water, and the ring camera shows them closely. They fade out 5.6 to 8.0 m from a 3 m high eye, so none is expected from Quay. At 20 points within 3 m of the ring camera's aim, `state().ringSlope` equals `rainRings` drawn alone into the same one-pixel target within 0.001. The rain part of the unresolved variance is (0.024 × 0.7566)² = 0.00033. The counters report one ring owner for the body, this item.
13. **Milestone 4, wide view.** At Quay wide the same shower reads as a dull sheen with no grid, band or flicker over 2 s of pictures 0.1 s apart. At the ring camera disable `rings` with `enabled`: the rings vanish and wave slopes do not change.
14. **Milestone 4, edge case.** No drawn water lies under a deck today, so call `cover` for a 2 m square at the ring camera's aim point, with check 12's rain. The ring slope is 0 inside it for 5 s of steps, and is non-zero at some time at a point 2 m outside it. At the foot bridge (−200.64, 188.73) no water and no ring is drawn. Repeat with a real deck when `footbridges` cuts that strip. Then set the gain to 0 and snap. All ring slopes are 0, although the Rain sky keeps the paving wet.
15. **Milestone 5, player view.** At Laurel player set `when` to `2026-11-05T13:00:00-05:00` and use Wind E 2.5. The leaf count is 200 × 21.136 × 0.2778 = 1,174 ± 3. A raft lies along the east bank in front of the player, and at least 65 percent of the leaves are within 1.5 m of a shore. Follow one open leaf at least 5 m from shore for 10 s. It moves east by 0.02 × 2.5 × 10 = 0.5 ± 0.05 m.
16. **Milestone 5, wide view.** At Laurel wide with the same setting, the raft shows as a coloured margin along the lee bank, and `leafTrace` lists no raft leaf on a shore that faces away from the wind's path. On 6 October the count is 0 and no leaf is visible.
17. **Milestone 5, edge cases.** From check 15, change to wind [−2.5, 0] without `snap()` and step 190 s, which covers the 60 s wait and the 120 s release. No leaf leaves the outline at any step, and every raft leaf from the east bank has started moving west. At Creek player, in a case with the shared 6 October `when` and Wind 0, force `leaves({body, count: 50})` on the creek. A leaf at mid-channel near (−203.66, 16.01) moves downstream at 0.415 ± 0.03 m/s. On Clair Lake with Wind 0, a leaf where `waterAt` gives no flow does not move in 10 s.
18. **Milestone 6, player view.** At Laurel player set `when` to `2026-11-13T08:00:00-05:00` and use Wind E 2.5. N is 19.21, so the rim is min(0.6, 1.15) = 0.6 cm and reaches 4 × 0.36 = 1.44 m. A clear smooth rim follows the bank, 1.4 to 2.4 m wide because of the edge noise. At 13:00 on the same day N is 0 and no ice is visible.
19. **Milestone 6, wide view.** At Columbia wide set `when` to `2026-11-29T12:00:00-05:00`. h is 2.771 cm and the reach is 4 × 7.68 = 30.7 m. At A the local thickness lies between 2.771 − √24.1/2 = 0.32 and 2.771 − √(24.1 × 0.6)/2 = 0.87 cm, so the mask is 1. At (−1080, −511), 90.4 m or more from the bank and the island, 90.4 × 0.6 = 54.2 m is beyond the reach, so the mask is 0 and ripples show under Wind E 5. At 03:00 that day h is 1.385 cm and the reach is 7.7 m. On 7 December at noon every point of the lake has ice.
20. **Milestone 6, edge cases.** At Laurel player use 29 November at noon and the Rain sky, with rain forced as in check 12. No ring appears on ice. The creek at (−203.66, 16.01), moving at 0.30 m/s or more, has no ice. Place the player on the lake bed 5 m from the shore and walk 3 m: the ice opens along the path in discs of 0.6 m radius, the player's speed equals that in the same water with `enabled('ice', false)`, and the discs have closed after 600 game seconds. Leaves in the ice do not move in 10 s of Wind E 5. Register a trial `iceLook` owner: this item stops drawing ice on that body, and drawing returns on release.
21. **Milestone 7, detail comparison.** At Columbia wide, Quay wide and Laurel wide, use the frozen settings of checks 3, 13 and 16. Take the same frame in `normal` and `supersampled` detail. The mean difference is at most 2/255 per channel, and 99.9 percent of pixels differ by at most 12/255. If this fails, change the filtering and not the limits.
22. **Milestone 7, player and wide coverage.** For each of the 54 campus water areas and 27 stream lines, take one player view from the nearest open bank and one camera 15 m above and 20 m south at pitch 0.6, with Wind E 5. Print one row for each: status, look owner, slope at the deepest point and, from two more cases, leaf count on 5 November and ice reach on 29 November. Every ready body has this item as its look owner and a slope above 0, or is listed as sheltered with a mean speed of 0.5 m/s or less. Then run `bodies` over both cities. Every ready body passes the same row, and pending bodies are printed as a list.
23. **Milestone 7, failure and restart.** At Quay call `fail` for each of the six parts in turn. The other parts keep running and one report appears for each. After `surface` fails, the present Silver Lake look returns and rain-rendering draws the rings again. Restart ten times: listeners, buffers, targets and materials equal those after the first start. Begin a shelter refill at Columbia Lake and travel to Silver Lake before it ends. No late value is applied.
24. **Milestone 7, performance.** Use an ordinary `?qa` page, because the capture harness replaces `performance.now`. Set the sky with `walk.waterloo.set`, call `walk.freeze()`, and set the date with `stepTo`, which pins the clock to any instant. At Columbia wide with the Rain sky, 12 mm/h forced and Wind E 5, and at Laurel player with check 15's settings, time `walk.render()` followed by a one-pixel readback. Use 5 warm-up and 20 measured frames, and take sorted samples 10 and 19. Compare with all parts except `planar` disabled, and with `planar` off in both runs. The added time is at most 1.0 ms at sample 10 and 1.5 ms at sample 19. Then measure the planar pass alone at Columbia player and at Quay: the first is at most 1.25 times the second. `counters()` reports at most 12,006 added triangles, 5 added draws and 5 MiB. The time limits are chosen from a 16.7 ms frame and nothing has been measured, so record the disabled figures first.

## Out of scope

- Depth, level, current, floating bodies, ice strength and the water mesh: `water-bodies-system`.
- Wind speed, gust timing and shelter: `wind-field`. Rain rings, streaks and land splashes: `rain-rendering`.
- Thick, snow-covered and cracking ice, open inlets and March slush: `lake-and-pond-ice`. Breaking and rescue: `falling-through-ice`.
- Leaves on trees and on the ground: `seasonal-phenology` and `fallen-leaves`. Other litter on water: `wind-blown-debris`.
- Splash columns, spray, fountains and rings from thrown objects: `water-spray-and-splash-effects`.
- Puddles and wet paving: `puddles-and-pooling` and `surface-weather-layer`. Street lights on wet ground: `wet-reflections-at-night`.
- Mist: `fog-and-mist`. Sounds: `ambience-parks-and-water` and `weather-audio`.
- Seasonal levels and the autumn drawdown: `seasonal-water-levels`. Boats and their wakes: `small-watercraft`.
