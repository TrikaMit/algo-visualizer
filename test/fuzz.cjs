const fs=require('fs'),vm=require('vm');
vm.runInThisContext(fs.readFileSync('public/viz.js','utf8')+fs.readFileSync('public/algos.js','utf8')+';globalThis.X={ALGOS};');
const A=Object.fromEntries(X.ALGOS.map(a=>[a.id,a]));
const run=(id,i)=>{const c=A[id].check(i);if(c!==true)return undefined;return A[id].run(JSON.parse(JSON.stringify(i)),()=>{},new Proxy({c:{},w:[],h:[],k:[],r:[],v:{},path:[],fix:new Set(),done:new Set(),used:new Set(),ls:[]},{}))};
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),arr=(n,a,b)=>Array.from({length:n},()=>R(a,b)),S=JSON.stringify,srt=a=>[...a].sort((x,y)=>x-y);
const subs=n=>{const r=[];for(let i=0;i<n;i++)for(let j=i;j<n;j++)r.push([i,j]);return r},sum=a=>a.reduce((x,y)=>x+y,0),str=(n,al)=>Array.from({length:n},()=>al[R(0,al.length-1)]).join('');
const subseqs=s=>Array.from({length:1<<s.length},(_,m)=>[...s].filter((_,i)=>m>>i&1));
const T={
'prefix-sum':()=>{const nums=arr(R(1,9),-4,4),k=R(-4,6);return[{nums,k},subs(nums.length).filter(([i,j])=>sum(nums.slice(i,j+1))===k).length]},
'kadane':()=>{const nums=arr(R(1,9),-6,6);return[{nums},Math.max(...subs(nums.length).map(([i,j])=>sum(nums.slice(i,j+1))))]},
'cyclic-sort':()=>{const nums=arr(R(1,8),-2,9);let m=1;while(nums.includes(m))m++;return[{nums},m]},
'trapping-rain':()=>{const h=arr(R(1,10),0,6);return[{height:h},sum(h.map((v,i)=>Math.min(Math.max(...h.slice(0,i+1)),Math.max(...h.slice(i)))-v))]},
'longest-window':()=>{const s=str(R(1,10),'abcd');return[{s},Math.max(...subs(s.length).map(([i,j])=>s.slice(i,j+1)).filter(x=>new Set(x).size===x.length).map(x=>x.length))]},
'shortest-window':()=>{const nums=arr(R(1,9),1,6),target=R(1,20);const c=subs(nums.length).filter(([i,j])=>sum(nums.slice(i,j+1))>=target).map(([i,j])=>j-i+1);return[{nums,target},c.length?Math.min(...c):0]},
'window-counts':()=>{const s=str(R(1,10),'abc'),t=str(R(1,4),'abc');const ok=x=>[...'abc'].every(c=>x.split(c).length>=t.split(c).length);const c=subs(s.length).map(([i,j])=>s.slice(i,j+1)).filter(ok);const m=Math.min(...c.map(x=>x.length));return[{s,t},c.filter(x=>x.length===m).length?r=>r.length===m&&ok(r)&&s.includes(r):'']},
'monotonic-deque':()=>{const nums=arr(R(1,10),-5,5),k=R(1,nums.length);return[{nums,k},nums.slice(k-1).map((_,i)=>Math.max(...nums.slice(i,i+k)))]},
'lower-bound':()=>{const nums=srt(arr(R(1,9),0,5)),target=R(0,5);return[{nums,target},[nums.indexOf(target),nums.lastIndexOf(target)]]},
'rotated-search':()=>{const a=srt([...new Set(arr(8,0,20))]),k=R(0,a.length-1),nums=[...a.slice(k),...a.slice(0,k)],target=R(0,20);return[{nums,target},nums.indexOf(target)]},
'search-on-answer':()=>{const piles=arr(R(1,5),1,12),h=piles.length+R(0,8);let v=1;while(sum(piles.map(p=>Math.ceil(p/v)))>h)v++;return[{piles,h},v]},
'monotonic-stack':()=>{const temps=arr(R(1,9),0,9);return[{temps},temps.map((t,i)=>{const j=temps.findIndex((u,k)=>k>i&&u>t);return j<0?0:j-i})]},
'largest-rectangle':()=>{const heights=arr(R(1,9),0,6);return[{heights},Math.max(...subs(heights.length).map(([i,j])=>(j-i+1)*Math.min(...heights.slice(i,j+1))))]},
'three-sum':()=>{const nums=arr(R(3,8),-4,4),s=new Set();for(let i=0;i<nums.length;i++)for(let j=i+1;j<nums.length;j++)for(let k=j+1;k<nums.length;k++)if(nums[i]+nums[j]+nums[k]===0)s.add(S(srt([nums[i],nums[j],nums[k]])));return[{nums},r=>S(r.map(S).sort())===S([...s].sort())]},
'top-k':()=>{const nums=arr(R(1,9),0,9),k=R(1,nums.length);return[{nums,k},srt(nums).at(-k)]},
'quickselect':()=>{const nums=arr(R(1,9),0,9),k=R(1,nums.length);return[{nums,k},srt(nums).at(-k)]},
'two-heaps':()=>{const nums=arr(R(1,9),0,20);return[{nums},nums.map((_,i)=>{const a=srt(nums.slice(0,i+1)),n=a.length;return n%2?a[n>>1]:(a[n/2]+a[n/2-1])/2})]},
'meeting-rooms':()=>{const meetings=Array.from({length:R(1,7)},()=>{const a=R(0,15);return[a,a+R(1,8)]});return[{meetings},Math.max(...meetings.map(m=>meetings.filter(x=>x[0]<=m[0]&&x[1]>m[0]).length))]},
'interval-scheduling':()=>{const v=Array.from({length:R(1,7)},()=>{const a=R(0,12);return[a,a+R(1,6)]});let b=0;for(let m=0;m<1<<v.length;m++){const c=v.filter((_,i)=>m>>i&1).sort((x,y)=>x[0]-y[0]);if(c.every((x,i)=>!i||c[i-1][1]<=x[0]))b=Math.max(b,c.length)}return[{intervals:v},v.length-b]},
'jump-game':()=>{const nums=arr(R(1,8),0,3),ok=new Set([0]);nums.forEach((v,i)=>{if(ok.has(i))for(let d=1;d<=v;d++)ok.add(i+d)});return[{nums},ok.has(nums.length-1)]},
'unbounded-knapsack':()=>{const coins=[...new Set(arr(R(1,4),1,7))],amount=R(0,13),q=[[0,0]],seen=new Set([0]);let r=-1;while(q.length){const[a,n]=q.shift();if(a===amount){r=n;break}for(const c of coins)if(a+c<=amount&&!seen.has(a+c)){seen.add(a+c);q.push([a+c,n+1])}}return[{coins,amount},r]},
'zero-one-knapsack':()=>{const nums=arr(R(1,7),1,6),t=sum(nums);return[{nums},Array.from({length:1<<nums.length},(_,m)=>sum(nums.filter((_,i)=>m>>i&1))).includes(t/2)]},
'linear-dp':()=>{const nums=arr(R(1,8),0,9);let b=0;for(let m=0;m<1<<nums.length;m++)if(!(m&m<<1))b=Math.max(b,sum(nums.filter((_,i)=>m>>i&1)));return[{nums},b]},
'longest-common-subsequence':()=>{const a=str(R(0,7),'abc'),b=str(R(0,7),'abc'),s=new Set(subseqs(b).map(x=>x.join('')));return[{a,b},Math.max(...subseqs(a).map(x=>x.join('')).filter(x=>s.has(x)).map(x=>x.length))]},
'edit-distance':()=>{const a=str(R(0,5),'abc'),b=str(R(0,5),'abc');const f=(x,y)=>!x?y.length:!y?x.length:x[0]===y[0]?f(x.slice(1),y.slice(1)):1+Math.min(f(x.slice(1),y),f(x,y.slice(1)),f(x.slice(1),y.slice(1)));return[{a,b},f(a,b)]},
'interval-dp':()=>{const s=str(R(1,8),'abc');return[{s},Math.max(...subseqs(s).filter(x=>x.join('')===[...x].reverse().join('')).map(x=>x.length))]},
'state-machine-dp':()=>{const p=arr(R(1,8),0,9);const f=(i,h,c)=>i===p.length?0:Math.max(f(i+1,h,0),h?p[i]+f(i+1,0,1):c?-99:-p[i]+f(i+1,1,0));return[{prices:p},f(0,0,0)]},
'kmp':()=>{const text=str(R(0,10),'ab'),pattern=str(R(1,4),'ab');return[{text,pattern},text.indexOf(pattern)]},
'expand-center':()=>{const s=str(R(1,9),'abc'),c=subs(s.length).map(([i,j])=>s.slice(i,j+1)).filter(x=>x===[...x].reverse().join('')),m=Math.max(...c.map(x=>x.length));return[{s},r=>c.includes(r)&&r.length===m]},
'rolling-hash':()=>{const s=str(R(3,12),'ACGT'),k=R(1,3),m={};for(let i=0;i+k<=s.length;i++)m[s.slice(i,i+k)]=(m[s.slice(i,i+k)]||0)+1;return[{s,k},r=>S([...r].sort())===S(Object.keys(m).filter(x=>m[x]>1).sort())]},
'n':0};delete T.n;
for(const L of ['longest-increasing-subsequence','patience-lis'])T[L]=()=>{const nums=arr(R(1,9),0,9);return[{nums},Math.max(...subseqs(nums).filter(x=>x.every((v,i)=>!i||x[i-1]<v)).map(x=>x.length))]};
for(const L of ['insertion-sort','merge-sort','quick-sort','heap-sort','quick-sort-hoare','bubble-sort','cocktail-sort','selection-sort'])T[L]=()=>{const nums=arr(R(0,8),-9,9);return[{nums},srt(nums)]};
const G=(w)=>{const n=R(2,6),e=[];for(let a=0;a<n;a++)for(let b=0;b<n;b++)if(a!==b&&Math.random()<.35)e.push([a,b,R(1,9)]);return[n,e]};
const FW=(n,e,und)=>{const d=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?0:Infinity));for(const[a,b,w]of e){d[a][b]=Math.min(d[a][b],w);if(und)d[b][a]=Math.min(d[b][a],w)}for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)d[i][j]=Math.min(d[i][j],d[i][k]+d[k][j]);return d};
T.dijkstra=()=>{const[n,times]=G(),k=R(0,n-1),m=Math.max(...FW(n,times)[k]);return[{n,edges:times,source:k},FW(n,times)[k]]};
T['bellman-ford']=()=>{const[n,flights]=G(),src=0,dst=n-1,k=R(0,3);const f=(u,l)=>u===dst?0:l===0?Infinity:Math.min(Infinity,...flights.filter(e=>e[0]===u).map(e=>e[2]+f(e[1],l-1)));const r=f(src,k+1);return[{n,flights,src,dst,k},r===Infinity?-1:r]};
T['dfs-cycle']=()=>{const[n,e]=G(),p=e.filter(()=>Math.random()<.6).map(x=>[x[0],x[1]]),d=FW(n,p.map(x=>[...x,1]));return[{n,edges:p},p.some(([a,b])=>d[b][a]<Infinity)]};
T['topological-sort']=()=>{const[i,cyc]=T['dfs-cycle']();return[i,r=>cyc?r===null:r.length===i.n&&i.edges.every(([a,b])=>r.indexOf(a)<r.indexOf(b))]};
T.kruskal=()=>{const[n,e0]=G(),e=e0.slice(0,9);let b=Infinity;for(let m=0;m<1<<e.length;m++){const c=e.filter((_,i)=>m>>i&1);if(c.length===n-1&&FW(n,c,1).flat().every(x=>x<Infinity))b=Math.min(b,sum(c.map(x=>x[2])))}return[{n,edges:e},b===Infinity?null:b]};

const distinct=(n)=>[...new Set(arr(n,0,40))];
const T2=v=>{let i=0;if(!v.length||v[0]===null)return null;const root={v:v[0]},q=[root];i=1;while(i<v.length){const n=q.shift();for(const s of['l','r'])if(i<v.length){const x=v[i++];if(x!==null)q.push(n[s]={v:x})}}return root};
const io=t=>t?[...io(t.l),t.v,...io(t.r)]:[],ht=t=>t?1+Math.max(ht(t.l),ht(t.r)):-1,bal=t=>!t||(Math.abs(ht(t.l)-ht(t.r))<2&&bal(t.l)&&bal(t.r));
T['avl-insert']=()=>{const values=distinct(R(1,12));return[{values},r=>{const t=T2(r);return S(io(t))===S(srt(values))&&bal(t)}]};
T['avl-delete']=()=>{const values=distinct(R(1,12)),remove=values.filter(()=>Math.random()<.5).concat(99);return[{values,toDelete:remove},r=>{const t=T2(r);return S(io(t))===S(srt(values.filter(x=>!remove.includes(x))))&&bal(t)}]};
T['a-star']=()=>{const h=R(1,6),w=R(1,7),maze=Array.from({length:h},()=>str(w,'...#')),open=[];maze.forEach((l,i)=>[...l].forEach((c,j)=>c==='.'&&open.push([i,j])));if(!open.length)return[{maze,start:[0,0],goal:[0,0]},0];const start=open[R(0,open.length-1)],goal=open[R(0,open.length-1)],q=[[...start,0]],seen=new Set([S(start)]);let r=-1;while(q.length){const[a,b,d]=q.shift();if(a===goal[0]&&b===goal[1]){r=d;break}for(const[x,y]of[[a+1,b],[a-1,b],[a,b+1],[a,b-1]])if(maze[x]?.[y]==='.'&&!seen.has(S([x,y]))){seen.add(S([x,y]));q.push([x,y,d+1])}}return[{maze,start,goal},r]};

const pick=a=>a[R(0,a.length-1)],nodup=(n,m)=>[...new Set(arr(n,0,m))];
const mapOps=()=>Array.from({length:R(1,12)},()=>pick([`put ${R(0,14)} ${R(0,99)}`,`put ${R(0,14)} ${R(0,99)}`,`get ${R(0,14)}`,`remove ${R(0,14)}`]));
T['hash-chaining']=()=>{const ops=mapOps(),m=new Map();return[{ops},ops.map(o=>{const[n,k,v]=o.split(' ');if(n==='put'){m.set(k,+v);return null}const x=m.get(k)??null;if(n==='remove')m.delete(k);return x})]};
T['linear-probing']=()=>{const ops=mapOps(),m=new Map();return[{ops},ops.map(o=>{const[n,k,v]=o.split(' ');if(n==='put'){if(!m.has(k)&&m.size===7)return false;m.set(k,+v);return true}const x=m.get(k)??null;if(n==='remove')m.delete(k);return x})]};
T['quadratic-probing']=()=>{const keys=nodup(R(1,5),40),capacity=11;return[{keys,capacity},r=>r.length===11&&S(srt(r.filter(x=>x!==null)))===S(srt(keys))]};
T['double-hashing']=()=>{const keys=nodup(R(1,7),60);return[{keys},r=>r.length===7&&S(srt(r.filter(x=>x!==null)))===S(srt(keys))]};
T['dynamic-array']=()=>{const a=[];let cap=2;const ops=Array.from({length:R(1,12)},()=>{const k=R(0,3);if(k===3&&a.length){const i=R(0,a.length-1);a.splice(i,1);return`removeAt ${i}`}if(a.length===cap)cap*=2;const v=R(0,99);if(k===2){const i=R(0,a.length);a.splice(i,0,v);return`insertAt ${i} ${v}`}a.push(v);return`push ${v}`});return[{ops},[...a,...new Array(cap-a.length).fill(null)]]};
T['linked-list']=()=>{const a=[],out=[];const ops=Array.from({length:R(1,12)},()=>{const v=R(0,9);return pick([()=>(a.unshift(v),out.push(null),`addFront ${v}`),()=>(a.push(v),out.push(null),`addBack ${v}`),()=>(out.push(a.shift()??null),'removeFront'),()=>(out.push(a.pop()??null),'removeBack')])()});return[{ops},out]};
T['circular-deque']=()=>{const a=[],out=[],capacity=R(1,5);const ops=Array.from({length:R(1,12)},()=>{const v=R(0,9);return pick([()=>(out.push(a.length<capacity),a.length<capacity&&a.unshift(v),`addFirst ${v}`),()=>(out.push(a.length<capacity),a.length<capacity&&a.push(v),`addLast ${v}`),()=>(out.push(a.shift()??null),'removeFirst'),()=>(out.push(a.pop()??null),'removeLast')])()});return[{capacity,ops},out]};
T['bloom-filter']=()=>{const w=()=>str(R(1,4),'abcde'),added=new Set();const ops=Array.from({length:R(1,10)},()=>{const x=w();if(Math.random()<.4){added.add(x);return'add '+x}return'has '+x});return[{ops},r=>{const s=new Set();return ops.every((o,i)=>{const[n,x]=o.split(' ');if(n==='add'){s.add(x);return r[i]===null}return!s.has(x)||r[i]===true})}]};
T['tree-traversals']=()=>{const v=nodup(R(1,9),40),b=A['bst-insert'];let t=null;const add=(n,x)=>!n?{v:x}:(x<n.v?n.l=add(n.l,x):n.r=add(n.r,x),n);v.forEach(x=>t=add(t,x));const lv=[];for(const q=[t];q.length;){const n=q.shift();lv.push(n?n.v:null);if(n)q.push(n.l,n.r)}while(lv.at(-1)===null)lv.pop();const P=(n,o)=>n?(o===0?[n.v,...P(n.l,o),...P(n.r,o)]:o===1?[...P(n.l,o),n.v,...P(n.r,o)]:[...P(n.l,o),...P(n.r,o),n.v]):[];return[{values:lv},[P(t,0),P(t,1),P(t,2)]]};
T['bst-insert']=()=>{const values=arr(R(0,10),0,15),target=R(0,15);return[{values,target},values.includes(target)]};
T['bst-remove']=()=>{const values=nodup(R(1,10),30),target=R(0,30);return[{values,target},r=>{const t=T2(r);return S(io(t))===S(srt(values.filter(x=>x!==target)))}]};
T['skip-list']=()=>{const values=nodup(R(1,8),20),target=R(0,20);return[{values,heads:values.map(()=>R(0,3)),target},values.includes(target)]};
T['build-heap']=()=>{const nums=arr(R(0,12),0,30);return[{nums},r=>S(srt(r))===S(srt(nums))&&r.every((v,i)=>!i||r[(i-1)>>1]<=v)]};
const adj=(n,e)=>{const l=Array.from({length:n},()=>[]);e.forEach(([a,b])=>{l[a].push(b);l[b].push(a)});return l};
const UG=()=>{const[n,e]=G();return[n,e.filter(x=>x[0]<x[1])]};
T['graph-representations']=()=>{const[n,e]=UG(),edges=e.map(x=>x.slice(0,2));return[{n,edges},adj(n,edges)]};
T['graph-dfs']=()=>{const[n,e]=UG(),edges=e.map(x=>x.slice(0,2)),l=adj(n,edges),o=[],start=R(0,n-1);(function f(x){o.push(x);l[x].forEach(y=>o.includes(y)||f(y))})(start);return[{n,edges,start},o]};
T['graph-bfs']=()=>{const[n,e]=UG(),edges=e.map(x=>x.slice(0,2)),start=R(0,n-1),d=FW(n,edges.map(x=>[...x,1]),1)[start];return[{n,edges,start},r=>r.length===d.filter(x=>x<Infinity).length&&r.every((x,i)=>!i||d[r[i-1]]<=d[x])]};
T['union-find']=()=>{const[n,e]=UG(),edges=e.map(x=>x.slice(0,2)),d=FW(n,edges.map(x=>[...x,1]),1);return[{n,edges},new Set(d.map(r=>r.findIndex(x=>x<Infinity))).size]};
T.prim=()=>T.kruskal();
T['bellman-ford-full']=()=>{const[n,e]=G(),edges=e.map(x=>[x[0],x[1],R(-3,8)]),source=0,d=FW(n,edges);const neg=d.some((r,i)=>r[i]<0&&d[0][i]<Infinity);return[{n,edges,source},neg?null:d[0]]};
T.knapsack=()=>{const n=R(1,6),weights=arr(n,1,6),values=arr(n,0,9),capacity=R(0,10);return[{weights,values,capacity},Math.max(...Array.from({length:1<<n},(_,m)=>{const c=weights.map((_,i)=>i).filter(i=>m>>i&1);return sum(c.map(i=>weights[i]))<=capacity?sum(c.map(i=>values[i])):0}))]};
T['lsd-radix-sort']=()=>{const nums=arr(R(1,9),0,1200);return[{nums},srt(nums)]};
T['boyer-moore']=()=>{const text=str(R(1,12),'abc'),pattern=str(R(1,4),'abc');return[{text,pattern},text.indexOf(pattern)]};
T['rabin-karp']=()=>{const text=str(R(1,12),'0123'),pattern=str(R(1,4),'0123');return[{text,pattern},text.indexOf(pattern)]};
T.sieve=()=>{const n=R(0,60);return[{n},Array.from({length:n},(_,i)=>i).filter(v=>v>1&&!Array.from({length:v},(_,d)=>d).some(d=>d>1&&v%d===0))]};
let fail=0;for(const id in T){let n=0;for(let t=0;t<300;t++){const[i,e]=T[id]();const r=run(id,i);if(r===undefined)continue;n++;if(typeof e==='function'?!e(r):S(r)!==S(e)){console.log('FAIL',id,S(i),S(r),typeof e==='function'?'':S(e));fail++;break}}if(n<100)console.log('few',id,n)}

// (2,4) trees: node sizes, order and equal leaf depth, checked on the live tree
{const chk=(root,want,id,inp)=>{const depth=new Set(),vals=[];const f=(n,d)=>{if(n.values.length<1||n.values.length>3)throw'size';if(n.children.length&&n.children.length!==n.values.length+1)throw'children';n.values.forEach((v,i)=>{if(n.children[i])f(n.children[i],d+1);vals.push(v)});if(n.children.length)f(n.children.at(-1),d+1);else depth.add(d)};f(root,0);if(depth.size>1)throw'leaf depth';if(S(vals)!==S(srt(want)))throw'order'};
let n=0;for(let t=0;t<600;t++){const values=nodup(R(2,14),60),targets=values.filter(()=>Math.random()<.5).slice(0,values.length-1);try{const H={};A['two-four-insert'].run({values},()=>{},H);chk(H.root,values);const D={c:{}};A['two-four-remove'].run({values,targets},()=>{},D);chk(D.root,values.filter(v=>!targets.includes(v)));n++}catch(e){console.log('2-4 FAIL',e,S(values),S(targets));fail++;break}}console.log('(2,4) trees ok on',n)}
// red-black rules, checked on the live tree with colours and parent links
{const src=A['red-black-insert'];let n=0;for(let t=0;t<500;t++){const values=distinct(R(1,12)),H={r:0};src.run({values},()=>{},H);const root=H.me.root;const bh=(x,p)=>{if(!x)return 1;if(x.parent!==p)throw'parent';if(x.red&&(x.left?.red||x.right?.red))throw'red-red';const l=bh(x.left,x),r=bh(x.right,x);if(l!==r)throw'black height';return l+(x.red?0:1)};const ino=x=>x?[...ino(x.left),x.val,...ino(x.right)]:[];try{if(root.red)throw'root';bh(root,null);if(S(ino(root))!==S(srt(values)))throw'order';n++}catch(e){console.log('RB FAIL',e,S(values));fail++;break}}console.log('red-black ok on',n)}
console.log(Object.keys(T).length,'algorithms fuzzed,',fail,'failures');
process.exitCode=fail?1:0;
