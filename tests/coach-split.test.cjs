const fs=require("node:fs"),assert=require("node:assert/strict");
const E=new Function(fs.readFileSync(__dirname+"/../engine.js","utf8")+";return Forge")();
const sequences=[
 ["Full body"],["Full body","Full body"],["Full body","Full body","Full body"],
 ["Upper","Lower","Upper","Lower"],["Upper","Lower","Upper","Lower","Upper"],
 ["Push","Pull","Lower","Push","Pull","Lower"]
];
const weekdays=[1,2,3,4,5,6];
for(let n=1;n<=6;n++){
 const p={...E.defaults(),days:weekdays.slice(0,n).reverse(),minutes:65};
 const labels=E.coachSplit(p);
 assert.deepEqual(labels,sequences[n-1]);
 const week=E.weeklyPlan(p),scheduled=E.effectiveWeek(p,"2026-12-07");
 assert(E.validWeekSchedule(scheduled));
 for(let i=0;i<n;i++){
  const items=week.find(r=>r.day===weekdays[i]).items;
  assert(items.length&&E.sessionDuration(items).strength<=65);
  const patterns=new Set(items.map(x=>x.pattern));
  const label=labels[i];
  if(label==="Full body")assert(["push","pull","lower"].every(x=>patterns.has(x)));
  else if(label==="Upper")assert(patterns.has("push")&&patterns.has("pull")&&!patterns.has("lower"));
  else assert(items.every(x=>x.pattern==="core"||x.pattern===label.toLowerCase()));
 }
}
const p={...E.defaults(),days:weekdays.slice(0,5),minutes:60};
p.muscles.Quadriceps="priority";
assert.deepEqual(E.coachSplit(p),["Lower","Upper","Lower","Upper","Lower"]);
assert(E.plan(p,1).some(x=>x.muscle==="Quadriceps"));
for(const [splitPreference,sequence] of Object.entries({
 full:["Full body"],upperLower:["Upper","Lower"],ppl:["Push","Pull","Lower"],pushPull:["Push","Pull"]
})){
 const profile={...E.defaults(),days:weekdays.slice(0,5),minutes:70,splitPreference};
 const labels=E.coachSplit(profile);
 for(const [i,row] of E.weeklyPlan(profile).entries()){
  const label=sequence[i%sequence.length],patterns=new Set(row.items.map(x=>x.pattern));
  assert.equal(labels[i],label);
  const expected={"Full body":["push","pull","lower"],Upper:["push","pull"],Lower:["lower"],Push:["push"],Pull:["pull"]}[label];
  assert(expected.every(pattern=>patterns.has(pattern)));
  assert([...patterns].every(pattern=>pattern==="core"||expected.includes(pattern)));
 }
}
const tooFew={...E.defaults(),days:[1,4],splitPreference:"ppl"};
assert.deepEqual(E.coachSplit(tooFew),["Full body","Full body"]);
const previous={...p,previousSplit:true};
const coverage=E.programmeCoverage(previous);
const old={...E.doseAnchor(p,"2026-11-30"),layout:5,targets:Object.fromEntries(E.muscles.map(m=>[m,coverage[m].sets]))};
old.targets.Chest=2;
const converted=E.periodisation([],[],"2026-12-07",[{date:"2026-11-30",sets:3,doseAnchor:old}],p);
assert.equal(converted.targets.Chest,2);
assert.equal(converted.targets.Quadriceps,E.programmeCoverage(p).Quadriceps.sets);
for(let mask=1;mask<127;mask++){
 const profile={...E.defaults(),days:[0,1,2,3,4,5,6].filter(d=>mask&(1<<d)),minutes:45};
 const week=E.weeklyPlan(profile),schedule=E.effectiveWeek(profile,"2026-12-07");
 assert(E.validWeekSchedule(schedule));
 assert.deepEqual(week.map(r=>r.day).sort(),profile.days);
 for(const row of week)assert(row.items.length&&row.items.every(x=>E.eligible(profile,x))&&E.sessionDuration(row.items).strength<=profile.minutes);
}
for(const minutes of [15,20,25,30]){
 const short={...E.defaults(),minutes,days:[1]};
 const items=E.plan(short,1);
 assert(["lower","push","pull"].every(pattern=>items.some(x=>x.pattern===pattern)));
 assert(E.sessionDuration(items).strength<=minutes);
 const prior=E.programmeCoverage({...short,previousShortSessions:true});
 const anchor={...E.doseAnchor(short,"2026-11-30"),layout:6,targets:Object.fromEntries(E.muscles.map(m=>[m,prior[m].sets]))};
 const block=E.periodisation([],[],"2026-12-07",[{date:"2026-11-30",sets:3,doseAnchor:anchor}],short);
 assert.deepEqual(block.targets,E.doseAnchor(short,"2026-12-07").targets);
}
console.log("PASS all six frequencies, weekday ordering, actual session composition, session budgets, lower emphasis and previous-release dose migration");
