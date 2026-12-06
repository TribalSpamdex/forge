const fs=require('fs'),assert=require('node:assert/strict');
const E=new Function(fs.readFileSync(__dirname+'/../engine.js','utf8')+';return Forge')();
const p={...E.defaults(),cardioMode:'custom',customCardio:[{type:'Exercise bike',minutes:23},{type:'Rowing',minutes:17}]};
for(const recovery of ['good','poor'])for(const lower of [true,false])for(const check of [{},{ill:true,fatigue:'high',coachCardioEasy:true},{muscleSoreness:{Quadriceps:10}}]){
 const x=E.cardio(p,recovery,[],1,lower,{date:'2026-12-04',check});
 if(check.ill||check.muscleSoreness?.Quadriceps>=7){assert.equal(x.type,null);assert.equal(x.minutes,0)}
 else{assert.equal(x.type,'Exercise bike');assert.equal(x.minutes,23);assert(!x.intervals);assert.equal(x.custom,true);if(recovery==='poor')assert.equal(x.effort,'easy')}
}
assert.equal(E.cardio({...p,customCardio:[p.customCardio[1]]},'poor').minutes,17);
assert.equal(E.cardio({...p,customCardio:[]},'good').type,null);
const legacy=E.defaults();assert.deepEqual(E.cardio(legacy,'good',[],1,false,{date:'2026-12-04'}),E.cardio({...legacy,cardioMode:'coach'},'good',[],1,false,{date:'2026-12-04'}));
console.log('PASS custom duration preserved when safe; severe soreness and illness override custom cardio; ordinary fatigue reduces effort');

const date='2026-12-01',onDay={...E.defaults(),cardioMode:'on-day',cardio:28};
const expected={type:null,minutes:28,onDay:true};
for(const recovery of ['good','poor'])for(const forecast of [false,true]){
 const x=E.cardio(onDay,recovery,[{type:'Rowing',minutes:30,date:'2026-11-28',effort:'hard'}],2,true,{date,forecast,allowHIIT:true});
 assert.deepEqual({type:x.type,minutes:x.minutes,onDay:x.onDay},expected);
 assert.equal(x.effort,undefined);assert.equal(x.intervals,undefined);
 assert.equal(E.sessionDuration([],{plan:x,status:'pending'}).cardio,28);
 assert.equal(E.sessionDuration([],{plan:x,status:'skipped'}).cardio,0);
}
assert.equal(E.cardio({...onDay,cardio:0},'good',[],2,false,{date}).minutes,0);
assert.equal(E.cardio(onDay,'poor',[],2,false,{date,check:{ill:true}}).minutes,0);
const missed=E.missedWorkoutPlan(onDay,date,date,'time','flexible',null,[],[]);
assert.equal(E.cardio(onDay,'good',[],2,false,{date,weekSchedule:missed}).missed,true);
assert.deepEqual(E.cardio(p,'good',[],2,false,{date,weekSchedule:missed}),E.missedDayCardio());
assert.equal(E.cardio(p,'good',[],3,false,{date,planDate:'2026-12-02',weekSchedule:missed,forecast:true}).minutes,23);
console.log('PASS on-day cardio reserves minutes without choosing activity or effort and respects disabled or missed days');
