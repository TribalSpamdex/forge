const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const E=new Function(fs.readFileSync(path.join(__dirname,'../engine.js'),'utf8')+';return Forge')();
const ratings=Object.fromEntries(E.muscles.map(m=>[m,0])),date='2026-12-04';let count=0;
for(const m of E.muscles){
 const x={...E.library.find(x=>x.muscle===m),sets:4,min:10,max:15,rir:2};assert(x.id,m);
 const check={date,level:'normal',muscleSoreness:{...ratings,[m]:5},sleep:8,fatigue:'normal',workload:'normal'};
 const h=[{date:'2026-11-30',id:x.id,sets:[{done:true,warm:false,weight:50,reps:15,rir:3}]}];
 const a=E.sorenessPrescription(x,check);assert.equal(a.id,x.id);assert.equal(a.sets,2);assert.equal(a.rir,5);assert(a.adapted);assert.deepEqual(E.sorenessPrescription(a,check),a);
 assert.equal(E.sorenessPrescription({...x,sets:1},check,4).sets,1,'Never undo a stronger existing reduction');
 const load=E.guardedLoad(a,h,2.5,'good',{check,date,history:h,p:E.defaults()});assert.equal(load.weight,30);assert.equal(load.suggested,null);assert.equal(load.nextReps,null);
 assert.equal(E.guardedLoad(a,h,2.5,'good',{check,date,history:h,p:E.defaults()}).weight,30,'No stacked load reduction');
 assert.equal(E.decisionGuard(x,{check,date,history:h}).allowIncrease,false);
 assert.equal(E.guardedLoad(a,[],2.5,'good',{check,date,p:E.defaults()}).weight,null,'No invented baseline');
 assert.equal(E.guardedLoad(a,h,40,'good',{check,date,p:E.defaults()}).weight,null,'No fake zero when equipment increment too large');
 assert.equal(E.sorenessPrescription(x,{...check,forecast:true}),x);
 const clear={...check,muscleSoreness:ratings};assert.equal(E.sorenessPrescription(x,clear),x);
 const severe={...check,muscleSoreness:{...ratings,[m]:7}};assert.equal(E.guardedLoad(a,h,2.5,'good',{check:severe,date,p:E.defaults()}).status,'stop');
 const live={...a,sets:[{done:true,warm:false,weight:30,reps:15,rir:5},{done:false,warm:false,weight:30,reps:''}]};assert.equal(E.guardedLive(live,2.5,{check,date}).suggested,null);assert.match(E.guardedLive(live,2.5,{check,date}).note,/five/);
 count++;
}
for(const x of E.library.filter(x=>E.secondary(x).length)){
 const secondary=E.secondary(x)[0],check={muscleSoreness:{...ratings,[secondary]:5}},a=E.sorenessPrescription({...x,sets:4,rir:2},check);assert.equal(a.id,x.id);assert.equal(a.sets,2);assert.equal(a.rir,5);count++;
}
const p=E.defaults(),check={date,level:'normal',muscleSoreness:{...ratings,Chest:5},sleep:8,fatigue:'normal',workload:'normal'};
for(const day of p.days){const clear=E.adaptedPlan(p,day,[],{...check,muscleSoreness:ratings},[],date),sore=E.adaptedPlan(p,day,[],check,[],date);assert.deepEqual(sore.map(x=>x.id),clear.map(x=>x.id));for(const x of sore)if(E.exerciseSoreness(x,check)>=4){assert(x.adapted);assert(x.rir>=5)}}
console.log('PASS soreness workload policy across '+E.muscles.length+' muscles and '+count+' primary/secondary cases');
