// Every listed data structure must be drawn, stay on screen at every step, and report its changes correctly.
const fs=require('fs'),vm=require('vm');
vm.runInThisContext(fs.readFileSync('public/viz.js','utf8')+fs.readFileSync('public/algos.js','utf8')+';globalThis.X={ALGOS,trace,diff,esc};');
const {ALGOS,trace,diff,esc}=X;
const errors=[];let steps=0,changes=0;
for(const a of ALGOS){
  const drawn=new Set();
  for(const ex of a.examples) for(const s of trace(a,ex).steps){
    steps++;changes+=s.html.split('class="change"').length-1;
    for(const [name] of a.ds){
      const at=s.html.indexOf(`<h3><b>${esc(name)}</b>`);
      if(at<0){errors.push(`${a.id}: ${name} is missing from a step`);continue}
      if(!s.html.slice(at,s.html.indexOf('</section>',at)).includes('not in use at this step')) drawn.add(name);
    }
  }
  for(const [name] of a.ds) if(!drawn.has(name)) errors.push(`${a.id}: ${name} is listed but never drawn`);
}
const spot=i=>`[${i}]`;
const same=(a,b,text,at,label=spot)=>{const d=diff(a,b,label);if(d.text!==text||JSON.stringify(d.at)!==JSON.stringify(at)) errors.push(`diff ${JSON.stringify(a)} ${JSON.stringify(b)}: ${JSON.stringify(d)}`)};
same(undefined,['1'],'',[]);
same(['1','2'],['1','2'],'',[]);
same(['1'],['1','1'],'added 1',[1]);
same(['1','2'],['2'],'removed 1',[]);
same(['1','2'],['2','3','4'],'added 3, 4, removed 1',[1,2]);
same(['4','2','5'],['2','4','5'],'swapped 4 and 2',[0,1]);
same(['0','0'],['0','7'],'[1] 0 → 7',[1]);
same(['','3'],['9','3'],'added 9',[0]);
same(['1','2','3'],['3','1','2'],'reordered',[]);
same(['1'],['1','',''],'added 2 empty slots',[1,2]);
same(['a','b'],['a','c'],'added c, removed b',[1],null);
same(['a','b'],['a','b'],'',[],null);
same(['1'],['2'],'1 → 2',[0],null);
for(const e of errors.slice(0,20)) console.log(e);
console.log('structures:',steps,'steps',changes,'changes marked',errors.length,'bad');process.exitCode=errors.length?1:0;
