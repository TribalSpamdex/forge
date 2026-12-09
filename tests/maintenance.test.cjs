const fs=require('node:fs'),assert=require('node:assert/strict');
const E=new Function(fs.readFileSync(__dirname+'/../engine.js','utf8')+';return Forge')();
const periods=[{from:'2026-12-09',to:'2027-01-05'}],x={...E.library[0],sets:3,rir:2};
assert(E.validMaintenancePeriods(periods));assert(!E.validMaintenancePeriods([{from:'2026-12-09',to:'2027-01-06'}]));assert(!E.validMaintenancePeriods([...periods,...periods]));
const before=JSON.stringify(x),y=E.maintenancePrescription(x,periods,'2026-12-09');
assert.equal(y.sets,2);assert.equal(y.rir,3);assert(y.support&&y.adapted);assert.equal(JSON.stringify(x),before);assert.deepEqual(y,E.maintenancePrescription(y,periods,'2026-12-09'));
assert.equal(E.maintenancePrescription(x,periods,'2027-01-06'),x);assert.equal(E.maintenancePrescription({...x,sets:1,rir:4},periods,'2026-12-09').sets,1);
assert.equal(E.maintenancePrescription({...x,sets:[{},{},{}]},periods,'2026-12-09').sets.length,2);
const history=[],checks=[],p=E.defaults();for(let i=0;i<28;i++){const date=new Date(Date.parse('2026-12-09')+i*86400000).toISOString().slice(0,10);history.push({id:x.id,date,support:true,adapted:true,complete:true,sets:[{done:true,warm:false,weight:30,reps:12,rir:3}]});checks.push({date,level:'normal',muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))})}
const b=E.periodisation(history,checks,'2027-01-06',[],p,'main');assert.equal(b.activeWeeks,0);assert.equal(b.number,1);assert.equal(b.groups[x.muscle].productiveRange,null);assert.equal(b.groups[x.muscle].observedWeeks,0);
console.log('PASS maintenance dates, caps, arrays, no mutation, repeat application and no false volume/block advancement');
