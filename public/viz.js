/* Drawing helpers. Every helper returns an HTML string, so each recorded step is an immutable snapshot. */
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const isNode = v => v && typeof v === 'object' && 'val' in v;
function fmt(v) {
  if (v === null) return 'null';
  if (v === undefined) return '–';
  if (v === Infinity) return '∞';
  if (v === -Infinity) return '−∞';
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(+v.toFixed(3));
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (typeof v === 'string') return v === '' ? '""' : v;
  if (isNode(v)) return 'node ' + v.val;
  if (v instanceof Set) return '{' + [...v].map(fmt).join(', ') + '}';
  if (Array.isArray(v)) return '[' + v.map(fmt).join(', ') + ']';
  return JSON.stringify(v);
}
let DS = {};                       // variable name -> {type, n} for the open algorithm
const setDS = d => { DS = d; };
/* What each panel showed on the last step. Comparing with it tells the reader what just changed */
let SEEN = {}, NEXT = {};
const short = v => { v = String(v); return v.length > 18 ? v.slice(0, 17) + '…' : v; };
const say = (word, all, xs = all.some(x => x !== '') ? all.filter(x => x !== '') : all) => !xs.length ? '' : xs.every(x => x === '') ? `${word} ${xs.length} empty slot${xs.length > 1 ? 's' : ''}` : xs.length > 3 ? `${word} ${xs.length} items` : `${word} ${xs.map(short).join(', ')}`;
/* Values in b that are not in a, with their positions. Repeated values are counted. */
function extra(a, b) {
  const n = new Map(), at = []; for (const x of a) n.set(x, (n.get(x) || 0) + 1);
  b.forEach((x, i) => { if (n.get(x)) n.set(x, n.get(x) - 1); else at.push(i); });
  return at;
}
/* a and b are lists of the texts on screen. Returns {text, at}: a short description, and which positions of b are new.
   label names a position. Without one, only the values matter, as in a stack or a set. */
function diff(a, b, label) {
  if (!a) return { text: '', at: [] };
  if (a.length === b.length && !label && a.length > 1 && !extra(a, b).length) return { text: a.some((x, i) => x !== b[i]) ? 'reordered' : '', at: [] };
  if (a.length === b.length && (label || a.length === 1)) {
    const at = b.map((_, i) => i).filter(i => a[i] !== b[i]), [i, j] = at;
    if (!at.length) return { text: '', at };
    if (at.length === 2 && a[i] === b[j] && a[j] === b[i] && a[i] !== '' && b[i] !== '') return { text: `swapped ${short(a[i])} and ${short(a[j])}`, at };
    if (at.length <= 2) return { text: at.map(k => a[k] === '' ? `added ${short(b[k])}` : b[k] === '' ? `removed ${short(a[k])}` : `${label ? label(k) + ' ' : ''}${short(a[k])} → ${short(b[k])}`).join(', '), at };
    return { text: extra(a, b).length ? `${at.length} values changed` : 'reordered', at: extra(a, b).length ? at : [] };
  }
  const at = a.every((x, i) => x === b[i]) ? b.map((_, i) => i).slice(a.length) : extra(a, b);
  return { text: [say('added', at.map(i => b[i])), say('removed', extra(b, a).map(i => a[i]))].filter(Boolean).join(', '), at };
}
/* Remember what a panel shows and compare it with the step before */
function track(name, now, label = i => `[${i}]`) {
  const d = diff(SEEN[name], now, label);
  NEXT[name] = now;
  return { text: d.text, has: new Set(d.at) };
}
function panel(name, body, note, change) {
  const d = DS[name];
  return `<section class="panel${d ? ' ds ds' + d.n : ''}"><h3><b>${esc(name)}</b>${d ? `<span>${esc(d.type)}</span>` : ''}${note && note.trim() ? `<small>${esc(note)}</small>` : ''}${change ? `<em class="change">${esc(change)}</em>` : ''}</h3>${body}</section>`;
}
const EMPTY = '<p class="empty">empty</p>';

/* Array or string. o.p pointers {name:index}, o.c class per index, o.bars bar heights, o.flip animate moves */
function row(name, a, o = {}) {
  if (!a) return '';
  a = [...a];
  const n = a.length, ch = o.still ? { has: new Set() } : track(name, a.map(v => v === '' ? '' : fmt(v)));
  if (!n) return panel(name, EMPTY, o.note, ch.text);
  const seen = {}, max = o.bars ? Math.max(1, ...a.map(v => +v || 0)) : 1;
  const cells = a.map((v, i) => {
    const t = v === '' ? '' : fmt(v), k = o.flip ? (seen[t] = (seen[t] || 0) + 1, `data-k="${esc(name + ':' + t + ':' + seen[t])}"`) : '';
    const cls = ((o.c && o.c(i)) || '') + (ch.has.has(i) ? ' fresh' : '');
    return o.bars
      ? `<div class="bar ${cls}" ${k}>${o.fill && o.fill(i) ? `<u style="height:${o.fill(i) / max * 110}px"></u>` : ''}<i style="height:${Math.max(3, (+v || 0) / max * 110)}px"></i><em>${esc(t)}</em></div>`
      : `<div class="cell ${cls}" ${k}>${esc(t)}</div>`;
  }).join('');
  const at = {};
  let before = 0, after = 0;
  for (const [k, i] of Object.entries(o.p || {})) {
    if (typeof i !== 'number' || Number.isNaN(i)) continue;
    const c = Math.max(-1, Math.min(n, i));
    if (c < 0) before = 1; if (c >= n) after = 1;
    (at[c] = at[c] || []).push(k);
  }
  const ptr = o.p ? `<div class="ptrs">${Object.entries(at).map(([i, ks]) => `<div style="grid-column:${+i + 2}">${ks.map(k => `<span data-k="p:${esc(name + k)}">${esc(k)}</span>`).join('')}</div>`).join('')}</div>` : '';
  const idx = o.idx === false ? '' : `<div class="idx">${a.map((_, i) => `<div style="grid-column:${i + 2}">${o.lab ? esc(o.lab(i)) : i}</div>`).join('')}</div>`;
  return panel(name, `<div class="arr" style="--n:${n};--a:${before ? '30px' : '0px'};--b:${after ? '30px' : '0px'}"><div class="cells"><s></s>${cells}</div>${idx}${ptr}</div>`, o.note, ch.text);
}
/* Stack, queue, deque, set, list of results */
function items(name, a, o = {}) {
  if (!a) return '';
  a = [...a];
  const t = (DS[name] || {}).type || o.kind || '';
  const ends = /stack/i.test(t) ? ['bottom', 'top'] : /queue|deque/i.test(t) ? ['front', 'back'] : null;
  const text = a.map((v, i) => String(o.t ? o.t(v, i) : fmt(v))), ch = track(name, text, null);
  const list = a.map((v, i) => `<div class="chip ${(o.c && o.c(v, i)) || ''}${ch.has.has(i) ? ' fresh' : ''}">${esc(text[i])}</div>`).join('');
  return panel(name, a.length ? `<div class="chips">${ends ? `<small>${ends[0]}</small>` : ''}${list}${ends ? `<small>${ends[1]}</small>` : ''}</div>` : EMPTY, o.note, ch.text);
}
/* Hash map */
function kv(name, m, o = {}) {
  if (!m) return '';
  const e = m instanceof Map ? [...m] : Object.entries(m);
  const key = k => String(o.k ? o.k(k) : fmt(k)), val = (k, v) => String(o.t ? o.t(v, k) : fmt(v));
  // o.of tells which object the map belongs to. A different one is not a change.
  const old = SEEN['of ' + name] === o.of ? SEEN[name] : undefined, now = new Map(e.map(([k, v]) => [key(k), val(k, v)])), fresh = new Set();
  NEXT[name] = now; NEXT['of ' + name] = o.of;
  let change = '';
  if (old) {
    const more = [], moved = [], gone = [...old.keys()].filter(k => !now.has(k));
    for (const [k, v] of now) if (!old.has(k)) { more.push(`${k}: ${v}`); fresh.add(k); } else if (old.get(k) !== v) { moved.push(`${k}: ${short(old.get(k))} → ${short(v)}`); fresh.add(k); }
    change = [say('added', more), say('removed', gone), moved.length > 2 ? `${moved.length} entries changed` : moved.join(', ')].filter(Boolean).join(', ');
  }
  return panel(name, e.length ? `<div class="kvs">${e.map(([k, v]) => `<div class="kv ${o.hot !== undefined && String(o.hot) === String(k) ? 'on' : (o.c && o.c(k, v)) || ''}${fresh.has(key(k)) ? ' fresh' : ''}"><b>${esc(key(k))}</b><span>${esc(val(k, v))}</span></div>`).join('')}</div>` : EMPTY, o.note, change);
}
/* Adjacency list. hot = the node whose neighbours are being read */
const adj = (name, l, o = {}) => l ? kv(name, new Map(l.map((x, i) => [i, x])), { note: 'node → neighbours', t: x => x.length ? x.map(o.t || String).join(', ') : 'none', hot: o.hot }) : '';
/* 2D grid or DP table. o.rh / o.ch are row and column headings */
function grid(name, g, o = {}) {
  if (!g || !g.length) return '';
  const w = Math.max(...g.map(r => r.length)), rh = o.rh, ch = o.ch;
  const cell = (r, i, c) => r[c] === undefined ? '' : String(o.t ? o.t(r[c], i, c) : fmt(r[c]));
  const now = o.still ? { has: new Set() } : track(name, g.flatMap((r, i) => Array.from({ length: w }, (_, c) => cell(r, i, c) === o.blank ? '' : cell(r, i, c))), k => `[${k / w | 0}, ${k % w}]`);
  let h = '';
  if (ch) { h += rh ? '<div class="h"></div>' : ''; for (let c = 0; c < w; c++) h += `<div class="h">${esc(ch(c))}</div>`; }
  g.forEach((r, i) => {
    if (rh) h += `<div class="h">${esc(rh(i))}</div>`;
    for (let c = 0; c < w; c++) h += `<div class="cell ${(o.c && o.c(i, c)) || ''}${now.has.has(i * w + c) ? ' fresh' : ''}">${esc(cell(r, i, c))}</div>`;
  });
  return panel(name, `<div class="grid" style="--w:${w};${rh ? '--h:max-content' : '--h:'}">${h}</div>`, o.note, now.text);
}
const svg = (w, h, body, max) => `<svg viewBox="0 0 ${w} ${h}" style="max-width:${max || w * 1.08}px" role="img">${body}</svg>`;
const circ = (x, y, t, cls, sub, r = 17) => `<g class="nd ${cls || ''}"><circle cx="${x}" cy="${y}" r="${r}"/><text x="${x}" y="${y + 5}">${esc(t)}</text>${sub !== undefined && sub !== '' && sub !== null ? `<text class="sub" x="${x}" y="${y + r + 13}">${esc(sub)}</text>` : ''}</g>`;
/* Binary tree from TreeNode objects */
function btree(name, root, o = {}) {
  if (!root) { NEXT[name] = []; return panel(name, EMPTY); }
  let k = 0, deep = 0, e = '', n = '';
  const pos = new Map();
  (function walk(t, d) { if (!t) return; walk(t.left, d + 1); pos.set(t, [k++ * 44 + 26, d * 58 + 24]); deep = Math.max(deep, d); walk(t.right, d + 1); })(root, 0);
  for (const [t, [x, y]] of pos) {
    for (const c of [t.left, t.right]) if (c) { const [a, b] = pos.get(c); e += `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}"/>`; }
    n += circ(x, y, fmt(t.val), o.c && o.c(t), o.s && o.s(t));
  }
  const now = [...pos.keys()].map(t => fmt(t.val)), old = SEEN[name] || now;
  NEXT[name] = now;
  return panel(name, svg(k * 44 + 8, deep * 58 + 62, e + n), o.note || (DS[name] ? '' : 'binary tree'), [say('added', extra(old, now).map(i => now[i])), say('removed', extra(now, old).map(i => old[i]))].filter(Boolean).join(', '));
}
/* Heap array drawn as the tree it represents */
function heapTree(name, a, o = {}) {
  if (!a) return '';
  if (!a.length) return btree(name, null);
  const mk = i => i < a.length ? { val: o.t ? o.t(a[i]) : fmt(a[i]), i, left: mk(2 * i + 1), right: mk(2 * i + 2) } : null;
  return btree(name, mk(0), { c: t => o.c && o.c(t.i), s: t => 'i=' + t.i, note: 'heap array drawn as a tree' });
}
/* Any rooted tree: {label, kids, cls}. Used for tries and recursion trees */
function gtree(name, root, o = {}) {
  if (!root) return '';
  const labels = []; if (!o.still) (function walk(t) { labels.push(String(t.label)); t.kids.forEach(walk); })(root);
  const now = track(name, labels, null);
  const H = o.h || 54, wide = t => Math.max(26, String(t.label).length * 8 + 12);
  const W = (function m(t) { return t.kids.length ? Math.max(...t.kids.map(m)) : wide(t) + 8; })(root);
  let x = 0, deep = 0, e = '', n = '';
  const place = (t, d) => {
    deep = Math.max(deep, d);
    const xs = t.kids.map(c => place(c, d + 1));
    const cx = xs.length ? (xs[0][0] + xs[xs.length - 1][0]) / 2 : x++ * W + W / 2 + 2;
    const y = d * H + 20;
    t.kids.forEach((c, i) => { e += `<line x1="${cx}" y1="${y}" x2="${xs[i][0]}" y2="${xs[i][1]}" class="${o.path && o.path(c) ? 'on' : ''}"/>`; });
    const cls = (o.c && o.c(t)) || t.cls || '', tw = wide(t);
    n += `<g class="nd ${cls}"><rect x="${cx - tw / 2}" y="${y - 14}" width="${tw}" height="28" rx="8"/><text x="${cx}" y="${y + 5}">${esc(t.label)}</text>${t.sub !== undefined ? `<text class="sub" x="${cx}" y="${y + 27}">${esc(t.sub)}</text>` : ''}</g>`;
    return [cx, y];
  };
  place(root, 0);
  const w = Math.max(x * W + 4, 90);
  return panel(name, `<div class="wide">${svg(w, deep * H + 52, e + n, w * 1.05).replace('style="', `style="min-width:${Math.min(w * .72, 900)}px;`)}</div>`, o.note, now.text);
}
/* Recursion tracing: enter() adds a call under the current one, leave() returns from it */
function enter(T, label) {
  const c = { label, kids: [], up: T.cur || null };
  if (T.cur) T.cur.kids.push(c); else T.root = c;
  T.cur = c;
}
function leave(T, sub, cls) { if (sub !== undefined) T.cur.sub = sub; T.cur.cls = cls || T.cur.cls || 'ok'; T.last = T.cur; T.cur = T.cur.up; }
function calls(T, o = {}) {
  const live = new Set(); for (let c = T.cur; c; c = c.up) live.add(c);
  return gtree(o.name || 'calls', T.root, { still: true, ...o, c: t => t === T.cur ? 'on' : live.has(t) ? 'win' : t.cls || 'ok', path: t => live.has(t) });
}
/* Graph on a circle, or at o.pos. Edges are [from, to, weight?] */
function graph(name, n, edges, o = {}) {
  const W = 380, H = 250, pos = o.pos || Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n - (n > 2 ? Math.PI / n : 0); return [W / 2 + 150 * Math.cos(a), H / 2 - 4 + 92 * Math.sin(a)]; });
  let e = '<defs><marker id="ar" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="13" markerHeight="13" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z"/></marker></defs>', t = '';
  edges.forEach((E, i) => {
    const [a, b, w] = E, [x1, y1] = pos[a], [x2, y2] = pos[b], L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L;
    const two = o.dir && edges.some(F => F[0] === b && F[1] === a), s = two ? 6 : 0;
    const cls = (o.ec && o.ec(E, i)) || '';
    e += `<line class="${cls}" x1="${x1 + ux * 18 - uy * s}" y1="${y1 + uy * 18 + ux * s}" x2="${x2 - ux * 20 - uy * s}" y2="${y2 - uy * 20 + ux * s}" ${o.dir ? 'marker-end="url(#ar)"' : ''}/>`;
    if (w !== undefined) { const m = .42, mx = x1 + (x2 - x1) * m - uy * s * 2, my = y1 + (y2 - y1) * m + ux * s * 2; t += `<g class="wt ${cls}"><rect x="${mx - 12}" y="${my - 10}" width="24" height="20" rx="5"/><text x="${mx}" y="${my + 5}">${esc(w)}</text></g>`; }
  });
  const nd = pos.slice(0, n).map(([x, y], i) => circ(x, y, o.t ? o.t(i) : i, o.c && o.c(i), o.s && o.s(i))).join('');
  return panel(name, svg(W, H + 10, e + t + nd, 470), o.note || (DS[name] ? '' : o.dir ? 'directed graph' : 'undirected graph'));
}
/* Linked list: nodes keep their place, arrows follow .next as it changes */
function ll(name, nodes, o = {}) {
  if (!nodes || !nodes.length) return panel(name, EMPTY);
  const G = 62, at = new Map(nodes.map((n, i) => [n, i])), X = i => i * G + 30, y = nodes.some((n, i) => n.next && at.has(n.next) && Math.abs(at.get(n.next) - i) !== 1) ? 44 : 20;
  let e = '<defs><marker id="al" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L8 4L0 8z"/></marker></defs>', s = '', p = '';
  const mark = {};
  for (const [k, v] of Object.entries(o.p || {})) if (v && at.has(v)) (mark[at.get(v)] = mark[at.get(v)] || []).push(k);
  const deep = Math.max(1, ...Object.values(mark).map(m => m.length));
  nodes.forEach((n, i) => {
    const j = n.next ? at.get(n.next) : undefined;
    if (j === i + 1) e += `<path d="M${X(i) + 18} ${y}H${X(j) - 19}" marker-end="url(#al)"/>`;
    else if (j === i - 1) e += `<path class="back" d="M${X(i) - 18} ${y}H${X(j) + 19}" marker-end="url(#al)"/>`;
    else if (j !== undefined) e += `<path class="back" d="M${X(i)} ${y - 18}C${X(i)} ${y - 44} ${X(j)} ${y - 44} ${X(j)} ${y - 19}" marker-end="url(#al)"/>`;
    else { const d = nodes[i + 1] && nodes[i + 1].next === n ? -1 : 1; e += `<path class="nul" d="M${X(i) + 18 * d} ${y}h${9 * d}m0 -7v14"/>`; }
    s += `<g class="nd ${(o.c && o.c(n, i)) || (mark[i] ? 'on' : '')}"><rect x="${X(i) - 17}" y="${y - 17}" width="34" height="34" rx="8"/><text x="${X(i)}" y="${y + 5}">${esc(fmt(n.val))}</text></g>`;
    (mark[i] || []).forEach((k, d) => { p += `<text class="ptr" x="${X(i)}" y="${y + 36 + d * 16}">${esc(k)}</text>`; });
  });
  const w = nodes.length * G + 6, all = nodes.map(n => fmt(n.val)), links = nodes.filter(n => n.next).map(n => `${fmt(n.val)} → ${fmt(n.next.val)}`);
  const seen = diff(SEEN[name], all, null).text, moved = diff(SEEN['links ' + name], links, null).text;
  NEXT[name] = all; NEXT['links ' + name] = links;
  return panel(name, `<div class="wide">${svg(w, y + 30 + deep * 16, e + s + p, w * 1.08).replace('style="', `style="min-width:${w * .7}px;`)}</div>`, o.note || (DS[name] ? '' : 'linked list'), (seen !== 'reordered' && seen) || moved);
}
/* Intervals on a number line */
function spans(name, a, o = {}) {
  if (!a) return '';
  if (!a.length) return panel(name, EMPTY);
  const lo = o.lo ?? Math.min(...a.map(s => s[0])), hi = o.hi ?? Math.max(...a.map(s => s[1])), r = Math.max(1, hi - lo);
  return panel(name, `<div class="spans">${a.map((s, i) => `<div><i class="${(o.c && o.c(i)) || ''}" style="margin-left:${(s[0] - lo) / r * 82}%;width:${Math.max(3, (s[1] - s[0]) / r * 82)}%"></i><em>${s[0]}–${s[1]}</em></div>`).join('')}</div>`, o.note);
}
const bits = (name, n, w = 8, o = {}) => row(name, (n >>> 0).toString(2).padStart(w, '0').slice(-w), { lab: i => w - 1 - i, still: true, note: 'decimal ' + n, ...o });

/* Input builders used by the traced code */
function list(vals, T) { const ns = vals.map(v => new ListNode(v)); ns.forEach((n, i) => { n.next = ns[i + 1] || null; }); if (T) T.nodes = [...(T.nodes || []), ...ns]; return ns[0] || null; }
function tree(vals) { if (!vals.length || vals[0] === null) return null; const root = new TreeNode(vals[0]), q = [root]; for (let i = 1; i < vals.length;) { const n = q.shift(); if (!n) break; for (const s of ['left', 'right']) if (i < vals.length) { const v = vals[i++]; if (v !== null) q.push(n[s] = new TreeNode(v)); } } return root; }
const find = (t, v) => !t ? null : t.val === v ? t : find(t.left, v) || find(t.right, v);
const vals = l => { const r = []; while (l && r.length < 40) { r.push(l.val); l = l.next; } return r; };
const sorted = a => a.every((v, i) => !i || a[i - 1] <= v);
const between = (i, a, b) => i >= a && i <= b;
const chain = (a, b) => { const r = []; while (a && !r.includes(a)) { r.push(a); if (a === b) break; a = a.next; } return r; };
const stack = T => { const r = []; for (let c = T.cur; c; c = c.up) r.unshift(c.label); return items('call stack', r, { kind: 'stack', c: (v, i) => i === r.length - 1 ? 'on' : '' }); };
const T0 = T => T.c || {};
const lruOrder = c => { const r = ['head']; let n = c.head.next; while (n && n !== c.tail && r.length < 12) { r.push(n); n = n.next; } return [...r, 'tail']; };
const trieTree = (n, label = '•') => ({ label, n, kids: [...n.children].map(([k, c]) => trieTree(c, k)) });

/* Self-balancing trees. graft() and plant() keep the drawn tree whole while recursive calls are still returning */
function graft(T, a, b) {
  if (T.root === a) { T.root = b; return; }
  (function walk(t) { if (!t) return; if (t.left === a) t.left = b; else if (t.right === a) t.right = b; else { walk(t.left); walk(t.right); } })(T.root);
}
function plant(T, leaf) {
  if (!T.root) { T.root = leaf; return; }
  let t = T.root;
  for (;;) { const s = leaf.val < t.val ? 'left' : 'right'; if (!t[s]) { t[s] = leaf; return; } t = t[s]; }
}
const holds = (t, x) => !!t && (t === x || holds(t.left, x) || holds(t.right, x));
const tall = t => t ? 1 + Math.max(tall(t.left), tall(t.right)) : -1;
const lean = t => tall(t.left) - tall(t.right);
const avlLabel = t => 'bf ' + String(lean(t)).replace('-', '−');
const avlColor = (t, node, a, b) => t === a ? 'on' : t === b ? 'cmp' : t === node ? (Math.abs(lean(t)) > 1 ? 'bad' : 'on') : Math.abs(lean(t)) > 1 ? 'bad' : '';
function avlFrom(vals) {
  const fix = n => { updateHeight(n); const f = balanceOf(n); if (f > 1) { if (balanceOf(n.left) < 0) n.left = rotateLeft(n.left); return rotateRight(n); } if (f < -1) { if (balanceOf(n.right) > 0) n.right = rotateRight(n.right); return rotateLeft(n); } return n; };
  const add = (n, v) => { if (!n) return new AVLNode(v); if (v < n.val) n.left = add(n.left, v); else n.right = add(n.right, v); return fix(n); };
  return vals.reduce(add, null);
}
/* Level order with null for missing children, the way LeetCode writes trees */
function flat(root) { const out = [], q = [root]; while (q.length) { const n = q.shift(); out.push(n ? n.val : null); if (n) q.push(n.left, n.right); } while (out.length && out[out.length - 1] === null) out.pop(); return out; }

/* Run one algorithm on one input and record every step */
const MAX_STEPS = 1200;
function trace(a, input) {
  setDS(Object.fromEntries(a.ds.map(([n, type], i) => [n, { type, n: i % 4 }])));
  const steps = [], T = {};
  SEEN = {};
  const $ = (line, note, get) => {
    if (steps.length >= MAX_STEPS) throw new RangeError('too many steps');
    const v = {};
    for (const k in get) try { v[k] = get[k](); if (v[k] === globalThis || typeof v[k] === 'function' || (v[k] && typeof v[k] === 'object' && v[k] === globalThis[k])) v[k] = undefined; } catch { /* not in scope on this line */ }
    const vars = a.show.filter(k => v[k] !== undefined && (v[k] === null || typeof v[k] !== 'object' || isNode(v[k]))).map(k => [k, fmt(v[k])]);
    note = note.replace(/(\d+)((?: [A-Za-z][A-Za-z-]*)+)\(s\)/g, (m, n, w) => n + w + (n === '1' ? '' : 's')).replace(/(^|[\s(\[,])-(?=\d)/g, '$1−');
    NEXT = {};
    let html = a.view(v, T).filter(Boolean).join('');
    // Every listed structure stays on screen, also before it exists and after it is gone
    for (const [name] of a.ds) if (!html.includes(`<h3><b>${esc(name)}</b>`)) html += panel(name, '<p class="empty">not in use at this step</p>');
    SEEN = NEXT;
    steps.push({ line, note, vars, html });
  };
  const result = a.run(JSON.parse(JSON.stringify(input)), $, T);
  // A drawing on top with several structures below it: put those side by side
  const pair = steps.some(s => s.html.split('<section class="panel').length > 3) && /^<section[^>]*>(?:(?!<\/section>).)*<svg/s.test(steps[steps.length - 1].html);
  return { steps, result, pair };
}

/* Classes driven by a list of operations such as "put 3 30" */
const opsOk = (ops, re) => ops.length > 0 && ops.every(o => re.test(o));
const runOps = (o, ops, T) => ops.map((s, i) => { T.i = i; const [n, ...a] = s.split(' '); return o[n](...a.map(x => isNaN(x) ? x : +x)) ?? null; });
const opsRow = (ops, T) => items('operations', ops, { c: (v, i) => i === T.i ? 'on' : i < T.i ? 'dim' : '' });
/* Hash table with a chain at each index */
function chainTable(name, table, o = {}) {
  const all = []; for (let e of table) for (let n = 0; e && n < 20; e = e.next, n++) all.push(`${e.key}: ${e.value}`);
  const ch = diff(SEEN[name], all); NEXT[name] = all;
  return panel(name, `<div class="buckets">${table.map((e, i) => { let s = ''; for (let n = 0; e && n < 20; e = e.next, n++) s += `<span class="chip ${e === o.e ? 'on' : ''}">${e.key}: ${e.value}</span>`; return `<b class="${i === o.i ? 'on' : ''}">${i}</b><div class="chips">${s || '<small>empty</small>'}</div>`; }).join('')}</div>`, o.note, ch.text);
}
/* (2,4) tree as a general tree */
const tree24 = n => ({ label: n.values.join(' | ') || 'empty', n, kids: n.children.map(tree24) });
/* Skip list as rows, top level first, lined up by the values on level 0 */
function skipRows(head) {
  const rows = []; let base = head; while (base.down) base = base.down;
  const cols = []; for (let n = base; n; n = n.right) cols.push(n.val);
  for (let h = head; h; h = h.down) { const at = new Map(); for (let n = h; n; n = n.right) at.set(n.val, n); rows.push(cols.map(v => at.get(v) || null)); }
  return rows;
}
/* A pattern lined up under a text. i = offset, j = index being compared */
function align(text, pattern, i, j, o = {}) {
  const w = text.length, s = i || 0;
  return grid('alignment', [[...text], Array.from({ length: w }, (_, c) => pattern[c - s] ?? '')], {
    ch: String, t: v => v, still: true, note: 'text above, pattern below',
    c: (r, c) => c < s || c >= s + pattern.length ? (r ? 'none' : c < s ? 'dim' : '') : i === undefined ? '' : j === undefined ? (o.all ? 'cmp' : 'win') : c - s === j ? (text[c] === pattern[j] ? 'on' : 'bad') : c - s > j ? 'ok' : 'win',
  });
}
/* One colour per connected group. A group keeps its colour while it grows; single nodes stay plain */
function groupColour(T, n, rootOf) {
  const size = {}, used = T.colours = T.colours || {};
  for (let i = 0; i < n; i++) { const r = rootOf(i); size[r] = (size[r] || 0) + 1; }
  for (const r in used) if (!(size[r] > 1)) delete used[r];
  for (const r in size) if (size[r] > 1 && !(r in used)) { let c = 0; while (Object.values(used).includes(c)) c++; used[r] = c; }
  return i => rootOf(i) in used ? 'g' + used[rootOf(i)] : '';
}
