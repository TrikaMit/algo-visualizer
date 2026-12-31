class ListNode {
  val: number;
  next: ListNode | null = null;
  constructor(val: number) { this.val = val; }
}
class TreeNode {
  val: number;
  left: TreeNode | null = null;
  right: TreeNode | null = null;
  constructor(val: number) { this.val = val; }
}
class MinHeap<T> {
  items: T[] = [];
  // before(a, b) is true when a must leave the heap before b
  constructor(private before: (a: T, b: T) => boolean) {}
  get size(): number { return this.items.length; }
  peek(): T { return this.items[0]; }
  push(x: T): void {
    const a = this.items;
    a.push(x);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.before(a[i], a[p])) break;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
  }
  pop(): T {
    const a = this.items;
    const first = a[0];
    const last = a.pop()!;
    if (a.length > 0) {
      a[0] = last;
      let i = 0;
      while (true) {
        let best = i;
        for (const c of [2 * i + 1, 2 * i + 2]) {
          if (c < a.length && this.before(a[c], a[best])) best = c;
        }
        if (best === i) break;
        [a[i], a[best]] = [a[best], a[i]];
        i = best;
      }
    }
    return first;
  }
}
class UnionFind {
  parent: number[];
  size: number[];
  constructor(n: number) {
    this.parent = Array.from({ length: n }, (_, i) => i);
    this.size = new Array(n).fill(1);
  }
  find(x: number): number {
    while (this.parent[x] !== x) {
      this.parent[x] = this.parent[this.parent[x]];
      x = this.parent[x];
    }
    return x;
  }
  union(a: number, b: number): boolean {
    let ra = this.find(a);
    let rb = this.find(b);
    if (ra === rb) return false;
    if (this.size[ra] < this.size[rb]) [ra, rb] = [rb, ra];
    this.parent[rb] = ra;
    this.size[ra] += this.size[rb];
    return true;
  }
}
// @AVL tools
class AVLNode {
  left: AVLNode | null = null;
  right: AVLNode | null = null;
  height = 0; // a leaf has height 0, an empty tree has height -1
  constructor(public val: number) {}
}
const heightOf = (n: AVLNode | null): number => (n ? n.height : -1);
const balanceOf = (n: AVLNode): number => heightOf(n.left) - heightOf(n.right);
function updateHeight(n: AVLNode): void {
  n.height = 1 + Math.max(heightOf(n.left), heightOf(n.right));
}
function rotateRight(a: AVLNode): AVLNode {
  const b = a.left!;
  a.left = b.right;
  b.right = a;
  updateHeight(a);
  updateHeight(b);
  return b;
}
function rotateLeft(a: AVLNode): AVLNode {
  const b = a.right!;
  a.right = b.left;
  b.left = a;
  updateHeight(a);
  updateHeight(b);
  return b;
}
// @(2,4) tree tools
class Node24 {
  values: number[] = []; // 1 to 3, sorted
  children: Node24[] = []; // empty for a leaf, otherwise values.length + 1
}
function insert24(root: Node24, val: number): Node24 {
  const add = (node: Node24): { up: number; right: Node24 } | null => {
    let i = 0;
    while (i < node.values.length && val > node.values[i]) i++;
    if (node.children.length === 0) {
      node.values.splice(i, 0, val);
    } else {
      const split = add(node.children[i]);
      if (split === null) return null;
      node.values.splice(i, 0, split.up);
      node.children.splice(i + 1, 0, split.right);
    }
    if (node.values.length <= 3) return null;
    const right = new Node24();
    const up = node.values[2];
    right.values = node.values.slice(3);
    right.children = node.children.slice(3);
    node.values = node.values.slice(0, 2);
    node.children = node.children.slice(0, 3);
    return { up, right };
  };
  const split = add(root);
  if (split === null) return root;
  const newRoot = new Node24();
  newRoot.values = [split.up];
  newRoot.children = [root, split.right];
  return newRoot;
}
