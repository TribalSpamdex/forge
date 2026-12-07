const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const E=new Function(fs.readFileSync(path.join(__dirname,"../engine.js"),"utf8")+";return Forge")();
const p={...E.defaults(),experience:"experienced",goal:"muscle"};
const policy={phase:"build",learning:false,effortReady:true,length:5,buildWeeks:3,phaseStart:"2026-11-16"};
const check={date:"2026-12-07",ill:false,sleep:8,fatigue:"normal",workload:"normal",muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))};
const row=(id,date,weight)=>({id,date,complete:true,feedback:"right",sets:[1,2].map(()=>({done:true,warm:false,weight,reps:12,rir:2}))});
for(const id of ["assisted-pull-up","assisted-neutral-grip-pull-up","assisted-dip","seated-chest-press"]){
 const x={...E.library.find(v=>v.id===id),min:10,max:12,sets:2,rir:2};
 const assisted=E.loadMode(x)==="assistance",inventory={["lift:"+id]:[24,38,40,43,50]};
 const h=[row(id,"2026-11-30",40),row(id,"2026-12-04",40)];
 const ctx={date:check.date,gym:"main",p,history:h,checks:[],sessions:[],check,policy,inventory};
 assert.equal(E.guardedLoad(x,h,2,"good",ctx).suggested,assisted?38:43);
 const sore={...check,muscleSoreness:{...check.muscleSoreness,[x.muscle]:5}};
 assert.equal(E.guardedLoad(x,h,2,"good",{...ctx,check:sore}).weight,assisted?43:24);
 const deload=E.guardedLoad(x,h,2,"good",{...ctx,policy:{...policy,phase:"recovery"}});
 assert.equal(deload.weight,assisted?43:38);
 const severe={...check,muscleSoreness:{...check.muscleSoreness,[x.muscle]:8}};
 assert.equal(E.guardedLoad(x,h,2,"good",{...ctx,check:severe}).weight,null);
 assert.equal(E.guardedLoad(x,[],2,"good",ctx).suggested,null);
 const live={...x,sets:[{...h[0].sets[0],rir:0},{done:false,warm:false}]};
 assert.equal(E.guardedLive(live,2,ctx).suggested,assisted?43:38);
 const records=[row(id,"2026-11-30",40),row(id,"2026-12-04",38)];
 assert.equal(E.personalBests(records,id).heaviest.weight,assisted?38:40);
 assert.equal(E.recordTotals(records).volume,assisted?0:(40+38)*24);
}
const delts=E.shoulderCoverage(["seated-shoulder-press","dumbbell-lateral-raise","face-pull","seated-chest-press","seated-cable-row"].map(id=>row(id,"2026-12-07",10)));
assert.deepEqual(delts,{Front:{direct:2,assisting:2},Side:{direct:2,assisting:0},Rear:{direct:2,assisting:2}});
const custom={id:"lift-12345678-1234-1234-1234-123456789abc",name:"Window press",gym:"main",base:"seated-chest-press",equipment:"Machine",loading:"external"};
assert(E.validCustomLifts([custom]));assert(!E.validCustomLifts([custom,custom]));assert(!E.validCustomLifts([{...custom,base:"unknown"}]));
E.setCustomLifts([custom]);const x=E.library.at(-1);
assert(E.eligible(p,x));assert.equal(x.movement,"horizontal-press");
assert.equal(E.target(x,[row("seated-chest-press","2026-11-30",40)]).weight,null);
E.setCustomLifts([custom],"gym-1");assert(!E.eligible(p,E.library.at(-1)));E.setCustomLifts();
// Follow both loading directions through changed equipment, gym switches and repeated deloads.
const machines=["assisted-pull-up","seated-chest-press"].map(id=>({...E.library.find(x=>x.id===id),min:10,max:12,sets:2,rir:2}));
let ledger=[];
for(let week=0;week<52;week++){
 const date=new Date(Date.UTC(2026,0,5+7*week)).toISOString().slice(0,10);
 const gym=week%4<2?"main":"gym-1";
 const rack=gym==="main"?(week<26?[32,36,38,40,42,44,46,50]:[31,35,39,43,47,51]):[28,32,36,40,44,48];
 const recoveryWeek=week%5===4,moderate=week%7===2,severe=week%13===5;
 const rated=severe?8:moderate?5:0;
 const daily={...check,date,muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,rated]))};
 for(const lift of machines){
  const assisted=E.loadMode(lift)==="assistance";
  const context={date,gym,p,history:ledger,checks:[],sessions:[],check:daily,
   policy:{...policy,phase:recoveryWeek?"recovery":"build"},inventory:{"equipment:Machine":rack}};
  const advice=E.guardedLoad(lift,ledger,2,"good",context);
  const last=ledger.findLast(h=>h.id===lift.id&&h.gymId===gym)?.sets[0].weight;
  for(const v of [advice.weight,advice.suggested])if(v!=null)assert(rack.includes(v),"Unavailable weight in week "+week);
  if(severe){assert.equal(advice.weight,null);assert.equal(advice.suggested,null);continue}
  if((recoveryWeek||moderate)&&last!=null){
   assert.equal(advice.suggested,null);
   if(advice.weight!=null)assert(assisted?advice.weight>=last:advice.weight<=last);
  }
  if(advice.suggested!=null&&last!=null)assert(E.loadDelta(lift,advice.suggested,last)>0);
  const logged=advice.suggested??advice.weight??rack[Math.floor(rack.length/2)];
  ledger.push({...row(lift.id,date,logged),gymId:gym});
 }
 if(week%4===3)ledger=JSON.parse(JSON.stringify(ledger));
}
assert.equal(ledger.length,96);
console.log("PASS assisted and ordinary prescriptions, sparse weights, recovery, live sets, records, delt coverage, gym-specific lifts and 52 weeks across two gyms");

for(const id of ["seated-chest-press","assisted-pull-up"]){
 const lift={...E.library.find(x=>x.id===id),sets:2,min:8,max:12,rir:2};
 const history=["2026-11-30","2026-12-04"].map(date=>row(id,date,40));
 const ctx={date:check.date,gym:"main",p,history,checks:[],sessions:[],check,policy,inventory:{["lift:"+id]:[40]}};
 const advice=(x=lift,c=ctx)=>E.guardedLoad(x,history,2,"good",c);
 assert.equal(advice().nextReps,13);
 assert.equal(advice().suggested,null);
 assert.equal(advice({...lift,manualTargets:true}).nextReps,null);
 assert.equal(advice(lift,{...ctx,policy:{...policy,phase:"recovery"}}).nextReps,null);
 if(id==="assisted-pull-up")assert.equal(advice(lift,{...ctx,inventory:{["lift:"+id]:[20,40]}}).nextReps,13);
 for(const h of history)for(const s of h.sets)s.reps=30;
 assert.equal(advice().nextReps,null);
}
