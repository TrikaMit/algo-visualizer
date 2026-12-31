const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync('public/viz.js','utf8')+fs.readFileSync('public/algos.js','utf8')+';globalThis.X={ALGOS,trace,fmt};';
vm.runInThisContext(src);const {ALGOS,trace}=X;
const exp=Object.fromEntries(JSON.parse(fs.readFileSync('.generated/expected.json')).map(e=>[e.id,e.outs]));
let bad=0,tot=0;const S=[];
for(const a of ALGOS) a.examples.forEach((ex,i)=>{tot++;try{
 const c=a.check(ex);if(c!==true)throw Error('check '+c);
 const {steps,result}=trace(a,ex);const r=JSON.stringify(result??null),e=JSON.stringify(exp[a.id][i]);
 if(r!==e)throw Error('got '+r+' want '+e);
 const L=a.code.split('\n');
 for(const s of steps){if(/undefined|NaN|\[object/.test(s.note+s.html+JSON.stringify(s.vars)))throw Error('text '+s.line+': '+(s.note+' '+JSON.stringify(s.vars)+s.html).match(/.{0,80}(undefined|NaN|\[object).{0,40}/s)[0]);if(!L[s.line-1]?.trim())throw Error('blank line '+s.line)}
 S.push([a.id,steps.length, Math.max(...steps.map(s=>s.html.length))]);
 if(i==0){const hit=new Set(steps.map(s=>s.line));}
}catch(e){bad++;console.log(a.id,i,e.message.slice(0,300))}});
console.log(tot,'examples',bad,'bad');process.exitCode=bad?1:0;
const c=ALGOS.map(a=>a.id);console.log(c.length,new Set(c).size,[...new Set(ALGOS.map(a=>a.group+' '+ALGOS.filter(b=>b.group==a.group).length))].join(', '));
