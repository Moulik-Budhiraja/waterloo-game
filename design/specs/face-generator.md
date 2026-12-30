# Faces with real ancestry, age and individuality

## Summary

Generate an original face for every synthetic human in Waterloo and Kitchener, including the player. People have different profiles, eyelids, cheeks, noses, jaws, brows and mouths even in identical clothes. Relatives can share a few contours while keeping their own proportions, asymmetries and marks. Age changes the same face from full infant cheeks to adult definition and later folds. A separate population audit describes which communities are represented and which records are unknown.

## References

I checked these sources on 20 December 2026.

* The [City of Waterloo 2021 Census Bulletin](https://www.waterloo.ca/media/qbgdm5ul/2021-census-report.pdf), 2021 reference year, reports 121,436 people and, in release 5a, 1,580 Indigenous people (1.3%). The PDF metadata records creation on 6 February 2023 and modification on 7 February 2023, with no stated publication day. Keep that observation beside the separate profile value of 1,585. The difference of five does not establish a change in residents.
* I joined Statistics Canada's [Waterloo city](https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A00053530016.1..?format=csv) and [Kitchener city](https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A00053530013.1..?format=csv) data to the [characteristic list](https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/dataflow/STC_CP/DF_CSD/latest?references=all). Use DF_CSD version 1.3, frequency A5, year 2021, gender 1 and statistics 1 and 4 for counts and published percentages. Indigenous identity was released 21 September 2022 and visible minority and ethnic or cultural origin on 26 October 2022. The [2026 Census schedule](https://www.statcan.gc.ca/en/census/census-engagement/community-supporter/posters/indigenous-communities) places the next corresponding results in September and October 2027. Keep 2021 as the common comparison year.
* [Infant surface growth](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0217267), 20 May 2019, compares forehead, cheek, nose, lip and chin changes at 3, 6, 9 and 12 months. [Adult shape changes](https://pubmed.ncbi.nlm.nih.gov/29139154/), published online 15 November 2017, describes upper and lower cheek volume and jaw changes in a limited adult sample. Use regional deformation as an art principle. Neither study measures Waterloo residents or supplies the coefficients below. Use no source meshes, scans, identifiable portraits or character likenesses.
* I inspected [Bodies](human-body-generator.md), [Materials](material-library.md), [People audit](people-variety-audit.md), [Population](population-synthesis.md), [Neighbourhoods](neighbourhood-demographic-profiles.md), [the Blender recipe](../../tools/models.py), [the actor](../../src/people.ts) and [the street pool](../../src/crowd.ts). This is an appearance asset. It introduces no action timing from another game.

## Player experience

On the path at Arts Quad, walk towards the pair by the lawn. One has a narrow chin, a high brow on one side and freckles across the bridge. In three-quarter view the other has a flatter brow and a projecting tip. When somebody turns to speak, their eyelids meet and the lip edges move with the mouth. Their glasses stay on their nose.

Stop, walk again and return in winter. The coat, light and expression can change. The little mark on the left cheek stays on that cheek. Two siblings may share a jaw and an arch over the eye. They still look different without their hair or a colour cue. A painted-on mouth, sliding scar, second chin inside a collar, repeated head with a different tint or sudden change of person in a crowd fails. Keep all existing sound, interaction and movement rules. Add no score, prompt, control or delay.

## Behaviour and numbers

Unless attributed, numbers are **chosen** design values for legibility and reproducible tests. They describe fictional art, never a person's background. Use the same continuous feature space for everyone. Do not use census labels, origin, language, address, citizenship, family names, profession, assigned gender, birthplace, immigration, wardrobe or skin colour to choose geometry. Never classify an image, assign ancestry from a face or encode a fixed feature set for any group.

### Build an identity once

Use the body's unsigned draw convention with the first four bytes of SHA-256 in big-endian order over the UTF-8 JSON.stringify encoding without spaces of the array `[1,worldSeed,canonicalId,"face/"+channel,attempt]` divided by 4294967296. Start at attempt zero. Use the exact table names as channels. Name the remaining draws age, tone, browOffset, cornerOffset, earOffset and tipOffset. For marks use the slash-separated kind (freckles, mole or scar), property (presence, count, side, patch, triangle, u, v, size or width), zero-based element index and placement retry, defaulting both indices to 0. Use separate draws for each property. Keep count and size stable on placement retries. Raw u ranges from zero through 4294967295/4294967296. Map 2u − 1 to signed controls. At forced draws 0, .5 and 1 this gives −1, 0 and 1. For n equal bins take min(n−1, floor(nu)), so the endpoints select first and last and exact internal boundaries select the higher bin. World seed 0 is valid. Use immutable, opaque appearance keys once assigned. Never seed from mutable personal facts, a pool index, a frame or the order people come into view.

Prefer an explicit creator choice for that channel, then saved accepted values, then authored cues and finally a seeded draw. Keep original labels and store provenance separately. Reject invalid overrides atomically. Generate a single neutral topology in Blender. Blend sculpted low, middle and high targets per channel with linear weights max(−s,0), 1−abs(s) and max(s,0) for signed value s. At −1, 0 and 1 only the corresponding target remains. At ±.5 combine half middle and half the indicated extreme. Use displacements from the common middle and add correctives around eyelids, lips and the jaw hinge.

### Fit the face

Work in the neutral Head frame, with X to the person's right, Y up and depth measured positively towards the front. Map this once onto the body's authored axes. Let C be the fitted crown-to-chin distance in metres. The common eye frame is half C above the chin. Hold that midpoint, skull crown, chin height, jaw hinge, ear attachments and neck seam fixed. Keep eye globe centres on the supplied frames. Vary canthi and lid shape around the globes without shifting the body's line of sight. Start with equal sides. Distances in this table are fractions of C so the same design fits a small and a large head. Widths are full spans. Positive projection means forward from the vertical plane through the eye centres. Measure aperture along the open crease between corners, and lip height across both closed lips.

| Channel | Measurement | Low | Middle | High |
| --- | --- | ---: | ---: | ---: |
| cheek | Measure maximum face width below the eyes, excluding ears. | .60 | .67 | .74 |
| jaw | Measure width at the jaw angles. | .40 | .49 | .58 |
| chin | Measure chin pad width. | .16 | .21 | .26 |
| chinOut | Measure forward reach of the chin pad. | −.045 | .005 | .055 |
| cheekOut | Measure forward reach at the cheek apex. | .005 | .030 | .055 |
| lid | Measure central open lid height. | .030 | .047 | .064 |
| tilt | Measure outer corner height minus inner corner height. | −.021 | 0 | .021 |
| fold | Measure the height of the crease above the upper lid. | 0 | .016 | .032 |
| arch | Measure peak brow rise above its endpoint chord. | 0 | .018 | .036 |
| brow | Measure brow thickness midway along its arc. | .009 | .018 | .027 |
| bridge | Measure nasal root width. | .045 | .072 | .099 |
| ala | Measure width across the nostril wings. | .125 | .170 | .215 |
| tip | Measure nose tip projection. | .095 | .135 | .175 |
| length | Measure the drop from eye centre to nose base. | .150 | .180 | .210 |
| mouth | Measure relaxed lip span between corners. | .185 | .230 | .275 |
| lip | Measure visible lip height. | .040 | .070 | .100 |
| ear | Measure rim projection laterally beyond its attachment. | .030 | .050 | .070 |

Set the neutral mouth centre .30C below the eyes and brow chord .092C above them. Even at maximum nose drop and lip height, clearance is (.30 − .050 − .210)C = .040C. Keep the brow peak clear of the lid and forehead. At the supplied eye frames fit globes of diameter .125C. Make each aperture .109C wide, leaving .008C per side. Cap width to the eye separation minus .020C to preserve the inner gap. If the body cannot supply positive safe widths or the globes intersect, fail the fit. For detached frames without Bodies use centres at ±.145C laterally, .50C above the chin and depth zero. This gives .290C separation and .181C between inner corners. Fit upper and lower lids to the globe with the crease fading to zero at fold zero. Shape ears with a folded rim, concha and lobe. Close lips at rest over a recessed mouth cavity. Never expose the back of a face.

For example, Bodies' 20-year F median has C = 1.6366 × .13 = .212758 m. Jaw width spans .0851032 to .12339964 m with middle .10425142 m. At the chosen 2 m neutral adult C = .26 m and widths are .104, .1274 and .1508 m. Multiply every row's three knots by the actual C and verify within .001 m, chosen to match the body seam tolerance. Apply these measurements before age and expressive offsets. Use the supplied socket surface and pin shared seam vertices exactly, including skin weights, rest normals and UV correspondence. Blend deformation down to zero over the last .08C of surface distance to the seam. Fit to the actual collar by the body owner's clearances.

Where the existing town provides a cue, bias the following signed draws towards the matching contour to retain authored variety. For each specified channel mix .50 times the listed target and .50 times its independent signed draw. A target of −1 gives [−1,0], zero gives [−.5,.5] and +1 gives [0,1]. Leave unspecified draws unchanged. Use cheek and jaw targets (0,0) for oval, (1,.5) for round, (0,1) for square, (−1,−.5) for long, (1,−1) for heart and (−.5,.5) for angular. Use arch and brow targets (−1,0) for level, (1,0) for arched, (.5,1) for angled and (−.5,−1) for soft. Use ala, tip and length targets (0,0,0) for straight, (1,0,0) for broad, (0,1,.5) for curved and (0,−.5,−1) for short. Preserve unknown labels without a bias. These are soft starting points for new controls, never six reusable meshes. Apply resemblance next to unlocked controls only.

### Resemblance

Use a separate optional art relationship between fictional identities. An explicit independent presentation always wins. Allow the cast owner to designate one or two stable source identities for a family resemblance, including across homes. Never infer biological parentage. Without an explicit choice the synthetic opening cast may use its declared parentOf edges as drawing references for shared contours only. Treat a recorded adoption, foster or care link as independent unless explicitly directed by the cast owner. Do not assume a partner, housemate, lodger, carer or unrelated person at an address shares a face. Never derive a relationship from similarity.

For two sources sorted by canonical key use the first for jaw breadth and brow arch and the second for nose projection and mouth width. A single source supplies all four. Use .70 times its pre-age control plus .30 times the child's own draw. With source +1 and own −1, 0 or +1 obtain .40, .70 and 1. With source −1 obtain −1, −.70 and −.40. Neutral sources give −.30 to .30. The largest deviation from the source is .60. Here the child's own value includes any soft cue already applied. Keep all other dimensions, marks and asymmetries individual. Commit the source values once at creation so changing a relationship never reshapes anyone. An explicitly independent child uses only their own draws.

### Age the same face

Use the body's age in completed months, with 12 months per completed year on legacy records. Keep unknown age unknown in reports. A display-only 25-year fallback follows Bodies. Reject negative or nonfinite ages. Hold the last knot after 99 years, retaining the actual age. Recompute from rest on each dated revision. Between consecutive knots use the elapsed fraction in months, clamped to [0,1]. At either endpoint take the exact column, halfway take its mean. These chosen envelopes let the cheeks thin before the jaw settles and make folds develop gradually.

| Age in years | Infant fullness B | Later descent D | Line strength L |
| ---: | ---: | ---: | ---: |
| 0 | 1 | 0 | 0 |
| 1 | .95 | 0 | 0 |
| 2 | .80 | 0 | 0 |
| 8 | .40 | 0 | 0 |
| 16 | .10 | 0 | 0 |
| 20 | 0 | 0 | 0 |
| 35 | 0 | 0 | .10 |
| 50 | 0 | .25 | .35 |
| 70 | 0 | .65 | .75 |
| 90 | 0 | 1 | 1 |
| 99 | 0 | 1 | 1 |

Move both cheek pads forward .040BC and outwards .020BC per side. Reduce tip projection by .030BC and nose drop by .015BC. At birth the narrowest tip projection becomes (.095 − .030)C = .065C and the shortest drop becomes .135C. At 20 years all four offsets vanish. With a separate fixed ageing draw use factor a = .6 + .4u, giving .6, .8 or 1 at the test knots. Lower the cheek apex by .045aDC, fill the lower jaw edge outwards by .018aDC and lower the outer upper lid by .008aDC. At D = 0 these vanish. At maximum descent leave at least (.030 − .008)C = .022C open at the central lid before blinking. Keep the chin datum and soften the transition into the neck.

Sculpt three broken forehead arcs, two outer-eye fans of three lines each and a fold from each nose wing towards its mouth corner. Use lengths .24C, .065C and .105C respectively. Use width .004C and normal-map trough depth .002aLC fading to zero at either end. No age lines survive at L = 0. At C = .26 m and full strength width and depth are 1.04 and .52 mm. Keep permanent lines separate from expression folds.

### Add small persistent differences

Choose signed left-right offsets independently for brow peak height, mouth corner height and ear rim projection, bounded by .012C, .008C and .010C. Add the offset on the person's right and subtract it on the left. For the bridge tip instead shift laterally by up to .010C. Zero draws in signed space leave neutral symmetry. At C = .26 m the maximum differences between sides are 6.24, 4.16 and 5.20 mm. Fade to the pinned sockets and keep the lip seal.

Use three independent uniform draws for freckles below .24, a mole below .30 and a healed scar below .08. Equality means absent. These chosen art frequencies leave many clear faces and permit overlaps. Use independent equal bins for 12 through 31 freckles, one or two moles and exactly one scar when present. Anchor them to labelled rest triangles and barycentric coordinates. Use independent equal choices of side and uniform surface area within each allowed patch. Choose freckles across upper cheeks and nasal bridge, moles on cheek or temple and a curved scar on brow or lower cheek. Select among named patches with equal probability. Choose triangles by cumulative rest area in index order. For independent samples u and v use barycentric weights 1−√u, √u(1−v), √uv. They sum to one, give the first vertex at u = 0 and the other two at u = 1 with v = 0 or 1. Exclude eyes, nostril holes, hairline and lips by .012C. Reject overlapping footprints within a layer and redraw that position only, failing the fit after 64 misses. Keep scars above moles and moles above freckles at crossings.

Use linearly sampled diameters .003–.010C and .008–.022C for freckles and moles, scar length .045–.125C and width .004–.012C. At C = .26 m these span .78–2.60, 2.08–5.72, 11.70–32.50 and 1.04–3.12 mm. In linear light multiply the base by .78 and .55 for freckles and moles. For scars mix 12% towards white and add .06 roughness. Fade smoothly over the outer quarter of each radius. Keep these art marks distinct from injuries. Multiply freckle and scar opacity by clamp((months − 24)/72,0,1), giving 0, .5 and 1 at 2, 5 and 8 years. Retain mole anchors throughout. Explicit dated marks use their owner's appearance date. No mark implies a life event.

### Separate faces at conversation distance

Use 1.50 m horizontally from the eyes for review, chosen because the current Arts Quad Talk pair begins about that far from the player. This changes no interaction radius. Evaluate every neutral face without hair, accessories, marks, colour or expression cues on the same 2 m adult test body at age 20. Preserve only the seventeen signed structural controls. This prevents a hat, tint, scar, age or stature from making two otherwise identical faces pass.

First screen the control distances offline. Use binary64 arithmetic for this screen and convert to render precision only afterwards. Multiply the absolute difference of each pre-age measurement fraction by .26 m and by 540/(2 × 1.5 × tan(28°)) = 338.530764 pixels/m, the scale at the centre plane of a 960 × 540 image with 56° vertical field of view. Each fraction unit gives 88.017999 pixels. These are projected size estimates. The final perspective image has depth. Group the table's channels into cheeks (cheek, cheekOut), lower face (jaw, chin, chinOut), lids (lid, tilt, fold), brows (arch, brow), nose (bridge, ala, tip, length), lips (mouth, lip) and ears (ear). Use the maximum difference per group. Require at least two groups at or above one pixel to guard against a single hidden cue. Equal controls yield zero. Opposite jaw endpoints give .18 × 88.018 = 15.843 pixels in just one group and still fail alone. Adding opposite lip heights gives .06 × 88.018 = 5.281 pixels in a second group and passes. Differences .999, 1 and 1.001 pixels count as zero, one and one qualifying group respectively.

Reserve saved and authored appearances first. For a new batch process family sources before their dependents, resolving available ties by ascending UTF-8 canonical key. Validate the whole reference graph before paging. Reject cycles, self references, missing required sources and more than two distinct selected sources. Preserve the last good version. If no family source was ever supplied use independent draws and retain unknown provenance. Stage only committed parents' controls. Serialize later admissions, sorting simultaneous ones by the same rule. On conflict advance only the incoming identity's attempt for unlocked structural channels and reapply soft cues and the frozen family mix. Keep all other draws at attempt zero. Reject after attempts 0 through 255 and report both IDs and the limiting channels. Never change a published stranger or perturb an explicit edit. A failed edit leaves the prior reservation intact. Use a disk index for the complete cast. For example, search the seven projections that each omit one group for vectors differing by less than one pixel on every remaining channel. This catches every pair with at most one qualifying group. Verify candidates exactly before rejection.

Next compare the actual rendered forms. Use a detached copy of the live rig at the quad start, posed at rest and clothed. Use the same neutral grey diffuse skin and eyes for each identity, with a darker common iris, brow and mouth edge. Keep sclera and lids distinct. Capture at the stated resolution at yaw offsets 0 and π/4 radians around the subject, level with the eye midpoint, aim at that midpoint and keep the same projection. Render a second pass with real materials and aged proportions. Preserve occlusions in the street views. Never reuse obstructed street pixels as the controlled comparison.

In each controlled view keep a 160 × 160 pixel crop centred on the projected eye midpoint. Require the full head inside the crop with nonempty coverage. Compare a neutral head-only pass over #808080, retaining depth, without body, labels or scene edges in the measurement. For the structurally nearest other identity per subject count pixels with a difference of at least 12 out of 255 in any resolved sRGB channel. Choose the smallest sum of squares of the seven group differences, breaking ties by UTF-8 key. Require at least 32 changed pixels in **each** view, chosen to demand several visible edges on a roughly 88-pixel head and reject rounding noise. Keep the paired crops and a difference image on failure. Exact duplicate crop pairs across any distinct IDs also fail. Review the closest pairs side by side at native size, identifying two different contours with matched colour, then verify that they survive ordinary lighting. A visible duplicate fails even over the threshold. These checks are visual proxies, never a claim of measured human recognition. Fix the sculpt or unreadable shading and rerun. Never tune a population count to fix the result.

## States and edge cases

A request moves from unresolved to waiting for body, fitting, staged and ready. Keep the previous complete actor until a successful atomic swap before the next owner sample. On first failure retain the existing clothed actor, record degraded status and keep movement running. Reject mismatched seams, missing sockets, bad topology, nonfinite data and failed material or asset loads without a partial head. Coalesce concurrent requests for one identity and revision. Abort staging on release, pool return or supersession. Ignore stale completions and dispose only their owned resources once. A retry uses a new generation and the same descriptor.

Only a confirmed change of age or appearance recomputes the rest fit. Preserve the accepted controls across travel, reload, changes of light, wetness, season, expression, clothing and level of detail. A new owner never inherits the last occupant's face. While a voluntary change would break a live contact, wait for the body owner's safe handoff. Keep collision, access, conversation, target selection, refusal and recovery with their existing owners.

Key asynchronous work by owner, body generation, appearance, outfit, topology and request generation. A duplicate subscriber cancels only its own interest. Cancel the job when the last one leaves. Allow the material library its own 8 + 2 + 8 = 18 seconds of timeout and retry. For other stalled loads fail after a chosen 20 wall seconds to bound work without racing that retry. A new readiness notification or explicit retry starts one fresh request. A failed refresh keeps its incumbent only on the same identity. On a pool change restore the new role's clothed baseline before visibility. On forced release, level eviction, context loss or shutdown invalidate first, unsubscribe, drop attachments, reservations for uncommitted previews, staged meshes, references and buffers in reverse order. Release shared data at its last user. Restore once from the last accepted record. Never write live handles to disk.

Persist schema 1, stable key, recipe and topology versions, attempt, source flags, accepted controls, frozen family values, mark anchors, age provenance, explicit edits and committed revision. Keep the reconstructible base in the world manifest and save only changes. On alias adoption transfer the stable key once. On migration keep every original field and fill missing channels independently. Map old anchors by validated surface correspondence or keep the last working recipe and report the mismatch.

At full closure the upper lid covers 75% of its rest opening and the lower covers 25%, meeting without a slit. At half closure the remaining aperture is 50%. Rotate each eye by signed weights in [−1,1] times .40 rad yaw and .25 rad pitch. Raise brows .030C, pinch medially .012C, lift cheeks .015C and raise either lip corner .022C at full weights. Use a signed difference of spread minus round for a change in mouth width from −.050C through zero to +.050C. Open the jaw about its supplied hinge to .30 rad and use a corrective to reach .080C lip separation. Press scales that opening by one minus press, giving .080C, .040C and zero at full jaw and press 0, .5 and 1. Keep eye aim, lip contact and closed-lid clearance through combined extremes. Reject self-intersections and return an incompatible control status to the owner. No animation event is generated here.

For Talk, preserve the existing KeyE edge through input.ts and interaction-arbitration. Life.offer tests a visible actor within 2.95 m horizontally and .79 m vertically, then the action owner rechecks eligibility. Connections.talk commits the hold, greeting and meeting memory only on acceptance. Holding or releasing E adds no second conversation. A lost target, refusal or missed press creates no face state or buffered retry. Escape closes the panel and releases the hold without undoing a meeting. A fresh interaction requires fresh permission. No response, job, help or transfer follows from a face. Walls, floors and opaque closed doors occlude. A glass pane can transmit visible pixels without authorizing interaction. Open doors expose only clear rays. Existing sight, collision and level tests decide. A face creates no physical contacts, movement buffers or impulses on either actor. Neither the player nor a resident moves to make a camera test pass.

## Interfaces

Put TypeScript in `src/things/face-generator/`, Blender 5.3.1 recipes and checks in `tools/things/face-generator/` and GLBs and manifests in `public/assets/things/face-generator/`. Use feature setup(ctx), ctx.signal and ctx.onCleanup. Resolve Residents.resolve, forBody and get before reading the appearance. Use Bodies.prepareBody, bodyFor, watchBody and fitHead(body) for the neck seam, jaw, ears and eye frames. Keep the existing seventeen core joints, Head parentage and eye height. Use Materials.registerFinish, resolve and bind. Keep saved state versioned with the owning appearance.

Use the dependency services from ctx.get. Call prepareBody(id,revision,signal) before fitting. Read bodyFor(id,appearanceRevision), watchBody(id,listener), fitHead(body) and variantsFor(body,state). Require a body-owned region map and matching seam indices for all levels. Request the map from Bodies if absent. Until then fit a labelled detached test cage with the same measurements and a clothed opaque collar. Keep the fitted eye, jaw and ear attachments local to Head and fit a single closed neck loop on this cage. Use the 2 m adult and the median F examples from Bodies for size tests. Render live legacy actors intact wherever the map is missing and report that gap. On the reviewed revision I found resident-model and material-library, with no installed human-body-generator, population-synthesis, neighbourhood-demographic-profiles, people-variety-audit or face-generator. Isolated fixtures exercise missing contracts. Never mark the corresponding live integration complete from them.

Use asset-pipeline readAsset, loadLevel, partsFor, socketsFor, shapesFor, costFor and release. Export one topology version with region IDs, shape deltas, bind landmarks, UV islands, triangle correspondence, seam weights, swept bounds and material slots in the validated asset extension. Consume character-animation readPose, readSocket and subscribeBody after owner writes, including finishPose and finishResidents. Extend the fitted description before rig.inspect freezes it. Preserve all eighteen existing sockets. Bind through the body's existing skeleton. Expose these immutable operations through the item service.

* `faceFor(id,revision)` returns missing, pending, failed, degraded or ready, with canonical key, generation, recipe version, appearance and body revisions, bounds, control values, anchors, materials and proof status where present. `prepareFace(id,revision,signal)` resolves the ready descriptor or a typed failure with stage and reason. `watchFace(id,listener)` returns an idempotent unsubscribe for ready, changed, failed and released events, each carrying those keys and a monotonically increasing sequence. Emit once after the corresponding state change. Defer nested changes until notification ends.
* `previewFace(input,seed)` returns a detached descriptor, editable ranges, fit result, conflict diagnostic and release. Use Bodies.previewBody and the same actual controls and palettes. `character-creator` can randomise unlocked channels or submit its accepted override through the appearance owner. `wardrobe-and-appearance-screen` rotates a copy through previewOutfit and previewFace without saving any face or spending any item. Cancellation discards all edits.
* `surfacesFor(face,pose)` supplies metric UVs, rest triangles, normal and tangent fields, seam colours, skin, sclera, iris, lip and tooth regions and age and permanent mark layers for `skin-and-eye-materials`. Supply scalp and hairline loops, brow, cheek, ear, moustache, beard, jaw and chin patches, plus swept clearance for `hair-and-facial-hair`. Provide bridge, temple, ear and lens frames to eyewear. Test actual posed intersections together with head coverings. Report incompatible geometry before publication. Never erase a mark under a covering.
* `controlsFor(face)` supplies left and right lid closure, eye yaw and pitch, brow raise and pinch, cheek raise, left and right corner lift, lip press, round, spread and jaw open to `facial-expression-and-speech`. These and the previous two bullets cover all five direct dependents returned by filtering `load()` in tools/world/wishlist.mjs for deps containing this ID. Speech owns visemes, gaze, timing and mood. Use no second pose writer. Start at the aged rest fit each sample. Interpolate each unipolar weight from 0 to 1, clamping incoming values. Zero preserves rest, half yields half the sculpt and one gives the full target. Opposing weights subtract before blending. Return to rest on loss of their owner.
* `auditFaces(ids)` returns a stream of neutral ordered vertices in the common head frame, topology, per-feature region geometry, asset content and applied controls, resolved permanent material bytes and readiness per ID. Include eyes, brows, nose, mouth, ears and surface detail. Exclude hair, eyewear, pose, transient weather and expression. Follow [the audit](people-variety-audit.md#diagnose-repeated-features-and-intersections) for nearest .001 m rounding with halves away from zero, complete and shape-only keys and independent feature groups. Compare actual bytes on digest matches. Never count a different path, ID, seed or revision as visual variation. Keep unavailable comparisons skipped with reasons. Supply an independent reason for intentional shared contours. Preserve audit findings even when expected.

### Preserve the current actor path

I ran inventory() from `tools/things/character-animation/inventory.mjs`. Student has 22,856 triangles and pedestrian 8,172. Reader, scholar, varsity, runner, server, barista, Bea, Ivo, Maya and Nora complete twelve single-skin GLBs with 17 joints each. In tools/models.py the student uses a loft, oval eyes at lateral ±.037 m and height 1.682 m, brow lines and a short lip path. I found no live use of the three town face labels to shape that head. Crowd.outfit picks a role and appearance picks one of 20 palettes plus scale and width. Retain every original URL, models.py, cast recipes, compatibility manifest, getModels, GLTFLoader, SkeletonUtils.clone and tools/build.mjs. Delete no existing file or saved field. Suppress only the old head triangles identified by the validated replacement map, including embedded eyes and hair when equivalent coverage is ready. Never layer two complete heads or remove another owner's hair.

Keep Person.owner, identify, resident, ensureRig, releaseRig, body, group, bones, model, pose, outfit, shadow, reading, desk, stance and failed guard semantics. Preserve the 1.196 m visible and 1.285 m hidden hysteresis thresholds. Keep dressStudent and tryFrames. In optical-frames.ts keep chosen, models, holder and samples, all three frame choices and mirror behaviour. For fitted heads give tryFrames a revision-keyed fitted copy using the new bridge and ear frames. Leave the shared geometry unchanged. Preserve dye buffers, _part, palette and colorIndex, invalidate the guard once on new geometry and keep skin out of cloth recolouring. Leave existing hand-only and first-person masks intact.

Retain the integration inventory in [Bodies](human-body-generator.md#keep-the-live-game-connected) and [character-animation](character-animation.md#existing-game). I found constructors or createBody in main, crowd, cabins, eng-ping, fleet-world, home-life, neighbours, pet-walk, picnic-view, porter-practice, response-view, shift, trail, west-lawn-game, yard-life and level-of-detail/residents. Keep the detail live map, timestamp and posed WeakMap invalidation by identity and revision. Keep the same Head object for live modifiers including connections, encounters, gestures, life, reading, study-terrace, tap and perception. Preserve the legacy rig's eyes and mouth defaults only there. Use actual fitted sockets for generated people. Keep all bindings to the same canonical person across cars, seats, rooms and pools.

Keep the rig, transfer and coverage tests, actions-court, owners, held-props-and-grips QA, inventory, court, measure and cast scripts. Retain resident-model, household, eye-clinic, eng-novelties, home-life and lazeez tests, cycle-ride and leaf-view replays and grip check, counter and impact scripts. Add coverage for the registered fitted family while preserving all twelve legacy assertions. Re-scan Person, createBody, Head, eyes, mouth, tryFrames, appearance and skinned GLBs at integration and exercise additional callers. Preserve resident binding releases, appearance, clothing, activity and inventory saves, waterloo.households.v1 and waterloo.city.1. Keep original behaviour wherever no valid fitted replacement exists. Also retain the existing Head readers in city-wmrc-stick, cycles, fold, home-life, lazeez-food, neighbours, pet-walk, practice, renison-exchange, trail, west-cue, west-lawn-cue, yard-life and the held-props-and-grips families, loose and profiles modules. Their pose, attachment and visibility decisions remain with their original owners. On fitted heads replace only the position inputs for lazeez-food's mouth (0,.079,−.119), the grip ear (±.124,.074,0) and hat top (0,.3,0) in legacy Head-local metres with the sampled mouth, ears and crown. Refit the existing helmet nodes in cycles and trail once per head revision. Keep the old offsets on legacy rigs and the same interruption, reach and transfer checks for both.

## Coverage

Apply to every human on both maps including the player, visitors, special actors, passengers and interior crowds. Place zero people. Count each canonical ID once. Compare the complete opening city data separately from a local sample. Population and Neighbourhoods own the mix of people and their homes. Unknown fields stay unknown even when a visual fallback succeeds.

I parsed `public/assets/population.json` and found 2,493 people aged 4 through 87, 1,000 households, 1,305 parentOf rows and zero recorded ancestries. Grouping appearance by face, brows and nose produced 6 × 4 × 4 = 96 combinations and summing g(g−1)/2 for each group size g gave 32,535 unordered matches. These are descriptor repeats. Only a rendered comparison can establish how similar people look.

### Keep population evidence separate

Read [Population](population-synthesis.md) through page(filter,cursor,signal) by canonical household groups, load(id,signal), person(id,instant), memberships(id,instant), audit(city,instant) and subscribe(filter,listener). Pin the opening version for a full comparison and release each page. Use Residents.edge or the declared relationship records for family references. I counted 1,750 town people with zero incoming parentOf edges, 181 with one and 562 with two. This accounts for 1,750 + 181 + 562 = 2,493 people and 181 + 2 × 562 = 1,305 links. Keep roles, temporary stays and usual residents distinct. Population's opening target is 121,436 + 256,885 = 378,321 usual residents, including collective residents. Do not insert the town again.

For each municipality request NeighbourhoodProfiles.areas(city,layer) and profile(area,view) for its exclusive districts, including unlabelled and empty regions. Join counts at aggregate level by edition, universe, effective instant, opening revision and area key. Use published observations separately from opening, current and term estimates. Record source level, suppression, fallback, uncertainty, unresolved locations and provider absence. No finer inference is allowed. If a district lacks matching categories, leave them unavailable. Never copy city rates into it, derive origin from a birthplace table or adjust visuals to repair a coverage gap. Report only face-ready, pending, failed and missing counts by provider and geography, independent of demographic comparisons. Use no per-group rendering quota. Complete coverage means the same generator is available to every person there, including those with no recorded origin.

The following are published city estimates in private households from the 25% sample. Read Waterloo first, then Kitchener. For characteristic 1669 denominators are 118,390 and 254,145. Cells use the published visible minority classification. Keep all other rows in the comparison including multiple responses as classified by the source.

| Code and category | Waterloo count and percent | Kitchener count and percent |
| --- | ---: | ---: |
| 1671 South Asian | 12,680 (10.7%) | 25,170 (9.9%) |
| 1672 Chinese | 10,870 (9.2%) | 4,660 (1.8%) |
| 1673 Black | 3,660 (3.1%) | 17,510 (6.9%) |
| 1674 Filipino | 1,140 (1.0%) | 2,820 (1.1%) |
| 1675 Arab | 3,155 (2.7%) | 6,105 (2.4%) |
| 1676 Latin American | 2,250 (1.9%) | 7,795 (3.1%) |
| 1677 Southeast Asian | 1,670 (1.4%) | 6,635 (2.6%) |
| 1678 West Asian | 2,005 (1.7%) | 3,290 (1.3%) |
| 1679 Korean | 1,645 (1.4%) | 1,110 (0.4%) |
| 1680 Japanese | 520 (0.4%) | 465 (0.2%) |

Keep Indigenous identity separate under 1388. Row 1389 gives 1,585 (1.3%) and 4,795 (1.9%). Use the profile value for cross-city consistency. Both 1,580 and 1,585 over 118,390 round to 1.3%. Keep the separately rounded source totals. Never force agreement by changing a person.

For ethnic or cultural origin use row 1684 and its own 118,390 and 254,145 denominators, with the audit's 250 cells from 1685 through 1934. Selected counts are German 1690 (21,150 and 45,005), Polish 1696 (4,805 and 11,440), European n.o.s. 1704 (1,705 and 3,695), Portuguese 1708 (1,455 and 6,225), African n.o.s. 1715 (645 and 2,675), Romanian 1725 (1,600 and 5,690), Serbian 1758 (1,110 and 4,695), Eritrean 1804 (225 and 2,920) and Bosnian 1818 (300 and 980). Neither n.o.s. cell is a continent total. These marginals cannot tell how many people in one category supplied another answer. In particular, never compute a share of Black residents of Eritrean origin by dividing two marginal counts.

Delegate comparisons to people-variety-audit. Count only explicit synthetic responses provided for the same definition. Deduplicate identical codes within a response and retain several distinct answers. Report absent or empty lists as unknown. Require complete membership, source and response coverage before comparison. Keep suppressed, flagged or unavailable cells distinct from zero. Apply the audit's unrounded one percentage point warning for comparable origin shares only. Keep rows 1389 and 1671–1683 descriptive where no comparable owner ledger exists. Keep these counts, join keys and response codes out of all per-face data, previews, player UI, random draws and image tests. Never repair missing records by inspecting appearance.

## Art direction

Use the approved sweatshirt, jeans and backpack adult from art-reference-set beside the fitted head. Match the body skin across the neck. Keep metalness 0 and dry skin roughness .52. Build the lids, nostril wings, lips, ears and chin in relief. Add no writing or baked highlights. Share all texture storage across people. Keep the entire clothed assembly within Bodies' triangle and call budgets. Use full detail until a matched image comparison qualifies a reduction.

Call referenceFor("face-generator","person"), openReference and compareReference through [art-reference-set](art-reference-set.md). Wait for referenceReady and release both handles. Its 1.76 m shod specimen has eyes at 1.64 m. Match the sculpted hairline, separate eyes, eyelids, lips, nostrils and ears. Use #965E45 skin and #302521 hair only on the comparator. If approval is missing, report it and use the current orange student as labelled calibration only. Never grant approval from that comparison.

Use the body's exact skin colour and continuous normal frame. Preserve existing explicit tones. For missing tones request a body-wide value from the skin owner. Until supplied choose uniformly among the 20 third entries in src/people.ts palettes through a separate tone draw, persisted on the whole body. Never sample a second face tint. If the body cannot take the match, keep its prior finish. Use a tinted plastics dielectric with wear clean for skin, lips, eyes and teeth and fabric for brows. Inherit the shared materials handle via `open()`, wait for ready and use `bind(part,descriptor,materials)` on separate owned materials. Call update for a changed finish and release once. Use metric rest charts. Keep the library's small-scale variation, with age lines and marks replacing industrial wear. Let the specialist skin owner replace these temporary finishes atomically.

For the provisional finish use skin linear RGB multiplied by (.85,.58,.62) for lips, #E4DCD1 sclera, #2D201D iris, #171515 pupil, #E3D9C9 teeth, #48252A mouth cavity and the owner's brow colour or #302521. Use roughness .43 for lips, .18 for eyes, .38 for teeth, .60 inside the mouth and .63 for brows. Keep one reflection and wetness evaluation. For the controlled comparison alone use #969696 skin, #CFCFCF sclera and #383838 iris, pupil, brow and lip seam. Use the audit's white hemisphere at intensity 1 and white key at intensity 2 from camera left, above and in front in ratio 1:2:2. Use no directional light baked into a texture.

Charge these chosen head ceilings **inside** the complete body budget. Keep dense loops around lids, mouth and the jaw. Simplify hidden interiors before silhouette and expressions. Count each nonempty level and every additional shadow, reflection and overlapping view separately.

| Scope | L0, L1, L2 triangles | L0, L1, L2 unbatched colour calls |
| --- | --- | --- |
| One head | 12,000 / 4,000 / 1,000 | 4 / 2 / 1 |
| Mobile 26 plus player | 324,000 / 108,000 / 27,000 | 108 / 54 / 27 |
| Desktop 43 plus player | 528,000 / 176,000 / 44,000 | 176 / 88 / 44 |
| Event of 20,000 | 240,000,000 / 80,000,000 / 20,000,000 | 80,000 / 40,000 / 20,000 |

The last row is multiplication, never permission to submit that work. Use crowd-rendering's shared pose, shape and image tables and existing 64-byte instance record. Leave its batching and stricter performance ceilings intact. Charge zero extra private maps and zero independent calls when already flattened into a verified crowd image. Report all additional concurrent owners. Never allocate a skeleton per distant participant.

Allow one shared set of three 512 × 512 KTX2 maps for colour, tangent normal and response. Use BC7 or ASTC 4×4 blocks of 16 bytes including every mip. Per map use 16 × (128² + 64² + 32² + 16² + 8² + 4² + 2² + 1 + 1 + 1) = 349,552 bytes. Three maps cost 1.048656 decimal MB or 3 × 349,525 × 4 = 4.194300 MB for RGBA8 fallback. At 27, 44 and 20,000 heads the shared cost stays one set plus zero times the count. Doubling for refresh costs 2.097312 or 8.388600 MB. Use one 384 × 512 cell for facial skin and four 128 × 128 cells in the remaining strip for eyes, ears, mouth and detail. With four texels of gutter per edge these fit 376 × 504 and four 120 × 120 interiors. Dilate each mip independently and clamp to the last safe sample. Apply generated marks analytically with filtered coverage. Include this set under the body's total atlas allowance. Report buffers, basis data and staging separately.

## Milestones

```json
[
  {
    "title": "Fit a distinct neutral face to a clothed actor",
    "goal": "Deliver deterministic sculpting, a sealed articulated head, material bindings, the camera fixture and safe load, replacement and recovery."
  },
  {
    "title": "Carry family traits and individual details through age",
    "goal": "Show shared contours, independent features, persistent marks and age changes with fitted attachments, expression controls and detached previews."
  },
  {
    "title": "Keep residents recognisable across both cities",
    "goal": "Integrate all human owners, verify distinct faces at conversation distance, report population coverage separately and qualify crowd detail and cost."
  }
]
```

## Acceptance checks

### Reproduce the camera setups

Run `node tools/things/capture-harness/run.mjs record design/specs/face-generator.md --case ID --out DIR` for each case in a new external directory. Repeat with `replay DIR/manifest.json --out NEW`. Use muted desktop Chrome on Apple silicon at scale 1, a clean profile, default orange student at rest, empty hands, no target or pending input and ground level. These exact cases ran on 20 December 2026 with Chrome 158.0.8127.109 on the M1 Air. Use 60 ticks per second. Each row records state **before** dispatching its inputs. Capture the player before independent cameras without changing aim. Use metres east, up, south and radians yaw and downward pitch. The pose omits height, which comes from verified ground.

```capture
{
  "version":1,
  "id":"quad",
  "device":"desktop",
  "viewport":[960,540],
  "pose":[46.24,44.16,0.644,0.19],
  "when":"2026-10-06T10:00:00-04:00",
  "sky":"Clear",
  "seed":17,
  "wait":["game","fonts","terrain","pose"],
  "ticks":60,
  "inputs":[[0,"down","KeyW"],[15,"clear"],[30,"down","KeyW"],[45,"up","KeyW"]],
  "cameras":[{"id":"close","type":"player"},{"id":"wide","type":"fixed","at":[46.24,11.4864,53.16],"angles":[0,0.5]},{"id":"front","type":"follow","target":"player","offset":[-0.9005985574216309,1.68,-1.199550848597123],"angles":[-2.497592653589793,0]},{"id":"turn","type":"follow","target":"player","offset":[-1.4850298865007607,1.68,-0.21139119234144563],"angles":[-1.7121944901923447,0]},{"id":"high17","type":"fixed","at":[46.24,22.4864,44.16],"angles":[0.644,1.5707963267948966]},{"id":"high72","type":"fixed","at":[46.24,77.4864,44.16],"angles":[0.644,1.5707963267948966]},{"id":"high202","type":"fixed","at":[46.24,202,44.16],"angles":[0.644,1.5707963267948966]}],
  "stills":[0,60],
  "video":false,
  "level":"ground"
}
```

```capture
{
  "version":1,
  "id":"winter",
  "device":"desktop",
  "viewport":[960,540],
  "pose":[46.24,44.16,0.644,0.19],
  "when":"2026-01-13T09:00:00-05:00",
  "sky":"Snow",
  "seed":17,
  "wait":["game","fonts","terrain","pose"],
  "ticks":60,
  "inputs":[[0,"down","KeyW"],[15,"clear"],[30,"down","KeyW"],[45,"up","KeyW"]],
  "cameras":[{"id":"close","type":"player"},{"id":"wide","type":"fixed","at":[46.24,11.4864,53.16],"angles":[0,0.5]},{"id":"front","type":"follow","target":"player","offset":[-0.9005985574216309,1.68,-1.199550848597123],"angles":[-2.497592653589793,0]},{"id":"turn","type":"follow","target":"player","offset":[-1.4850298865007607,1.68,-0.21139119234144563],"angles":[-1.7121944901923447,0]}],
  "stills":[0,60],
  "video":false,
  "level":"ground"
}
```

```capture
{
  "version":1,
  "id":"shops",
  "device":"desktop",
  "viewport":[960,540],
  "pose":[246.28,-244.24,-1.15,0.19],
  "when":"2026-10-06T16:00:00-04:00",
  "sky":"Rain",
  "seed":17,
  "wait":["game","fonts","terrain","pose"],
  "ticks":60,
  "inputs":[[0,"down","KeyW"],[15,"clear"],[30,"down","KeyW"],[45,"up","KeyW"]],
  "cameras":[{"id":"close","type":"player"},{"id":"wide","type":"fixed","at":[246.28,13.546431,-235.24],"angles":[0,0.5]},{"id":"front","type":"follow","target":"player","offset":[1.3691459103907815,1.68,-0.6127311613262361],"angles":[-4.2915926535897935,0]},{"id":"turn","type":"follow","target":"player","offset":[0.5348659984530608,1.68,-1.4013987168892408],"angles":[-3.5061944901923447,0]}],
  "stills":[0,60],
  "video":false,
  "level":"ground"
}
```

```capture
{
  "version":1,
  "id":"hold",
  "device":"desktop",
  "viewport":[960,540],
  "pose":[46.24,44.16,0.644,0.19],
  "when":"2026-10-06T10:00:00-04:00",
  "sky":"Clear",
  "seed":17,
  "wait":["game","fonts","terrain","pose"],
  "ticks":60,
  "inputs":[[0,"down","KeyW"],[30,"up","KeyW"]],
  "cameras":[{"id":"close","type":"player"},{"id":"wide","type":"fixed","at":[46.24,11.4864,53.16],"angles":[0,0.5]},{"id":"front","type":"follow","target":"player","offset":[-0.9005985574216309,1.68,-1.199550848597123],"angles":[-2.497592653589793,0]},{"id":"turn","type":"follow","target":"player","offset":[-1.4850298865007607,1.68,-0.21139119234144563],"angles":[-1.7121944901923447,0]}],
  "stills":[0,60],
  "video":false,
  "level":"ground"
}
```

```capture
{
  "version":1,
  "id":"talk",
  "device":"desktop",
  "viewport":[960,540],
  "pose":[46.24,44.16,0.644,0.19],
  "when":"2026-10-06T10:00:00-04:00",
  "sky":"Clear",
  "seed":17,
  "wait":["game","fonts","terrain","pose"],
  "ticks":60,
  "inputs":[[0,"down","KeyE"],[2,"up","KeyE"],[30,"down","Escape"],[32,"up","Escape"],[40,"down","KeyW"],[55,"up","KeyW"]],
  "cameras":[{"id":"close","type":"player"},{"id":"wide","type":"fixed","at":[46.24,11.4864,53.16],"angles":[0,0.5]},{"id":"partner","type":"fixed","at":[46.71971665363731,7.04,43.548542229305475],"angles":[1.1675987755982988,0]}],
  "stills":[0,30,60],
  "video":false,
  "level":"ground"
}
```

### Observations and controls

On shared base 9c02609e77c7 at tick zero I read the following calls and triangles from cameras in trace.jsonl. The harness requires one Lens.draw per exposure and reads renderer.info.render after it. Lens resets the counters before scene and postprocessing. These are whole passes, never head costs or frame times.

| Run | Ground m | Player | Wide | Front or partner | Turn |
| --- | ---: | ---: | ---: | ---: | ---: |
| quad and hold | 5.486400 | 444 / 3,857,563 | 671 / 4,791,100 | 382 / 3,085,935 | 435 / 3,615,197 |
| winter | 5.486400 | 429 / 3,888,391 | 656 / 4,821,928 | 366 / 3,116,535 | 419 / 3,645,797 |
| shops | 7.546431 | 1,055 / 4,375,751 | 946 / 4,936,338 | 747 / 4,958,203 | 750 / 4,931,077 |
| talk | 5.486400 | 444 / 3,857,563 | 671 / 4,791,100 | 491 / 3,863,105 | No turn camera was used. |

I saw the yellow inset, lamp and lawn at Arts Quad, the same area covered in snow and the glass shopfront, canopy and parked cars in rain at University Shops Plaza. The three overhead quad views gave 310 / 2,687,175, 495 / 3,845,546 and 636 / 4,644,238. The first two cameras are ground plus 17 and 72 m and the third is at 202 m elevation. At each start manifest.initial.people had 43 selected actors. The quad pair 100063 and 100064 stood at (45.34,5.5146,42.96) and (46.57,5.54235,42.16). The first is hypot(.90,1.20) = 1.50 m away horizontally. The front observer starts almost inside that actor, clipping foreground geometry and later losing the student behind them. Keep this negative view. Use turn for a clear oblique view and partner for the actual speaker. These observations concern the existing cast only.

I repeated all five cases at 1f96aca3bd79. All 5 × 61 = 305 player and environment rows matched. Of 14 + 8 + 8 + 8 + 9 = 47 PNGs, 46 matched byte for byte. Only high202 at tick zero changed, by one code at pixel (363,292) from top left. Shops at tick zero had a different random state with the same selected people and traffic. Its player view gave 1,091 calls and 4,455,545 triangles with identical pixels. This is a cross-build comparison. Collect fresh controls on the builder's revision. Report both actor and image differences. Never use changing background costs to infer a head cost.

Milestone 1 supplies `node tools/things/face-generator/check.mjs N --out DIR` and `registerCapture("face-generator",adapter)` with prepare, ready, target, observe and dispose. Use the actual harness and expose only named local fixtures through ?qa. Add reset, pin, forceDraws, delay, fail, release, step, snapshot and compare controls. Milestone 2 adds family, age, layers and pose. Milestone 3 adds registry, page, costs and forceLevel. Gate on game, terrain, fonts, pose, face-generator/ready, support, outfit, shaders and current generation, or the specified failure. Pause the test clock for each load. Check the weather, minutes, level and pose before starting. Recreate the seed-17 initial actor list, positions, routes, phases, decisions, traffic and random state on every reset. Verify against the saved snapshot. Keep permits, contacts and reactions identical in paired runs. Do not drive movement from recorded outputs.

Each numbered check starts from quad unless specified. Run the original walk with player, wide and turn views at every milestone and repeat in winter through the people audit when installed. Keep any missing providers visible. For isolated branches reset to tick zero, freeze unrelated actors and clock, send no keys and use a private 60 Hz clock. Use one detached, clothed adult on the player's mark with identical heading, replacing only the test presentation. Pin H = 2 m, age 20 years, the neutral body, ID face/test, seed 17, u = .5 for every draw, no labels, overrides or expression. Use matching detached head frames when Bodies is unavailable. At every stated boundary capture player and wide, plus the controlled views and trace of the tested subject. Restore the actual scene afterwards. Use a fresh reset between alternatives. The following generated results are requirements for the builder.

1. Milestone 1. Fit the middle head at 0 s. Every .25 s step through low then high for each of the 17 channels in order, resetting all others to middle. The last endpoint lands at 34 × .25 = 8.50 s. Check every table knot, C = .26 m, midpoint eye height 2 − .13 = 1.87 m, neutral mouth .30 × .26 = .078 m below that and tip projection .0247, .0351 and .0455 m. Check joint hierarchy, seam distances, blink closure and every region at both endpoints. At 8.75 s combine all lows and at 9 s all highs, then alternate low and high across the table and reverse at 9.25 and 9.50 s. Require finite, outward, noncrossing surfaces and a sealed neck through rotation. Rebuild twice with the asset pipeline. Require identical decoded data, stable sockets and the recorded reference status.

2. Milestone 1. At 0 s request one ready revision twice. Hold a replacement after decode at .10 s. Withdraw it at .20 s, commit another at .30 s and deliver the stale result at .40 s. Require one shared initial operation, one stale disposal and only the newest valid face. At .50 s separately inject a missing eye, seam gap .0011 m, nonfinite weight, bad digest, failed shader and rejected signal. Expect six refusals across resets. Test a stalled nonmaterial request at 19.99 and 20 wall seconds using the fixture clock. Expect pending then failure. On each branch release the fault and retry .10 s later. Rebind the original ID after an intervening role and two releases. Check cold failure too. Expect one visible clothed head, no inherited controls, no stale notices, zero remaining staged handles and restored movement.

3. Milestone 2. At 0 s pin two independent sources A and B to +1 and −1 respectively on the four resemblance channels. At .25 and .50 s show their two children with own values −1 then +1 and opposite cheek and lid extremes. Require jaw and arch .40 then 1, tip and mouth −1 then −.40. With jaw at .40 the width is (.49 + .09 × .40) × .26 = .13676 m. At .75 s generate another child with only A as the source. All four follow A. At 1 s use no sources, partners only, shared housing only and the explicit independent flag separately. None changes the draw. Test a shared source across dwellings, an edited source after commitment, a cycle and a missing required reference. Keep committed children unchanged. Show family crops side by side at actual size with the same hair and clothes. Verify the intended two cues from each source and both individual differences.

4. Milestone 2. At 0 s start with the birth fit. Advance through each age knot in order, then years 5, 60 and 100 at .25 s intervals. Use Bodies' median F curve and hold the 2 m adult override from age 20. Inspect infants only on the detached supported, clothed review rig from Bodies check 1. With its .491477 m birth stature, C = .12286925 m and forward gain is .00491477 m. At 5 years B = (.80 + .40)/2 = .60. At 60, D = .45 and L = .55. With a = .8 expect .045 × .8 × .45 × .26 = .004212 m descent and .002 × .8 × .55 × .26 = .0002288 m line depth. At 100 retain the 99 fit. Undo in reverse and reload. Check original positions and anchors without drift. Refuse negative ages.

   On a fresh adult at 0 s test each mark threshold at .001 below, exactly and .001 above. Only the first produces that layer. At .25 s force all three present, then minimum and maximum count draws .25 s apart. Require 12 or 31 freckles, 1 or 2 moles and 1 scar. Leave location draws on seed 17. Force signed asymmetry both ways. At 1 s preview the three optical pairs in order for .25 s each and remove at 1.75 s. Test actual blink, opposing lip targets and every remaining control at 0, .5 and 1, with signed channels at −1 too. Set each for .10 s alone then combine full blink and full jaw. Close press halfway to leave .04 × .26 = .0104 m between lips. Require fixed marks, no exposed interior or frame penetration and the same neutral bytes after cancellation. Recreate the preview from the saved committed appearance and verify a covering never removes an anchor.

5. Milestone 3. Run talk. Press E at 0, release at 2/60 s, press Escape at .50 s and release at 32/60 s. Hold W from 40/60 to 55/60 s. I saw the green-clad speaker turn from profile towards the player and one greeting by tick 30. The panel hid part of the scene. In partner the brow and nose were clear. At 60 the panel had closed and the player was at (45.993506,43.831682) m. Require the same speaker, pose and successful movement against the paired baseline. Repeat with owner permission withdrawn before dispatch, then remove the veto at tick 2. Require no new meeting, no replay and normal walking. Test an accepted conversation interrupted by a face refresh. It must still close once, retaining the meeting and identity. Never force a favourable reply.

6. Milestone 3. Run quad, winter, shops, then replay quad. Check Clear at 10 × 60 = 600 minutes, Snow at 540 and Rain at 960. The two 15-tick W holds total .50 s. Require W held at 15, cleared at 16, held again at 45 and clear at 46. Quad and winter both ended at (45.753629,43.512278) m, a displacement of hypot(.486371,.647722) = .810000 m. Shops ended at (246.568773,−244.371337) m or hypot(.288773,.131337) = .317237 m. Compare with the same build's unmodified movement, including the short second advance at shops. At tick 60 movement blend was .004043. The return replay matched all 61 rows and 7 × 2 = 14 samples. Repeat hold with one continuous 30-tick press. At 30 its blend was 1 against .004033 in quad despite nearly equal final positions. Require the same input differences even when both stop together. For an additional same-session test start with the settled quad. Call walk.clockQA.live() once. For quad, winter, shops and quad again, pin each case with walk.clockQA.pin(Date.parse(when),sky), then await walk.go(...pose), the 410 m terrain load and pose readiness. Send no keys. Sample player, turn and wide after update(0,true) at each stop, returning to the same saved actor. Require identical stable controls, no leaked encounter or snow and a clean rebind. On revision 1f96aca3bd79 this four-stop run retained the same visible legacy avatar.model object and no crowd hold at each stop. The face descriptor and save checks still require the generator.

7. Milestone 3. At 0 s stream the 2,493 town entries, then a separate fixture of 4,096 unrelated, unlabelled 20-year adults with neutral bodies. Use IDs face/0000 through face/4095, seed 17 and natural per-channel draws. Generate all attempt-zero controls first. I evaluated the table alone in double precision. For face/0000 the jaw draw was .5597100318409503. Among 4,096 × 4,095 / 2 = 8,386,560 pairs, 14 failed the two-group rule. In ascending order 14 retries at attempt one cleared them all. This is a numerical fixture, with no rendering claim. Check the town's 2,493 × 2,492 / 2 = 3,106,278 pairs separately. Repeat in reverse page order. Require identical final assignments, no unresolved structural or complete duplicates, actual rendered checks for every nearest neighbour and full-size review of the 16 closest pairs per set. Force 31 then 32 changed pixels of exactly 12 codes in each view. Only 32 passes numerically. Try 32 at 11 codes and fail. At 1 s pin all controls equal for two new IDs. Require a conflict after 256 attempts and no changed incumbent.

8. Milestone 3. At 0 s independently enumerate every registered human, role, skin and district in both cities. Compare submitted coverage to the owner inventories including vehicles, interiors, visitors and the player. Require zero omitted available IDs and a separate list of unbound sources. Check the three census universes and the town's 2,493 unknown origins. At .5 s supply detached origin lists [1690,1690,1696], [1696], [] and absent. Require one German and two Polish responses among two known and two unknown. Remove or permute only the census response fields in a second copy, leaving age, opaque keys and declared art links fixed. Demand identical face records and pixels. Alter all face controls separately. Demand identical aggregate responses. Remove a page and require incomplete coverage. Never count fixtures as live evidence.

9. Milestone 3. At every recorded still compare automatic and forced L0 in the identical frozen scene. Use actual level-of-detail part selectors, same poses, ID masks, shadows, reflections, light, camera, weather and exposure. Require exact coverage and alpha, at most 1/255 absolute difference per sRGB channel at every one of 960 × 540 = 518,400 pixels and no perceptible change. Apply the audit's limit of one code change in signed residual between successive presentations. Probe a two-code change, a +1 to −1 switch and a missing pixel. All fail. Require a nonempty head mask to qualify that view. Include all three overhead views and every claimed crowd representation. When a face is hidden or subpixel, retain whole-scene evidence and require a visible proof before authorizing the reduction. Keep unproven paths at full detail.

10. Milestone 3. Repeat quad and shops at 0 and 1 s. Restore the same frozen state for the original actor and generated actor. Compare full scene samples to the paired baseline, then isolate colour passes with and without the head. Verify costFor against actual submissions, live allocations and uploaded mip sizes. Require the head ceilings above and the complete 48,000 / 16,000 / 4,000 triangles and 24 / 12 / 6 calls per clothed assembly. At 1 s stream 27, 44 and 20,000 packed records and verify the multiplied ceilings and shared texture peaks. Report unavailable batching separately. Dispose twice, then require zero live test handles, orphaned jobs, pending notifications or changed gameplay saves.

## Out of scope

Population, resident-model and neighbourhood-demographic-profiles own identity, demographic records, relationships and placement. Bodies owns stature, support and clothing fit. The appearance editor, wardrobe, hair, skin, speech, injury, animation, perception, conversation and crowd systems retain their decisions. This item supplies the original face, its continuity and evidence of visual variety.
