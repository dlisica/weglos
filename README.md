# weglos

A daily Austrian quiz. Seven questions, each with many correct answers. The rarer your answer, the better the ride that picks you up, and the higher you get. The Großglockner (3,798 m) is the top.

**Play it:** https://dlisica.github.io/weglos/

This is a proof of concept with one fixed round. All German texts are drafts until an Austrian has checked them.

## Run it

There is nothing to install or build. Open `index.html` in a browser, or serve the folder:

    python3 -m http.server

## What is where

| Path | What it holds |
| --- | --- |
| `index.html`, `weglos.css` | Page, layout and text styles |
| `questions.js` | The seven questions of day 1 with their accepted answers |
| `rides.js` | Drawings, metres, summits and remarks |
| `scene.js` | Rope, slope and everything that moves |
| `game.js` | Rounds, clock, answer checking, speed bonus and result |
| [`docs/poc.md`](docs/poc.md) | Plan, rules, requirements and test plan |
| [`docs/day-01-questions.md`](docs/day-01-questions.md) | Day 1 to read, and as [JSON](docs/day-01-questions.json) |
| [`docs/design-system/`](docs/design-system/README.md) | Colours, type, motion, wording and components |
| `docs/design-proposal/` | Source of the three design directions that came before the current look |

The answer list is part of the page, so players can look it up in the source. A server has to check the answers before the real test (see the requirements).

## Deployment

GitHub Pages serves the root of the `main` branch. Every push updates the site.
