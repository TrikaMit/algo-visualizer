/* The complexity cheat sheet. Costs are worst case; * marks a worst case averaged over a run of operations (amortized).
   Where interviews usually expect the average cost, give both: "O(1) average, O(n) worst".
   A comma starts a new line in the cell.
   [text](id) links to an entry. An adaptive sort is faster on input that is already nearly sorted. In each table, "rows" holds [name, note, ...costs]. */
const SHEET = [
  { title: 'Data structures', wide: true, cols: ['Access by index', 'Search', 'Insert', 'Delete', 'Space'], rows: [
    ['Array (fixed size)', 'Inserting and deleting shift items.', 'O(1)', 'O(n)', 'O(n)', 'O(n)', 'O(n)'],
    ['[Dynamic array](dynamic-array)', 'One add that resizes costs O(n).', 'O(1)', 'O(n)', 'O(1)* at the back, O(n) elsewhere', 'O(1) at the back, O(n) elsewhere', 'O(n)'],
    ['[Singly linked list](linked-list)', 'With a tail reference.', 'O(n)', 'O(n)', 'O(1) at either end, O(n) elsewhere', 'O(1) at the front, O(n) elsewhere', 'O(n)'],
    ['Doubly linked list', 'With a tail reference.', 'O(n)', 'O(n)', 'O(1) at an end or known node, O(n) by index', 'O(1) at an end or known node, O(n) by index', 'O(n)'],
    ['Stack', 'On a dynamic array. Peek is O(1).', '–', 'O(n)', 'O(1)* push', 'O(1) pop', 'O(n)'],
    ['[Queue and deque](circular-deque)', 'On a circular array that grows.', 'O(1)', 'O(n)', 'O(1)* at either end', 'O(1) at either end', 'O(n)'],
    ['[Hash map, chaining](hash-chaining)', 'Worst case: every key lands in one chain.', '–', 'O(1) average, O(n) worst', 'O(1) average, O(n) worst', 'O(1) average, O(n) worst', 'O(n)'],
    ['Hash map, open addressing: [linear](linear-probing), [quadratic](quadratic-probing), [double hashing](double-hashing)', 'The average needs a moderate load factor.', '–', 'O(1) average, O(n) worst', 'O(1) average, O(n) worst', 'O(1) average, O(n) worst', 'O(n)'],
    ['Binary search tree: [insert](bst-insert), [remove](bst-remove)', 'O(h) for height h. O(log n) when balanced.', '–', 'O(n)', 'O(n)', 'O(n)', 'O(n)'],
    ['AVL tree: [insert](avl-insert), [delete](avl-delete)', '', '–', 'O(log n)', 'O(log n)', 'O(log n)', 'O(n)'],
    ['[Red-black tree](red-black-insert)', '', '–', 'O(log n)', 'O(log n)', 'O(log n)', 'O(n)'],
    ['(2,4) tree: [insert](two-four-insert), [remove](two-four-remove)', 'B-trees have the same bounds.', '–', 'O(log n)', 'O(log n)', 'O(log n)', 'O(n)'],
    ['Splay tree', 'One operation can cost O(n).', '–', 'O(log n)*', 'O(log n)*', 'O(log n)*', 'O(n)'],
    ['[Skip list](skip-list)', 'Levels capped at log n.', '–', 'O(log n) average, O(n) worst', 'O(log n) average, O(n) worst', 'O(log n) average, O(n) worst', 'O(n) average, O(n log n) worst'],
  ] },
  { title: 'Sorting', wide: true, cols: ['Time', 'Space', 'Stable', 'Adaptive'], rows: [
    ['[Bubble](bubble-sort), [cocktail shaker](cocktail-sort)', 'O(n) if already sorted.', 'O(n²)', 'O(1)', 'yes', 'yes'],
    ['[Selection sort](selection-sort)', '', 'O(n²)', 'O(1)', 'no', 'no'],
    ['[Insertion sort](insertion-sort)', 'O(n) if already sorted.', 'O(n²)', 'O(1)', 'yes', 'yes'],
    ['[Merge sort](merge-sort)', '', 'O(n log n)', 'O(n)', 'yes', 'no'],
    ['Quicksort: [Lomuto](quick-sort), [Hoare](quick-sort-hoare)', 'Worst case: every pivot is an extreme value.', 'O(n log n) average, O(n²) worst', 'O(log n) average, O(n) worst', 'no', 'no'],
    ['[Heapsort](heap-sort)', '', 'O(n log n)', 'O(1)', 'no', 'no'],
    ['Timsort', 'O(n) if already sorted. Used by Chrome and Node.', 'O(n log n)', 'O(n)', 'yes', 'yes'],
    ['Counting sort', 'r = range of the values.', 'O(n + r)', 'O(n + r)', 'yes', 'no'],
    ['[LSD radix sort](lsd-radix-sort)', 'k digits in base b.', 'O(k(n + b))', 'O(n + b)', 'yes', 'no'],
  ] },
  { title: 'Special-purpose structures', cols: ['Operations', 'Space'], rows: [
    ['[Binary heap](heap-operations)', '[Building](build-heap) from an array is O(n).', 'peek O(1), push O(log n)*, pop O(log n)', 'O(n)'],
    ['Fibonacci heap', '', 'peek O(1), push O(1), pop O(log n)*, decrease key O(1)*', 'O(n)'],
    ['[Union-Find](union-find)', 'Path compression and union by size. α(n) is below 5 in practice.', 'find O(α(n))*, union O(α(n))*', 'O(n)'],
    ['[Trie](trie)', 'L = word length, c = characters in all words. Fixed alphabet.', 'search O(L), insert O(L), delete O(L)', 'O(c)'],
    ['Segment tree, Fenwick tree', '', 'build O(n), range sum O(log n), point update O(log n)', 'O(n)'],
    ['[Bloom filter](bloom-filter)', 'k hash functions, m bits. No delete.', 'add O(k), query O(k)', 'O(m)'],
  ] },
  { title: 'Graph representations', cols: ['Add edge', 'Check edge', 'List neighbours', 'Space'], rows: [
    ['[Adjacency matrix](graph-representations)', '', 'O(1)', 'O(1)', 'O(V)', 'O(V²)'],
    ['[Adjacency list](graph-representations)', 'deg = number of neighbours, up to V − 1.', 'O(1)*', 'O(deg)', 'O(deg)', 'O(V + E)'],
    ['[Edge list](graph-representations)', '', 'O(1)*', 'O(E)', 'O(E)', 'O(E)'],
  ] },
  { title: 'Searching and selection', cols: ['Time', 'Space'], rows: [
    ['Linear search', '', 'O(n)', 'O(1)'],
    ['[Binary search](binary-search)', 'Sorted input.', 'O(log n)', 'O(1)'],
    ['[Quickselect](quickselect)', '', 'O(n) average, O(n²) worst', 'O(1)'],
    ['[Top k with a heap](top-k)', '', 'O(n log k)', 'O(k)'],
  ] },
  { title: 'Arrays and lists', cols: ['Time', 'Space'], rows: [
    ['[Two pointers](two-pointers)', '', 'O(n)', 'O(1)'],
    ['[Sliding window sum](fixed-window)', '', 'O(n)', 'O(1)'],
    ['[Sliding window maximum](monotonic-deque)', 'k = window size.', 'O(n)', 'O(k)'],
    ['[Monotonic stack](monotonic-stack)', '', 'O(n)', 'O(n)'],
    ['Prefix sums', 'Then O(1) per range sum.', 'O(n)', 'O(n)'],
    ["[Kadane's algorithm](kadane)", '', 'O(n)', 'O(1)'],
    ['[Dutch national flag](dutch-flag)', '', 'O(n)', 'O(1)'],
    ["[Floyd's cycle detection](fast-slow)", '', 'O(n)', 'O(1)'],
    ['[Merge intervals](merge-intervals)', '', 'O(n log n)', 'O(n)'],
  ] },
  { title: 'Trees and graphs', cols: ['Time', 'Space'], rows: [
    ['[Preorder, inorder, postorder](tree-traversals)', 'O(log n) space if balanced.', 'O(n)', 'O(n)'],
    ['[Level-order traversal](tree-bfs)', '', 'O(n)', 'O(n)'],
    ['[DFS](graph-dfs), [BFS](graph-bfs)', '', 'O(V + E)', 'O(V)'],
    ['[Topological sort](topological-sort), [cycle detection](dfs-cycle)', '', 'O(V + E)', 'O(V)'],
    ['Strongly connected components', 'Tarjan or Kosaraju.', 'O(V + E)', 'O(V)'],
    ["[Dijkstra](dijkstra)", 'Binary heap. No negative weights.', 'O((V + E) log V)', 'O(V + E)'],
    ['[A* search](a-star)', 'With a consistent heuristic.', 'O((V + E) log V)', 'O(V + E)'],
    ['[Bellman-Ford](bellman-ford-full)', 'Allows negative weights.', 'O(V · E)', 'O(V)'],
    ['[Floyd-Warshall](floyd-warshall)', 'All pairs.', 'O(V³)', 'O(V²)'],
    ['[Prim](prim)', 'Binary heap.', 'O((V + E) log V)', 'O(V + E)'],
    ['[Kruskal](kruskal)', 'O(V) space if the edges are sorted in place.', 'O(E log E)', 'O(V + E)'],
  ] },
  { title: 'Dynamic programming', cols: ['Time', 'Space'], rows: [
    ['[Longest common subsequence](longest-common-subsequence), [edit distance](edit-distance)', 'O(min(m, n)) space for the length or distance only.', 'O(m · n)', 'O(m · n)'],
    ['[0/1 knapsack](knapsack)', 'W = capacity. O(W) space for the best value only.', 'O(n · W)', 'O(n · W)'],
    ['[Coin change](unbounded-knapsack)', 'c coins, amount A.', 'O(c · A)', 'O(A)'],
    ['[Longest increasing subsequence](patience-lis)', '', 'O(n log n)', 'O(n)'],
  ] },
  { title: 'Backtracking', cols: ['Time', 'Space'], rows: [
    ['[Subsets](subsets)', '', 'O(n · 2ⁿ)', 'O(n)'],
    ['[Permutations](permutations)', '', 'O(n · n!)', 'O(n)'],
    ['[N-Queens](n-queens)', '', 'O(n!)', 'O(n)'],
    ['[Word search in a grid](word-search)', 'L = word length.', 'O(m · n · 3ᴸ)', 'O(L)'],
  ] },
  { title: 'Strings', note: 'Text of length n, pattern of length m.', cols: ['Time', 'Space'], rows: [
    ['Check every position', '', 'O(n · m)', 'O(1)'],
    ['[KMP](kmp)', '', 'O(n + m)', 'O(m)'],
    ['[Boyer-Moore](boyer-moore)', 'Bad character rule only. Often near O(n / m).', 'O(n · m)', 'O(m)'],
    ['[Rabin-Karp](rabin-karp)', 'Worst case: many windows share the hash of the pattern.', 'O(n + m) average, O(n · m) worst', 'O(1)'],
  ] },
  { title: 'Math', cols: ['Time', 'Space'], rows: [
    ['[Sieve of Eratosthenes](sieve)', '', 'O(n log log n)', 'O(n)'],
    ['[Fast exponentiation](fast-power)', 'Exponent n.', 'O(log n)', 'O(1)'],
    ["Euclid's algorithm (gcd)", '', 'O(log min(a, b))', 'O(1)'],
  ] },
];

const mdLinks = s => esc(s).replace(/\[([^\]]+)\]\(([\w-]+)\)/g, '<a href="#$2">$1</a>');
// Each part of a cost gets its own line, split at commas outside brackets. Keep each O(...) whole.
const costLines = s => s.split(/, (?![^(]*\))/).map(x => `<div>${esc(x).replace(/O\((?:[^()]|\([^()]*\))*\)\*?/g, '<b>$&</b>')}</div>`).join('');
const sheetSection = t => `<section${t.wide ? ' class="full"' : ''}><h2>${esc(t.title)}</h2>${t.note ? `<p>${esc(t.note)}</p>` : ''}
<div class="wide" tabindex="0" role="region" aria-label="${esc(t.title)}"><table><thead><tr><th scope="col">Name</th>${t.cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>
${t.rows.map(([name, note, ...costs]) => `<tr><th scope="row">${mdLinks(name)}${note ? `<small>${mdLinks(note)}</small>` : ''}</th>${costs.map(c => `<td>${costLines(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></div></section>`;
const sheetHtml = () => SHEET.map(sheetSection).join('\n');
/* The same tables, with only the rows that link to one of these entries */
const sheetRowsFor = ids => SHEET.map(t => ({ ...t, wide: false, rows: t.rows.filter(r => [...r[0].matchAll(/\]\(([\w-]+)\)/g)].some(m => ids.includes(m[1]))) })).filter(t => t.rows.length).map(sheetSection).join('\n');
