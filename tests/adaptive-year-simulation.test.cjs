const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const E=new Function(fs.readFileSync(path.join(__dirname,"../engine.js"),"utf8")+";return Forge")();
const start="2026-01-05",shift=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const zero=Object.fromEntries(E.muscles.map(m=>[m,0])),weekday=d=>new Date(d+"T12:00:00Z").getUTCDay();
const scenarios=[
 {name:"four-day-full-body",days:[1,2,4,5],minutes:60,experience:"experienced"},
 {name:"five-day-manual-upper",days:[1,2,3,4,5],minutes:45,experience:"experienced",upper:true,manual:true},
 {name:"one-day-recovery-and-gyms",days:[1],minutes:70,experience:"new",gyms:true},
 {name:"three-day-holidays-and-equipment",days:[1,3,5],minutes:55,experience:"experienced",gyms:true,holiday:true}
];
const selected=process.env.FORGE_YEAR_SCENARIO;
let reports=[];
for(const sc of scenarios.filter(s=>!selected||s.name===selected)){
 let p={...E.defaults(),days:sc.days,minutes:sc.minutes,experience:sc.experience,work:sc.manual?"manual":"active"};
 if(sc.upper)for(const m of ["Quadriceps","Hamstrings","Glutes","Calves"])p.muscles[m]="exclude";
 let history=[],checks=[],sessions=[],cardio=[],schedule=null,weekOrigins=new Set(),gym="main",priorGym="main",priorPhase=null,previousBlock=1,maxPhaseCheckpoints=0,stats={name:sc.name,days:364,strength:0,sets:0,moves:0,bonuses:0,phases:{},blocks:1,misses:0,switches:0,assertions:0,reloads:0,maxTime:0,overTime:0,peakBackupBytes:0},weekPolicy=null,consecutiveRecovery=0,maxConsecutiveRecovery=0;
 const ok=(v,m)=>{assert(v,sc.name+" "+m);stats.assertions++};
 for(let i=0;i<364;i++){
  const date=shift(start,i),w=Math.floor(i/7),j=i%7;
  if(j===0){weekOrigins=new Set();schedule=null;weekPolicy=null;priorGym=gym;gym=sc.gyms&&w>=13&&w<26||sc.gyms&&w>=39?"gym-2":"main";
   if(gym!==priorGym){stats.switches++;if(sc.holiday)p={...p,equipment:gym==="main"?E.equipment:["Machine","Cable","Dumbbells"],unavailable:[]}}
   if(sc.holiday&&w===18)p={...p,unavailable:[E.weeklyPlan(p)[0]?.items[0]?.id].filter(Boolean)};
   if(sc.holiday&&w===20)p={...p,unavailable:[]};
  }
  const ill=w===16&&j<5,holiday=sc.holiday&&w>=24&&w<=25,systemic=(w===9||w===33)&&j<4,local=w%8===3||w%8===4;
  const ratings={...zero,...(local&&j<2?{Triceps:8}:{}),...(local&&j===3?{Back:7}:{}),...(w%11===6&&j===1?{Calves:8}:{}),...(w%5===2&&j===4?{Shoulders:5}:{})};
  const c={date,sleep:systemic?5:8,fatigue:systemic?"high":"low",workload:sc.manual?"heavy":"light",soreness:Object.values(ratings).some(v=>v>=7)?"high":"low",ill,muscleSoreness:ratings};
  c.level=E.readiness(c,checks.slice(-3)).level;checks.push(c);checks=checks.slice(-90);
  const effective=E.effectiveWeek(p,date,schedule),slot=effective.entries.find(r=>r.date===date);
  if(slot&&(ill||holiday||w%13===7&&j===0)){
   const result=E.missedWorkoutPlan(p,date,date,ill?"ill":holiday?"work":"time",sc.holiday?"flexible":"fixed",schedule,sessions,history);
   if(result){schedule=result;stats.misses++;ok(E.validWeekSchedule(schedule),"valid rescheduling record")}
   continue;
  }
  if(!slot)continue;
  const policy=E.periodisation(history,checks,date,sessions,p,gym);
  if(!weekPolicy){stats.phases[policy.phase]=(stats.phases[policy.phase]||0)+1;weekPolicy=policy;consecutiveRecovery=policy.phase==="recovery"?consecutiveRecovery+1:0;maxConsecutiveRecovery=Math.max(maxConsecutiveRecovery,consecutiveRecovery)}
  ok(policy.number>=previousBlock,"block number never regresses");previousBlock=policy.number;stats.blocks=Math.max(stats.blocks,policy.number);
  ok(policy.activeWeeks<=53,"active weeks bounded");
  if(gym!==priorGym&&j===0&&priorPhase){const other=E.periodisation(history,checks,date,sessions,p,priorGym);ok(other.phase===policy.phase&&other.number===policy.number,"phase survives gym switch")}
  priorPhase=policy;
  const rows=E.adaptiveWeek(p,effective,history,checks,date,sessions,gym,policy,c,checks.slice(-4,-1)),r=rows.find(row=>row.date===date);
  const all=rows.flatMap(r=>r.items);ok(new Set(all.map(x=>x.adaptiveOrigin)).size===all.length,"no duplicate outstanding origins");
  if(c.level==="rest")ok(!r?.items.length,"rest stops prescribed strength");
  if(!r?.items.length)continue;
  ok(new Set(r.items.map(x=>x.id)).size===r.items.length,"unique exercises in a session");
  const minutes=E.sessionDuration(r.items).strength;stats.maxTime=Math.max(stats.maxTime,minutes);if(minutes>p.minutes)stats.overTime++;
  for(const x of r.items){
   ok(E.eligible(p,x)&&x.sets>=1&&x.sets<=4,"eligible bounded prescription");
   ok(E.exerciseSoreness(x,c)<7,"no severely sore working muscle loaded");
   ok(!weekOrigins.has(x.adaptiveOrigin),"no repeated completed origin");weekOrigins.add(x.adaptiveOrigin);
   if(x.adaptiveBonus){stats.bonuses++;ok(!policy.learning&&policy.phase==="build"&&c.level==="normal","bonus only in healthy build")}
   if(x.adaptiveMoved)stats.moves++;
  }
  const anchor=E.doseAnchor(p,date,policy.targets,policy);ok(E.validDoseAnchor(anchor),"valid phase/dose anchor");
  let sets=0;
  for(const x of r.items){
   const prior=history.filter(h=>h.id===x.id&&h.gymId===gym&&!h.adapted).at(-1),old=prior?.sets?.[0],weight=Math.max(5,Math.min(80,Number(old?.weight||10)+(i%31===0?1:0))),reps=Math.max(x.min,Math.min(x.max,(old?.reps||x.min)+(i%3===0?1:0))),rir=x.adapted?Math.max(4,x.rir||4):Math.max(1,x.rir||3);
   const n=x.sets;sets+=n;
   history.push({date,id:x.id,gymId:gym,complete:true,adapted:!!x.adapted,adaptiveOrigin:x.adaptiveOrigin,adaptiveBonus:x.adaptiveBonus===true||undefined,cycleSlot:!x.adaptiveMoved&&x.cycleReview?x.cycleSlot:undefined,feedback:systemic?"too-hard":i%4===0?"easy":"right",restFeedback:"right",pump:"mild",burn:"mild",prescribedSets:n,sets:Array.from({length:n},()=>({done:true,warm:false,weight,reps,rir}))});
  }
  sessions.push({date,gymId:gym,kind:"planned",day:r.day,sets,complete:true,doseAnchor:anchor,review:{effort:systemic?"hard":"right",feeling:systemic?"exhausted":"okay"}});
  sessions=E.compactDoseAnchors(sessions);
  const full=sessions.filter(s=>s.doseAnchor?.phaseState).length;maxPhaseCheckpoints=Math.max(maxPhaseCheckpoints,full);ok(full<=2,"bounded full checkpoints");
  stats.strength++;stats.sets+=sets;
  const cv=E.cardio(p,c.level==="normal"?"good":"poor",cardio,weekday(date),r.items.some(x=>x.pattern==="lower"),{date,check:c,checks,sessions,strength:true,allHistory:cardio,gymId:gym,weekSchedule:schedule});
  ok(cv.minutes>=0&&cv.minutes<=120,"bounded cardio");
  if(cv.type){ok(E.cardioRecoveryGuard(c,cv.type).allowed,"cardio safe for actual working muscles");cardio.push({...cv,date,gymId:gym})}
  if(w%6===5&&j===Math.max(...sc.days.map(d=>(d+6)%7))){
   const raw=JSON.stringify({history,sessions,checks,cardio});stats.peakBackupBytes=Math.max(stats.peakBackupBytes,raw.length);const restored=JSON.parse(raw);history=restored.history;sessions=restored.sessions;checks=restored.checks;cardio=restored.cardio;stats.reloads++;
  }
 }
 const final=E.periodisation(history,checks,shift(start,364),sessions,p,gym);stats.blocks=Math.max(stats.blocks,final.number);stats.finalPhase=final.phase;stats.records=history.length;stats.outcomes=final.outcomes.length;stats.maxPhaseCheckpoints=maxPhaseCheckpoints;stats.maxConsecutiveRecovery=maxConsecutiveRecovery;stats.backupBytes=JSON.stringify({history,sessions,checks,cardio}).length;
 ok(stats.strength>20,"substantial full-year training");
 ok(stats.blocks>=2,"multiple mesocycles");
 ok(maxConsecutiveRecovery<=4,"recovery never latches indefinitely after temporary fatigue");
 ok(stats.backupBytes<4*1024*1024,"one athlete annual records remain within conservative storage budget");
 reports.push(stats);console.log(JSON.stringify(stats));
}
assert(reports.length>0,"At least one annual scenario selected");
console.log("Adaptive full-year simulation complete: "+reports.length+" scenarios");
