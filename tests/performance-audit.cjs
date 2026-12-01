const fs=require('node:fs'),path=require('node:path'),{performance}=require('node:perf_hooks');
const E=new Function(fs.readFileSync(path.join(__dirname,'../engine.js'),'utf8')+';return Forge')(),p=E.defaults();
const history=Array.from({length:10000},(_,i)=>({id:E.library[i%30].id,date:new Date(Date.UTC(2025,0,1+Math.floor(i/30))).toISOString().slice(0,10),gymId:'main',sets:Array.from({length:3},()=>({weight:20,reps:15,rir:3,done:true,warm:false}))}));
let start=performance.now();const plan=E.adaptedPlan(p,2,history,{},[],'2026-12-01',[],'main',[]),planningMs=performance.now()-start;start=performance.now();for(const x of plan)E.guardedLoad(x,history,1,'good',{p,history,date:'2026-12-01',gym:'main'});
console.log(JSON.stringify({version:E.version,historyRecords:history.length,plannedExercises:plan.length,planningMs,loadAdviceForPlanMs:performance.now()-start,limitation:'Desktop container timings, not a low-memory iPhone measurement'},null,2));
