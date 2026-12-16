const assert=require('node:assert/strict'),fs=require('node:fs');
const E=new Function(fs.readFileSync(__dirname+'/../engine.js','utf8')+';return Forge')();
const shift=(date,n)=>new Date(Date.parse(date)+864e5*n).toISOString().slice(0,10);
const week='2026-12-28',profile={...E.defaults(),days:[1,2,3,4,5]},ordinary=E.effectiveWeek(profile,week);
const complete=e=>({date:e.date,day:e.day,kind:'planned',sets:3});
const dropped={...ordinary,entries:ordinary.entries.slice(0,-1),dropped:[5],omitted:[5]};
const reflow=E.missedWorkoutPlan(profile,week,week,'work','flexible',dropped,[],[],false,{nextDates:[]});
assert(reflow.dropped.includes(5)&&!reflow.entries.some(e=>e.day===5),'explicit rest must stay out');
assert(!E.validWeekSchedule({...ordinary,omitted:[1]}));
assert.equal(E.moveCoachWorkout(profile,week,week,shift(week,5),ordinary,[{kind:'quick',date:shift(week,5),sets:2}]),null);
const sparse={...profile,days:[1,3,5]};
const dayOff=E.missedWorkoutPlan(sparse,week,week,'time','flexible',null,[],[],false,{unavailable:[shift(week,1),shift(week,2)]});
assert(dayOff.entries.every(e=>e.date>shift(week,2)));
// Replan a missed Friday when next Monday through Friday are all unavailable for lifting.
const friday=shift(week,4),fridayMiss=E.missedWorkoutPlan(profile,friday,friday,'time','flexible',ordinary,ordinary.entries.slice(0,4).map(complete),[],false,{nextDates:[]});
assert.equal(fridayMiss.entries.length,5,'uses a free weekend when next week is clear');
const locked=E.replanMissedWeek(profile,friday,'flexible',fridayMiss,ordinary.entries.slice(0,4).map(complete),[],{nextDates:ordinary.entries.map(e=>shift(e.date,7))});
assert.equal(locked.entries.length,5,'retains a weekend workout across a five-day next week');
let scenarios=0,moves=0,replans=0;
for(let mask=1;mask<128;mask++){
 const days=[1,2,3,4,5,6,0].filter(d=>mask&(1<<d));if(days.length>6)continue;
 const p={...profile,days};
 for(let weekday=0;weekday<7;weekday++){
  const anchor={start:shift(week,weekday),days,firstDays:days,signature:[...days].sort().join(','),priorEntries:[]};
  const dates=[0,7,14].map(i=>E.rollingCoachWeek(p,shift(week,i),anchor));
  const w=dates[1],outside=[...dates[0].entries,...dates[2].entries].map(e=>e.date);
  assert(E.validWeekSchedule(w)&&w.entries.length===days.length);
  for(const from of w.entries)for(let i=0;i<7;i++){
   const to=shift(w.week,i),other=w.entries.find(e=>e.date===to);
   const actual=E.moveCoachWorkout(p,w.week,from.date,to,w,[],[],outside);
   const projected=new Set([...outside,...w.entries.map(e=>e.date)]);
   if(!other){projected.delete(from.date);projected.add(to)}
   const allowed=from.date!==to&&[...projected].every(d=>[...projected].filter(y=>y>=d&&y<=shift(d,6)).length<=6);
   assert.equal(!!actual,allowed);
   if(actual)assert(E.validWeekSchedule(actual)&&actual.entries.find(e=>e.date===to).day===from.day);
   moves++;
  }
  if(mask===62||mask===21||mask===15){
   for(const miss of w.entries)for(const flex of ['fixed','weekdays','flexible']){
    const logged=[...dates[0].entries,...w.entries.filter(e=>e.date<miss.date)].map(complete);
    const calendar={nextDates:dates[2].entries.map(e=>e.date),unavailable:[shift(miss.date,1)]};
    const result=E.missedWorkoutPlan(p,miss.date,miss.date,'work',flex,w,logged,[],false,calendar);
    assert(E.validWeekSchedule(result));assert(!result.entries.some(e=>e.date===miss.date||e.date===shift(miss.date,1)));
    const timeline=[...outside,...result.entries.map(e=>e.date)];
    for(const e of result.entries)assert(E.restWindowAllowed(timeline,e.date));
    replans++;
   }
  }
  scenarios++;
 }
}
console.log('PASS',scenarios,'rolling schedules,',moves,'move and swap attempts,',replans,'missed-day replans across New Year');
