const fs=require('fs'),assert=require('assert/strict'),E=new Function(fs.readFileSync(__dirname+'/../engine.js','utf8')+';return Forge')();
const p={...E.defaults(),days:[1,2,3,4,5]},anchor={start:'2026-12-12',signature:'1,2,3,4,5',days:[1,2,3,4,5],firstDays:[1,2,3,4,5],priorEntries:[]};
assert(E.validRollingStart(anchor));const a=E.rollingCoachWeek(p,'2026-12-12',anchor),b=E.rollingCoachWeek(p,'2026-12-14',anchor);
assert.deepEqual(a.entries.map(e=>[e.date,e.day]),[['2026-12-12',1],['2026-12-13',2]]);
assert.deepEqual(b.entries.map(e=>[e.date,e.day]),[['2026-12-14',3],['2026-12-15',4],['2026-12-16',5],['2026-12-19',1],['2026-12-20',2]]);
const all=[];for(let i=0;i<52;i++){const date=new Date(Date.parse('2026-12-07')+i*7*864e5).toISOString().slice(0,10),w=E.rollingCoachWeek(p,date,anchor);assert(E.validWeekSchedule(w));all.push(...w.entries.map(e=>e.date))}for(const d of all)assert(E.restWindowAllowed(all,d));
assert(!E.validRollingStart({...anchor,firstDays:[1,1]}));assert.equal(E.rollingCoachWeek({...p,days:[1,3]},'2026-12-14',anchor),null);
const partial={...anchor,firstDays:[3,4,5],priorEntries:[{date:'2026-12-07',day:1,light:false},{date:'2026-12-08',day:2,light:false}]};assert(E.validRollingStart(partial));assert(E.validWeekSchedule(E.rollingCoachWeek(p,'2026-12-12',partial)));assert.equal(E.rollingCoachWeek(p,'2026-12-14',partial).entries.find(e=>e.date==='2026-12-14').day,5);
assert.deepEqual(E.rollingCoachWeek(p,'2026-12-14',JSON.parse(JSON.stringify(anchor))),b);console.log('PASS Saturday start, Monday continuity, partial week, backup replay, 52-week rest windows and invalid anchors');
for(let offset=0;offset<7;offset++){
 const start=new Date(Date.parse('2026-12-07')+offset*864e5).toISOString().slice(0,10),v={...anchor,start};
 const rows=[];for(let i=0;i<4;i++){const d=new Date(Date.parse('2026-12-07')+i*7*864e5).toISOString().slice(0,10),w=E.rollingCoachWeek(p,d,v);assert(E.validWeekSchedule(w));rows.push(...w.entries)}
 assert.equal(rows.find(e=>e.date===start).day,1);for(const e of rows)assert(E.restWindowAllowed(rows.map(e=>e.date),e.date));
}
console.log('PASS every weekday start and cross-week rest continuity');
