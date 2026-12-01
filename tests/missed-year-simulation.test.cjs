const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks');
const E=new Function(fs.readFileSync(path.join(__dirname,'../engine.js'),'utf8')+';return Forge')();
const shift=(d,n)=>{const t=new Date(d+'T12:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
const cases=[{name:'Fixed four days, work and time misses',seed:24001,days:[1,2,4,5],flex:'fixed'},{name:'Flexible five days, illness and recovery',seed:24002,days:[1,2,3,4,5],flex:'flexible',stress:true},{name:'Three days, excluded legs, two gyms',seed:24003,days:[1,3,5],flex:'fixed',legs:false,gyms:true},{name:'Mixed custom work, changing availability and long gap',seed:24004,days:[0,2,4,6],flex:'flexible',stress:true,mixed:true}];
const reports=[];
for(const scenario of cases){let seed=scenario.seed;const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);let p={...E.defaults(),days:scenario.days,experience:'experienced',allowHIIT:false};if(scenario.legs===false)for(const m of ['Quadriceps','Hamstrings','Glutes','Calves'])p.muscles[m]='exclude';
 let record=null;const history=[],sessions=[],checks=[],cardio=[],loads=new Map(),summary={name:scenario.name,seed:scenario.seed,days:0,misses:0,replans:0,strength:0,custom:0,skippedCardio:0,ill:0,assertions:0,horizons:[]};const test=(v,msg)=>{summary.assertions++;assert(v,`${scenario.name} day ${summary.days} seed ${seed}: ${msg}`)};
 const started=performance.now();
 for(let i=0;i<365;i++){
  const date=shift('2026-01-05',i),weekday=new Date(date+'T12:00Z').getUTCDay(),gym=scenario.gyms&&Math.floor(i/28)%2?'second':'main';summary.days++;
  if(scenario.mixed&&i===91)p={...p,days:[1,3,5]};if(scenario.gyms&&i===181)p={...p,equipment:['Dumbbells','Cable','Bodyweight']};
  record=E.effectiveWeek(p,date,record);test(E.validWeekSchedule(record),'invalid starting week');
  const gap=scenario.mixed&&i>=120&&i<143,ill=scenario.stress&&[60,61,62,204].includes(i),tired=scenario.stress&&i%19>=16;
  let check={date,ill,fatigue:tired?'high':'low',sleep:tired?5:8,soreness:tired?'high':'low',workload:'normal'};check.level=E.readiness(check).level;
  const scheduled=record.entries.find(x=>x.date===date);
  if(scheduled&&(gap||ill||random()<.17)){
   const reason=ill?'ill':tired?'tired':random()<.5?'time':'work';const next=E.missedWorkoutPlan(p,date,date,reason,scenario.flex,record,sessions,history);test(next&&E.validWeekSchedule(next),'invalid missed report');record=next;summary.misses++;if(scenario.mixed&&random()<.5){record=E.replanMissedWeek(p,date,'fixed',record,sessions,history);test(E.validWeekSchedule(record),'invalid flexibility replan');summary.replans++}check=E.missedRecovery(check,record,date);check.level=E.readiness(check).level;
  }
  checks.push(check);if(ill)summary.ill++;
  const entry=record.entries.find(x=>x.date===date),done=E.completedTemplateDays(record,sessions,history,date),custom=scenario.mixed&&!gap&&!ill&&random()<.10;
  let list=entry&&!done.has(entry.day)&&!gap?E.adaptedPlan(p,entry.day,history,check,checks.slice(-4,-1),date,checks,gym,sessions):[];
  if(custom)list=E.plan(p,p.days[0]).slice(0,2);if(E.readiness(check).level==='rest')list=[];
  if(entry?.light)list=list.map(x=>({...x,sets:Math.max(1,Math.floor(x.sets*.65)),adapted:true,rir:4}));
  test(new Set(list.map(x=>x.id)).size===list.length,'duplicate exercise');test(!ill||!list.length,'illness strength');
  const kind=custom?'custom':'planned',source=custom?weekday:entry?.day??weekday,ctx={p,history,sessions,checks,cardio,date,gym,check,recent:checks.slice(-4,-1)};let total=0;
  for(const x of list){test(E.eligible(p,x),'excluded or unavailable exercise');test(x.sets>=1&&x.sets<=4,'workload outside bounds');const t=E.guardedLoad(x,history,1,check.level==='normal'?'good':'poor',ctx);if(t.suggested>t.weight)test(t.decision.allowIncrease&&!x.adapted&&t.suggested/t.weight<=1.100001,'unsafe progression');
   const key=gym+':'+x.id,previous=loads.get(key)||20,weight=t.suggested??t.weight??previous,capacity=20*(1+Math.min(.25,i/600));loads.set(key,weight);
   const difficult=weight>capacity||tired,reps=difficult?Math.max(1,x.min-2):i%31>=26?x.min:x.max,rir=difficult?1:x.adapted?4:3,partial=random()<.08,sets=partial?1:x.sets;
   test(weight<=40,'unbounded synthetic load');history.push({id:x.id,date,gymId:gym,adapted:!!x.adapted,support:!!x.support,sets:Array.from({length:sets},()=>({done:true,warm:false,weight,reps,rir})),feedback:difficult?'too-hard':'right'});total+=sets;
  }
  const plan=E.cardio(p,check.level==='normal'?'good':'poor',cardio.filter(c=>(c.gymId||'main')===gym),weekday,list.some(x=>x.adapted),{date,gymId:gym,check,checks,sessions,strength:total>0,allHistory:cardio,allowHIIT:false});test(!ill||plan.minutes===0,'illness cardio');test(plan.format!=='hiit','unauthorised HIIT');const skip=gap||random()<.15;
  if(!skip&&plan.type){if(E.cardioBaseline(cardio,date).learning&&check.level==='normal'&&!list.some(x=>x.adapted))test(plan.minutes===30,'baseline duration');cardio.push({date,gymId:gym,type:plan.type,minutes:plan.minutes,effort:plan.effort,format:plan.format,reviewCapacity:tired?'less':'right'})}else summary.skippedCardio++;
  if(total){summary.strength++;if(custom)summary.custom++;sessions.push({date,day:source,kind,gymId:gym,sets:total,review:{effort:tired?'hard':'right'}});if(kind==='planned')test(E.completedTemplateDays(record,sessions,history,date).has(source),'lost completion identity')}
  test(record.entries.filter(x=>x.date>=date).every(x=>scenario.flex==='flexible'||p.days.includes(new Date(x.date+'T12:00Z').getUTCDay())),'fixed schedule gained a day');test(record.entries.length<=p.days.length,'session stacking');test(E.validWeekSchedule(JSON.parse(JSON.stringify(record))),'schedule backup roundtrip');
  if([13,89,179,364].includes(i))summary.horizons.push({days:i+1,misses:summary.misses,strength:summary.strength,custom:summary.custom,history:history.length,assertions:summary.assertions});
 }
 summary.elapsedMs=Math.round(performance.now()-started);reports.push(summary);
}
console.log(JSON.stringify({version:E.version,synthetic:true,reports},null,2));
