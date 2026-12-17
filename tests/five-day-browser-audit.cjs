const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const {chromium}=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'playwright'));
const root=path.resolve(__dirname,'..'),server=http.createServer((req,res)=>{try{const file=path.join(root,req.url.split('?')[0]==='/'?'index.html':req.url.split('?')[0]);res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':'text/html');res.end(fs.readFileSync(file))}catch(e){res.statusCode=404;res.end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.FORGE_CHROME,headless:true,args:['--no-sandbox']});try{
 const page=await browser.newPage({viewport:{width:393,height:852}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port);
 await page.clock.setFixedTime(new Date('2026-12-07T12:00:00Z'));
 await page.evaluate(()=>{state=initial();p().name='70 minute five-day audit';p().minutes=70;p().days=[1,2,3,4,5];p().goal='muscle';p().experience='experienced';for(const m of ['Quadriceps','Hamstrings','Glutes','Calves'])p().muscles[m]='exclude';state.walkthroughOnLaunch=false;state.checkins=[{date:today(),sleep:8,fatigue:'normal',workload:'normal',soreness:'low',ill:false,level:'normal',detailed:true,muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))}];save();go('Train')});
 assert(await page.evaluate(()=>{
  const dates=['2026-12-07','2026-12-08','2026-12-09','2026-12-10','2026-12-11'];
  const ids=dates.map(date=>calendarPreview(date).entries.map(x=>x.id)),all=ids.flat();
  const next=dates.map(date=>calendarPreview(calendarShift(date,7)).entries.map(x=>x.id));
  return new Set(all).size===all.length&&JSON.stringify(ids)===JSON.stringify(next)
    &&calendarPreview('2026-12-10').entries.some(x=>x.muscle==='Chest'&&x.equipment==='Dumbbells');
 }));
 assert(await page.evaluate(()=>{
  const date='2026-12-10',previous='seated-chest-press',kept='converging-chest-press';
  const before=calendarPreview(date).entries;
  if(!before.some(x=>x.weeklyTemplateId===previous)||before.some(x=>x.id===kept))return false;
  state.exerciseChoices=[{gym:'main',day:4,from:previous,kept}];
  const migrated=calendarPreview(date).entries.some(x=>x.id===kept&&x.keptSwap&&x.baseId===previous);
  state.exerciseChoices=[];
  setDateSwap(date,'coach',previous,kept);
  const temporary=calendarPreview(date).entries.some(x=>x.id===kept&&x.baseId===previous);
  state.calendarSwaps=[];
  return migrated&&temporary;
 }));
 assert(await page.evaluate(()=>{const plans=p().days.map(d=>currentPlan(d));return plans.every(xs=>xs.length>=4&&xs.every(x=>(x.sets===3||(x.timeTargetSet&&x.sets===4&&!E.isMainLift(x)))&&!x.support)&&!(xs.some(x=>x.muscle==="Chest")&&xs.some(x=>x.muscle==="Back")))&&plans.flat().filter(x=>x.muscle==="Chest"||x.muscle==="Back").reduce((n,x)=>n+x.sets,0)===30&&plans.flat().filter(x=>x.muscle==="Forearms").reduce((n,x)=>n+x.sets,0)===3}));await page.evaluate(()=>startToday());assert(await page.evaluate(()=>state.draft.entries.length>=5&&state.draft.entries.reduce((n,x)=>n+x.sets.filter(s=>!s.warm).length,0)>=15));assert(await page.evaluate(()=>p().minutes===70&&draftDuration().cardio===30&&draftDuration().total===draftDuration().strength+30));assert(await page.evaluate(()=>validBackup(state)));
 for(const width of [320,393]){await page.setViewportSize({width,height:852});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}await page.reload();assert(await page.evaluate(()=>p().days.length===5&&state.draft.entries.length>=5));
 await page.clock.setFixedTime(new Date('2026-12-14T12:00:00Z'));
 await page.evaluate(()=>{
  state.draft=null;
  state.history=['2026-12-07','2026-12-10'].map(date=>({date,id:'seated-chest-press',complete:true,sets:[12,11,10].map(reps=>({weight:40,reps,rir:4,done:true,warm:false}))}));
  state.checkins=[{...state.checkins[0],date:today()}];
  p().programmeSetupComplete=true;p().programmeReviewPolicy=2;p().programmeReviewCycle=block().cycleStart;
  save();go('Train');startToday();
 });
 const press=page.locator('#workoutExercise0');
 assert.match(await press.innerText(),/Same load, rep goal by set: 12 \/ 12 \/ 10/);
 assert.match(await page.locator('#coachPlanChanges').innerText(),/Seated chest press.*12 \/ 12 \/ 10/s);
 assert.equal(await press.getByLabel('reps set 1',{exact:true}).inputValue(),'');
 assert.equal(await press.getByLabel('weight set 1',{exact:true}).inputValue(),'40');
 assert(await page.evaluate(()=>validBackup(state)));
 await page.evaluate(()=>{
  const row=(id,date,reps,feedback='right')=>({id,date,complete:true,feedback,sets:[{done:true,warm:false,weight:40,reps,rir:3}]});
  state.draft=null;state.sessions=[];
  state.history=[row('seated-chest-press','2026-11-30',10),row('chest-supported-row-machine','2026-12-08',10),row('chest-supported-row-machine','2026-12-11',12),row('seated-row-machine','2026-12-08',12,'too-hard'),row('seated-row-machine','2026-12-11',10,'too-hard')];
  p().programmeReviewCycle=block().cycleStart;
  save();go('Train');calendarSelect('2026-12-15');
 });
 const rowPreview=page.locator('.calendar-preview');
 assert(await rowPreview.getByText('Seated row machine',{exact:true}).isVisible());
 assert.equal(await rowPreview.getByText('Chest supported row machine',{exact:true}).count(),0);
 await page.reload();
 await page.evaluate(()=>{go('Train');calendarSelect('2026-12-15')});
 assert(await rowPreview.getByText('Seated row machine',{exact:true}).isVisible());
 assert(await page.evaluate(()=>currentPlan(2).some(x=>x.id==='seated-row-machine')));
 await page.clock.setFixedTime(new Date('2026-12-21T12:00:00Z'));
 await page.evaluate(()=>{
  const row=(id,date)=>({id,date,complete:true,feedback:'right',restFeedback:'right',pump:'none',burn:'mild',sets:[12,11,10].map(reps=>({done:true,warm:false,weight:40,reps,rir:2}))});
  const liftDays=['2026-11-23','2026-11-27','2026-12-01','2026-12-07','2026-12-11','2026-12-18'];
  const armDays=['2026-11-30','2026-12-07','2026-12-11','2026-12-18'];
  state.history=[row('seated-row-machine','2026-11-16'),...liftDays.map(date=>row('seated-chest-press',date)),...armDays.map(date=>row('triceps-extension-machine',date))].sort((a,b)=>a.date.localeCompare(b.date));
  p().blockLength=8;
  p().preferred=['seated-chest-press','triceps-extension-machine'];
  state.checkins=[{...state.checkins[0],date:today()}];
  p().programmeReviewCycle=block().cycleStart;
  save();go('Train');startToday();
 });
 const draft=()=>page.evaluate(()=>({ids:state.draft.entries.map(x=>x.id),block:block().number}));
 const before=await draft();
 const mainLift=page.locator('.workout-anchor').filter({has:page.getByRole('heading',{name:'Seated chest press',exact:true})});
 const accessory=page.locator('.workout-anchor').filter({has:page.getByRole('heading',{name:'Triceps extension machine',exact:true})});
 assert.match(await accessory.innerText(),/No pump across four comparable sessions/);
 assert.match(await mainLift.innerText(),/No pump across six comparable sessions/);
 await accessory.getByRole('button',{name:/^Try .* today$/}).click();
 const armChanged=await draft();
 assert.equal(armChanged.block,before.block);
 assert(armChanged.ids.every((id,i)=>id===before.ids[i]||before.ids[i]==='triceps-extension-machine'));
 assert(!armChanged.ids.includes('triceps-extension-machine'));
 await mainLift.getByRole('button',{name:/^Try .* today$/}).click();
 const liftChanged=await draft();
 assert.equal(liftChanged.block,before.block);
 assert(liftChanged.ids.every((id,i)=>id===armChanged.ids[i]||armChanged.ids[i]==='seated-chest-press'));
 assert(!liftChanged.ids.includes('seated-chest-press'));
 assert(await page.evaluate(()=>{const original=E.library.find(x=>x.id==='seated-chest-press'),replacement=state.draft.entries[0];return E.isMainLift(replacement)&&replacement.movement===original.movement&&replacement.muscle===original.muscle&&currentPlan(1).some(x=>x.id===original.id)&&validBackup(state)}));
 await page.reload();
 assert.deepEqual(await draft(),liftChanged);
 console.log('PASS optional accessory and same-pattern main-lift swaps affect one workout, retain the current block, and survive reload');
 const saveTrialWorkout=()=>page.evaluate(()=>{
  for(const entry of state.draft.entries)for(const set of entry.sets)Object.assign(set,{done:true,weight:entry.trialFor?20:40,reps:10,rir:2});
  state.draft.cardio.status='skipped';state.draft.reviewOpen=true;finish(true);go('Train');
 });
 // This is a weekly comparison of the same Monday lift. Train the scheduled
 // intervening sessions so the carry-forward planner reaches Monday again.
 async function finishWeek(){
  const monday=await page.evaluate(()=>today());
  for(let offset=1;offset<=4;offset++){
   await page.clock.setFixedTime(new Date(Date.parse(monday+'T12:00Z')+offset*86400000));
   await page.evaluate(()=>{state.checkins=[{...state.checkins[0],date:today()}];save();go('Train');startToday()});
   assert.equal(await page.evaluate(()=>state.draft?.day),offset+1);
   await saveTrialWorkout();
  }
 }
 const mainTrialId=liftChanged.ids[0];
 const mainName=await page.evaluate(id=>E.library.find(x=>x.id===id).name,mainTrialId);
 await saveTrialWorkout();
 assert(await page.evaluate(id=>{const x=slotChoice(1,'seated-chest-press');return validBackup(state)&&x.trial.id===id&&x.trial.dates.length===1&&!x.kept},mainTrialId));
 const choices=page.locator('details').filter({has:page.getByText('Exercise trials and saved swaps',{exact:true})});
 await choices.locator('summary').click();
 assert(await choices.getByText(/1 \/ 2 trials completed/).first().isVisible());
 assert.equal(await choices.getByRole('button',{name:'Keep '+mainName,exact:true}).count(),0);
 await finishWeek();
 await page.clock.setFixedTime(new Date('2026-12-28T12:00:00Z'));
 await page.evaluate(()=>{state.checkins=[{...state.checkins[0],date:today()}];save();go('Train');startToday()});
 assert.match(await mainLift.innerText(),/One trial completed/);
 await mainLift.getByRole('button',{name:'Try '+mainName+' today'}).click();
 const second=page.locator('.workout-anchor').filter({has:page.getByRole('heading',{name:mainName,exact:true})});
 assert.equal(await second.getByLabel('weight set 1',{exact:true}).inputValue(),'20');
 await saveTrialWorkout();
 await choices.locator('summary').click();
 await choices.getByRole('button',{name:'Keep '+mainName,exact:true}).click();
 assert(await page.evaluate(id=>{const choice=slotChoice(1,'seated-chest-press'),next=calendarPreview('2027-01-04');return validBackup(state)&&choice.kept===id&&!choice.trial&&next.entries.some(x=>x.id===id&&x.keptSwap)&&!next.entries.some(x=>x.id==='seated-chest-press')&&state.history.some(x=>x.id===id&&x.sets[0].weight===20)&&state.history.some(x=>x.id==='seated-chest-press'&&x.sets[0].weight===40)},mainTrialId));
 assert(await page.evaluate(id=>{
  const previous=p().unavailable;
  p().unavailable=[...previous,id];
  const next=calendarPreview('2027-01-04');
  p().unavailable=previous;
  return next.entries.some(x=>x.id==='seated-chest-press')&&!next.entries.some(x=>x.id===id)&&slotChoice(1,'seated-chest-press').kept===id;
 },mainTrialId));
 await page.reload();
 assert(await page.evaluate(id=>slotChoice(1,'seated-chest-press').kept===id,mainTrialId));
 await finishWeek();
 await page.clock.setFixedTime(new Date('2027-01-04T12:00:00Z'));
 await page.evaluate(()=>{state.checkins=[{...state.checkins[0],date:today()}];save();go('Train')});
 assert.match(await page.locator('#coachPlanChanges').innerText(),/Your saved replacement for this training day/);
 await choices.locator('summary').click();
 await choices.getByRole('button',{name:'Restore original exercise',exact:true}).click();
 assert(await page.evaluate(()=>currentPlan(1).some(x=>x.id==='seated-chest-press')&&validBackup(state)));
 console.log('PASS completed trials keep independent loads, require approval, persist on calendar and reload, and can restore the original slot');
 assert.deepEqual(errors,[]);console.log('PASS actual 70-minute five-day upper-body plans keep push and pull separate and deliver 15 sets each for chest and back and one wrist slot; cardio additive; phone widths; reload, stable exercise choice and backup');
 }finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
