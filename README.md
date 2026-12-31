# Algo visualizer

Data structures, algorithms and LeetCode problems, each with a step-by-step drawing beside the TypeScript that is running. A static page, deployed as a Cloudflare Worker with no server code.

## Commands

Needs Node 22.19 or newer.

| Command | What it does |
| --- | --- |
| `npm install` | Install the tools |
| `npm run dev` | Build and serve locally |
| `npm test` | Build, type-check every algorithm in strict mode, check the examples, compare most algorithms with simple reference solutions on random inputs, and check the rules of the red-black and (2,4) trees |
| `npm run deploy` | Build and deploy to Cloudflare |

The first deploy from your machine needs `npx wrangler login`.

To deploy on every push, connect the repo in the Cloudflare dashboard and set the Build command to `npm run build`. Without it, `public/algos.js` is missing and the page stays on "Loading…".

## Layout

- `src/*.txt`: one entry per pattern, holding its text, examples and TypeScript
- `src/helpers.ts`: shared classes such as `MinHeap` and `UnionFind`
- `scripts/build.mjs`: turns `src/` into `public/algos.js` (generated, not committed)
- `public/viz.js`: drawing helpers and the step recorder
- `public/sheet.js`: the complexity cheat sheet, shown at `#cheat-sheet`
- `public/summaries.js`: the summary pages, such as `#summary-sorting`. Each card replays an entry's own steps on a chosen input
- `public/index.html`: the page

## Topics and examples

Every entry is one of two kinds:

- **Topic**: an algorithm, data structure or technique, such as Dijkstra's algorithm. Add `kind: topic`, use `-` as the LeetCode problem, and add its id to `ORDER` in `scripts/build.mjs`.
- **Example**: a LeetCode problem. `topics:` lists the ids of the topics it builds on, and the page links them both ways.

The build stops if an entry breaks these rules. Every topic also needs a link in `public/sheet.js`, or `npm test` fails.

## Entry format

The first line is `=== id | group | name | LeetCode problem`. For an example, the name is the technique.

Markers in the code become recorded steps and are removed from what the page shows:

- `//@ note` records a step after the line
- `//< note` records a step before the line (use it on `return`)
- `//! code` runs hidden JavaScript, for drawing only

`view:` returns the drawing for each step, using the helpers in `public/viz.js`. Each structure listed in `ds:` needs a panel with the same name in `view:`. The panel stays on screen for every step, and the page marks what changed since the step before. `npm test` fails if a listed structure is never drawn.

In `vars:`, a leading `-` makes a variable available to `view` without listing it on the page. Each `in:` line is one example: `input => expected result`.
