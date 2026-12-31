// The cheat sheet must link only to real entries, cover every topic, and have a cost in every column.
const fs=require('fs'),vm=require('vm');
const read=f=>fs.readFileSync('public/'+f,'utf8');
vm.runInThisContext(read('viz.js')+read('algos.js')+read('sheet.js')+';globalThis.X={ALGOS,SHEET,sheetHtml};');
const {ALGOS,SHEET,sheetHtml}=X;
const errors=[],linked=new Set([...sheetHtml().matchAll(/href="#([\w-]+)"/g)].map(m=>m[1]));
for(const id of linked) if(!ALGOS.some(a=>a.id===id)) errors.push('link to unknown entry '+id);
for(const a of ALGOS) if(a.kind==='topic'&&!linked.has(a.id)) errors.push('topic missing from the sheet: '+a.id);
for(const t of SHEET) for(const r of t.rows) if(r.length!==t.cols.length+2||r.slice(2).some(c=>!c)) errors.push(`${t.title}: wrong number of columns in ${r[0]}`);
if(ALGOS.some(a=>/^(cheat-sheet$|summary-)/.test(a.id))) errors.push('an entry uses an id reserved for the cheat sheet or a summary');
for(const e of errors) console.log(e);
console.log('cheat sheet:',SHEET.reduce((n,t)=>n+t.rows.length,0),'rows',errors.length,'bad');process.exitCode=errors.length?1:0;
