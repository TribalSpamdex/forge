const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const E=new Function(fs.readFileSync(process.env.FORGE_ENGINE_PATH||path.join(__dirname,'../engine.js'),'utf8')+';return Forge')();
const results=[];function test(name,f){try{f();results.push({name,passed:true})}catch(e){results.push({name,passed:false,error:e.message})}}
const p=E.defaults(),date='2026-12-03',normal=E.effectiveWeek(p,date),mon='2026-11-30',tue='2026-12-01',thu=date;
for(const kind of ['custom','quick'])test(kind+' does not fulfil scheduled template',()=>assert(!E.completedTemplateDays(normal,[{date:tue,day:2,kind,sets:2}],[],date).has(2)));
test('custom work can coexist with a reported planned miss',()=>{const w=E.missedWorkoutPlan(p,date,tue,'time','flexible',normal,[{date:tue,day:2,kind:'custom',sets:2}]);assert(w);assert(!w.entries.some(x=>x.date===tue));assert(w.entries.some(x=>x.day===2)||w.dropped.includes(2))});
test('source identity on legacy moved session',()=>{const done=E.completedTemplateDays(normal,[{date:mon,day:2,sets:3}],[],date);assert(done.has(2));assert(!done.has(1))});
test('two planned sessions on same day credit both sources only',()=>{const done=E.completedTemplateDays(normal,[1,4].map(day=>({date:tue,day,kind:'planned',sets:2})),[],date);assert.deepEqual([...done].sort(),[1,4])});
test('mixed explicit and unidentified legacy summaries cannot double-credit',()=>assert.deepEqual([...E.completedTemplateDays(normal,[{date:mon,day:2,kind:'planned',sets:2},{date:mon,sets:1}],[],date)],[2]));
test('history-only legacy completion remains compatible',()=>assert(E.completedTemplateDays(normal,[],[{date:mon,sets:[{done:true,reps:10,weight:20}]}],date).has(1)));
test('custom history cannot trigger legacy date fallback',()=>assert(!E.completedTemplateDays(normal,[{date:tue,day:2,kind:'custom',sets:1}],[{date:tue,sets:[{done:true,reps:10,weight:20}]}],date).has(2)));
test('partial planned session counts once and future does not count',()=>assert.deepEqual([...E.completedTemplateDays(normal,[{date:mon,day:1,kind:'planned',sets:1},{date:'2026-12-04',day:5,kind:'planned',sets:4}],[],date)],[1]));
test('dropped templates reconsidered after flexibility changes',()=>{const first=E.missedWorkoutPlan(p,tue,tue,'time','fixed',null,[{date:mon,day:1,kind:'planned',sets:3}]);assert(first.dropped.length);const next=E.replanMissedWeek(p,tue,'flexible',first,[{date:mon,day:1,kind:'planned',sets:3}]);assert(E.validWeekSchedule(next));assert.equal(next.missed.length,first.missed.length);assert(next.entries.some(x=>first.dropped.includes(x.day)));assert(next.entries.length>first.entries.length)});
test('repeated time miss retains unresolved lighter return',()=>{const first=E.missedWorkoutPlan(p,tue,tue,'tired','flexible',null,[{date:mon,day:1,kind:'planned',sets:3}]);const nextDay=first.entries.find(x=>x.date>tue).date;const next=E.missedWorkoutPlan(p,nextDay,nextDay,'time','flexible',first,[{date:mon,day:1,kind:'planned',sets:3}]);assert(E.validWeekSchedule(next));assert(!next.entries.some(x=>x.date>nextDay)||next.entries.find(x=>x.date>nextDay).light)});
test('malformed current date rejected without exception',()=>assert.equal(E.missedWorkoutPlan(p,'bad',tue,'time','fixed'),null));
test('malformed missed date rejected without exception',()=>assert.equal(E.missedWorkoutPlan(p,date,'2026-02-31','time','fixed'),null));
test('zero training days returns no reportable workout',()=>assert.equal(E.missedWorkoutPlan({...p,days:[]},date,date,'time','fixed'),null));
test('no eligible equipment does not create empty strength templates',()=>{const q={...p,equipment:[]},w=E.missedWorkoutPlan(q,tue,tue,'work','flexible');assert(E.validWeekSchedule(w));assert(!w.entries.length)});
test('explicit recovery reassessment can clear old missed reason',()=>assert.equal(E.readiness(E.missedRecovery({missedReviewed:true,ill:false},{missed:[{date,reason:'ill'}]},date)).level,'normal'));
test('unreviewed illness still stops exercise',()=>assert.equal(E.readiness(E.missedRecovery({},{missed:[{date,reason:'ill'}]},date)).level,'rest'));
test('work reason alone preserves normal recovery',()=>assert.equal(E.readiness(E.missedRecovery({},{missed:[{date,reason:'work'}]},date)).level,'normal'));
const x={...E.library.find(x=>x.muscle==='Chest'),sets:2,min:10,max:15};
const row=(d,weight=25,extra={})=>({id:x.id,date:d,gymId:'main',sets:[0,1].map(()=>({done:true,warm:false,weight,reps:15,rir:3})),...extra});
const hist=[row('2026-11-20'),row('2026-11-27')],ctx={date,p,gym:'main',history:hist,check:{},checks:[],sessions:[]};
test('future load cannot overwrite valid current baseline',()=>{const history=[...hist,row('2026-12-04',90)];const t=E.guardedLoad(x,history,2,'good',{...ctx,history});assert.equal(t.weight,25);assert.equal(t.suggested,E.guardedLoad(x,hist,2,'good',ctx).suggested)});
test('foreign machine cannot supply the next load',()=>{const history=[...hist,row('2026-12-02',70,{gymId:'other'})];const t=E.guardedLoad(x,history,2,'good',{...ctx,history});assert.equal(t.weight,25);assert.equal(t.suggested,E.guardedLoad(x,hist,2,'good',ctx).suggested)});
test('same-day pain and return events take effect immediately at every gym',()=>{
 const advice=events=>{const history=[...hist,...events];return E.guardedLoad(x,history,1,'good',{...ctx,history})};
 const pain=row(date,70,{gymId:'other',pain:true}),clear={id:x.id,date,cleared:true,sets:[]};
 const paused=advice([pain]);assert.equal(paused.status,'pain');assert.equal(paused.weight,null);
 const resumed=advice([pain,clear,row(date,90)]);assert.equal(resumed.status,'baseline');assert.equal(resumed.weight,null);assert.equal(resumed.suggested,null);
 assert.equal(advice([clear,pain]).status,'pain');
 assert.equal(advice([row(date,90)]).weight,25);
});
test('unordered history produces chronological baseline',()=>{const history=[row('2026-11-20',20),row('2026-11-27'),row('2026-11-10',15)];assert.equal(E.guardedLoad(x,history,2,'good',{...ctx,history}).weight,25)});
for(const bad of [{rir:100},{reps:Infinity},{weight:Infinity},{reps:15.5}])test('malformed progression evidence '+JSON.stringify(bad),()=>{const history=hist.map(h=>({...h,sets:h.sets.map(s=>({...s,...bad}))}));assert(!E.decisionGuard(x,{...ctx,history}).allowIncrease)});
test('live text cannot recommend progression without evidence',()=>{const live={...x,sets:[{done:true,warm:false,weight:25,reps:15,rir:4},{done:false,warm:false}]};const result=E.guardedLive(live,1,{...ctx,history:[]});assert(!/consider a small increase/i.test(result.note))});
test('light return blocks both load and live increases',()=>{const light={...x,adapted:true,rir:4};assert.equal(E.guardedLoad(light,hist,1,'good',ctx).suggested,null);assert.equal(E.guardedLive({...light,sets:[...hist[0].sets,{done:false}]},1,ctx).suggested,null)});
// Independent calendar invariant spanning the entire preceding and following week.
test('flexible schedule does not extend consecutive runs across boundaries',()=>{
 const q={...p,days:[1,2,4,5]},now='2026-11-30',done=[{date:'2026-11-28',sets:3,kind:'custom'},{date:'2026-11-29',sets:3,kind:'custom'}];
 const w=E.missedWorkoutPlan(q,now,now,'time','flexible',null,done,[]);assert(E.validWeekSchedule(w));const dates=new Set([...done.map(x=>x.date),...w.entries.map(x=>x.date),'2026-12-07','2026-12-08']);
 for(const entry of w.entries){let run=1;for(let i=-1;dates.has(shift(entry.date,i));i--)run++;for(let i=1;dates.has(shift(entry.date,i));i++)run++;assert(run<=2,JSON.stringify(w))}
});
function shift(d,n){const t=new Date(d+'T12:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
for(const date of ['2026-03-29','2026-10-25','2026-12-31','2027-01-01'])test('local calendar week '+date,()=>{const q={...p,days:[0,2,4]},w=E.effectiveWeek(q,date);assert(E.validWeekSchedule(w));for(const r of w.entries)assert.equal(new Date(r.date+'T12:00Z').getUTCDay(),r.day)});
console.log(JSON.stringify({engine:E.version||'baseline',timezone:process.env.TZ||'host',checks:results.length,failed:results.filter(x=>!x.passed).length,results},null,2));if(results.some(x=>!x.passed))process.exitCode=1;
