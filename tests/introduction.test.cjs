const fs=require('fs'),assert=require('node:assert/strict');const E=new Function(fs.readFileSync(__dirname+'/../engine.js','utf8')+';return Forge')();
const first='2026-01-05',date=n=>new Date(Date.parse(first)+n*864e5).toISOString().slice(0,10),row=(n,extra={})=>({id:E.library[0].id,date:date(n),complete:true,sets:[{done:true,warm:false,weight:20,reps:12,rir:3}],...extra});
assert(E.familiarisation([],date(50)).learning);
for(let i=0;i<7;i++)assert(E.familiarisation([row(0)],date(i)).learning);
for(const h of [[row(0)],[row(0),row(3)],Array.from({length:10},()=>row(0))]){const b=E.familiarisation(h,date(7));assert(!b.learning);assert.equal(b.end,date(7));assert.equal(b.remainingSessions,0)}
assert(E.familiarisation([row(0,{sets:[{done:true,warm:true,weight:20,reps:12}]})],date(8)).learning);
assert(E.familiarisation([row(9)],date(8)).learning);
const h=[row(0),row(3)];assert(!E.periodisation(h,[],date(7),[],E.defaults(),'main').learning);assert(E.periodisation(h,[],date(6),[],E.defaults(),'main').learning);
assert.deepEqual(E.familiarisation(JSON.parse(JSON.stringify(h)),date(7)),E.familiarisation(h,date(7)));
console.log('PASS seven calendar days; no session minimum; no acceleration by duplicates; valid completed-strength start; future/warmup exclusion; periodisation boundary and backup compatibility');
