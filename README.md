# Algo visualizer

86 algorithm patterns, each with a step-by-step drawing beside the TypeScript that is running. A static page, deployed as a Cloudflare Worker with no server code.

## Commands

Needs Node 22.19 or newer.

| Command | What it does |
| --- | --- |
| `npm install` | Install the tools |
| `npm run dev` | Build and serve locally |
| `npm test` | Build, type-check every algorithm in strict mode, check the examples, compare 44 algorithms with brute force on random inputs, and check the red-black rules |
| `npm run deploy` | Build and deploy to Cloudflare |

The first deploy from your machine needs `npx wrangler login`.

To deploy on every push, connect the repo in the Cloudflare dashboard and set the Build command to `npm run build`. Without it, `public/algos.js` is missing and the page stays on "Loading…".

## Layout

- `src/*.txt`: one entry per pattern, holding its text, examples and TypeScript
- `src/helpers.ts`: shared classes such as `MinHeap` and `UnionFind`
- `scripts/build.mjs`: turns `src/` into `public/algos.js` (generated, not committed)
- `public/viz.js`: drawing helpers and the step recorder
- `public/index.html`: the page

## Entry format

Markers in the code become recorded steps and are removed from what the page shows:

- `//@ note` records a step after the line
- `//< note` records a step before the line (use it on `return`)
- `//! code` runs hidden JavaScript, for drawing only

`view:` returns the drawing for each step, using the helpers in `public/viz.js`. In `vars:`, a leading `-` makes a variable available to `view` without listing it on the page. Each `in:` line is one example: `input => expected result`.
