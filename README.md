# The Estate Planning Toolbox

A.A.I. Research Intelligence: an educational guide to 24 estate planning tools, from a will to a dynasty trust.

**Live page:** https://devanaire02.github.io/estate-planning-toolbox/

Six tabs:

- **Overview**: the three levels, what decides who inherits, and where taxes fit in.
- **Foundation, Core, Advanced**: eight tools each, with what it's for, why it matters and the trade-off.
- **How It Works**: four walk-throughs of five steps (will and probate, living trust, ILIT, dynasty trust).
- **Side-by-Side**: all 24 in one table.

## Presenting

On the three level tabs, click a tile to open its drawer: when the tool works, how it works, an example, and questions for the attorney. → / Page Down goes to the next tool, ← / Page Up to the one before, and Esc closes it.

In a walk-through, → / Space / Page Down goes forward and ← / Page Up goes back. F, or "Full picture," jumps to the last step. Each step finishes moving before the next can start.

Links go straight to a section: `#core`, `#core/ilit`, `#side-by-side`, `#how-it-works/ilit`.

Printing gives the whole guide as a handout, with every walk-through fully drawn.

## Files

Plain HTML, CSS and JavaScript. There is no build step: edit a file and push.

| File | What's in it |
|---|---|
| `index.html` | Page structure and the overview |
| `css/toolbox.css` | All styling. Every color comes from the `:root` block at the top |
| `js/figures.js` | Yearly figures, and the check for newer ones |
| `js/tools.js` | The 24 tools. The cards, the pyramid lists and the table all read from here |
| `js/details.js` | What each tool's drawer adds |
| `js/drawer.js` | How the drawer opens, steps and closes |
| `js/storybook.js` | The walk-through engine: `makeStory(key, steps, renderSVG)` |
| `js/stories.js` | The four walk-throughs |
| `js/app.js` | Draws the page; tabs, links and keys |
| `tests/check.mjs` | Browser checks |

## Yearly figures

The exemption, gift exclusion and Illinois threshold are kept by year in `js/figures.js`, each with a source and a last-checked date. When the page opens, it also reads the shared file at https://devanaire02.github.io/figures/figures.json, which is reviewed each December. If that file has a newer figure or a new year, the page redraws with it. If it can't be reached, or a number doesn't look right, the built-in copy stays.

The page uses the current year, or the latest earlier year on file. The 40% top rate isn't in the shared file; if the law changes it, edit `js/figures.js`.

## Checks

`node tests/check.mjs` opens the local page in a browser and tests the tabs, all 20 steps, the keys, the figures update, offline use and several window sizes. Add a URL to test the live page: `node tests/check.mjs https://devanaire02.github.io/estate-planning-toolbox/`. It uses a globally installed Playwright.

Educational illustration · Not legal, tax or investment advice
