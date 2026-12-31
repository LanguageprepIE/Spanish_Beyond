const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const events={};
const app={addEventListener:(name,fn)=>events[name]=fn,querySelectorAll:()=>[],querySelector:()=>null};
const sandbox={document:{querySelector:()=>app},window:{scrollTo(){}},confirm:()=>true};
vm.runInNewContext(fs.readFileSync('club.js','utf8'),sandbox);
function click(action){
 const el=app.innerHTML.match(new RegExp('<button data-do="'+action+'"[^>]*>'));
 assert(el&&!el[0].includes('disabled'),action);
 events.click({target:{closest:()=>({dataset:{do:action}})}});
}
for(const value of [0,3,4,5]){
 events.change({target:{id:'mode',value}});
 for(let i=0;i<3;i++){
  click('start'+i); click('step1');
  if(i===0){click('move4'); click('undo')}
  click('reset');
  for(let j=0;j<3;j++){
   assert(!app.innerHTML.includes('data-do="next"'));
   if(i===0) for(const n of [[4,0,1,2,6,7],[4,0,1,2,3,7,11,7],[9,8,4,0,1,2,3,7]][j]) click('move'+n);
   if(i===1) [[0,0,2,2,1,1],[0,1,2,1,2,0],[2,0,1,0,1,2]][j].forEach((c,n)=>{
    for(let k=0;k<=c;k++) click('pot'+n);
    if(value) click('pass');
   });
   if(i===2){
    click('stop0');click('stop0');
    for(const n of [[0,2],[1,5,4],[3,1,4]][j]) click('stop'+n);
   }
   click('next');
  }
  assert(app.innerHTML.includes('Reveal the pattern'));
  click('step3');assert(app.innerHTML.includes('Check a possible answer')); click('home');
 }
 console.log('Passed 9 rounds. Projector teams:',value);
}
