# Brief given to both graders

Local folders are shortened to `CHECKOUT`, `BLIND` and `SCRATCH`. `ITEM`, `GRADER`, `GRADERNAME` and `PORT` were filled in for each run.

You are grading two specs for the same wishlist item, ITEM, as described in design/guides/grader.md ("Grading a spec").

The source folder is CHECKOUT. Read design/guides/grader.md, design/direction.md and design/guides/curator.md there, find the item with id ITEM in design/wishlist, and look at what the game already has for it. Treat that folder as read-only: do not add, change or delete anything in it, do not switch commits, fetch, commit, push or contact the world board, and do not read or list anything under design/evals. Do not read any other checkout of this repo.

The two specs are:
- BLIND/ITEM/A.md
- BLIND/ITEM/B.md

Two different authors wrote them from the same brief. You are not told who they are, the letters were assigned at random, and you may share a model provider with one, both or neither of them. Do not try to work out who wrote which, and do not mention a guess. Dependency specs did not exist for either author, so both were told to use the wishlist lines of their dependencies as contracts and to state their assumptions.

Grade each spec on its own against the guide's scale. Give them the same score only if you mean it, and do not reward length. Check at least three references in each spec by opening them, and give both the same amount of checking. If a page refuses access, say so instead of counting it against the spec.

Write one JSON file for each spec, in the shape the guide gives, next to the specs: A.GRADER.json and B.GRADER.json. Use "case": "ITEM", "stage": "spec" and "grader": "GRADERNAME". Then write verdict.GRADER.json with {"prefer": "A", "B" or "tie", "strength": "slight" or "clear", "why": "two or three sentences on which one you would hand to a builder"}. Check that all three files parse as JSON.

Keep any scratch files in SCRATCH/GRADER-ITEM, under 200 MB, and delete them when you finish. This Mac has 8 GB of memory, so run at most one headless browser at a time and close it. If you need a game server, use port PORT and stop it afterwards. Do the work yourself without starting other agents. If you hit a usage limit, stop and say so.

Finish with the scores for A and B, the number of major and minor defects in each, your preference, which references you opened, and anything you could not check.
