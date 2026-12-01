const fs=require("node:fs"),path=require("node:path");
const E=new Function(fs.readFileSync(path.join(__dirname,"../engine.js"),"utf8")+"\nreturn Forge;")();
function tests(E){
 const a=[],ok=(n,v)=>{if(!v)throw Error(n);a.push(n)},p=E.defaults(),date="2026-12-01",mon="2026-11-30",tue=date,thu="2026-12-03",fri="2026-12-04";
 const done=[{date:mon,day:1,sets:5}],P=(reason="time",flex="fixed",d=tue,miss=tue,w=null,completed=done)=>E.missedWorkoutPlan(p,d,miss,reason,flex,w,completed,[]);
 const fixed=P(),flex=P("time","flexible"),tired=P("tired","flexible");
 ok("fixed schedule valid",E.validWeekSchedule(fixed));ok("flex schedule valid",E.validWeekSchedule(flex));
 ok("fixed retains days",fixed.entries.every(x=>[mon,thu,fri].includes(x.date)));ok("fixed drops one",fixed.dropped.length===1);
 ok("flex saves all four",flex.entries.length===4&&flex.dropped.length===0);
 ok("completed remains locked",flex.entries.some(x=>x.date===mon&&x.day===1));
 ok("missed date blocked",!flex.entries.some(x=>x.date===tue));
 ok("light return",tired.entries.filter(x=>x.date>tue)[0].light);
 ok("tired today lowers readiness",E.readiness(E.missedRecovery({},tired,date)).level==="reduced");
 ok("illness rest",E.readiness(E.missedRecovery({},P("ill"),date)).level==="rest");
 ok("time reason not poor",E.readiness(E.missedRecovery({},fixed,date)).level==="normal");
 ok("previous illness not permanent",E.readiness(E.missedRecovery({},P("ill"),thu)).level==="normal");
 ok("future report rejected",P("time","fixed",date,thu)===null);
 ok("completed report rejected",P("time","fixed",date,mon)===null);
 ok("past report allowed",P("time","fixed",thu,tue)!==null);
 ok("second miss replans",(()=>{const next=flex.entries.find(x=>x.date>tue).date;const q=P("work","flexible",next,next,flex);return q&&E.validWeekSchedule(q)&&q.missed.length===2&&!q.entries.some(x=>x.date===next)})());
 ok("duplicate miss rejected",P("time","fixed",date,tue,fixed)===null);
 ok("next week resets",E.effectiveWeek(p,"2026-12-07",fixed).missed.length===0);
 ok("changed usual days resets",E.effectiveWeek({...p,days:[1,3,5]},date,fixed).missed.length===0);
 ok("no duplicate templates",new Set(flex.entries.map(x=>x.day)).size===flex.entries.length);
 ok("no carryover beyond sunday",flex.entries.every(x=>x.date<="2026-12-06"));
 ok("backup round trip",E.validWeekSchedule(JSON.parse(JSON.stringify(flex))));
 ok("invalid date rejected",!E.validWeekSchedule({...flex,week:"2026-02-31"}));
 ok("duplicate dates rejected",!E.validWeekSchedule({...flex,entries:[flex.entries[0],flex.entries[0]]}));
 ok("late week drops instead of stacking",(()=>{const q=P("time","fixed",fri,fri,null,[...done,{date:tue,sets:4},{date:thu,sets:4}]);return q.dropped.length===1&&q.entries.length===3})());
 ok("cardio safety independent",E.cardio(p,"good",[],1,false,{date,check:E.missedRecovery({},fixed,date)}).minutes===30);
 ok("settings unchanged",p.days.join(",")==="1,2,4,5");
 return a;
}
function edgeTests(E){
 const out=[],ok=(n,v)=>{if(!v)throw Error(n);out.push(n)},p=E.defaults(),date="2026-12-03",base=E.effectiveWeek(p,date),completed=[{date:"2026-11-30",day:1,kind:"planned",sets:6},{date:"2026-12-02",day:2,kind:"planned",sets:6}];
 ok("off-day completion recognized",E.completedTemplateDays(base,completed,[],date).has(2));
 ok("completed source cannot be reported",E.missedWorkoutPlan(p,date,"2026-12-01","time","fixed",base,completed,[])===null);
 const v=E.missedWorkoutPlan(p,date,date,"time","flexible",base,completed,[]);
 ok("off-day completion preserved",E.validWeekSchedule(v)&&v.entries.some(x=>x.day===2&&x.date==="2026-12-02"));
 ok("off-day completion not rescheduled",v.entries.filter(x=>x.day===2).length===1);
 ok("no future workout counts as completion",!E.completedTemplateDays(base,[{date:"2026-12-04",day:5,kind:"planned",sets:8}],[],date).has(5));
 ok("custom workout counts only actual day",!E.completedTemplateDays(base,[{date:"2026-12-02",day:2,kind:"custom",sets:8}],[],date).has(2));
 return out;
}

function schedulerMatrix(E){
 const p=E.defaults(),date="2026-12-03",normal=E.effectiveWeek(p,date),done=[{date:"2026-11-30",day:2,kind:"planned",sets:6}];
 if(E.completedTemplateDays(normal,done,[],date).has(1))throw Error("wrong template credited");
 const v=E.missedWorkoutPlan(p,date,date,"time","flexible",normal,done,[]);
 if(!E.validWeekSchedule(v)||v.entries.some(x=>x.day===1&&x.date==="2026-11-30"))throw Error("wrong locked template");
 let assertions=2,scenarios=0;
 for(const days of [[1,2,4,5],[1,2,3,4,5],[0,2,4,6],[1,3,5],[4,5,6,0]])for(const flex of ["fixed","flexible"])for(const reason of Object.keys(E.missedReasons))for(const miss of days){
 const q={...p,days},w=E.effectiveWeek(q,date),d=w.entries.find(x=>x.day===miss).date;
 const complete=w.entries.filter(x=>x.date<d).map(x=>({date:x.date,day:x.day,kind:"planned",sets:3}));
 const result=E.missedWorkoutPlan(q,d,d,reason,flex,w,complete,[]);
 const check=(v,n)=>{assertions++;if(!v)throw Error("scenario "+days+" "+flex+" "+miss+" "+n)};
 scenarios++;check(E.validWeekSchedule(result),"valid");check(result.entries.length<=days.length,"no more sessions");check(!result.entries.some(x=>x.date===d),"blocked");check(result.entries.filter(x=>x.date>=d).every(x=>flex==="flexible"||days.includes(new Date(x.date+"T12:00Z").getUTCDay())),"fixed");check(complete.every(c=>result.entries.some(x=>x.date===c.date&&x.day===c.day)),"preserved");check(result.entries.every(x=>x.date!==d),"past/current");check(result.entries.filter(x=>x.date>d).length===0||!["tired","sore","ill"].includes(reason)||result.entries.find(x=>x.date>d).light,"light");check(result.entries.length+result.dropped.length<=days.length,"no stacking");
 }
 return {assertions,scenarios};
}

console.log({checks:tests(E).length+edgeTests(E).length,...schedulerMatrix(E)});
