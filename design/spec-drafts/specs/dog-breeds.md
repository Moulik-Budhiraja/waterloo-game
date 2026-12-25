# Dog breeds and mixed breeds

## Summary

Every dog in the game gets its own body, coat, face and way of moving from one parametric system. The system holds 67 breed rows covering 65 breeds, including Canada's top ten for 2024, and can combine them into doodles, two-breed crosses and mutts of four or eight ancestors. Coats follow rules taken from dog genetics. Each dog has a birth date, so puppies grow and old dogs grey and stiffen. The dogs already in the game (Fern, Moss, the walked dogs and the two park dogs) move to these bodies and keep their names, routes, masses and saves. Other items ask this one for a dog and receive a saved record, a finished body and a plain description.

## References

All pages were opened or searched on 24 December 2026. "Read" means the page was opened. "Search summary" means only a search result was seen, so the value is less certain.

- [Canada's most popular breeds, dogwatch, 18 March 2025](https://dogtails.dogwatch.com/2025/03/18/the-top-10-most-popular-dog-breeds-in-canada-in-2024/) (read). It gives the Canadian Kennel Club (CKC) top ten for 2024.
- [CKC correction to the top ten, September 2025](https://www.ckc.ca/en/News/2025/September/Correction-Top-10-Most-Popular-Dog-Breeds-in-Cana) (search summary; the page returned an error). It puts the Bernese Mountain Dog tenth in place of the Portuguese Water Dog. This spec treats both alike.
- [Toronto open data, Licensed Dogs and Cats, refreshed 24 December 2026](https://ckan0.cf.opendata.inter.prod-toronto.ca/dataset/ce295a71-4c58-40e9-8cad-087f4b3d1321/resource/1a273925-a7b3-4311-a8ed-6f67168a1393/download/licensed-dogs-and-cats.csv) (downloaded and counted). It has 184,924 dog rows for 2023 to 2026. A dog may have several rows, so use it only for shares. No breed counts for Kitchener or Waterloo were found, so these shares are inferred.
- [American Kennel Club breed standards by group](https://images.akc.org/pdf/judges/groups/Sporting_Group.pdf) (read, with the matching files for the other six groups). Heights in the table come from here unless marked c, as do allowed colours, coats and gaits.
- [American Kennel Club breed weight chart](https://www.akc.org/expert-advice/nutrition/breed-weight-chart/) (read). Take the male and female weight ranges.
- [Three genes account for most coat differences, National Human Genome Research Institute, 27 August 2009](https://www.genome.gov/27533334/2009-release-variants-in-three-genes-account-for-most-dog-coat-differences) (read). RSPO2 gives wiry hair with a moustache and eyebrows, FGF5 gives long hair, and KRT71 gives curls. All three give a poodle's coat. Short straight hair is ancestral.
- [Dog coat colour genetics, Brancalion and others, Animal Genetics, 2022](https://onlinelibrary.wiley.com/doi/10.1111/age.13154) (search summary). Take the loci E, K, A, B, D, M and S.
- [Jena study of dog locomotion, 327 dogs of 32 breeds, 2011](https://www.eurekalert.org/news-releases/878862) (search summary). The upper arm is about 27% of foreleg length in every breed, varying by less than one percent.
- [Skull shape in dogs](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2909913/) (search summary). Skull width over length runs from 42.2% in a greyhound to 87.2% in a Shih Tzu cross.
- [Dog height range](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3458007/) (search summary). Breed heights run from under 0.19 m to about 0.84 m.
- [Puppy growth, Salt and others, PLOS ONE, 2017](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0182064) (search summary of pages that cite it). Take the growth figures below.
- [Early muzzle greying, King and others, Applied Animal Behaviour Science, 2016](https://doi.org/10.1016/j.applanim.2016.09.013) (search summary). Among 400 dogs aged one to four, grey muzzles went with anxiety and impulsivity.
- [Dogs born in and imported into Canada, PLOS ONE, 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9200170/) (search summary). Owners reported 54.6% purebred dogs, which leaves 45.4% mixed.
- [Ontario Dog Owners' Liability Act](https://www.canlii.org/en/on/laws/stat/rso-1990-c-d16/latest/rso-1990-c-d16.html) (search summary). Pit bull terriers, Staffordshire Bull Terriers, American Staffordshire Terriers, American Pit Bull Terriers and dogs of substantially similar appearance are still prohibited in 2026.
- Existing work: `tools/dog.py`, `tools/moss.py`, `src/dog-walk.ts`, `src/pet-walk.ts`, `src/care.ts`, `src/park-canine.ts`, `src/park-dogs.ts` and `src/things/damage-model/animals.ts`.

This item's basis is place, so no gameplay footage was timed.

## Player experience

**On a path.** A person comes toward the player with a dog. From thirty metres the outline already says what it is: a low long dachshund, a square boxer, a fox-shaped Shiba with its tail over its back. A Chihuahua trots quickly while a Great Dane at the same speed only walks. As they pass, the player sees wet dark eyes, a damp nose and feathering that swings behind the legs.

**A mutt.** The next dog matches no breed. It has a shepherd's back, one ear that stands and one that tips, a white chest and a brindle flank. It looks like one animal, not like parts of several, and its parents can be guessed.

**Ages.** A twelve-week Golden Retriever has a big head, thick legs and a short soft coat. An old black Labrador has a white muzzle, slightly cloudy eyes and a stiff short step.

**A good version** gives every dog a distinct silhouette, a coat with depth at the outline and a pattern that follows the body. **A bad version** scales one retriever up and down, paints curls on a smooth surface, repeats one white patch, shows see-through hair cards, or changes a dog's coat as the player walks away.

The player takes no action owned by this item.

## Behaviour and numbers

### The dog record

A dog is a small saved record. Everything visible is computed from it, so the same record always gives the same dog.

|Field|Content|
|---|---|
|`v`|Record version, 1|
|`id`|Stable string, unique in the save|
|`seed`|Unsigned 32-bit integer|
|`parents`|One, two, four or eight breed IDs, in pedigree order|
|`born`|Game date|
|`sex`|`f` or `m`|
|`fix`|Optional fixed values: `W`, `M`, `age` in years, `colour`, `parentColours` (one code per parent), `white`, `ears`, `groom`, `grey`|
|`tags`|Optional list, such as `restricted` or `rescue`|

All draws use `random(seed)` from `src/geo.ts`. Each group of draws has its own stream, `random((Math.imul(seed, 2654435761) + group) >>> 0)`, with group 1 for size, 2 for coat genes, 3 for colour genes, 4 for pattern placement, 5 for ears and tail, 6 for face and 7 for style. A later change to one group then leaves the others alone. The multiplier is chosen so that neighbouring seeds do not share streams, as they would with a plain `seed + n × group`.

### Breed table

The columns mean the following.

- **W** is adult height at the withers in metres, the mean of the male and female midpoints. A "c" marks a chosen height, because the standard states no range.
- **M** is adult mass in kilograms, the mean of the male and female midpoints on the weight chart. American Bulldog, Cane Corso, Dachshund and open-ended ranges use chosen midpoints.
- **s** is leg shortening. A dog with s = 1 has ordinary legs. The body is sized as if the dog were W/s tall. These values are chosen.
- **L** is body length, from the point of the shoulder to the rump, divided by W/s. Values come from the standards where they state a ratio, such as 10:9 for the Border Collie, and are chosen otherwise.
- **Skull**, **ears**, **tail** and **coat** name rows in the later tables. The number after the coat is hair length on the flank in centimetres and is chosen within the standard.
- **Colours** are chosen percentages of dogs drawn with each colour code.
- **Style** is stride scale, bounce, roll, head carriage in degrees and tail carriage in degrees, inside the ranges of `animal-rigs-and-locomotion`. The values are chosen from the gait paragraph of each standard.
- **Share** is the breed's part of the Toronto rows that match this table.

|ID|W m|M kg|s|L|Skull|Ears|Tail|Coat, cm|Colours, %|Style|Share %|
|---|---|---|---|---|---|---|---|---|---|---|---|
|labrador|0.584|30.6|1|1.07|M|drop|otter|double 3|blk 45, yel 35, cho 20|1, 1, 1.1, 0, 10|11.14|
|golden|0.578|29.5|1|1.08|M|drop|plume|long 6|yel 100|1.03, 1, 1, 0, 15|9.10|
|german-shepherd|0.610|31.2|1|1.12|L|prick|sabre|double 5|sad 80, sab 12, blk 8|1.12, 0.8, 0.9, -5, -40|5.43|
|french-bulldog|0.298 c|11.3|0.75|1|B|bat|screw|smooth 1|fwn 45, brd 40, whi 15|0.9, 0.9, 1.4, 0, -20|1.42|
|poodle-toy|0.241 c|2.3|1|1|L|long|bob|curl-furn 4|blk 30, whi 25, red 25, cho 20|0.95, 1.4, 0.8, 15, 60|1.39|
|poodle-miniature|0.343 c|5.7|1|1|L|long|bob|curl-furn 4|blk 30, whi 25, red 25, cho 20|0.95, 1.35, 0.8, 15, 60|4.30|
|poodle-standard|0.578 c|24.9|1|1|L|long|bob|curl-furn 4|blk 35, whi 25, red 20, cho 20|1, 1.3, 0.8, 15, 60|2.72|
|australian-shepherd|0.521|23.8|1|1.08|M|semi|bob|long 6|blm 40, tri 30, rem 15, rtr 15|1.05, 0.9, 1, -5, 0|2.98|
|havanese|0.248|4.5|0.8|1.12|M|drop|curl|long-furn 14|whi 25, yel 25, blk 20, pbk 30|0.9, 1.4, 1.1, 10, 70|1.51|
|shetland-sheepdog|0.368|9.1|0.95|1.12|L|semi|plume|spitz 8|ssw 65, tri 20, blm 15|1.05, 0.8, 0.8, 5, -10|0.45|
|cavalier|0.318|7.0|0.92|1.08|S|long|plume|long 6|prd 50, tri 25, red 15, bta 10|0.95, 1.1, 1, 0, 15|1.08|
|portuguese-water-dog|0.508|21.2|1|1.08|M|drop|plume|curl-furn 5|blk 65, cho 20, pbk 15|1, 1.2, 1, 5, 65|1.01|
|bernese|0.645|40.8|1|1.08|M|drop|plume|long 8|tri 100|0.95, 0.85, 1.2, 0, -5|1.76|
|siberian-husky|0.549|21.5|1|1.08|M|prick|curl|spitz 5|gwh 45, bwh 35, rwh 15, whi 5|1.08, 0.8, 0.7, -8, 50|3.20|
|beagle|0.356|10.0|0.95|1.08|M|long|sabre|double 2|tri 80, prd 20|0.98, 1, 1, -5, 75|2.01|
|pug|0.286 c|7.3|0.8|1|B|button|screw|smooth 1.5|fwn 80, blk 20|0.88, 1, 1.5, 5, 0|1.14|
|chihuahua|0.191 c|2.3|0.95|1.1|S|prick|sabre|smooth 1.5|fwn 45, bta 25, whi 10, cho 20|0.9, 1.4, 0.8, 10, 40|3.81|
|boxer|0.591|29.5|1|1|B|drop|bob|smooth 1|fwn 60, brd 40|1, 1.2, 1, 10, 40|1.26|
|shih-tzu|0.248|5.7|0.75|1.12|B|drop|curl|long-furn 12|yel 50, pbk 35, whi 15|0.88, 1.1, 1.4, 12, 75|4.77|
|cocker-spaniel|0.368|11.3|0.88|1|M|long|bob|long 6|yel 50, blk 25, prd 25|0.98, 1.1, 1.1, 0, 10|4.23|
|maltese|0.216 c|2.7|0.85|1.05|S|drop|curl|long 14|whi 100|0.9, 1.4, 0.9, 10, 75|3.16|
|yorkshire-terrier|0.216 c|3.2|0.85|1|S|prick|bob|long 12|bta 100|0.9, 1.4, 0.8, 12, 50|2.75|
|border-collie|0.508|19.3|1|1.11|M|semi|plume|long 6|bwh 65, tri 20, rwh 10, blm 5|1.1, 0.7, 0.6, -20, -30|2.38|
|american-bulldog|0.584 c|36.3|1|1.05|S|rose|sabre|smooth 1.5|pbr 45, whi 35, prd 20|0.98, 0.9, 1.4, 0, 0|2.28|
|airedale|0.578|27.2|1|1|L|button|carrot|wire 4|sad 100|1.02, 1, 0.8, 12, 70|1.80|
|pomeranian|0.191 c|2.3|0.9|1|S|prick|curl|spitz 7|red 60, whi 10, blk 15, sab 15|0.88, 1.5, 0.8, 12, 85|1.78|
|russell-terrier|0.343|6.8|1|1.02|M|button|carrot|smooth 2|prd 60, tri 40|1, 1.3, 0.8, 5, 65|1.73|
|bichon|0.267|6.8|0.8|1.1|S|drop|curl|curl-furn 5|whi 100|0.9, 1.4, 0.9, 12, 80|1.49|
|miniature-schnauzer|0.330 c|7.0|0.95|1|L|button|carrot|wire 3|psa 70, blk 15, bta 15|0.98, 1.2, 0.8, 10, 60|1.36|
|boston-terrier|0.400 c|8.4|1|1|B|bat|screw|smooth 1|bwh 75, pbr 25|0.95, 1.2, 1, 10, 0|1.06|
|rottweiler|0.622 c|46.5|1|1.1|M|drop|sabre|double 2|bta 100|1, 0.8, 1.3, -3, 5|1.01|
|west-highland|0.267|7.9|0.75|1.05|M|prick|carrot|wire 5|whi 100|0.95, 1.2, 1, 8, 75|0.80|
|dachshund|0.206 c|7.9|0.58|1.05|L|long|sabre|smooth 1.5|red 45, bta 45, brd 10|0.88, 1, 1.3, 5, 0|1.61|
|shiba|0.381|9.1|1|1.1|M|prick|curl|spitz 4|ssw 65, bta 25, whi 10|1, 0.8, 0.7, 3, 80|0.77|
|pembroke-corgi|0.279|12.2|0.68|1.12|M|prick|bob|double 4|ssw 75, tri 25|0.9, 1, 1.3, 5, 0|0.75|
|wheaten|0.457|15.9|1|1|M|button|carrot|long-furn 8|yel 100|1, 1.2, 0.9, 10, 70|0.72|
|doberman|0.673|36.9|1|1|L|drop|whip|smooth 1|bta 85, cta 15|1.08, 0.9, 0.8, 8, 20|0.69|
|cane-corso|0.648|45.1|1|1.08|S|drop|sabre|smooth 1.5|blk 45, gry 35, brd 20|1, 0.8, 1.3, -3, 0|0.68|
|cattle-dog|0.470|19.3|0.95|1.1|M|prick|sabre|double 3|rob 65, ror 35|1.02, 0.8, 0.9, -8, -20|0.51|
|springer|0.495|20.4|1|1.05|M|long|plume|long 5|bwh 50, rwh 50|1.05, 1, 1, 0, 10|0.50|
|whippet|0.508|14.7|1|1.05|L|rose|whip|smooth 1|fwn 35, brd 35, whi 15, gry 15|1.12, 0.7, 0.7, -8, -45|0.46|
|vizsla|0.565|24.3|1|1.05|M|long|otter|smooth 1.5|red 100|1.08, 0.9, 0.8, 0, 15|0.43|
|samoyed|0.537|22.1|1|1.05|M|prick|curl|spitz 8|whi 100|1, 1, 1, 0, 80|0.43|
|miniature-pinscher|0.286|4.1|1|1|M|prick|whip|smooth 1|red 65, bta 35|0.95, 1.5, 0.7, 12, 50|0.40|
|mastiff|0.768 c|77.1|1|1.12|S|drop|sabre|smooth 2|fwn 65, brd 35|0.92, 0.7, 1.5, -5, -20|0.39|
|old-english-sheepdog|0.559 c|34.0|1|1|M|drop|bob|long-furn 15|gwh 100|0.95, 1, 1.5, 0, 0|0.38|
|bulldog|0.368 c|20.4|0.8|1|B|rose|screw|smooth 1|fwn 40, prd 40, brd 20|0.86, 0.9, 1.5, 0, -30|0.67|
|german-shorthair|0.584|26.1|1|1.05|M|long|otter|smooth 1.5|rol 70, cho 30|1.1, 0.9, 0.8, 0, 20|0.36|
|great-dane|0.787|64.1|1|1|L|drop|sabre|smooth 1|fwn 35, brd 25, blk 25, gry 15|1.1, 0.7, 1, 5, -20|0.31|
|great-pyrenees|0.718|45.8|1|1.05|M|drop|plume|spitz 9|whi 100|0.95, 0.7, 1.3, -3, 0|0.27|
|rough-collie|0.610|28.3|1|1.1|L|semi|plume|spitz 9|ssw 65, tri 20, blm 15|1.05, 0.8, 0.8, 5, -15|0.26|
|malinois|0.610|27.2|1|1|L|prick|sabre|double 3|sab 100|1.1, 0.8, 0.7, 0, -10|0.25|
|ridgeback|0.648|35.2|1|1.08|M|drop|sabre|smooth 1.5|red 100|1.06, 0.8, 0.9, 0, 5|0.25|
|greyhound|0.692 c|29.5|1|1.05|L|rose|whip|smooth 1|fwn 30, brd 35, blk 15, gry 20|1.15, 0.7, 0.7, -8, -50|0.24|
|papillon|0.241|3.4|0.95|1.08|M|prick|curl|long 7|prd 50, tri 50|0.95, 1.4, 0.7, 10, 80|0.22|
|duck-toller|0.483|19.3|0.97|1.08|M|drop|plume|long 5|ssw 100|1.02, 1.1, 0.9, 0, 45|0.20|
|akita|0.660|45.4|1|1.1|M|prick|curl|spitz 5|ssw 40, brd 35, whi 25|0.98, 0.8, 1, 3, 80|0.20|
|basset|0.349|23.8|0.6|1.12|L|long|sabre|smooth 2|tri 65, prd 35|0.86, 0.7, 1.5, -10, 60|0.20|
|malamute|0.610|36.3|1|1.08|M|prick|curl|spitz 6|gwh 70, bwh 20, rwh 10|1, 0.8, 1, -5, 60|0.19|
|dalmatian|0.546 c|26.1|1|1.02|M|drop|sabre|smooth 1.5|spb 75, spl 25|1.08, 0.9, 0.8, 5, 10|0.12|
|newfoundland|0.686|56.7|1|1.08|M|drop|plume|long 8|blk 80, cho 10, pbk 10|0.92, 0.7, 1.5, -3, -10|0.16|
|saint-bernard|0.711 c|65.8|1|1.08|S|drop|sabre|long 6|prd 100|0.9, 0.7, 1.5, -5, -15|0.17|
|american-staffordshire|0.457|24.9|1|1.05|S|rose|whip|smooth 1|brd 30, fwn 25, gry 25, pbr 20|1, 1, 1.2, 0, 0|0.32|
|staffordshire-bull|0.381|14.1|0.95|1|S|rose|whip|smooth 1|brd 45, fwn 30, gry 25|0.96, 1, 1.2, 0, 0|0.07|
|scottish-terrier|0.254|9.1|0.68|1.05|L|prick|carrot|wire 5|blk 60, brd 25, yel 15|0.92, 1.1, 1.2, 5, 75|0.15|
|irish-setter|0.660|29.5|1|1.05|L|long|plume|long 6|red 100|1.12, 1.1, 0.9, 5, 15|0.12|
|shar-pei|0.483|23.8|1|1|S|button|curl|smooth 2|fwn 60, blk 20, cho 20|0.95, 0.9, 1.2, 0, 80|0.21|

The table covers 160,052 of 184,924 rows, or 86.6%. The rounded shares add to 99.97%. Of `chihuahua`, 7% (405 of 6,097 rows) take the `long` coat at 4 cm. Of `dachshund`, 45% (1,148 of 2,570 rows) are miniatures with M multiplied by 0.55 and W by 0.82. The builder stores the table as `src/things/dog-breeds/breeds.json` and may add rows without other changes.

### Body from the numbers

- Hip height is h = 0.938 W, chosen to match the measured dogs in `animal-rigs-and-locomotion`.
- Build is k = M ÷ (W/s)³. The Labrador gives 153.6 kg/m³. Girth is q = √(k/153.6 × 1.07/L), limited to 0.75 to 1.35. Over the table q runs from 0.77 (greyhound) to 1.33 (Chihuahua), so no row meets a limit.
- Chest depth is 0.47 q W/s and chest width is 0.29 q W/s. Waist depth is 0.68 of chest depth, or 0.52 for skull L with the `smooth` coat. These ratios are chosen.
- Fore limb length is 1.20 h, above the 1.18 h that the rig requires. The scapula has 0.24 of it, upper arm 0.27, forearm 0.31 and forefoot 0.18. When s is below 0.8 the split is 0.28, 0.27, 0.25 and 0.20. The upper arm stays at 0.27 as the Jena study found.
- Hind limb length is 1.20 h, split 0.34 thigh, 0.36 shank and 0.30 hindfoot.
- Paw width is 0.052 m × (M/30)^(1/3).- Head length is a fraction of W/s by skull type. The skull types are chosen inside the measured range of 42.2% to 87.2%.

|Skull|Width ÷ length|Muzzle ÷ head length|Stop angle|Head length ÷ (W/s)|
|---|---|---|---|---|
|L, long|0.48|0.52|15°|0.44|
|M, medium|0.58|0.46|35°|0.41|
|S, short|0.68|0.33|55°|0.36|
|B, flat|0.82|0.15|80°|0.33|

Individuals vary. Height is multiplied by 1 + 0.04 n, where n is a normal draw limited to ±2, then by 1.03 for males and 0.97 for females. Mass follows the cube of that factor times a condition factor from 0.92 to 1.15. Mass is capped at 1.35 times the breed mass. The largest Great Dane is 0.876 m and 86.5 kg, and the smallest Chihuahua is 0.170 m and 1.48 kg. These spreads are chosen.

### Ears and tails

Each type is a set of numbers, not a separate model, so mixes can fall between types. Length is a fraction of head length for ears and of W/s for tails. Lift is 0 for hanging and 1 for upright. Values are chosen.

|Ears|Length|Width ÷ length|Lift|Fold height|
|---|---|---|---|---|
|prick|0.45|0.65|1.0|none|
|bat|0.50|0.75|1.0|none, rounded tip|
|semi|0.45|0.65|0.85|0.70|
|button|0.40|0.75|0.60|0.45|
|rose|0.38|0.60|0.45|0.35, folded back|
|drop|0.48|0.75|0.15|0.10|
|long|0.75|0.60|0.0|0|

|Tail|Length|Base thickness ÷ W/s|Rest curl over five joints|Fringe ÷ coat length|
|---|---|---|---|---|
|otter|0.55|0.085|0°|0.8|
|plume|0.60|0.050|20°|2.0|
|sabre|0.60|0.055|30°|1.0|
|whip|0.60|0.035|15°|0.5|
|curl|0.50|0.055|270°|1.6|
|carrot|0.38|0.060|5°|1.0|
|screw|0.05|0.050|90°|0.5|
|bob|0.10|0.050|0°|1.0|

Poodles, terriers, boxers and rottweilers have natural, uncropped ears. Tails of `bob` breeds are drawn as docked or naturally short for 60% of dogs, and at 0.45 length with the `sabre` curl for the rest. The 60% is chosen.

Ears and tails move on the springs of the rig. This item supplies stiffness as (1 − 0.6 × length ratio), so long ears lag more than short ones.

### Coat

Coat is four genes and two numbers.

|Coat|Furnishings F|Long l|Curl C|Undercoat u|Hair stands at|
|---|---|---|---|---|---|
|smooth|f/f|L/L|c/c|0|5°|
|double|f/f|L/L|c/c|1|20°|
|long|f/f|l/l|c/c|0.5|15°|
|spitz|f/f|l/l|c/c|1.5|55°|
|wire|F/F|L/L|c/c|0.7|40°|
|long-furn|F/F|l/l|c/c|0.3|10°|
|curl-furn|F/F|l/l|C/C|0.3|60°|

One F is enough for a moustache, eyebrows and leg hair. Hair is long only with l/l. A dog with L/l has its parents' mean length multiplied by 0.35, and never less than 1 cm. C/C gives curls of 8 mm radius, C/c gives waves 25 mm long and c/c is straight. Dogs without F but with C and l/l get the curly coat with a clean face. Undercoat, standing angle and length are averaged over ancestors, then adjusted by the genes. The L/l factor, radii and angles are chosen.

Hair length changes over the body. Multiply flank length by 0.25 on the face and lower legs, 1.0 on the back, 1.3 on the ruff, 1.6 on the back of the thighs and forelegs for `long`, and 1.5 on the ears for `long`. Furnished dogs use 0.8 on the muzzle and brows and 1.0 on the legs. The ground clears the coat: any hair that would reach below 0.02 m above the ground is cut there.

Grooming is a number from 0, clipped to 1.5 cm, to 1, full length. Poodles, doodles, Havanese, Shih Tzu, Maltese, Yorkshire Terriers and Bichons draw it from 0.1 to 0.6. Other dogs use 1. Show clips are not used. In May and October dogs with u of 1 or more have a slightly ragged flank, with 10% of cards at 1.4 times length. These values are chosen.

### Colour

Each colour code is a full genotype. A purebred uses its code directly. A mix takes one allele at each locus from each parent.

|Code|Meaning|Genotype beyond the defaults|
|---|---|---|
|blk|black|KB/KB|
|cho|chocolate|KB/KB, b/b|
|gry|blue grey|KB/KB, d/d|
|yel|yellow to cream|e/e, KB/KB, i 0.45|
|red|solid red|e/e, KB/KB, i 0.90|
|whi|white|e/e, KB/KB, i 0|
|fwn|fawn with dark mask|EM/EM, ay/ay, i 0.40|
|sab|sable with dark mask|EM/EM, aw/aw, i 0.55|
|ssw|sable or red with white trim|ay/ay, S/sp, i 0.70|
|sad|saddle|EM/E, asa/asa, i 0.60|
|bta|black and tan|at/at, i 0.75|
|cta|chocolate and tan|at/at, b/b, i 0.70|
|tri|black, tan and white|at/at, S/sp, i 0.75|
|rtr|chocolate, tan and white|at/at, b/b, S/sp, i 0.70|
|brd|brindle|kbr/kbr, ay/ay, i 0.60|
|pbr|brindle and white|kbr/kbr, ay/ay, sp/sp, i 0.60|
|blm|blue merle|at/at, M/m, S/sp, i 0.70|
|rem|red merle|at/at, b/b, M/m, S/sp, i 0.70|
|bwh|black with white trim|KB/KB, S/sp|
|rwh|red-brown with white trim|KB/KB, b/b, S/sp|
|pbk|black and white patches|KB/KB, sp/sp|
|prd|red and white patches|e/e, KB/KB, sp/sp, i 0.70|
|gwh|grey with white face and legs|aw/aw, S/sp, i 0.10|
|psa|pepper and salt|aw/aw, i 0|
|rob|blue speckled|at/at, sp/sp, T/T, i 0.70|
|ror|red speckled|e/e, KB/KB, sp/sp, T/T, i 0.75|
|rol|liver speckled|KB/KB, b/b, sp/sp, T/T|
|spb|black spots on white|KB/KB, sp/sp, T/T, large spots|
|spl|liver spots on white|KB/KB, b/b, sp/sp, T/T, large spots|

The defaults are E/E, ky/ky, B/B, D/D, m/m, S/S and t/t. Evaluate a genotype in this order.

1. If e/e, the coat is all red pigment. Nose and eye rims stay dark, or brown with b/b.
2. Otherwise, with any KB the coat is all dark pigment. With kbr and no KB, red areas carry dark stripes. With ky/ky the A locus decides, in the dominance order ay, aw, asa, at.
3. b/b turns dark pigment to chocolate and d/d to blue grey. Both together give lilac.
4. M/m breaks dark pigment into patches at 45% diluted area. It does nothing visible to red pigment.
5. S/sp makes the chest, feet, tail tip and a possible blaze white, covering 8% to 25% of the dog. sp/sp covers 45% to 85%.
6. T/T or T/t puts dark or red flecks of 4 to 12 mm in white areas. Large spots are 20 to 30 mm.
7. One EM adds a dark mask over the muzzle and to the eyes, unless e/e.

A drawn M/M becomes M/m, because double merle dogs are often deaf and blind and that is not an ordinary coat colour. The parameter i is red depth. It is averaged between parents and varied by ±0.10.

Pigment colours in sRGB, chosen: black `#1B1918`, chocolate `#4A2C1C`, blue grey `#5B6067`, lilac `#8A7A70`, red at i 0 `#EFE9DC`, at 0.45 `#D3A869` and at 0.90 `#8F4A20`, blended in linear light between those points and held beyond 0.90. White hair is `#F2EFE8`. Eyes are brown `#3A2314`, amber `#8A5A22` with b/b, and blue `#8FB3C9` for 40% of huskies and 20% of merles, half of those in one eye only.

### Mixes

Sizes combine by geometric mean, so a cross of a small and a large dog falls between them in proportion. For parents with weights a:

- W/s = exp(Σ a ln(Wᵢ/sᵢ)), s = Σ a sᵢ, W = s × W/s.
- k = exp(Σ a ln kᵢ), M = k (W/s)³.
- L, skull, ear, tail and style numbers are weighted means.

|Cross|W, m|M, kg|h, m|
|---|---|---|---|
|Golden × standard Poodle|0.578|27.1|0.542|
|Bernese × standard Poodle|0.610|31.9|0.572|
|Labrador × German Shepherd|0.597|30.9|0.560|
|Cocker × miniature Poodle|0.356|8.0|0.334|
|Maltese × toy Poodle|0.229|2.5|0.215|

Coat and colour genes pass by descent. Each ancestor's colour code is drawn from its row unless `fix.parentColours` gives it. Two parents of one breed count as purebred for name and kind, but with codes given they still pass genes by descent. Each parent gives one of its two alleles at each locus, chosen by a fair draw, and four or eight ancestors run through two or three generations of the same rule. A first-generation goldendoodle is always F/f, l/l and C/c, so long, wavy and moustached. Crossed again with a poodle, half are C/C and curly.

Ears of a mix take the mean lift with ±0.15 for the dog and up to ±0.20 between its left and right ear. A lift from 0.70 to 0.90 folds the tip. White patches, merle patches and stripes are placed from the dog's own stream, so littermates differ.

No drawn cross has ancestors whose masses differ by more than 6 to 1. This is chosen to allow a Golden with a miniature Poodle, 5.2 to 1, and not a Chihuahua with a Great Dane, 28 to 1. `compose` accepts wider crosses, with q limited as above.

### Which dogs exist

|Kind|Share|Source|
|---|---|---|
|Purebred|54.6%|Canadian owner survey|
|Doodle or other poodle cross|13.6%|chosen, 30% of mixes|
|Other two-breed cross|9.1%|chosen, 20% of mixes|
|Mutt|22.7%|chosen, 50% of mixes|

**Purebreds** use the share column with a floor of 2.00% for the CKC top ten and the Bernese, because licences undercount breeds that are newly popular. Poodles are one breed for this rule. Havanese, French Bulldog, Shetland Sheepdog, Cavalier, Portuguese Water Dog and Bernese are below the floor. Raising them adds 12.00 − 7.23 = 4.77, and all shares are then divided by their new total, 99.97 + 4.77 = 104.74. A Labrador has 11.14/1.0474 = 10.64% and each raised breed 1.91%.

**Doodles**, in percent, chosen: goldendoodle 26, labradoodle 14, cockapoo 14, cavapoo 10, maltipoo 10, bernedoodle 8, aussiedoodle 6, Shih-poo 6, sheepadoodle 4, havapoo 2. Goldendoodles, labradoodles and aussiedoodles use the standard Poodle for 60% and the miniature for 40%. Bernedoodles and sheepadoodles use the standard. Maltipoos and havapoos use the toy. The others use the miniature. Of all doodles 60% are first generation and 40% are crossed back to the same poodle, with four ancestors of which three are poodles.

**Other two-breed crosses** draw both parents by share and redraw the second until it is a different breed and within the 6 to 1 limit.

**Mutts** have four ancestors for 60% and eight for 40%. Shares are multiplied by a chosen 3 for huskies and 2 for German Shepherds, Labradors, Beagles, Cattle Dogs, Chihuahuas and pit bull types. Each ancestor is redrawn until all are within 6 to 1. They get the tag `rescue` for 70%.

After 40 redraws the generator keeps the last ancestor that passed, so it always ends.

**Pit bull types.** The rows `american-staffordshire` and `staffordshire-bull` are prohibited in Ontario. A dog drawn as a purebred of either has the tag `restricted`. Nothing in this item makes it aggressive. A mix with at least half its ancestors from these rows has the tag `lookalike`. Bylaw and shelter items may read the tags. American Bulldogs are not named in the law and have no tag.

### Growing up and growing old

Mass as a fraction of adult mass, joined by straight lines against the logarithm of age:

|Class, adult mass|8 weeks|12 weeks|Half grown|Adult|
|---|---|---|---|---|
|Toy, under 6.5 kg|0.30 c|0.442|17 weeks|44 weeks c|
|Small, to 12 kg|0.26 c|0.394|17 weeks|48 weeks c|
|Medium, to 25 kg|0.21 c|0.351|19 weeks c|56 weeks|
|Large, to 45 kg|0.162|0.279|20 weeks c|70 weeks c|
|Giant, over 45 kg|0.13 c|0.229|21 weeks|100 weeks|

A "c" is chosen between the sourced neighbours. Height fraction is mass fraction to the power 0.4, chosen because puppies are leggier than a scaled adult. A twelve-week Golden Retriever has 0.279 × 29.48 = 8.23 kg, a height factor of 0.600, W 0.347 m and h 0.325 m.

For height fraction g, the head is g^−0.35 larger relative to the body, paws g^−0.25 larger and muzzle length 0.6 + 0.4 g of adult proportion. Coat length is multiplied by g², with a floor of 1 cm, and undercoat is at least 0.8. Prick ears hang at lift 0.3 until 12 weeks and rise to full lift by 20 weeks. Puppies use bounce raised by 0.3, limited to 1.5. Adult coat colour changes, such as the Yorkshire Terrier's, are not modelled. No dog younger than 8 weeks exists in this item, so Dalmatian spots are always present, and none younger than 16 weeks is given to a street walk.

Senior age S is 11 years for toy and small dogs, 10 for medium, 8.5 for large and 7 for giant dogs. These are chosen.

- **Greying** is clamp((age − 0.65 S)/(0.55 S), 0, 1). It starts at the chin, then covers the muzzle by 0.4, the brows by 0.6 and the cheeks and paws by 1. It blends dark and red pigment toward `#D9D5CC` by up to 85%. White and cream dogs show little change, as in life. A chosen 4% of dogs aged one to four have a grey of 0.35. `dog-behaviour` may choose anxious dogs for it through `fix.grey`.
- **Stiffness** is 0.8 × clamp((age − S)/4, 0, 1), passed to the rig's `style.stiffness`. The comfortable walking speed offered to owners is multiplied by 1 − 0.35 × stiffness.
- **Eyes** cloud by up to 40% toward `#9FB0BE`, following stiffness. The back sags by up to 0.02 W and the cheeks thin.

At 12 years a Golden has greying 1, stiffness 0.8 × 3.5/4 = 0.70 and speed factor 0.755. Moss, at 10 years, has greying (10 − 7.15)/6.05 = 0.47 and stiffness 0. Fern, at 3 years, has 0 for both.

`draw` counts age back from a fixed date, 1 January 2026, chosen so that a seed gives the same `born` on every game day. The dog then ages with the game date. `fix.age` holds an age for dogs whose age never changes in `src/care.ts`.

Ages for drawn dogs, chosen: 4% from 16 weeks to 6 months, 9% from 6 to 18 months, 62% from 18 months to S and 25% from S to 1.5 S, uniform inside each band. No dog dies of age in this item.

### Gait by breed

The profile sent to the rig holds h, M, limb lengths, foot size and style. The rig turns them into motion with its own formulas. Every dog, puppies included, sends its own h and M with `bind` size 1, so nothing is scaled twice. The rig spec's `bind(id, rig, mass, pose, size)` takes no profile, so its owner must first add one for each dog.

|Dog|h, m|Walk to trot v1, m/s|Frequency at v1, Hz|Trot to gallop v2, m/s|
|---|---|---|---|---|
|Chihuahua|0.179|0.936|2.668|2.260|
|Dachshund|0.194|0.974|2.211|2.352|
|Labrador|0.548|1.639|1.806|3.957|
|Greyhound|0.649|1.785|1.816|4.307|
|Great Dane|0.739|1.903|1.616|4.594|

Old English Sheepdogs, and mixes with half or more of that ancestry, ask for the rig's pace gait, which replaces the trot over its whole range from v1 to v2, because their standard allows it. All other dogs trot. Top speed offered to behaviour items is 9 × √(h/0.56) m/s, times 1.6 for greyhounds and whippets, 0.75 for skull B and 0.80 for s below 0.8. It is 15.5 m/s for a greyhound and 4.2 m/s for a dachshund. The factors are chosen. Walking pace is min(1.5, 0.9 v1), so 0.84 m/s for a Chihuahua and 1.48 m/s for a Labrador.

Fifteen adult rows have h below 0.279 m and so take the 0.1675 m Coutts steps one at a time by the rig's rule of 0.6 h. The smallest dog in the game, an eight-week Chihuahua, has h of about 0.098 m, and 3 h = 0.29 m is still above the riser, so no dog is refused a stair.

## States and edge cases

**Loading.** `show(record)` returns a view at once. Its `ready` resolves when the shared body, the shared textures and the shaped vertices are on the GPU. Until then nothing is drawn and the caller waits. If the shared files fail, `ready` rejects once with `dog-assets`, one retry follows after 5 s and shows as a new `ready`, and callers show no dog. There is no grey stand-in.

**Startup.** An error thrown in any feature's `setup` stops every feature and the map. `setup` therefore registers its services, starts loading without waiting, and never throws for a missing file. No function here throws: `compose` and `show` return null for a refused record, and `check` gives the reasons.

**Late results.** Each view has a generation number. A result for a disposed or changed view is dropped and its slot is freed. Calling `dispose` twice is harmless.

**Unknown data.** A record with an unknown breed ID, zero parents, a parent count other than 1, 2, 4 or 8, a birth date after today or an age under 8 weeks is refused by name. A breed removed in a later version leaves an alias row in `breeds.json` that names its replacement, so a saved record still loads and reports the change. An ID with neither row nor alias is refused.

**Full house.** The renderer has 12 slots on laptop and 8 on phone. A request beyond that waits in order of distance. Owners must ask `room()` before bringing a new dog into view, so a dog never appears late in front of the player. A dog already shown is never dropped for another.

**Growth.** Age is worked out from the game date when a view is made. A pinned or jumped clock sends no midnight event, so each update compares the year, month and day of `ctx.clock.current()` with the last ones seen. After a change, a dog takes its new size once no camera can see it. A visible dog never changes size.

**Reload.** Records persist in the owner's save data. Views, slots and shaped vertices do not. The same record draws the same dog after a reload, on another day and on another profile.

**Weather.** Rain and swimming set `wet` from 0 to 1. At 1 coat length is multiplied by 0.75, standing angle by 0.3, colour by 0.65 and roughness by 0.5. Rain adds 1/120 per second in heavy rain, a swim sets 1, the rig's `shake` removes 0.5 and air dries at 1/900 per second. `mud` from 0 to 1 darkens feet and belly. Snow settles on the backs of dogs with u of 1 or more. `surface-weather-layer` gives a depth and no cover, so the chosen cover is 30% × clamp(`snowDepthM`/0.02, 0, 1), from `sample` at the ground under the dog, or 0 when it returns null. Breath belongs to `steam-and-breath`.

**Heat and cold.** Jackets and boots belong to `pet-items`. Panting and shivering belong to `dog-behaviour`.

**Injury and falls.** The rig and `damage-model` own them. `limp` is passed through to the rig. When a dog is knocked down, the coat follows the bodies.

**Contact.** This item adds no collision. The rig's driven capsule uses M and the trunk size from the record, so a 2.3 kg dog and an 86 kg dog push back differently. Health stays separate. `damage-model` registers every walked dog at 20 kg, which gives a maximum of 60, and its `registerBody` throws when a saved body has another maximum. Record mass therefore never goes to `registerBody` for those keys, or an old save could stop the game from starting.

**Indoors and glass.** Dogs are drawn the same indoors and through windows. Rooms decide visibility.

**Reduced motion.** Ear and coat sway halve. Gait does not change.

**Bad proportions.** After shaping, the builder's check rejects a body whose elbow is below the ground, whose jaw meets the chest at 20° of neck flexion, or whose trunk clears the ground by less than 0.03 m. The table must pass with no rejection. For a caller's own extreme mix, the trunk is raised to that clearance.

## Interfaces

### Provided

The thing is `src/things/dog-breeds/`, retrieved with `ctx.get('dog-breeds')`.

|Function|Use|
|---|---|
|`breeds`|Read-only table rows|
|`draw(seed, options)`|A record. Options limit kind, mass, age or place|
|`compose({id, seed, parents, born, sex, fix, tags})`|A record for a named dog, or null|
|`check(record)`|List of problems, empty when valid|
|`body(record, date)`|W, h, M, age stage, greying, stiffness, walking pace and top speed, without drawing|
|`profile(record, date)`|Rig profile for `animal-rigs-and-locomotion`|
|`room()`|Free slots|
|`show(record, {date, signal})`|A view, or null|
|`describe(record, date)`|Words for the dog, below|
|`voice(record, date)`|Mass, skull type and age, for `animal-vocal-sounds`|

A view has `ready`, `rig`, `root`, `socket(name)`, `wet`, `mud`, `groom`, `limp`, `cost()` and `dispose()`. The sockets are the rig's `mouth`, `collar`, `back`, `carry` and feet. A small ring mesh named `Lead_loop` follows `collar`, 0.012 m below the neck. It must be a mesh, because `src/pet-walk.ts` clones it as the visible `SpareClip`. `neckGirth`, `chestGirth` and `backLength` in metres let `pet-items` fit collars and coats.

`describe` returns keys for `localized-text-system` in English and French: size word, coat, main colour, markings, ears, tail, age word, breed text and a list of three marks that most distinguish this dog. Size words are tiny below 4 kg, small below 12, medium below 25, large below 45 and huge above. Breed text is the breed name, a doodle name, "Labrador cross" when one breed has at least half, or "mixed breed". Every word comes from the values that shape the visible dog.

### Hooks for dependents

- `dog-behaviour` gets `body`, breed parents and tags. It owns temperament and chooses movement. It may supply `fix.grey`.
- `quest-lost-pet` gets `describe`, and `same(a, b)`, which counts matching marks from 0 to 3, so that witnesses can confuse similar dogs.
- `job-dog-walker` and `pet-service-workers` get `room()` and six dogs at full detail on laptop.
- `job-veterinary-assistant` gets age, mass, girths and `limp`.
- `pet-items` gets sockets, girths and coat length under straps. Hair within 0.03 m of a fitted strap is pressed to 0.3 length by `press(region)`.
- `animal-vocal-sounds` gets `voice`.
- `dog-ownership-life`, `player-pet-ownership` and `service-and-working-animals` get `draw`, `compose` and saved records.

### Used

- `animal-rigs-and-locomotion`: the `paw` rig of 33 joints, `validateProfile`, `bind`, the style fields and `walk.rigLab`. No source for it exists in `src/things` on 24 December 2026. Its milestones 1 to 3 must be built before this item's milestones 1 and 3, its milestone 5 before anything here uses `shake` or `lower`, and its milestone 8 before falls or a held lead. This item does not write another controller.
- `asset-pipeline`: `build`, `check`, `readAsset` and `loadLevel`. Its spec says nothing about shape keys, so this item's Blender script also writes `shapes.bin`, a list of vertex offsets, which `src/things/dog-breeds/` loads itself.
- `material-library`: metal and fabric for collars only. Its catalogue has no hair, eye, nose, leather or wet surface, and `registerFinish` accepts only a finish based on a catalogue parent. This item owns those shaders itself.
- `level-of-detail`: `registerPart` with evidence. Without evidence that item draws L0. Parts that share a `batch` are all raised to L0 when their levels differ, so each dog gives its own `batch` name although this item draws them together.
- `performance-budget`: `registerCost` and the caps. `limits()` throws without a calibrated session, so it is called only in a measuring run.
- `surface-weather-layer`, `weather-system` and `game-clock`: weather and date. Storage belongs to each dog's owner.
- `requires` lists each of these that this item calls through `ctx.get`, and `damage-model`.
- `animal-behaviour-framework`: `registerSpecies` is called by `dog-behaviour`, not here. This item gives it mass, pace and top speed.

### Existing code

`src/dog-walk.ts`, `src/pet-walk.ts` and `src/park-dogs.ts` are not features and cannot call `ctx.get`. In milestone 7 `setup` hands them a drawing provider: it sets one on `ctx.people.dogs`, which `PetWalk` also reaches through its crowd, and one for the park in a `WeakMap` keyed by the physics world, as `parkDogs` does. Cleanup clears both. A dog whose view is not ready is left out of `dogs.visible`. The crowd moves before the features update, so the lead line is redrawn after the rig has solved.

|Today|Change|
|---|---|
|`dogRoutes`, `walkingDog`, resident tags and the limits of two walked dogs, one on mobile, including `reserved`|Keep as they are until `dog-ownership-life` takes over the routes.|
|`dogClear`|Gains an optional reach of max(0.44 m, half the body length). The dog stays 0.76 m to the side.|
|`dogSlot`, `groundLegs`, `walkTime` in `src/dog-walk.ts`|`dogSlot` keeps its name and `pose` signature and draws a view. The rig replaces the other two. The lead line stays. `src/trail-host.ts` reads `pool[].root.position`, which is always 0 today because only the child model moves. The new root stands at the dog.|
|`Companion.scale`, 0.86 to 1.08|Ignored for drawing. Its random draw stays in place so later draws do not shift.|
|`PetWalk`, `care.ts`, key `oak.care.1`|Keep. Records for Fern and Moss are constants, so the save format does not change. The collar ring must stay where the kneeling palm reaches it, because `fasten` needs a gap under 0.015 m.|
|`canine` in `src/park-canine.ts`|Keeps returning `mesh`, `pose` and `jaw`. `jaw` becomes the `mouth` socket. Until the view is ready it is an empty object placed by today's numbers, and `mesh.visible` is false, so no fetch is offered.|
|`fetchPose`, `fetchBall` and the 7.786 s fetch|Keep. `fetchPose` supplies the path, and the rig supplies the feet. The path asks for 22 to 24.5 m/s² in its fast parts, above the rig's grip of about 7.85 m/s², so feet may slide there. `lower` must reach the ball at 3.961 s.|
|`animalContacts` spheres in `animals.ts` and `population.ts`|The rig body, owner `animals`, replaces each sphere through `bindPhysics(rig.body, key)`, repeated on each rig `body` event. Keys such as `animal:park/retriever` and the registered masses stay. `bindPark` still answers `parkDogs`.|
|`dog.glb`, `moss.glb`, `tools/dog.py`, `tools/moss.py`|Delete in milestone 7, after the changes below, with the `dog` and `moss` recipes in `tools/things/asset-pipeline/rebuild.mjs`.|

Callers that read only `dogs.visible`, `routes`, `end`, the pool's `root` or `care.ts` need no change: `src/connections.ts`, `src/trail-host.ts`, `src/crowd.ts`, `src/satchels.ts`, `src/life.ts`, `src/main.ts`, `src/park.ts`, `src/things/held-props-and-grips/`, `src/things/resident-model/bodies.ts`, `src/things/character-animation/owners.ts`, `src/things/inventory-and-ownership/providers.ts`, `src/things/world-streaming/local.ts`, `tools/things/world-streaming/queries.mjs`, `tools/things/damage-model/visits.mjs`, `tools/things/economy/legacy.mjs`, `tools/things/inventory-and-ownership/coverage.mjs`, and `check.mjs` and `replay.mjs` in `tools/world/findings/contributor-activity-3/`. The dog flag in `src/encounters.ts` marks a bite and stays there until `dog-behaviour` claims it.

These name the old models or the functions that go, and change in milestone 7: `tests/dog-walk.test.mjs` (sets `dogs.asset` and tests `walkTime`, so it needs a stand-in provider), `tests/pet-replay.mjs` (paw names and `Lead_loop`), `src/dog-walk.ts`, `src/pet-walk.ts` (its loader builds the name from `'moss':'dog'`), and the scripts in `tools/`. The planted-paw test becomes a test that a planted rig foot moves at most 0.005 m while the walker rests. `tests/park-dogs.test.mjs`, `tests/pet-care.test.mjs` and `tests/pet-route.test.mjs` keep their assertions. The animal cases in `src/things/damage-model/population.test.mjs` keep the same keys and masses.

**QA control.** On localhost with `?qa`, `walk.dogs` offers `reset(seed)`, `make(spec, pose)`, `line(ids, spacing)`, `set(id, field, value)`, `level(id, 0 | 1 | 2 | 'auto')`, `clay(on)`, `camera(name)`, `report(id)`, `sample(count, seed)`, `fail(step)`, `legacy()`, `routes()`, `bring(tag, 'pass' | 'end')`, `cost()` and `ready`. It hides other dogs, and the player in every named view, and restores them on `reset`. It drives motion through the rig's `command` and `advance`. `line` and `make` use mean size, sex factor 1, condition 1 and no early grey unless seeds are given, and `line` spaces dogs 1.7 m apart by default. `bring` sets the walker's `Stroll.time` so that the walker passes the player or nears the route's end, and says why when that walker is not selected. The capture harness has only fixed and follow cameras with a 56° view and no look-at point, so `camera(name)` sets this item's own views. `registerCapture('dog-breeds', adapter)` supplies the wait name `dog-breeds/ready`.

## Coverage

This item owns what each dog looks like. Where dogs go is decided by the items that own them.

|Dogs|Placed by|Body|
|---|---|---|
|Fern|`care.ts`|Golden × Labrador, `fix` W 0.544 m, 25 kg, 3 years, colour `yel`, h 0.51 m|
|Moss|`care.ts`|Dachshund × miniature Schnauzer, `fix` W 0.277 m, 8 kg, 10 years, colour `bta`, h 0.26 m|
|Park retriever|`src/park-dogs.ts`|Golden Retriever, `fix` 30 kg, 4 years, colour `yel`|
|Park collie|`src/park-dogs.ts`|Border Collie, `fix` 20 kg, 4 years, colour `bwh`|
|Walked dogs|`dogRoutes`|`draw(52711 + tag + 104729 × slot)`, where tag is `companionSeed` or the walker's tag and slot is `identity.slot`, as in `dogKey`|
|Household, shelter, shop and service dogs|their owners' items|`draw` or `compose`|

For a route the generator needs a dog that is at least 16 weeks old and whose 1.6 × v1 × (1 − 0.35 × stiffness) is at least the walker's speed. Both are judged at 1 January 2026, so a route keeps its dog. It tries seeds 7,919 apart up to eight times. If all fail it uses a Labrador of mean size with `fix.age` 3 and the last seed, which reaches 1.6 × 1.639 = 2.62 m/s.

The number of current routes comes from the map at run time and has not been counted. In milestone 7 the builder runs `walk.dogs.routes()` and records the count, each tag and each dog. Routes exist only where `dogRoutes` finds paths. In Kitchener, `walk.go(3840, 2050, 0, 0.17)` rejected its promise with "Unavailable destination" on 23 December 2026. When Kitchener opens, its dogs use the same draw with no change here.

Variety: among 10,000 drawn dogs no two may share all of breed, colour code, pattern seed and size to the millimetre.

## Art direction

**Shape.** One closed body surface with one topology carries every dog. At most forty shape keys cover skull, stop, muzzle, jaw, lips, ears, neck, chest, tuck, loin, legs, feet, tail, skin folds and puppy proportions. The silhouette must identify the breed in flat grey. Shoulder blades, elbow, stifle and hock show under a smooth coat. Bulldogs, Pugs, Shar-Peis, Bassets and mastiffs get folds and hanging lips from shape.

**Coat.** Short hair is a strand normal map with a stretched highlight along the hair. Longer coats add fixed cards rooted on the body. Card length, angle and curl come from the record, and cards of a smooth dog collapse to nothing. Cards are cut out, never blended, and each card's root takes the colour of the skin below. Hair must break the outline of a long coat.

**Face.** Eyes sit in lids with a dark rim, a wet edge and a catchlight from the scene. Eye size follows head size to the power 0.7. Noses are pebbled and damp, black or brown by genotype. Whiskers are 10 cards. The mouth has teeth, tongue and gums.

**Pattern.** Masks are painted on the shared layout and moved by a per-dog offset, threshold and warp, different on each side. White spreads from chest and feet upward. Stripes follow the ribs.

**Wear.** Mud, damp, dust on feet and a faint tear stain on white faces. No text. Tags and collars belong to `pet-items`, except the plain collars and lead ring that Fern, Moss and the walked dogs have now.

**Sources of the art.** Blender scripts in `tools/things/dog-breeds/` run through `tools/things/asset-pipeline/asset.mjs` and export to `public/assets/things/dog-breeds/`. Photographs are for study only.

**Reference asset.** Render each review beside the adult on foot from `art-reference-set`, and large dogs beside the compact sedan as well. Label the sheet provisional until those two are approved.

### Drawing and budgets

The caps of 1.0 ms, 32 draws, 100,000 triangles and 32 MiB on laptop, and 2.0 ms, 16, 50,000 and 16 MiB on phone, are the chosen first caps of `performance-budget`. Nothing below has been timed. The builder must measure one dog at each level in milestone 1 before relying on these totals.

All dogs share one draw per surface and level. The vertex shader reads each dog's shaped vertices and joint matrices from textures by slot number. Shaping runs once when a dog is admitted, in slices of at most 0.5 ms per frame.

|Level|Body triangles|Coat triangles|Total|Vertices|Used when the longest side of the dog's projected box covers|
|---|---|---|---|---|---|
|L0|7,000|5,000|12,000|7,500|more than 340 px|
|L1|2,400|1,200|3,600|2,400|100 to 340 px|
|L2|700|300|1,000|700|100 px or less|

`level-of-detail` measures that box, not the withers. It moves to a coarser level only at 0.9 of a limit, so at 306 and 90 px. Shadows use L2. The pixel sizes are chosen starting points. A switch is used only with evidence that it cannot be seen. If a switch fails, the builder improves the reduced mesh or lowers its pixel size, and the totals below must still hold. Before milestone 6 supplies the evidence every dog is L0, 12 × 12,000 = 144,000 triangles, so the triangle cap is not claimed until then.

|Worst case|Laptop, 12 dogs|Phone, 8 dogs|
|---|---|---|
|L0|6 × 12,000 = 72,000|2 × 12,000 = 24,000|
|L1|2 × 3,600 = 7,200|4 × 3,600 = 14,400|
|L2|4 × 1,000 = 4,000|2 × 1,000 = 2,000|
|Shadows|12 × 1,000 = 12,000|8 × 1,000 = 8,000|
|Total triangles|95,200 of 100,000|48,400 of 50,000|
|Draws|3 levels × 2 surfaces + 2 for the one sun shadow map = 8 of 32|8 of 16|
|Main-thread time|1.0 ms, without the rig|2.0 ms, without the rig|

The camera has a 56° vertical view. A Labrador seen from the side is about 1.25 m from nose to tail. On a 720 px high view it covers 1.25 × 677/2.5 = 338 px at 2.5 m, where 677 is 360/tan 28°. On the 390 px phone view it covers 353 px at 1.3 m. The totals allow six dogs that near on laptop and two on phone. Any excess is still drawn at full detail, and `cost()` reports it. The rig adds 12 × 0.0083 = 0.10 ms on laptop and 8 × 0.0167 = 0.13 ms on phone to its own account.

|GPU memory|Size, MB|
|---|---|
|Pattern masks, 4 maps at 1,024, BC7 or ASTC 4×4 with mips|4 × 1.398 = 5.593|
|Strand colour and normal for six hair textures at 512|12 × 0.350 = 4.195|
|Coat card colour, coverage and normal, 2 maps at 1,024|2 × 1.398 = 2.796|
|Eyes, nose, mouth and pads, 2 maps at 512|2 × 0.350 = 0.699|
|Shaped vertices, 12 slots × 10,600 vertices × 16 bytes|2.035|
|Joint matrices, 12 × 33 × 64 bytes|0.025|
|Total|15.343|

That is 14.63 MiB, inside the phone cap of 16 MiB and the laptop cap of 32 MiB. The masks hold 16 channels: points, saddle, sable, mask, brindle, merle, two trims, four patch fields, ticking, spots, greying and dirt. The six hair textures are smooth, double, straight long, wire, wave and curl. The card map holds 64 pictures. The download is at most 6 MB, of which `shapes.bin` is at most 3 MB: 10,600 vertices × 40 keys × 6 bytes = 2.54 MB.

## Milestones

```json
[
  {
    "title": "Shape every breed from one body",
    "goal": "Build the shared body, the 67-row table, the record and the QA control. Show every breed standing on the dog rig in plain clay with correct height, mass, skull, ears and tail."
  },
  {
    "title": "Give every breed its coat, colours and face",
    "goal": "Add hair, cards, patterns, eyes, nose and wet, mud and grooming states so that each purebred is recognisable up close and at a distance."
  },
  {
    "title": "Make each breed move like itself",
    "goal": "Send each breed's profile and style to the rig. Show different step rates, carriage, ear and tail lag, pacing sheepdogs and small dogs on real steps."
  },
  {
    "title": "Breed doodles, crosses and mutts",
    "goal": "Combine two, four or eight ancestors with inherited coat and colour genes, uneven ears and true descriptions of each dog."
  },
  {
    "title": "Grow puppies and grey old dogs",
    "goal": "Derive size, proportion, coat, greying, cloudy eyes and stiffness from the birth date for every size class."
  },
  {
    "title": "Draw a full group within budget",
    "goal": "Draw twelve different dogs in eight draws with reduced levels that cannot be told from full detail, and recover from failed and late loads."
  },
  {
    "title": "Move the game's present dogs to the new bodies",
    "goal": "Replace Fern, Moss, the walked dogs and both park dogs without changing names, routes, masses, the fetch, leads or saves, then delete the old models and scripts."
  },
  {
    "title": "Populate both cities with a believable mix",
    "goal": "Draw every route dog and every requested household dog from the Canadian mix of breeds, crosses and ages, and report the result for all open parts of the map."
  }
]
```

## Acceptance checks

These checks were traced through code, data and the dependency specs. None has been run: this item and its rig are not built.

**Common setup.** Chrome at 960 × 600, scale 1, `when 2026-06-16T12:00:00-04:00`, Clear, `walk.dogs.reset(138)`, and `walk.dogs.ready` before each capture. **View F** is `walk.go(588.2, 172.3, 0, 0.18)` on the east soccer pitch in Waterloo Park, with dogs along the lane at 166.3 m south. The other views are set by `walk.dogs.camera(name)`, which milestone 1 delivers. **F wide** stands 10 m east of the player, 9 m up and 9 m south, looking 0.7 m up and 3 m north, with a 72° view. **F side** stands 12 m south of the lane, 0.4 m up, level and looking north, with a 40° view that spans 6.99 m each side at the lane. **F near** stands 1.6 m south of the named dog's withers and level with them, with a 40° view. These cameras never follow the player's aim. Dogs in `line` stand still, side on and facing east. Eight at 1.7 m apart run from 582.25 to 594.15 m east, and ten from 580.55 to 595.85.

1. Milestone 1, view F. With `clay(true)`, show the table in twelve pages of up to six, 1.7 m apart from 583.95 to 592.45 m east, since a wider row leaves the view and dogs 1.2 m apart would overlap. 67/6 = 11.2, so there are twelve pages. `report` gives W and M within 0.5% of the table for all 67, 33 joints each, a lowest foot point within 0.002 m of the pitch, trunk clearance of at least 0.03 m, and no rejected profile.
2. Milestone 1, F wide and F side. Show dachshund, French Bulldog, whippet, boxer, Shiba, corgi, Great Dane and Pomeranian in clay. Measured from the image masks in F side, the Great Dane's withers are 0.787/0.206 = 3.8 ± 0.1 times the dachshund's. Give the unlabelled F wide image to an agent that has not read the order: it names at least seven of eight.
3. Milestone 1, edge. `check` refuses a record with parent `unicorn`, with three parents, and with a birth date of 17 June 2026, each with one named problem, and nothing is drawn. `compose` of Chihuahua with Great Dane at n = 0 gives W/s = √(0.2005 × 0.7874) = 0.397 m, a valid body and q within 0.75 to 1.35.
4. Milestone 2, view F and F near. Show the CKC ten and the Bernese, adult and dry, the poodle in its standard size, in two pages. From F near each has visible lids, nose and hair at the outline. The Havanese, Poodle and Portuguese Water Dog have moustaches and the Golden does not.
5. Milestone 2, F wide. Show ten Border Collies coloured `bwh`, seeds 1 to 10. White covers 8% to 25% of each by `report`. No two have the same white outline, and no dog's left side mirrors its right.
6. Milestone 2, edge, F near. Set a Samoyed to `wet` 1. Flank length goes from 8 to 6.0 cm and standing angle from 55° to 16.5°. One `shake`, once milestone 5 of the rig delivers it, leaves `wet` at 0.50. Show a Dalmatian with `make`: the spots are 20 to 30 mm by `report`. No card shows a transparent edge or a floating root in a slow circle of the camera at 0.8 m.
7. Milestone 3, view F. Walk a Chihuahua and a Great Dane side by side, 1.0 m apart, from 584.2 m at 1.5 m/s for 4 s with rig commands. Both travel 6.00 ± 0.02 m. The Chihuahua trots, since 1.5 is above 1.05 × 0.936 = 0.98, and the Great Dane walks, since 1.5 is below 1.903. The Chihuahua makes at least 2.668/1.616 = 1.65 times as many strides. Planted feet move at most 0.005 m.
8. Milestone 3, Coutts steps. Stand at `walk.go(118.926, -11.091, 2.0299, 0.05)`. Send a Labrador and then a dachshund from (117.133, −10.205) to (108.886, −6.128) at 0.8 m/s. The Labrador moves each foot two treads at a time. The dachshund gathers on every tread, since 0.6 × 0.194 = 0.116 m is below the 0.1675 m riser. Repeat with `walk.dogs.camera` at the rig spec's wide eye, at (116.02, −2.07), 8.0 m up, looking at (113.01, −8.17), 3.7 m up, with a 60° view. No belly or ear passes through a step.
9. Milestone 3, F wide and edge. Move an Old English Sheepdog at 1.9 m/s: the left feet land together, then the right, because 1.9 is between 1.05 × 1.603 = 1.68 and its v2 of 3.87 m/s. A Golden at 1.9 m/s trots on diagonals. Supply a style with bounce 1.6: `validateProfile` names it, the view's `ready` rejects and the dog stays absent.
10. Milestone 4, view F. Show Golden × standard Poodle, seeds 1 to 8, in two pages of four. Set the poodle's colour with `fix.parentColours`, `yel` for the Golden. Every dog is F/f, l/l and C/c by `report`, with waves and a moustache, W 0.578 ± 12% and no two alike. For Golden × `red` poodle every coat is e/e and golden to red. For Golden × `blk` poodle every coat is black, because each is E/e with KB.
11. Milestone 4, F wide. Show eight mutts from seeds 101 to 108 with four ancestors. All masses in each pedigree are within 6 to 1. `describe` for each dog matches the picture: an agent given eight descriptions and the unlabelled image pairs at least seven.
12. Milestone 4, edge. Run `compose` for seeds 1 to 1,000 with two `australian-shepherd` parents and `fix.parentColours` of `blm` and `blm`. None is M/M. The share of M/m is 75 ± 6%, since M/M at 25% becomes M/m and four standard deviations are 5.5%. The same record made twice gives equal reports byte for byte.
13. Milestone 5, view F and F near. Show Golden Retrievers aged 12 weeks, 3 years and 12 years, seed 5, with size draws forced to the mean. The puppy has W 0.347 m and 8.23 kg. The old dog has greying 1.00, stiffness 0.70 and cloudy eyes. Walk the old dog at 1.0 m/s: joint swing is 1 − 0.3 × 0.70 = 0.79 of the adult's.
14. Milestone 5, F wide. Show black Labradors aged 4, 6, 8, 10 and 12 years, without early grey. Greying is 0, 0.10, 0.53, 0.96 and 1.00, from (age − 5.525)/4.675. The white spreads from the chin and never retreats between neighbours.
15. Milestone 5, edge. Run outside the capture harness, whose clock is fixed. Pin 16 June 2026, 23:59, with `walk.clockQA.pin`, show a dog that is 12 weeks old that day, then pin 17 June, 00:01, while it is in view: its size does not change. Turn the camera away for 1 s and back: it has the size for 17 June. A birth date giving 7 weeks is refused.
16. Milestone 6, performance. At 1280 × 720 in view F place 12 different dogs, six within 2.5 m of the camera, two at 5 m (a Labrador covers 169 px) and four at 14 m (60 px, or about 80 for a Great Dane), all walking. With the evidence of check 17 accepted, `cost()` reports at most 95,200 triangles, eight draws and 14.7 MiB. Outside the capture harness, with the real clock, the median of 21 samples is at most 1.0 ms on Ralph without the rig. At 844 × 390 with the phone profile, eight dogs, two within 1.3 m, four at 3 m (153 px) and two at 7 m (65 px), take at most 48,400 triangles, eight draws and 2.0 ms on the same machine. This is Ralph's figure for the phone profile, not a phone measurement.
17. Milestone 6, reduced against full. For all 67 rows and 20 mutts (seeds 201 to 220), freeze the pose and capture in view F and F wide at the pixel size of each switch, plus and minus 1 px, with `level` forced to the reduced level and then to 0. Every pixel is within 1 of 255 in each channel, and coverage is identical. Include the shadow. Any row that fails is drawn at the finer level at that size, and check 16 is repeated with that result.
18. Milestone 6, edge. `fail('shapes')` makes `ready` reject once with `dog-assets`. One retry comes 5 s later and succeeds. Dispose a view during its load: its slot is free and no late dog appears. Ask for a thirteenth dog: `room()` returns 0, the twelve do not change, and it is admitted when one leaves.
19. Milestone 7, normal view. Use `when 2026-06-16T08:00:00-04:00`, because from 6:00 to 10:00 every route walker has a dog and at noon most do not. Stand at `walk.go(388.976, 421.801, 1.5708, 0.2)` in Waterloo Park, choose from `routes()` the nearest route, and call `bring(tag, 'pass')`. At most two dogs show at once, one on mobile. The dog is a new body, its lead joins the hand and `Lead_loop` with a gap under 0.015 m at the ring, and the walker, name and path are those of the build before this item.
20. Milestone 7, wide view, at 08:00. With `camera` at an eye at (372, 436), 10 m up, looking at (392, 420), 1 m up, watch the same pair pass for 20 s. Then call `bring(tag, 'end')` and `camera('pair')`, which follows that pair, for the turn. The dog follows the turn, never enters the walker and plants its feet. Then visit the pet court with Fern chosen, again with Moss chosen, and the park dogs near (320, 650) while the west park is open, calling `legacy()` at each. The two places are over 400 m apart, so the dogs never show together. It lists Fern 25 kg, Moss 8 kg, retriever 30 kg and collie 20 kg in turn, each with one rig body and no sphere.
21. Milestone 7, edge. Load a save with `oak.care.1` made before this item, with Moss chosen and a walk in progress. As today, it loads as `pending` with `interrupted` true and `t` unchanged, Moss is still chosen, and `walk.go` moves the player to the handover point. In the same save a walked dog's stored health loads with its maximum of 60 and the game starts. Run one full 7.786 s fetch: the ball stays within 0.01 m of the `mouth` socket while carried. All tests pass. A search under `src`, `tests` and `tools`, leaving out audit folders and past findings, finds none of `dog.glb`, `moss.glb`, `'moss':'dog'`, `walkTime(`, `dog.py`, `moss.py` or the two recipes in `rebuild.mjs`.
22. Milestone 8, data. `sample(10000, 138)` gives 5,460 ± 199 purebreds, 1,360 ± 137 doodles, 910 ± 115 other two-breed crosses and 2,270 ± 168 mutts. Purebred Labradors number 10,000 × 0.546 × 0.1064 = 581 ± 94. Limits are four standard deviations. Every one of the 67 rows occurs at least once as a parent, counting purebreds and mixes. No drawn pedigree exceeds 6 to 1, and every dog under 8 weeks or with an invalid record is a failure.
23. Milestone 8, normal and wide view. Repeat the views of checks 19 and 20 at 08:00 with the three routes nearest that point from `routes()`, brought in one at a time. The dogs differ in breed or colour, and each matches the record that `routes()` gives for its seed. Then visit Lester Street at `walk.go(461.62, -688.55, -0.32, 0.17)` with `when 2027-01-20T13:00:00-05:00` and sky `Snow`, which gives a depth of 0.05 m where Clear gives 0, and place a Samoyed and a whippet with `make`: snow settles only on the Samoyed.
24. Milestone 8, edge. `routes()` lists every route in the open map with tag, record and speed. Each dog's 1.6 × v1 × (1 − 0.35 × stiffness) at 1 January 2026 is at least its walker's speed and each is at least 16 weeks old on that date. Call `walk.go(3840, 2050, 0, 0.17)` and catch its rejection: if it says "Unavailable destination", Kitchener is closed and the report lists it as waiting. If it is open, its routes are in the same list.

## Out of scope

- Skeleton, gait formulas, stairs, swimming, falls: `animal-rigs-and-locomotion`.
- Temperament, fetch, bites and commands: `dog-behaviour`, on `animal-behaviour-framework`. Sounds: `animal-vocal-sounds`.
- Who owns dogs and when they walk: `dog-ownership-life`. The player's own dog: `player-pet-ownership`.
- Leads: `leash-handling`. Collars, tags, coats, toys and bowls: `pet-items`.
- Guide, police and therapy dogs: `service-and-working-animals`. Injury and death: `injured-and-dead-animals`.
- Lost dogs and shelters: `quest-lost-pet` and the shelter items. The Ontario law: the bylaw and police items.
- Mating, litters and birth.
- Wolves, coyotes and foxes, which are separate items on the same rig.
