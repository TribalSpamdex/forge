const fs=require('fs'),assert=require('node:assert/strict');
const E=new Function(fs.readFileSync(__dirname+'/../engine.js','utf8')+';return Forge')();
const p={...E.defaults(),cardioMode:'custom',customCardio:[{type:'Exercise bike',minutes:23},{type:'Rowing',minutes:17}]};
for(const recovery of ['good','poor'])for(const lower of [true,false])for(const check of [{},{ill:true,fatigue:'high',coachCardioEasy:true},{muscleSoreness:{Quadriceps:10}}]){
 const x=E.cardio(p,recovery,[],1,lower,{date:'2026-12-04',check});assert.equal(x.type,'Exercise bike');assert.equal(x.minutes,23);assert(!x.intervals);assert.equal(x.custom,true);
}
assert.equal(E.cardio({...p,customCardio:[p.customCardio[1]]},'poor').minutes,17);
assert.equal(E.cardio({...p,customCardio:[]},'good').type,null);
const legacy=E.defaults();assert.deepEqual(E.cardio(legacy,'good',[],1,false,{date:'2026-12-04'}),E.cardio({...legacy,cardioMode:'coach'},'good',[],1,false,{date:'2026-12-04'}));
console.log('PASS custom choices bypass coach adjustments; coach and legacy planning unchanged');
