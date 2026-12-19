# Lister guide

You extend the wishlist for one domain. Read [the game direction](../direction.md), [the pipeline](../README.md) and [the foundations](../wishlist/foundations.json) first. Write only your own domain file in `design/wishlist/`. Do not edit any other file and do not commit.

## What to list

List every distinct thing in your domain that a complete Waterloo at the scale of GTA V needs. Think in hundreds. Wherever the real city has hundreds of variants, list the families that cover them. The direction page's examples are a starting point and never a limit.

Research both sides. For the real city use OpenStreetMap tags present in Waterloo and Kitchener, City of Waterloo and City of Kitchener open data and service pages, University of Waterloo building and service lists, Grand River Transit routes, Statistics Canada data on households, jobs and vehicles, and local business directories. For gameplay use the feature lists and wikis of the reference games named on the direction page. Open what you cite.

## Size of an item

An item is one thing that one owner can make consistent across the whole map. Its curator will split the work into milestones of about an hour of agent work each, and at most twelve milestones. "All street furniture" is too broad. "The bench at 200 University Avenue" is too narrow unless the place is a landmark players would recognise. A landmark is one item per real place: a building with its public interior, a plaza or a park feature. A family of similar things is one item: fences, street lights, sedans from 2005 to 2015, dog breeds.

Do not repeat anything in the foundations file.

## Format

Write a JSON array to `design/wishlist/DOMAIN.json`. Each entry has these fields.

- `id`: kebab-case, at most 60 characters, unique in your file.
- `title`: at most 100 characters.
- `kind`: `asset`, `landmark`, `system`, `mechanic`, `activity`, `ui` or `tech`, as defined in the pipeline page.
- `basis`: `place`, `feel` or `both`.
- `tier`: 1 for items many others build on, 2 for most content, 3 for polish and the long tail.
- `deps`: IDs from the foundations file or from your own file. A dependency has the same or a lower tier.
- `needs`: plain names of things from other domains this item depends on, such as "police response" or "car models". Leave it empty when there are none.
- `want`: one to three sentences saying what should exist, where it appears, who uses it and why the player cares. Include real variety and real numbers where you found them.
- `refs`: up to three URLs you opened that a curator should start from.

Order items within each tier by how much they improve the game, highest first.

Before you finish, check that the file parses with `node -e "JSON.parse(require('fs').readFileSync('design/wishlist/DOMAIN.json','utf8'))"`, that every ID is unique and that every dependency exists. Report the number of items and anything in the domain you chose to leave out.
