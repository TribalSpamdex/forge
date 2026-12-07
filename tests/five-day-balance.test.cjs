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
 assert.equal(new Set(all.map(x=>x.id)).size,all.length,'The full week uses each exercise once');
 assert(plans.every(xs=>xs.length>=(minutes>=70?4:3)),'Five days have substantive sessions');
 assert(all.every(x=>!x.support&&((x.sets===3||(x.timeTargetSet&&x.sets===4&&!E.isMainLift(x)))||((x.coverageStarter||x.coverageTradeoff)&&x.sets>=1&&x.sets<3))),"Only explicit coverage repair can change the normal three-set starting block");
 assert(sets(all,'Chest')>=12&&sets(all,'Back')>=12);
 assert(sets(all,'Forearms')<=3,'Standard wrist volume is one accessory block');
 for(const m of ['Chest','Back'])assert.equal(plans.filter(xs=>xs.some(x=>x.muscle===m)).length,legs?3:2);
 if(!legs)assert(plans.every(xs=>!(sets(xs,'Chest')&&sets(xs,'Back'))),'Direct chest and back stay on separate days');
 if(legs){
  for(const i of [1,3])assert(plans[i].some(x=>x.pattern==='lower')&&plans[i].every(x=>legMuscles.includes(x.muscle)||x.muscle==='Core'));
  for(const i of [0,2,4])assert(plans[i].every(x=>x.pattern!=='lower'));
 }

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
const full=profile(70,true),oldLayoutTwo=E.doseAnchor(full,'2026-11-30',{
 Chest:15,Back:15,Shoulders:9,Biceps:6,Triceps:6,Forearms:0,Core:3,Quadriceps:12,Hamstrings:12,Glutes:12,Calves:6
});
oldLayoutTwo.layout=2;
assert(E.validDoseAnchor(oldLayoutTwo));
const fullTargets=anchor=>E.periodisation(history,[],'2026-12-07',[{date:'2026-11-30',sets:3,doseAnchor:anchor}],full).targets;
assert.equal(fullTargets(oldLayoutTwo).Hamstrings,E.programmeCoverage(full).Hamstrings.sets);
assert.equal(fullTargets({...oldLayoutTwo,targets:{...oldLayoutTwo.targets,Back:6}}).Back,6);
const spacing={spacing:{min:3,tolerated:[3,4],reviewSpacing:true},exposureDays:[1,4]};
const adapted=E.allocateDose(full,fullTargets(oldLayoutTwo),{Chest:spacing,Back:spacing,Hamstrings:spacing});
for(const {items,day} of adapted)assert(items.every(x=>x.muscle==='Core'||([2,4].includes(day)?x.pattern==='lower':x.pattern!=='lower')),'Frequency review preserves upper and lower days');
const adaptedIds=adapted.flatMap(row=>row.items.map(x=>x.id));
assert.equal(new Set(adaptedIds).size,adaptedIds.length,'Frequency adjustments preserve weekly variety');
const reduced={...old,targets:{...old.targets,Chest:6}};
assert.equal(targets(reduced).Chest,6,'A previous reduction survives the layout update');
const severe={muscleSoreness:{Chest:8}};
assert(E.adaptedPlan(p,1,history,severe,[],'2026-12-07').every(x=>E.exerciseSoreness(x,severe)<7));
console.log('PASS separate push and pull, leg spacing, main lift coverage, accessory order, priorities, time, recovery and saved weekly doses');

const example=E.plan(p,4).filter(x=>x.muscle==='Chest');
assert(example.some(x=>x.equipment==='Dumbbells'));
assert(example.some(x=>x.movement==='chest-fly'));
for(const days of [[1,5],[1,3,5],[1,2,4,5],[1,2,3,4,5]]){
 const p=profile(70,true,days);
 p.preferred=['seated-chest-press','seated-row-machine','leg-press','triceps-extension-machine'];
 const variants=days.flatMap(day=>E.plan(p,day));
 assert.equal(new Set(variants.map(x=>x.id)).size,variants.length);
 assert(variants.some(x=>x.id==='seated-chest-press'),'Preferred exercise retains its first slot');
}
const tight=profile(45,true),press='seated-chest-press';
for(const m of E.muscles)if(m!=='Chest')tight.muscles[m]='exclude';
tight.equipment=['Machine'];
tight.excluded=E.library.filter(x=>x.muscle==='Chest'&&x.id!==press).map(x=>x.id);
assert(tight.days.every(day=>E.plan(tight,day).some(x=>x.id===press)),'An equipped exercise stays available when there is only one option');
console.log('PASS weekly variants include dumbbells and flys, preserve preferred lifts, and fall back when the gym has only one suitable exercise');

const once=profile(70,true,[1]),single=E.plan(once,1);
assert(single.some(x=>x.pattern==='lower')&&single.some(x=>x.pattern==='push')&&single.some(x=>x.pattern==='pull'));
const narrow=profile(70,true);
for(const m of E.muscles)narrow.muscles[m]=['Biceps','Triceps','Quadriceps','Hamstrings'].includes(m)?'develop':'exclude';
const narrowWeek=E.weeklyPlan(narrow);
assert(narrowWeek.every(row=>row.items.length&&row.items.every(x=>E.eligible(narrow,x))&&E.sessionDuration(row.items).strength<=narrow.minutes));
console.log('PASS single-day mixed training and restricted-equipment split coverage');

const previousSingle=E.programmeCoverage(once,(profile,day)=>E.plan(profile,day,2));
const historical=E.doseAnchor(once,'2026-11-30',Object.fromEntries(E.muscles.map(m=>[m,previousSingle[m].sets])));
historical.layout=3;
const replay=anchor=>E.periodisation(history,[],'2026-12-07',[{date:'2026-11-30',sets:3,doseAnchor:anchor}],once).targets;
const newSingle=E.programmeCoverage(once);
assert.equal(historical.targets.Quadriceps,0);
assert.equal(replay(historical).Quadriceps,newSingle.Quadriceps.sets);
const intentionalCut=E.doseAnchor(once,'2026-11-30',{Quadriceps:0});
assert.equal(replay(intentionalCut).Quadriceps,0);
assert(E.validDoseAnchor(intentionalCut));

const balanced=E.weeklyPlan({...E.defaults(),days:[1,2,3,4,5],minutes:70});
assert(balanced.every(row=>E.sessionDuration(row.items).strength>=63&&E.sessionDuration(row.items).strength<=70));
for(const muscle of legMuscles)assert(sets(balanced.flatMap(r=>r.items),muscle)>=6);
const timed={...E.defaults(),splitPreference:"ppl",days:[1,2,3,4,5],minutes:70};
const normal=E.weeklyPlan(timed);
assert(normal.every(row=>E.sessionDuration(row.items).strength>=60&&E.sessionDuration(row.items).strength<=70));
const previousProfile={...timed,previousTimePlan:true},oldDose=E.doseAnchor(previousProfile,"2026-11-30");oldDose.layout=7;
const migrated=E.periodisation(history,[],"2026-12-07",[{date:"2026-11-30",sets:3,doseAnchor:oldDose}],timed);
assert.deepEqual(migrated.targets,E.doseAnchor(timed,"2026-12-07").targets);
for(const row of normal){
 const shorter=E.adaptedPlan(timed,row.day,[],{fatigue:"high"},[],"2026-12-07");
 assert(E.sessionDuration(shorter).strength<E.sessionDuration(row.items).strength);
}
