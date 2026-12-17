# The Estate Planning Toolbox

A.A.I. Research Intelligence: 24 estate planning tools, from a will to a dynasty trust, in plain English.

**Live page:** https://devanaire02.github.io/estate-planning-toolbox/

- **Opening**: a filing cabinet. Click a drawer to open it.
- **The toolbox**: three drawers of eight. Pick a life stage and the tools that work then rise. Click a file for its page.
- **Your questions**: six questions and the tools that answer each, with the yearly figures.
- **Who inherits**: pick an asset and see which line decides it.
- **How it works**: four walk-throughs of five steps.
- **All 24 at a glance**: one table. Click a row and a drawer slides in with a plain-English explanation.

## Keys

→ / Space / Page Down goes forward. ← / Page Up goes back: a step, or to wherever the page was opened from. In the table, ↓ and ↑ change the tool in the drawer. Esc closes. F jumps to the last step.

**Present** (P) is its own run of 34 beats, apart from the tabs. The bar at the bottom jumps between parts.

Links: `#overview`, `#foundation`, `#core`, `#advanced`, `#core/ilit`, `#your-questions/tax`, `#who-inherits`, `#how-it-works/ilit`, `#side-by-side`, `#side-by-side/ilit`.

## Files

Plain HTML, CSS and JavaScript, no build step. `node tools/build.mjs` also makes a one-file copy.

| File | What's in it |
|---|---|
| `css/toolbox.css` | All styling. Colors are at the top |
| `js/figures.js` | Yearly figures, and the check for newer ones |
| `js/tools.js`, `js/details.js` | The 24 tools |
| `js/plain.js` | Plain-English explanations, words to know, the questions and who inherits |
| `js/board.js`, `js/stories.js` | The walk-through pictures and their words |
| `js/cabinet.js` | The cabinet on the opening page, and the level text |
| `js/pages.js` | What each page shows |
| `js/handout.js` | The printed guide |
| `js/app.js` | Pages, links, keys and Present |

## Yearly figures

Kept by year in `js/figures.js`, each with a source and a last-checked date. The page also reads https://devanaire02.github.io/figures/figures.json, reviewed each December, and uses anything newer. If that can't be reached, the built-in copy stays. The 40% top rate is only in `js/figures.js`. `ilSmallEstate` (the Illinois small-estate limit, 755 ILCS 5/25-1) is read from the shared file if it's there, and from `js/figures.js` if not.

## Checks

`node tests/check.mjs [url]` uses a globally installed Playwright.
