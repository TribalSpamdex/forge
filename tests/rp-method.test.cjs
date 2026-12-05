const fs=require('fs'),assert=require('node:assert/strict'),E=new Function(fs.readFileSync(__dirname+'/../engine.js','utf8')+';return Forge')(),p={...E.defaults(),experience:'experienced',goal:'muscle'},b={phase:'build',learning:false,effortReady:true,length:5};
const reserves=[0,1,2,3].map(buildWeeks=>E.effortPolicy(p,{...b,buildWeeks}).min);assert.deepEqual(reserves,[3,3,2,1]);assert(reserves.every((x,i)=>!i||x<=reserves[i-1]));assert.equal(E.effortPolicy({...p,experience:'new'},{...b,buildWeeks:3}).min,2);assert.equal(E.effortPolicy(p,{...b,buildWeeks:3,phase:'recovery'}).min,4);assert.equal(E.effortPolicy(p,{...b,buildWeeks:3},{adapted:true}).min,4);assert.equal(E.effortPolicy(p,{...b,buildWeeks:3,effortReady:false}).min,3);
const x={...E.library[0],sets:2,min:10,max:12,rir:1},row=date=>({id:x.id,date,complete:true,feedback:'right',sets:[{done:true,warm:false,weight:20,reps:12,rir:1},{done:true,warm:false,weight:20,reps:12,rir:1}]}),history=[row('2026-11-30'),row('2026-12-04')],ctx={p,date:'2026-12-07',gym:'main',history,checks:[],sessions:[],check:{},policy:{...b,buildWeeks:3,phaseStart:'2026-11-16'}};
assert(E.decisionGuard(x,ctx).allowIncrease);assert.equal(E.guardedLoad(x,history,1,'good',ctx).suggested,21);assert(!E.decisionGuard(x,{...ctx,check:{ill:true}}).allowIncrease);assert(!E.decisionGuard(x,{...ctx,history:history.map(h=>({...h,sets:h.sets.map(s=>({...s,rir:''}))}))}).allowIncrease);
assert.equal(E.effortPolicy(p,{...b,buildWeeks:3},{volumeTrial:true}).min,2);
assert(E.knowledge.effort.sources.some(x=>x.includes('rpstrength.com')));assert(E.knowledge.volume.sources.some(x=>x.includes('help.rpstrength.com')));
console.log('PASS progressive accumulation reserve, beginner/non-failure limits, recovery and missing-evidence overrides, matched late-block load reserve, primary-source metadata');

const programme={...E.defaults(),experience:'experienced',goal:'muscle',minutes:70,days:[1,2,3,4,5]};
for(const m of ['Quadriceps','Hamstrings','Glutes','Calves'])programme.muscles[m]='exclude';
const press={...E.library.find(e=>e.id==='seated-chest-press'),sets:3,min:8,max:12,rir:3};
const recorded=['2026-12-07','2026-12-10'].map(date=>({
 id:press.id,date,complete:true,sets:[12,11,10].map(reps=>({weight:40,reps,rir:4,done:true,warm:false}))
}));
const date='2026-12-14',build=E.periodisation(recorded,[],date,[],programme);
assert.equal(build.phase,'build');
assert.equal(build.targets.Chest,E.programmeCoverage(programme).Chest.sets,'A partial intro week must not cap the starting dose');
const repContext={date,p:programme,history:recorded,policy:build};
const next=E.guardedLoad(press,recorded,undefined,'good',repContext);
assert.deepEqual(next.repTargets,[12,12,10]);
assert.equal(next.weight,40);assert.equal(next.suggested,null);assert.equal(next.decision.allowIncrease,false);
for(const context of [{...repContext,policy:{phase:'recovery'}},{...repContext,check:{ill:true}}]){
 assert.equal(E.guardedLoad(press,recorded,undefined,'good',context).repTargets,undefined);
}
const plateau=['2026-12-04',...recorded.map(h=>h.date)].map(date=>({...recorded[0],date}));
assert.equal(E.target(press,plateau).status,'plateau');
assert.deepEqual(E.guardedLoad(press,plateau,undefined,'good',{...repContext,history:plateau}).repTargets,[12,12,10]);
const noSpare=recorded.map(h=>({...h,sets:h.sets.map(s=>({...s,rir:3}))}));
assert.equal(E.guardedLoad(press,noSpare,undefined,'good',{...repContext,history:noSpare}).repTargets,undefined);
const incomplete=recorded.map(h=>({...h,complete:false}));
assert.equal(E.guardedLoad(press,incomplete,undefined,'good',{...repContext,history:incomplete}).repTargets,undefined);
const otherGym=recorded.map((h,i)=>({...h,gymId:i?'other':'main'}));
assert.equal(E.guardedLoad(press,otherGym,undefined,'good',{...repContext,history:otherGym}).repTargets,undefined);
for(const id of ['reverse-pec-deck','standing-calf-raise','seated-calf-raise']){
 const accessory=E.library.find(e=>e.id===id);
 assert.equal(accessory.rest,90);assert.deepEqual(E.repRange(programme,accessory),[12,18]);
}
console.log('PASS starting dose after partial familiarisation, rep progression without a weight jump, and isolation exercise defaults');

const entry=(id,date,reps,feedback='right')=>({id,date,complete:true,feedback,sets:[{done:true,warm:false,weight:40,reps,rir:3}]});
const intro=[entry('seated-chest-press','2026-11-30',10)];
const withinBlock=[
 entry('chest-supported-row-machine','2026-12-08',10),entry('seated-row-machine','2026-12-08',12,'too-hard'),
 entry('chest-supported-row-machine','2026-12-11',12),entry('seated-row-machine','2026-12-11',10,'too-hard')
];
const blockHistory=[...intro,...withinBlock],blockStart='2026-12-07',nextWeek='2026-12-14';
const firstBlock=E.periodisation(intro,[],blockStart,[],programme);
assert.equal(firstBlock.cycleStart,blockStart);
const horizontalRow=x=>x.find(e=>e.muscle==='Back'&&e.movement==='horizontal-pull');
const planFor=(p,h,d,b)=>E.reviewedPlan(p,2,h,[],d,[],'main',b);
const initialRow=horizontalRow(planFor(programme,intro,blockStart,firstBlock));
assert.equal(initialRow.id,'seated-row-machine');
const scores=E.learnedPreferences(programme,blockHistory,nextWeek,'main');
assert(scores['chest-supported-row-machine']>scores[initialRow.id]);
assert.equal(horizontalRow(planFor(programme,blockHistory,nextWeek)).id,initialRow.id,'Feedback cannot re-rank the row mid-block');
const nextBlock={...firstBlock,cycleStart:nextWeek};
assert.equal(horizontalRow(planFor(programme,blockHistory,nextWeek,nextBlock)).id,initialRow.id,'A new block keeps its established main lift');
const checkDate='2026-12-15';
const saved=E.doseAnchor(programme,nextWeek,nextBlock.targets,nextBlock);
assert(E.validDoseAnchor(saved));
const loadedBlock=E.periodisation(blockHistory,[],checkDate,[{date:nextWeek,doseAnchor:saved}],programme,'main');
assert.equal(loadedBlock.mainLiftStart,blockStart,'Main lift selection survives checkpoint and reload');
assert.equal(horizontalRow(planFor(programme,blockHistory,checkDate,loadedBlock)).id,initialRow.id);
const fullBody={...E.defaults(),goal:'muscle',days:[1,2,3,4,5],minutes:70};
const isolationProgress=['leg-extension','seated-leg-curl','seated-hip-abduction'].flatMap(id=>[
 entry(id,'2026-12-08',10),entry(id,'2026-12-11',13)
]);
const legHistory=[...intro,...isolationProgress],legStart=E.periodisation(intro,[],blockStart,[],fullBody);
const mainIds=(date,policy)=>fullBody.days.map(day=>E.reviewedPlan(fullBody,day,legHistory,[],date,[],'main',policy).filter(E.isMainLift).map(x=>x.id));
assert(E.learnedPreferences(fullBody,legHistory,nextWeek,'main')['leg-extension']>0);
assert.deepEqual(mainIds(nextWeek,{...legStart,cycleStart:nextWeek}),mainIds(blockStart,legStart),'Improving an isolation exercise cannot replace a main lift after deload');
const tired=horizontalRow(E.adaptedPlan(programme,2,blockHistory,{fatigue:'high'},[],nextWeek,[],'main',[],firstBlock));
assert.equal(tired.id,initialRow.id);assert(tired.adapted&&tired.rir>=4&&tired.sets<initialRow.sets);
assert.notEqual(horizontalRow(planFor({...programme,unavailable:[initialRow.id]},blockHistory,nextWeek,firstBlock)).id,initialRow.id);
assert.equal(horizontalRow(planFor({...programme,preferred:['chest-supported-row-machine']},blockHistory,nextWeek,firstBlock)).id,'chest-supported-row-machine');
const inPain=[...blockHistory,{...entry(initialRow.id,'2026-12-13',10),pain:true}];
assert(!E.adaptedPlan(programme,2,inPain,{},[],nextWeek,[],'main',[],firstBlock).some(x=>x.id===initialRow.id));
const slots=[{day:1,items:[{...press,sets:4}]},{day:3,items:[]},{day:5,items:[]}];
const splitProfile={...programme,days:[1,3,5]};
const spacing={Chest:{spacing:{tolerated:[2,4]},exposureDays:[1]}};
assert(E.redistributeFrequency(splitProfile,structuredClone(slots),spacing).some(r=>r.day!==1&&r.items.length));
assert.deepEqual(E.redistributeFrequency(splitProfile,structuredClone(slots),spacing,true),slots);
console.log('PASS main lift continuity during a block, rollover, recovery adjustments, and deliberate replacement');
