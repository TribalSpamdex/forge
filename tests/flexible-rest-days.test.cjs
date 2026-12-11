const fs=require('fs'),assert=require('assert/strict'),E=new Function(fs.readFileSync(__dirname+'/../engine.js','utf8')+';return Forge')();
const shift=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10);
const week='2026-12-07',five=Array.from({length:5},(_,i)=>shift(week,i));
assert(!E.restWindowAllowed(five,'2026-12-12'));assert(!E.restWindowAllowed(five,'2026-12-13'));assert(E.restWindowAllowed(five,'2026-12-14'));
const across=['2026-12-10','2026-12-11','2026-12-12','2026-12-13','2026-12-14'];assert(!E.restWindowAllowed(across,'2026-12-15'));
// Two separated rest days still prohibit a sixth weights day in seven.
assert(!E.restWindowAllowed(['2026-12-07','2026-12-08','2026-12-10','2026-12-11','2026-12-12'],'2026-12-13'));
const p={...E.defaults(),days:[1,2,3,4,5]},base=E.effectiveWeek(p,week),raw=JSON.stringify(base),profile=JSON.stringify(p);
for(const destination of ['2026-12-12','2026-12-13']){const moved=E.moveCoachWorkout(p,week,'2026-12-11',destination,base);assert(moved);assert(E.validWeekSchedule(moved));assert.equal(moved.entries.find(e=>e.day===5).date,destination);assert.equal(moved.entries.length,5);assert.equal(JSON.stringify(p),profile);assert.equal(JSON.stringify(base),raw);assert(E.effectiveWeek(p,week,JSON.parse(JSON.stringify(moved))).entries.some(e=>e.date===destination))}
const swapped=E.moveCoachWorkout(p,week,'2026-12-07','2026-12-08',base);assert.equal(swapped.entries.find(e=>e.day===1).date,'2026-12-08');assert.equal(swapped.entries.find(e=>e.day===2).date,'2026-12-07');
assert.equal(E.moveCoachWorkout(p,'2026-12-08','2026-12-07','2026-12-13',base,[{date:week,sets:3,day:1}]),null);
assert.equal(E.moveCoachWorkout(p,week,'2026-12-11','2026-12-13',base,[],[],['2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18']),null);
const history=five.map(date=>({date,sets:[{done:true,warm:false,weight:20,reps:10}]}));assert.equal(E.strengthDates([{date:week,sets:3}],history).length,5);
for(const flex of ['flexible','weekdays','fixed']){const moved=E.missedWorkoutPlan(p,'2026-12-11','2026-12-11','time',flex,base);assert(moved);assert(E.validWeekSchedule(moved));if(flex==='weekdays')assert(moved.entries.filter(e=>e.date>='2026-12-11').every(e=>![0,6].includes(new Date(e.date).getUTCDay())))}
console.log('PASS flexible weekend moves, swaps, unchanged profile, reload, completed locks, cross-week and rolling rest limits');
