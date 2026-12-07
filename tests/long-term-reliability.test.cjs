const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const E=new Function(fs.readFileSync(path.join(__dirname,"../engine.js"),"utf8")+";return Forge")();
const shift=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const zero=Object.fromEntries(E.muscles.map(m=>[m,0]));
const check=(date,ratings={},extra={})=>({date,level:"normal",sleep:8,fatigue:"low",workload:"light",soreness:Object.values(ratings).some(v=>v>=7)?"high":"low",muscleSoreness:{...zero,...ratings},...extra});
let n=0;const ok=(v,m)=>{assert(v,m);n++};
const sum=(rows,m)=>rows.flatMap(r=>r.items).filter(x=>!m||x.muscle===m).reduce((n,x)=>n+x.sets,0);
const p={...E.defaults(),days:[1,2,4,5],minutes:60,experience:"experienced"};
const covered=E.coverageReport(p);
ok(covered.find(g=>g.muscle==="Core").direct>0&&covered.find(g=>g.muscle==="Calves").direct>0,"Previously untrained core and calves get direct work");
ok(E.coverageReport({...p,equipment:[]}).filter(g=>g.mode!=="exclude").every(g=>g.status==="uncovered"&&g.reason),"Impossible coverage is explicit");
ok(E.weeklyPlan(p).every(r=>E.sessionDuration(r.items).strength<=p.minutes),"Coverage fits available time");
const short={...p,days:[1,2,3,4,5],minutes:40,goal:"muscle"};
ok(E.coverageReport(short).filter(g=>g.mode==="develop").every(g=>g.equivalent>0),"40-minute full-body selection avoids zero stimulus");
const date="2026-12-07",armP={...p,days:[1,3,5],minutes:68};
const arm=E.library.find(x=>x.muscle==="Triceps"&&E.isAccessoryIsolation(x));
const prior=["2026-11-18","2026-11-27","2026-12-02"].map(date=>({date,id:arm.id,gymId:"main",complete:true,feedback:"easy",restFeedback:"right",pump:"mild",burn:"mild",sets:[{done:true,warm:false,weight:10,reps:12,rir:3}]}));
let h=prior.slice(),checks=Array.from({length:19},(_,i)=>check(shift("2026-11-18",i))),sessions=[];
const before=E.periodisation(h,checks,date,sessions,armP,"main");
ok(before.targets.Triceps===0,"Missing direct triceps baseline");
let bonus=0;
for(let i=0;i<7;i++){
 const d=shift(date,i),c=check(d);checks.push(c);
 if(!armP.days.includes(new Date(d+"T12:00:00Z").getUTCDay()))continue;
 const policy=E.periodisation(h,checks,d,sessions,armP,"main");
 const r=E.adaptiveWeek(armP,E.effectiveWeek(armP,d),h,checks,d,sessions,"main",policy,c,[]).find(r=>r.date===d);
 if(!r?.items.length)continue;
 const anchor=E.doseAnchor(armP,d,policy.targets,policy);
 for(const x of r.items){if(x.adaptiveBonus)bonus++;h.push({date:d,id:x.id,gymId:"main",complete:true,adapted:!!x.adapted,adaptiveOrigin:x.adaptiveOrigin,adaptiveBonus:x.adaptiveBonus,feedback:"easy",restFeedback:"right",pump:"mild",burn:"mild",sets:Array.from({length:x.sets},()=>({done:true,warm:false,weight:10,reps:12,rir:Math.max(3,x.rir||3)}))})}
 sessions.push({date:d,gymId:"main",kind:"planned",day:r.day,sets:sum([r]),complete:true,doseAnchor:anchor});
}
const next=E.periodisation(h,checks,shift(date,7),sessions,armP,"main");
ok(bonus===1,"Exactly one completed evidence-gated extra set");
ok(next.targets.Triceps===1&&sum(E.allocateDose(armP,next.targets,next.groups),"Triceps")===1,"Successful trial permanently allocated");
ok(next.trialMuscles.includes("Triceps"),"Promotion blocks concurrent load or volume escalation");
const failedChecks=checks.map(c=>c.date===shift(date,1)?check(c.date,{Triceps:7}):c);
ok(E.periodisation(h,failedChecks,shift(date,7),sessions,armP,"main").targets.Triceps===0,"Poor recovery prevents retaining trial");
const switchGym=E.periodisation(h,checks,shift(date,7),sessions,armP,"gym-two");
ok(switchGym.number===next.number&&switchGym.phase===next.phase&&switchGym.groups.Triceps.observedWeeks===0,"Athlete phase is global; local evidence stays separate");
const switchProfile=E.periodisation(h,checks,shift(date,7),sessions,{...armP,minutes:60},"main");
ok(switchProfile.number===next.number&&switchProfile.phase===next.phase,"Programme changes do not reset mesocycle");
const legacyCoverage=E.programmeCoverage({...p,coverageLegacy:true}),legacy={...E.doseAnchor(p,date,Object.fromEntries(E.muscles.map(m=>[m,legacyCoverage[m].sets]))),layout:3};
legacy.targets.Chest=Math.max(1,legacy.targets.Chest-2);
const migration=E.periodisation([],[],shift(date,7),[{date,doseAnchor:legacy}],p);
ok(migration.targets.Chest===legacy.targets.Chest&&migration.targets.Core>0&&migration.targets.Calves>0,"Old reduced targets retained and missing coverage migrated");
for(const mode of ["coach","custom","on-day"]){
 const q={...p,cardioMode:mode,customCardio:[{type:"Stair climber",minutes:30}]};
 ok(E.cardio(q,"good",[],1,false,{date,check:check(date,{Calves:8})}).minutes===0,"Severe calf soreness blocks "+mode);
 ok(E.cardio(q,"good",[],1,false,{date,check:check(date,{}, {ill:true})}).minutes===0,"Illness blocks "+mode);
}
ok(!E.cardioRecoveryGuard(check(date,{Back:8}),"Rowing").allowed&&E.cardioRecoveryGuard(check(date,{Back:8}),"Exercise bike").allowed,"Cardio checks actual working muscles");
const once={...p,days:[1]},monday="2026-10-05",x=E.weeklyPlan(once)[0].items[0],oneH=[],oneChecks=[],oneSessions=[];
for(let w=0;w<6;w++){
 const d=shift(monday,w*7),policy=E.periodisation(oneH,oneChecks,d,oneSessions,once);
 if(w===5)ok(policy.phase==="build","One-day trainee exits recovery and reentry");
 const adapted=["recovery","reentry"].includes(policy.phase);
 oneH.push({id:x.id,date:d,gymId:"main",complete:true,adapted,sets:[{done:true,warm:false,weight:20,reps:12,rir:adapted?4:3}]});
 oneSessions.push({date:d,gymId:"main",sets:1,kind:"planned",day:1,complete:true,doseAnchor:E.doseAnchor(once,d,policy.targets,policy)});
 for(let j=0;j<7;j++)oneChecks.push(check(shift(d,j),{}, {level:w===2&&j<3?"reduced":"normal"}));
}
const chronic={...armP,days:[1,3],minutes:70,muscles:Object.fromEntries(E.muscles.map(m=>[m,m==="Chest"?"develop":"exclude"]))},chest=E.weeklyPlan(chronic)[0].items[0],chronicHistory=[],chronicChecks=[],chronicSessions=[];
for(let w=0;w<5;w++){
 const d=shift(monday,w*7),policy=E.periodisation(chronicHistory,chronicChecks,d,chronicSessions,chronic);
 if(w===4)ok(policy.groups.Chest.recurring&&policy.targets.Chest<E.programmeCoverage(chronic).Chest.sets,"Persistent soreness without a measured decline reduces planned dose");
 for(const j of [0,2]){const when=shift(d,j);chronicHistory.push({id:chest.id,date:when,gymId:"main",complete:true,feedback:"right",restFeedback:"right",sets:[{done:true,warm:false,weight:20,reps:12,rir:3}]});chronicSessions.push({date:when,gymId:"main",sets:1,kind:"planned",day:j===0?1:3,complete:true,doseAnchor:E.doseAnchor(chronic,when,policy.targets,policy)})}
 for(let j=0;j<7;j++)chronicChecks.push(check(shift(d,j),w>=2&&[1,3].includes(j)?{Chest:8}:{}));
}
const capped=E.compactDoseAnchors([...sessions,...oneSessions,...chronicSessions]);
ok(capped.filter(s=>s.doseAnchor?.phaseState).length<=2,"Only newest full phase checkpoints retained");
ok(capped.length===sessions.length+oneSessions.length+chronicSessions.length,"Compaction never removes actual session records");
const heavy=check(date,{}, {workload:"heavy"});
ok(E.readiness(heavy,[{level:"reduced"},{level:"rest"},{level:"reduced"}]).level==="normal","Heavy work alone cannot latch poor recovery indefinitely");
ok(E.readiness({...heavy,sleep:5},[{level:"reduced"},{level:"reduced"}]).level==="reduced","Heavy work plus current poor sleep remains reduced");
console.log(n+" long-term reliability checks passed, including actual bonus promotion, recovery, cardio and migration");

// A successful replacement must not disappear when the original exercise ages
// out of the 56-day effectiveness window. Manual or transient substitutions
// never write this metadata.
const rollover={...p,days:[1,3,5],minutes:90,muscles:Object.fromEntries(E.muscles.map(m=>[m,["Biceps","Triceps"].includes(m)?"develop":"exclude"]))};
const basePolicy={phase:"build",learning:false,targets:{},groups:{},trialMuscles:[],mainLiftStart:"2026-01-12",cycleStart:"2026-01-12"};
const baseline=E.reviewedPlan(rollover,1,[],[],"2026-01-12",[],"main",basePolicy),original=baseline.find(E.isAccessoryIsolation);
const reserved=new Set(rollover.days.flatMap(d=>E.reviewedPlan(rollover,d,[],[],"2026-01-12",[],"main",basePolicy).map(x=>x.id)));
const alternative=E.library.find(x=>E.isAccessoryIsolation(x)&&x.muscle===original.muscle&&x.pattern===original.pattern&&E.eligible(rollover,x)&&!reserved.has(x.id));
const laterPolicy={...basePolicy,cycleStart:"2026-08-03"},stableHistory=[{id:alternative.id,date:"2026-05-04",gymId:"main",cycleSlot:"1:"+original.id,complete:true,feedback:"right",sets:[{done:true,warm:false,weight:20,reps:12,rir:3}]}];
const later=E.reviewedPlan(rollover,1,stableHistory,[],"2026-08-03",[],"main",laterPolicy);
ok(later.some(x=>x.id===alternative.id&&x.cycleReview&&x.cycleSlot==="1:"+original.id),"Completed isolation variant survives later blocks and stale original observations");
ok(!E.reviewedPlan(rollover,1,stableHistory,[],"2026-08-03",[],"other",laterPolicy).some(x=>x.id===alternative.id),"Cycle exercise memory is gym-specific");
ok(E.reviewedPlan({...rollover,preferred:[original.id]},1,stableHistory,[],"2026-08-03",[],"main",laterPolicy).some(x=>x.id===original.id),"Explicit preferred lift overrides automatic cycle memory");
console.log(n+" long-term reliability checks including retained cycle variants passed");
