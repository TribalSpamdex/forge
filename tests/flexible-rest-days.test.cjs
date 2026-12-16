const fs=require('fs'),assert=require('assert/strict'),E=new Function(fs.readFileSync(__dirname+'/../engine.js','utf8')+';return Forge')();
const shift=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10);
const week='2026-12-07',five=Array.from({length:5},(_,i)=>shift(week,i));
const six=[...five,shift(week,5)];
assert.equal(E.minimumRestDays(five,five[4]),2);
assert.equal(E.minimumRestDays(five,shift(week,5)),1);
assert(E.restWindowAllowed(five,shift(week,5)));
assert(!E.restWindowAllowed(six,shift(week,6)));
assert(E.restWindowAllowed(six,shift(week,7)));
const across=Array.from({length:6},(_,i)=>shift(week,3+i));
assert(!E.restWindowAllowed(across,shift(week,9)));
assert(!E.restWindowAllowed(across,shift(week,2)));
assert(E.restWindowAllowed([...five,five[0]],shift(week,6)));
const p={...E.defaults(),days:[1,2,3,4,5]},base=E.effectiveWeek(p,week),raw=JSON.stringify(base),profile=JSON.stringify(p);
for(const destination of ['2026-12-12','2026-12-13']){const moved=E.moveCoachWorkout(p,week,'2026-12-11',destination,base);assert(moved);assert(E.validWeekSchedule(moved));assert.equal(moved.entries.find(e=>e.day===5).date,destination);assert.equal(moved.entries.length,5);assert.equal(JSON.stringify(p),profile);assert.equal(JSON.stringify(base),raw);assert(E.effectiveWeek(p,week,JSON.parse(JSON.stringify(moved))).entries.some(e=>e.date===destination))}
const swapped=E.moveCoachWorkout(p,week,'2026-12-07','2026-12-08',base);assert.equal(swapped.entries.find(e=>e.day===1).date,'2026-12-08');assert.equal(swapped.entries.find(e=>e.day===2).date,'2026-12-07');
assert.equal(E.moveCoachWorkout(p,'2026-12-08','2026-12-07','2026-12-13',base,[{date:week,sets:3,day:1}]),null);
const nextWeek=five.map(d=>shift(d,7));
assert(E.moveCoachWorkout(p,week,'2026-12-11','2026-12-13',base,[],[],nextWeek));
assert.equal(E.moveCoachWorkout(p,week,'2026-12-11','2026-12-13',base,[],[],[...nextWeek,shift(week,12)]),null);
const history=five.map(date=>({date,sets:[{done:true,warm:false,weight:20,reps:10}]}));assert.equal(E.strengthDates([{date:week,sets:3}],history).length,5);
for(const flex of ['flexible','weekdays','fixed']){const moved=E.missedWorkoutPlan(p,'2026-12-11','2026-12-11','time',flex,base);assert(moved);assert(E.validWeekSchedule(moved));if(flex==='weekdays')assert(moved.entries.filter(e=>e.date>='2026-12-11').every(e=>![0,6].includes(new Date(e.date).getUTCDay())))}
console.log('PASS flexible weekend moves, swaps, unchanged profile, reload, completed locks, cross-week and rolling rest limits');

const wed=shift(week,2);
const logged=base.entries.slice(0,2).map(e=>({date:e.date,day:e.day,kind:'planned',sets:3}));
const replan=(record,calendar)=>E.missedWorkoutPlan(p,wed,wed,'work','flexible',record,logged,[],!!record?.missed.length,calendar);
const expected=[...five.slice(0,2),shift(week,3),shift(week,4),shift(week,5)];
const adjusted=replan(base,{nextDates:nextWeek});
assert.deepEqual(adjusted.entries.map(e=>e.date),expected);
assert.deepEqual(adjusted.dropped,[]);
assert.equal(E.minimumRestDays([...expected,...nextWeek],expected.at(-1)),1);
// Re-evaluate the saved result produced by the previous release.
const old={...adjusted,entries:adjusted.entries.filter(e=>e.day!==4).map(e=>e.day===5?{...e,date:shift(week,4)}:e),dropped:[4]};
assert.deepEqual(replan(old,{nextDates:nextWeek}).entries,adjusted.entries);
// With room next week, Coach can fit the same three sessions and preserve two rest days.
const shortNextWeek=nextWeek.filter((_,i)=>i!==2);
const crowded=[...five.slice(0,2),shift(week,3),shift(week,5),shift(week,6),...shortNextWeek];
assert.equal(E.minimumRestDays(crowded,shift(week,6)),1);
const spaced=replan(base,{nextDates:shortNextWeek});
assert.equal(spaced.entries.length,5);
const timeline=[...spaced.entries.map(e=>e.date),...shortNextWeek];
assert(spaced.entries.every(e=>E.minimumRestDays(timeline,e.date)>=2));
