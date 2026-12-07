const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const E=new Function(fs.readFileSync(path.join(__dirname,'../engine.js'),'utf8')+';return Forge')();
const profile={...E.defaults(),minutes:70,days:[1,2,3,4,5]};
for(const m of ['Quadriceps','Hamstrings','Glutes','Calves'])profile.muscles[m]='exclude';
for(const splitPreference of ['auto','pushPull','full']){
 const p={...profile,splitPreference},rows=E.weeklyPlan(p);
 for(const {items} of rows){
  const time=E.sessionDuration(items);
  assert(time.strength>=(splitPreference==="auto"?65:63)&&time.strength<=70,splitPreference+' '+time.strength);
  assert(items.every(x=>E.eligible(p,x)));
 }
 const ids=rows.flatMap(r=>r.items.map(x=>x.id));
 assert.equal(new Set(ids).size,ids.length);
}
const lifts=['seated-chest-press','rope-pushdown'].map(id=>({...E.library.find(x=>x.id===id),sets:3,min:8,max:12}));
const session={kind:'planned',day:1,date:'2026-11-30',sets:6,complete:true,exerciseIds:lifts.map(x=>x.id),weightsTimeReview:true};
const fit=(history,items=lifts,day=1,routine=null,allow=true,p=profile)=>E.applyWeightsFeedback(items,history,p,'2026-12-07','main',day,routine,allow).map(x=>x?.sets);
assert.deepEqual(fit([{...session,review:{timeFit:'long'}}]),[3,2]);
assert.deepEqual(fit([{...session,review:{timeFit:'short'},actualWeightsMinutes:50}]),[3,4]);
assert.deepEqual(fit([{...session,review:{timeFit:'right'}}]),[3,3]);
assert.deepEqual(fit([{...session,actualWeightsMinutes:80}]),[3,2]);
assert.deepEqual(fit([{...session,review:{timeFit:'right'},timeSetOffset:-1}]),[3,2]);
assert.deepEqual(fit([{...session,review:{timeFit:'short'},timeSetOffset:-1}]),[3,3]);
for(const patch of [{gymId:'gym-2'},{day:4},{kind:'quick'},{exerciseIds:['leg-press']},{date:'2026-10-01'},{timeLimitMinutes:15},{cardioMinutes:30,weightsTimeReview:undefined}]){
 assert.deepEqual(fit([{...session,...patch,review:{timeFit:'long'}}]),[3,3]);
}
const more={...session,review:{timeFit:'short'}};
assert.deepEqual(fit([more],lifts,1,null,false),[3,3]);
assert.deepEqual(fit([more],lifts,1,null,true,{...profile,minutes:E.sessionDuration(lifts).strength}),[3,3]);
const custom={...session,kind:'custom',routineId:'routine-1',review:{timeFit:'long'}};
assert.deepEqual(fit([custom],lifts,null,'routine-1'),[3,2]);
assert.deepEqual(fit([custom],lifts,null,'routine-2'),[3,3]);
assert.deepEqual(fit([{...custom,exerciseIds:['seated-row-machine']}],lifts,null,'routine-1'),[3,3]);
assert.deepEqual(fit([{...custom,exerciseIds:undefined}],lifts,null,'routine-1'),[3,3]);
const different=lifts.map((x,i)=>({...x,baseId:x.id,id:['seated-row-machine','hammer-curl'][i]}));
assert.deepEqual(fit([custom],different,null,'routine-1'),[3,3]);
assert.deepEqual(fit([{...custom,exerciseIds:different.map(x=>x.id)}],different,null,'routine-1'),[3,2]);
assert.deepEqual(lifts.map(x=>x.sets),[3,3]);
console.log('PASS upper-only weights budgets, stable weekly variety and comparable weights-time feedback');
