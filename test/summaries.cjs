// Every summary card must point to a real entry, have a valid input, and play from start to end.
const fs=require('fs'),vm=require('vm');
vm.runInThisContext(['viz.js','algos.js','sheet.js','summaries.js'].map(f=>fs.readFileSync('public/'+f,'utf8')).join('\n')+';globalThis.X={ALGOS,SUMMARIES,cardInput,trace,sheetRowsFor};');
const {ALGOS,SUMMARIES,cardInput,trace,sheetRowsFor}=X;
const errors=[],ids=new Set(ALGOS.map(a=>a.id));let runs=0;
for(const s of SUMMARIES){
  const group=ALGOS.filter(a=>a.group===s.group).map(a=>a.id),bad=m=>errors.push(s.id+': '+m);
  if(!group.length) bad('unknown group '+s.group);
  if(!sheetRowsFor(group)) bad('no rows in the cheat sheet');
  for(const m of [...s.pick.flat(),s.more||''].join(' ').matchAll(/\]\(([\w-]+)\)/g)) if(!ids.has(m[1])) bad('link to unknown entry '+m[1]);
  for(const c of s.cards){
    const a=ALGOS.find(a=>a.id===c.id);
    if(!a||a.group!==s.group){bad('card '+c.id+' is not in this group');continue}
    if(!c.text||!c.cost) bad(c.id+' needs text and cost');
    for(let i=0;i<(typeof c.input==='function'?s.inputs.length:1);i++) try{
      const input=cardInput(s,c,i),ok=a.check(input);
      if(ok!==true) throw Error(ok);
      const {steps,result}=trace(a,input);runs++;
      if(steps.length<2) throw Error('nothing to play');
      if(steps.some(t=>/undefined|NaN|\[object/.test(t.note+t.html))) throw Error('broken text in a step');
      if(s.group==='Sorting'&&JSON.stringify(result)!==JSON.stringify([...input.nums].sort((x,y)=>x-y))) throw Error('not sorted');
      if(s.group==='Strings'&&result!==input.text.indexOf(input.pattern)) throw Error('wrong match '+result);
    }catch(e){bad(`${c.id}, input ${i}: ${e.message}`)}
  }
}
for(const e of errors) console.log(e);
console.log('summaries:',SUMMARIES.length,'pages',runs,'runs',errors.length,'bad');process.exitCode=errors.length?1:0;
