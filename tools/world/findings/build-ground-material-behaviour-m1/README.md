# Ground material behaviour, milestone 1

Replay with `node tools/things/ground-material-behaviour/check.mjs OUTPUT [1] [2] [3] [extra]`. Every check writes its own JSON, so parts can be rerun.

- `tags.txt` counts every painted line, area and patch row by tag and painted code, with the kind it resolves to. It matches the spec's Coverage table.
- Mapped bridges are not in the painted index. Over a bank `groundAt` names the lawn or the row below, so the resolver asks for a bridge before the lower ground whenever the contact is not an exact hit.
- `deck` returns nothing in the gap between two boardwalk planks (4 of 210 frames in a 3 s walk). A moving body keeps the deck's answer there.
- A survey bed or lawn island inside a hard-tagged lot (`survey-10657`, `survey-10346`, `survey-10582`) stays litter or grass. Read literally, rule 6 would call it asphalt, pavers or concrete.
- The sand courts are painted with code 2, not 7.
- `streets[186]` is tagged metal but drawn with brown planks. The dirt path `line-2433` is drawn like the litter around it.
