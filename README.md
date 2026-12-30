# weglos

A daily Austrian quiz. Seven questions, each with many correct answers. The rarer your answer, the better the ride that picks you up, and the higher you get. The Großglockner (3,798 m) is the top.

**Play it:** https://dlisica.github.io/weglos/

This is a proof of concept with one fixed round. All German texts are drafts until an Austrian has checked them.

## Run it

There is nothing to install or build. Serve the folder and open the address it prints:

    python3 -m http.server

You can also open `index.html` directly, but then browsers refuse to make the picture to share.

## What is where

| Path | What it holds |
| --- | --- |
| `index.html`, `weglos.css` | Page, layout and text styles |
| `questions.js` | The seven questions of day 1 with their accepted answers |
| `rides.js` | Rides, metres and summits, and where each picture sits |
| `riders.js` | Ferdl and Gitti: names, remarks and what is in the rucksack |
| `art/` | Every figure as its own picture: Ferdl and Gitti (`g-`), rides, letters, posts, trees and the hill |
| `scene.js` | Rope, slope and everything that moves |
| `game.js` | Rounds, clock, answer checking, speed bonus and result |
| [`docs/poc.md`](docs/poc.md) | Plan, rules, requirements and test plan |
| [`docs/day-01-questions.md`](docs/day-01-questions.md) | Day 1 to read, and as [JSON](docs/day-01-questions.json) |
| [`docs/design-system/`](docs/design-system/README.md) | Colours, type, motion, wording and components |
| [`docs/art/`](docs/art/README.md) | How the pictures in `art/` are made |
| `docs/design-proposal/` | Source of the three design directions that came before the current look |

The answer list is part of the page, so players can look it up in the source. A server has to check the answers before the real test (see the requirements).

## Deployment

GitHub Pages serves the root of the `main` branch. Every push updates the site.

The look from before the redesign of 30 December 2026 is kept on the branch [`design-v1`](https://github.com/dlisica/weglos/tree/design-v1). The version with a single rider, from just before Ferdl and Gitti, is on [`design-v2`](https://github.com/dlisica/weglos/tree/design-v2).
