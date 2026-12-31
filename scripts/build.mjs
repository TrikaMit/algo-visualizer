import fs from 'fs';
import ts from 'typescript';
process.chdir(new URL('..', import.meta.url).pathname);
const js = s => ts.transpileModule(s, { compilerOptions: { target: 'ES2022', module: 'None', useDefineForClassFields: true, alwaysStrict: false, removeComments: true } }).outputText.replace(/^"use strict";\n/, '').trim();
const files = ['1-arrays', '2-structures', '3-graphs-dp', '4-sorting-bits', '5-foundations'];
const helpersTs = fs.readFileSync('src/helpers.ts', 'utf8').trim();
const H = Object.fromEntries(helpersTs.split(/^\/\/ @/m).flatMap((part, i) => i ? [[part.split('\n')[0].trim(), part.slice(part.indexOf('\n')).trim()]] : part.split(/\n(?=class )/).map(c => [c.match(/class (\w+)/)[1], c.trim()])));
const q = JSON.stringify, ind = (s, n) => s.replace(/^(?=.)/gm, ' '.repeat(n));
const all = [];
for (const f of files) for (const block of fs.readFileSync(`src/${f}.txt`, 'utf8').split(/^=== /m).slice(1)) {
  const [head, ...rest] = block.split('\n');
  const [id, group, name, lc] = head.split(' | ').map(s => s.trim());
  const a = { id, group, name, lc, in: [] };
  const ci = rest.indexOf('code:');
  for (const l of rest.slice(0, ci)) { const m = l.match(/^(\w+): (.*)$/); if (!m) { if (l.trim()) throw id + ': ' + l; continue; } m[1] === 'in' ? a.in.push(m[2]) : a[m[1]] = m[2]; }
  const names = a.vars.split(' ').map(v => v.replace(/^-/, '')), show = a.vars.split(' ').filter(v => v[0] !== '-');
  const G = '{' + names.map(v => `${v}: () => ${v}`).join(', ') + '}';
  const shown = [], run = [];
  for (const raw of rest.slice(ci + 1).join('\n').trimEnd().split('\n')) {
    const parts = raw.split(/\s*(\/\/[!@<] )/), line = parts[0].trimEnd(), segs = [];
    for (let i = 1; i < parts.length; i += 2) segs.push([parts[i][2], parts[i + 1].trim()]);
    const isShown = line.trim() || !segs.length;
    if (isShown) shown.push(line);
    const L = shown.length, hook = t => `$(${L}, \`${t}\`, ${G});`;
    const early = segs.some(s => s[0] === '<');
    const code = segs.map(([k, t]) => k === '!' ? t : hook(t));
    if (early) run.push(...segs.map((s, i) => [s, code[i]]).sort((x, y) => (y[0][0] === '<') - (x[0][0] === '<')).map(x => x[1]), line);
    else run.push(line, ...code);
  }
  a.code = shown.join('\n');
  a.run = js(run.join('\n')); a.setupJs = a.setup || ''; a.names = names; a.show = show;
  a.inputs = a.in.map(l => { const [lhs, out] = l.split(' => '); return { args: Object.fromEntries(lhs.split('; ').map(p => { const k = p.indexOf('='); return [p.slice(0, k), JSON.parse(p.slice(k + 1))]; })), out: JSON.parse(out) }; });
  a.dsList = (a.ds || '').split('; ').filter(Boolean).map(d => d.includes(' = ') ? d.split(' = ') : [d.slice(0, d.indexOf(' ')), d.slice(d.indexOf(' ') + 1)]);
  const uses = (a.helpers || '').split(', ').filter(Boolean);
  for (const n of ['ListNode', 'TreeNode']) if (new RegExp('\\b' + n + '\\b').test(a.code)) uses.unshift(n);
  a.uses = uses; all.push(a);
}
const GROUPS = ['Arrays', 'Hashing', 'Two pointers', 'Sliding window', 'Binary search', 'Stacks and queues', 'Linked lists', 'Trees', 'Heaps', 'Intervals and greedy', 'Graphs', 'Backtracking', 'Dynamic programming', 'Sorting', 'Strings', 'Bits and math'];
// Learning order of the topics
const ORDER = `
dynamic-array kadane dutch-flag
hash-chaining linear-probing quadratic-probing double-hashing bloom-filter
binary-search circular-deque
linked-list fast-slow skip-list
tree-traversals tree-bfs bst-insert bst-remove avl-insert avl-delete two-four-insert two-four-remove red-black-insert trie
heap-operations build-heap
graph-representations graph-dfs graph-bfs topological-sort dfs-cycle dijkstra a-star bellman-ford-full floyd-warshall prim kruskal union-find
longest-common-subsequence knapsack
bubble-sort cocktail-sort selection-sort insertion-sort merge-sort quick-sort-hoare quick-sort quickselect heap-sort lsd-radix-sort
kmp boyer-moore rabin-karp
sieve fast-power
`.trim().split(/\s+/);
const ids = new Set(all.map(a => a.id));
for (const a of all) {
  a.kind ||= 'example';
  a.topicIds = (a.topics || '').split(', ').filter(Boolean);
  if (!GROUPS.includes(a.group)) throw Error(`${a.id}: unknown group ${a.group}`);
  if (!['topic', 'example'].includes(a.kind)) throw Error(`${a.id}: kind must be topic or example`);
  if ((a.kind === 'example') !== (a.lc !== '-')) throw Error(`${a.id}: an example needs a LeetCode problem, a topic must not have one`);
  if ((a.kind === 'topic') !== ORDER.includes(a.id)) throw Error(`${a.id}: list every topic, and only topics, in ORDER`);
  for (const t of a.topicIds) if (!ids.has(t)) throw Error(`${a.id}: unknown topic ${t}`);
}
if (ids.size !== all.length) throw Error('duplicate id');
// Groups in reading order; inside a group, topics come before examples
all.sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group) || (a.kind === 'example') - (b.kind === 'example') || ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
const two = s => { const i = s.indexOf(' | '); return i < 0 ? [s, ''] : [s.slice(0, i), s.slice(i + 3)]; };
let out = `/* Each entry: "code" is the TypeScript shown on the page. "run" is the same code with types removed and $() calls added.
   $(line, note, variables) records one step, so the highlighted line is the line that really ran. */
${Object.values(H).map(js).join('\n')}
const HELPERS = ${JSON.stringify(H, null, 1)};
const ALGOS = [\n`;
for (const a of all) {
  const argn = Object.keys(a.inputs[0].args).join(', ');
  out += `{
  id: ${q(a.id)}, kind: ${q(a.kind)}, topics: ${q(a.topicIds)}, group: ${q(a.group)}, name: ${q(a.name)}, lc: ${q(a.lc)},
  naive: ${q(a.naive)},
  idea: ${q(a.idea)},
  use: ${q(a.use.split(' | '))},
  trap: ${q(a.trap)},
  also: ${q(a.also.split('; '))},
  time: ${q(two(a.time))}, space: ${q(two(a.space))},
  ds: ${q(a.dsList)}, uses: ${q(a.uses)}, show: ${q(a.show)},
${a.labels ? `  labels: ${q(a.labels.split(' | '))},\n` : ''}  examples: ${q(a.inputs.map(i => i.args))},
  check: ({ ${argn} }) => ${a.check || 'true'},
  code: ${q(a.code.split('\n')).replace(/","/g, '",\n    "').replace(/^\[/, '[\n    ')}.join('\\n'),
  view: ({ ${[...new Set([...Object.keys(a.inputs[0].args).filter(k => a.names.includes(k)), ...a.names])].join(', ')} }, T) => [${a.view}],
  run({ ${argn} }, $, T) {
${ind(a.setupJs, 4)}${a.setupJs ? '\n' : ''}${ind(a.run, 4)}
    return ${a.call};
  }
},\n`;
}
out += '];\n';
fs.writeFileSync('public/algos.js', out);
fs.rmSync('.generated/ts', { recursive: true, force: true }); fs.mkdirSync('.generated/ts', { recursive: true });
fs.writeFileSync('.generated/expected.json', JSON.stringify(all.map(a => ({ id: a.id, outs: a.inputs.map(i => i.out) }))));
for (const a of all) fs.writeFileSync(`.generated/ts/${a.id}.ts`, a.code + '\n' + a.uses.map(u => H[u]).join('\n') + '\nexport {};\n');
console.log(all.length, 'entries', (out.length / 1024 | 0) + ' KB');
