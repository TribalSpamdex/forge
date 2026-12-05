const fs=require('node:fs'),assert=require('node:assert/strict');
const E=new Function(fs.readFileSync(__dirname+'/../engine.js','utf8')+';return Forge')();
const legMuscles=['Quadriceps','Hamstrings','Glutes','Calves'];
const profile=(minutes,legs,days=[1,2,3,4,5])=>{
 const p={...E.defaults(),experience:'experienced',goal:'muscle',minutes,days};
 if(!legs)for(const m of legMuscles)p.muscles[m]='exclude';
 return p;
};
const accessory=x=>['Biceps','Triceps','Forearms','Core','Calves'].includes(x.muscle);
const sets=(items,m)=>items.filter(x=>x.muscle===m).reduce((n,x)=>n+x.sets,0);
for(const minutes of [40,45,70])for(const legs of [true,false]){
 const p=profile(minutes,legs),plans=p.days.map(d=>E.plan(p,d)),all=plans.flat();
 assert(plans.every(xs=>xs.length>=4),'Five days have substantive sessions');
 assert(all.every(x=>x.sets===3&&!x.support));
 assert(sets(all,'Chest')>=12&&sets(all,'Back')>=12);
 assert(sets(all,'Forearms')<=3,'Standard wrist volume is one accessory block');
 assert(plans.filter(xs=>xs.some(x=>x.muscle==='Back')).length>=2);
 for(const movement of ['horizontal-pull','vertical-pull'])assert(all.some(x=>x.muscle==='Back'&&x.movement===movement));
 for(const xs of plans){
  const weights=E.sessionDuration(xs),combined=E.sessionDuration(xs,{type:'Exercise bike',minutes:30});
  assert(weights.strength<=minutes);
  assert.equal(combined.total,weights.strength+30);
  assert.equal(new Set(xs.map(x=>x.id)).size,xs.length);
  assert(xs.every(x=>E.eligible(p,x)));
  const firstAccessory=xs.findIndex(accessory);
  if(firstAccessory!==-1)assert(xs.slice(firstAccessory).every(accessory),'Accessories follow the main lifts');
 }
 if(!legs)assert(all.every(x=>!legMuscles.includes(x.muscle)));
}
const p=profile(70,false),ids=p.days.flatMap(d=>E.plan(p,d)),coverage=E.programmeCoverage(p);
assert.equal(coverage.Chest.sets,15);
assert.equal(coverage.Back.sets,15);
assert.equal(coverage.Forearms.sets,3);
for(const movement of ['horizontal-press','incline-press','chest-fly'])assert(ids.some(x=>x.muscle==='Chest'&&x.movement===movement));
const prioritised={...p,muscles:{...p.muscles,Forearms:'priority'}};
assert(prioritised.days.some(d=>E.plan(prioritised,d)[0]?.muscle==='Forearms'),'Explicit specialisation can lead');
const old=E.doseAnchor(p,'2026-11-30',{Chest:12,Back:12,Shoulders:18,Biceps:12,Triceps:12,Forearms:6,Core:12});
delete old.layout;
const history=[{id:E.library[0].id,date:'2026-11-20',complete:true,sets:[{done:true,warm:false,weight:20,reps:12,rir:3}]}];
const targets=anchor=>E.periodisation(history,[],'2026-12-07',[{date:'2026-11-30',sets:3,doseAnchor:anchor}],p).targets;
assert.equal(targets(old).Chest,15);
assert.equal(targets(old).Back,15);
assert.equal(targets(old).Forearms,3);
const reduced={...old,targets:{...old.targets,Chest:6}};
assert.equal(targets(reduced).Chest,6,'A previous reduction survives the layout update');
const severe={muscleSoreness:{Chest:8}};
assert(E.adaptedPlan(p,1,history,severe,[],'2026-12-07').every(x=>E.exerciseSoreness(x,severe)<7));
console.log('PASS main lifts and movement coverage, accessory order, explicit priorities, time, recovery and saved weekly doses');
