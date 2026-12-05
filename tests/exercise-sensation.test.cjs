const fs=require('node:fs'),path=require('node:path');const E=new Function(fs.readFileSync(path.join(__dirname,'../engine.js'),'utf8')+';return Forge')();let n=0;const ok=(v,m)=>{if(!v)throw Error(m);n++};const x=E.library[0],date='2026-12-03',day=n=>new Date(Date.parse(date)-n*86400000).toISOString().slice(0,10),r=(age,reps=12,extra={})=>({id:x.id,date:day(age),gymId:'main',sets:[{done:true,warm:false,weight:20,reps,rir:2}],pump:'none',burn:'none',feedback:'right',restFeedback:'right',...extra}),foundation=[28,27,26,25].map(age=>({...r(age),id:E.library[1].id})),S=(h,ready=true)=>E.exerciseSensation(x,[...(ready?foundation:[]),...h],date,'main');ok(S([r(13),r(7),r(1)],false).score===0,'baseline');ok(S([r(21),r(1)]).score===0,'two ratings');ok(S([r(21),r(1),r(1)]).days===2,'unique dates');ok(S([r(21),r(15),r(8),r(1)]).status!=='consider-alternative','keep core movement');ok(S([r(21,9),r(15,10),r(8,11),r(1,12)]).score===0,'progress protected');ok(S([r(21),r(15),r(8),r(1,12,{pain:true})]).score===0,'pain no penalty');ok(S([r(21),r(15),r(8),r(1,12,{gymId:'other'})]).score===0,'gym separate');ok(S([r(21),r(15),r(8),r(1,12,{pump:undefined})]).days===3,'unknown excluded');ok(S([r(21),r(15),r(8),r(1,12,{adapted:true})]).score===0,'adapted excluded');ok(S([r(21),r(15),r(8),r(1,12,{burn:'strong'})]).score===0,'burn not punished');ok(S([r(21),r(15),r(8),r(1,12,{restFeedback:'short'})]).score===0,'rest priority');ok(S([r(21),r(15),r(8),r(1,12,{feedback:'too-hard'})]).score===0,'effort priority');ok(S([r(21),r(15),r(8),r(1),r(-1)]).days===4,'future excluded');const strong=[r(21,9,{pump:'strong',burn:'mild'}),r(15,10,{pump:'strong',burn:'mild'}),r(8,11,{pump:'strong',burn:'mild'}),r(1,12,{pump:'strong',burn:'mild'})];ok(S(strong).score===1,'small positive signal');ok(E.exerciseEvidence(x,[...foundation,...strong],date).sensation.score===1,'ranking integrated');ok(S([r(21),r(15),r(8),r(1,12,{cleared:true})]).days===0,'clear reset');console.log(n+' sensation coaching checks passed');
const assert=require('node:assert/strict');
for(const id of ['preacher-curl-machine','triceps-extension-machine','cable-wrist-curl']){
 const accessory=E.library.find(e=>e.id===id);
 const streak=[21,15,8,1].map(age=>({...r(age),id}));
 const suggest=rows=>E.exerciseSensation(accessory,[...foundation,...rows],date,'main');
 assert.equal(suggest(streak).status,'consider-alternative');
 assert.equal(suggest(streak).score,0,'Suggestion cannot quietly change exercise rankings');
 assert.equal(suggest(streak.map(h=>({...h,pump:'strong'}))).status,'consider-alternative');
 assert.notEqual(suggest(streak.slice(1)).status,'consider-alternative');
 assert.notEqual(suggest(streak.map((h,i)=>({...h,pump:i===3?undefined:'none',burn:'mild'}))).status,'consider-alternative');
 assert.notEqual(suggest(streak.map((h,i)=>({...h,sets:h.sets.map(s=>({...s,reps:10+i}))}))).status,'consider-alternative');
}
console.log('PASS isolated-arm suggestions after four comparable sessions, zero pump or burn, and stalled performance');

for(const id of ['seated-chest-press','seated-row-machine','leg-press']){
 const lift=E.library.find(e=>e.id===id);
 assert(E.isMainLift(lift));
 const start={...r(43),id:'triceps-extension-machine'};
 const streak=[29,23,18,13,8,2].map(age=>r(age,12,{
  id,complete:true,burn:'mild',sets:[12,11,10].map(reps=>({done:true,warm:false,weight:60,reps,rir:2}))
 }));
 const suggest=(rows,context)=>E.exerciseSensation(lift,[start,...rows],date,'main',undefined,null,context);
 const recommendation=suggest(streak,{cycleStart:day(36),phase:'build'});
 assert.equal(recommendation.status,'consider-alternative');
 assert.match(recommendation.note,/six comparable sessions.*same movement pattern/);
 assert.equal(recommendation.score,0,'A recommendation cannot change automatic ranking');
 assert.notEqual(suggest(streak.slice(1)).status,'consider-alternative','Five sessions cannot change a main lift');
 assert.notEqual(suggest(streak,{cycleStart:day(7)}).status,'consider-alternative','One session after a deload cannot confirm a main lift is still stalled');
 assert.equal(suggest(streak,{cycleStart:day(8)}).status,'consider-alternative','Two comparable sessions in the new block can confirm a persistent stall');
 assert.notEqual(suggest(streak,{phase:'recovery'}).status,'consider-alternative');
 assert.notEqual(suggest(streak,{checks:[{date:day(2),level:'reduced'}]}).status,'consider-alternative');
 assert.notEqual(E.exerciseSensation({...lift,max:10},[start,...streak],date).status,'consider-alternative','Hitting the rep ceiling on all sets supports progression');
 const replaceLast=extra=>[...streak.slice(0,-1),{...streak.at(-1),...extra}];
 const editLastSet=extra=>streak.at(-1).sets.map((s,i)=>i===1?{...s,...extra}:s);
 for(const progress of [{reps:12},{weight:62.5},{reps:12,weight:62.5}]){
  const result=suggest(replaceLast({sets:editLastSet(progress)}));
  assert.equal(result.status,'retain');
  assert.match(result.note,/Comparable progress supports keeping this exercise/);
 }
 const coach=(rows,phase)=>E.coachingQuestion(lift.name+' progress',{
  p:E.defaults(),date,gym:'main',history:[start,...rows],sessions:[],checks:[],
  policy:{phase,cycleStart:day(36)}
 }).answer;
 assert.match(coach(streak,'build'),/six comparable sessions/);
 assert.doesNotMatch(coach(streak,'recovery'),/six comparable sessions/);
 assert.match(coach(replaceLast({sets:editLastSet({reps:12})}),'build'),/Comparable progress supports keeping this exercise/);
 for(const extra of [
  {sets:editLastSet({reps:12})},{sets:editLastSet({weight:62.5})},{sets:editLastSet({rir:3})},
  {sets:editLastSet({rir:undefined})},{restFeedback:'short'},{restFeedback:undefined},
  {pain:true},{adapted:true},{complete:false},{pump:undefined},{burn:'strong'},{gymId:'other'}
 ])assert.notEqual(suggest(replaceLast(extra)).status,'consider-alternative',JSON.stringify(extra));
 const compressed=streak.map((h,i)=>({...h,date:day(20-i*3)}));
 assert.notEqual(suggest(compressed).status,'consider-alternative','Evidence must span at least three weeks');
}
console.log('PASS main-lift suggestions require six well-matched sessions spanning three weeks, with a stall reconfirmed after deload');
