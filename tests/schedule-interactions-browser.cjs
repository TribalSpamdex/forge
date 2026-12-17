const fs=require('node:fs'), http=require('node:http'), path=require('node:path'), assert=require('node:assert/strict');
const {chromium}=require(process.env.FORGE_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const file=path.join(root,pathname==='/'?'index.html':pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',({'.js':'application/javascript','.woff':'font/woff','.css':'text/css','.webp':'image/webp'})[path.extname(file)]||'text/html');
 res.end(fs.readFileSync(file));
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.FORGE_CHROME,args:['--no-sandbox']});
 const errors=[];
 try{
  const page=await browser.newPage({viewport:{width:393,height:852},timezoneId:'Europe/London',isMobile:true,hasTouch:true});
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.clock.setFixedTime(new Date('2026-12-12T12:00Z'));
  await page.goto('http://127.0.0.1:'+server.address().port);
  const check=async(name,test)=>{
   await page.evaluate(()=>{
    state={...initial(),profile:{...E.defaults(),name:'Mobile test',days:[1,2,3,4,5],minutes:70,splitPreference:'ppl'},walkthroughOnLaunch:false};
    state.checkins=[{date:today(),level:'normal',sleep:8,fatigue:'normal',workload:'normal',soreness:'low',ill:false,detailed:true,muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))}];
    trainDay=new Date().getDay();save();go('Train');
   });
   try{assert.equal(await page.evaluate(test),true);assert(await page.evaluate(()=>validBackup(state)));console.log('PASS',name)}
   catch(e){console.error('FAIL',name,e.message);process.exitCode=1}
  };
  await check('Six strength days still allow cardio and prevent adding weights to it',()=>{
   state.sessions=Array.from({length:6},(_,i)=>ownDay(today(),-6+i)).map(date=>({date,day:new Date(date+"T12:00Z").getUTCDay(),kind:'planned',sets:3,reps:24,volume:500,cardioMinutes:0}));
   save();startToday();if(!state.draft||state.draft.entries.length||!hasCardioPlan(state.draft.cardio.plan))return false;
   const visible=!!document.querySelector('#extraExercise');
   if(!visible){const node=document.createElement('select');node.id='extraExercise';node.add(new Option('exercise',extraChoices()[0].id));app.append(node)}
   addExercise();return !visible&&state.draft.entries.length===0;
  });
  await check('Actual workout and time-away preview agree across Monday',()=>{
   startRollingWeek();
   return ['2026-12-07','2026-12-14','2026-12-21'].every(d=>{
    const list=rows=>rows.map(x=>x.date+'/'+x.day).join(',');
    return list(awayRows(d,[]))===list(coachSchedule(d).entries);
   });
  });
  await check('Workout substitution keeps the Saturday template when looking ahead',()=>{
   startRollingWeek();return swapSlot('2026-12-19',E.library[0]).day===1;
  });
  await check('A new Saturday cycle selects Saturday on screen',()=>{
   selectTrainDay(2);startRollingWeek();
   return document.querySelector('[aria-label="Saturday"][aria-pressed="true"]')!==null;
  });
  await check('Cannot start a cycle on a booked day away',()=>{
   state.timeAway=[{from:today(),to:today(),move:false}];save();startRollingWeek();
   return !state.rollingCoachStart;
  });
  await check('Rejected Quick workout does not leave an unsaved draft',()=>{
   const fn=Storage.prototype.setItem;
   try{Storage.prototype.setItem=()=>{throw new DOMException('quota','QuotaExceededError')};quickStart()}
   finally{Storage.prototype.setItem=fn}
   return !state.draft&&!document.querySelector('#saveIssue').hidden;
  });
  await check('Rejected planned workout has no unsaved draft',()=>{
   startRollingWeek();const fn=Storage.prototype.setItem;
   try{Storage.prototype.setItem=()=>{throw new DOMException('quota','QuotaExceededError')};start(6)}
   finally{Storage.prototype.setItem=fn}
   return !state.draft&&!document.querySelector('#saveIssue').hidden;
  });
  await check('Custom missed day stays recorded even when every move would breach rest',()=>{
   state.trainingMode='own';state.customRoutines=[{id:'routine-1',name:'Routine',cardio:'auto',items:[{id:E.library[0].id,sets:3,min:8,max:12,weight:null,rest:null}]}];
   state.ownTemplate=[0,1,2,3,4,6].map(day=>({day,routineId:'routine-1'}));
   const date='2026-12-11';save();ownMiss(date+':routine-1',date,'work','flexible');
   return state.ownRestDates.includes(date)&&!ownWeekRows(ownWeek(today())).some(e=>e.date===today()&&!e.cancelled);
  });
  await page.clock.setFixedTime(new Date('2026-12-16T12:00Z'));
  await check('Saved missed Wednesday can be replanned with the same availability',()=>{
   const base=weekSchedule(),[mon,tue,wed,thu,fri]=base.entries;
   state.sessions=[mon,tue].map(e=>({date:e.date,day:e.day,kind:'planned',sets:3,reps:24,volume:500,cardioMinutes:0}));
   const saved=JSON.stringify(state.sessions);
   state.weekSchedules=[{...base,entries:[mon,tue,{...wed,date:thu.date},fri],missed:[{date:wed.date,day:wed.day,reason:'work',flex:'flexible'}],dropped:[thu.day]}];
   save();go('Coach');
   const replan=[...document.querySelectorAll('button')].find(b=>b.textContent==='Replan remaining workouts');
   if(!replan)return false;
   replan.click();
   return weekSchedule().entries.map(e=>e.date).join(',')==='2026-12-14,2026-12-15,2026-12-17,2026-12-18,2026-12-19'&&
    state.sessions.length===2&&JSON.stringify(state.sessions)===saved&&coachSchedule('2026-12-21').entries[0].date==='2026-12-21';
  });
  await page.reload();
  assert(await page.evaluate(()=>weekSchedule().entries.some(e=>e.date==='2026-12-19')&&validBackup(state)));
  await page.clock.setFixedTime(new Date('2026-12-13T23:59Z'));
  await check('Train ready at midnight',()=>{go('Train');return trainDay===0});
  await page.clock.setFixedTime(new Date('2026-12-14T00:01Z'));
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  const current=await page.evaluate(()=>renderedDate===today()&&trainDay===1&&document.querySelector('[aria-label="Monday"][aria-pressed="true"]')!==null);
  if(current)console.log('PASS Sunday to Monday rollover');else{console.error('FAIL Sunday to Monday rollover');process.exitCode=1}
  await check('Fractional weights time cannot invalidate a saved draft',()=>{
   go('Settings');document.getElementById('minutes').value='70.5';profileSave();
   go('Train');start(1);
   return !!state.draft&&Number.isInteger(state.draft.weightsBudgetMinutes)&&validBackup(state);
  });
  await check('Older backup with fractional time reloads and keeps the workout',async()=>{
   start(1);
   const data=JSON.parse(JSON.stringify(state)),ids=data.draft.entries.map(x=>x.id);
   data.profile.minutes=70.5;data.draft.weightsBudgetMinutes=70.5;
   data.profile.name='Restored profile';
   await restore({text:async()=>JSON.stringify(data)});
   return p().name==='Restored profile'&&p().minutes===71&&state.draft.weightsBudgetMinutes===71&&ids.join()===state.draft.entries.map(x=>x.id).join();
  });
  await check('Added weights during standalone cardio do not complete a Coach template',()=>{
   startCardioOnly();addExercise();
   return state.draft.entries.length===1&&state.draft.kind==='quick';
  });
  await check('Active draft retains workout date and sets across a failed edit',()=>{
   start(1);const old=JSON.stringify(state.draft),fn=Storage.prototype.setItem;
   try{Storage.prototype.setItem=()=>{throw new Error('storage')};removeUnstarted(0)}
   finally{Storage.prototype.setItem=fn}
   return !!state.draft&&JSON.stringify(state.draft)===old;
  });
  const before=await page.evaluate(()=>JSON.stringify(state.draft));
  await page.clock.setFixedTime(new Date('2026-12-15T00:01Z'));
  await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await page.reload();assert.equal(await page.evaluate(()=>JSON.stringify(state.draft)),before);
  page.setDefaultTimeout(7000);
  async function at(date){
   await page.clock.setFixedTime(new Date(date+'T12:00Z'));
   await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  }
  async function athlete(days,done){
   await page.evaluate(({days,done})=>{
    document.querySelectorAll('dialog[open]').forEach(d=>d.close());
    state={...initial(),profile:{...E.defaults(),name:'Split test',days,minutes:70,splitPreference:'ppl'},walkthroughOnLaunch:false};
    for(const m of E.muscles)state.profile.muscles[m]='develop';
    state.sessions=done.map(([date,day])=>({date,day,kind:'planned',sets:3,reps:24,volume:400,cardioMinutes:0,coachSchedule:coachPreferences()}));
    state.checkins=[{date:today(),level:'normal',sleep:8,fatigue:'normal',workload:'normal',soreness:'low',ill:false,detailed:true,muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))}];
    missedOpen=false;save();go('Train');
   },{days,done});
  }
  async function replace(day){
   await page.getByText('Train a different workout',{exact:true}).click();
   await page.locator('#substituteDay').selectOption(String(day));
   await page.getByRole('button',{name:'Bring workout forward',exact:true}).click();
  }
  async function next(){
   return page.evaluate(()=>{const e=nextCoachSlot();return [e.date,workoutLabel(workoutDay(e))]});
  }
  async function miss(date,flex,twoRest=false){
   await page.getByRole('button',{name:'Can’t train',exact:true}).click();
   await page.locator('#missedDate').selectOption(date);
   await page.locator('#missedFlex').selectOption(flex);
   if(twoRest)await page.locator('#missedTwoRest').check();
   await page.getByRole('button',{name:'Replan my week',exact:true}).click();
  }
  await at('2026-12-17');
  await athlete([1,2,4],[['2026-12-14',1],['2026-12-15',2]]);
  assert.deepEqual(await next(),['2026-12-17','Legs']);
  await replace(1);
  assert.deepEqual(await next(),['2026-12-17','Push']);
  await page.getByRole('button',{name:'Start session',exact:true}).click();
  assert(await page.evaluate(()=>state.draft.day===1&&state.draft.scheduleDay===4&&state.draft.entries.some(x=>E.library.find(y=>x.id===y.id)?.pattern==='push')));
  await page.evaluate(()=>{editSet(0,0,'weight','20');editSet(0,0,'reps','10');editSet(0,0,'rir','3');completeSet(0,0,true);closeRest();state.draft.reviewOpen=true;state.draft.cardio.status='skipped';finish(true)});
  assert.deepEqual(await next(),['2026-12-21','Legs']);
  await page.reload();
  assert(await page.evaluate(()=>validBackup(state)&&state.sessions.at(-1).day===1&&state.sessions.at(-1).scheduleDay===4));
  assert.deepEqual(await next(),['2026-12-21','Legs']);
  console.log('PASS bringing next week’s Push forward preserves the displaced Legs, draft and log across reload');
  await at('2026-12-21');await athlete([1,3,5],[]);
  await replace(5);
  assert.deepEqual(await next(),['2026-12-21','Legs']);
  assert.equal(await page.evaluate(()=>workoutLabel(workoutDay(coachSchedule(today()).entries[1]))),'Pull');
  console.log('PASS replacing Push with Legs keeps the outstanding Pull');
  await at('2026-12-23');await athlete([1,3,5],[['2026-12-21',1]]);
  await miss('2026-12-23','fixed',true);
  assert.deepEqual(await next(),['2026-12-25','Pull']);
  await at('2026-12-25');await page.reload();await page.evaluate(()=>{
   state.checkins.push({...state.checkins.at(-1),date:today()});save();
   document.querySelectorAll('dialog[open]').forEach(d=>d.close());go('Train');
  });
  await miss('2026-12-25','fixed',true);
  assert.deepEqual(await next(),['2026-12-28','Pull']);
  assert(await page.evaluate(()=>[3,5,1].every((d,i)=>workoutDay(coachSchedule('2026-12-28').entries[i])===d)));
  await at('2027-01-04');await page.reload();
  assert.deepEqual(await next(),['2027-01-04','Pull']);
  assert(await page.evaluate(()=>state.sessions.length===1&&validBackup(state)));
  console.log('PASS two reported misses, then an unreported week and New Year retain the entire sequence');
  await at('2026-12-28');await athlete([1,3,5],[['2026-12-21',1],['2026-12-23',3]]);
  assert.deepEqual(await next(),['2026-12-28','Legs']);
  assert.equal(await page.evaluate(()=>workoutLabel(workoutDay(coachSchedule('2026-12-30').entries[1]))),'Push');
  await page.evaluate(()=>{state.cardio.push({date:today(),type:'Bike',minutes:20});save()});
  assert.deepEqual(await next(),['2026-12-28','Legs']);
  console.log('PASS an unreported final Friday rolls to Monday and cardio does not consume it');
  await at('2026-12-16');await athlete([1,2,3,4,5],[['2026-12-14',1],['2026-12-15',2]]);
  assert.deepEqual(await page.locator('#substituteDay option').evaluateAll(opts=>opts.map(o=>[o.value,o.textContent])),[['4','Push · Thu plan'],['5','Pull · Fri plan']]);
  await replace(4);
  assert.equal(await page.evaluate(()=>workoutDay(coachSchedule(today()).entries.find(e=>e.date==='2026-12-17'))),5);
  console.log('PASS five-day PPL offers the next Push variation, followed by Pull');
  await athlete([1,2,3,4,5],[['2026-12-14',1],['2026-12-15',2]]);
  await miss('2026-12-16','flexible',true);
  assert(await page.evaluate(()=>{
   const dates=[...E.strengthDates(state.sessions,state.history),...weekSchedule().entries.map(e=>e.date),...coachSchedule('2026-12-21').entries.map(e=>e.date)];
   return weekSchedule().twoRest&&weekSchedule().entries.filter(e=>e.date>today()).every(e=>E.minimumRestDays(dates,e.date)>=2)&&workoutDay(nextCoachSlot())===3;
  }));
  assert(await page.evaluate(()=>{
   const rows=[...weekSchedule().entries,...coachSchedule('2026-12-21').entries].filter(e=>e.date>today());
   return rows.slice(0,5).map(workoutDay).join(',')==='3,4,5,1,2';
  }));
  console.log('PASS reserving two rest days across Sunday retains every outstanding workout in order');
  await at('2026-12-16');await athlete([1,2,3,4,5],[['2026-12-14',1],['2026-12-15',2]]);
  await miss('2026-12-16','flexible');
  await at('2026-12-17');await page.evaluate(()=>{
   state.checkins.push({...state.checkins.at(-1),date:today()});save();
   document.querySelectorAll('dialog[open]').forEach(d=>d.close());go('Train');
  });
  const baseline=await page.evaluate(()=>JSON.parse(JSON.stringify(state)));
  const savedRecords=()=>page.evaluate(()=>JSON.stringify([state.sessions,state.history,state.profile,state.dailySteps,state.weekSchedules,state.checkins]));
  const oldRecords=await savedRecords();
  await replace(4);
  const forecast=()=>page.evaluate(()=>[...coachSchedule(today()).entries,...coachSchedule('2026-12-21').entries]
   .filter(e=>e.date>=today()).slice(0,5).map(e=>[e.date,workoutDay(e)]));
  const expected=[['2026-12-17',4],['2026-12-18',5],['2026-12-19',3],['2026-12-21',1],['2026-12-22',2]];
  assert.deepEqual(await forecast(),expected);
  await page.reload();assert.deepEqual(await forecast(),expected);assert.equal(await savedRecords(),oldRecords);
  await page.evaluate(()=>go('Today'));
  const summary=page.locator('.gAdjust');
  assert.equal(await summary.getByRole('heading',{name:'Adjusted training week'}).count(),1);
  assert.equal(await summary.locator('.card').count(),0);
  assert.deepEqual(await summary.locator('.gWeekSession').evaluateAll(rows=>rows.map(row=>[row.dataset.date,row.querySelector('strong').textContent])),expected.slice(0,3).map(([d,n])=>[d,({4:'Push',5:'Pull',3:'Legs'})[n]]));
  assert.equal(await summary.locator('#remainingMissedFlex').isVisible(),false);
  await summary.getByText('Replan week',{exact:true}).click();
  await summary.locator('#remainingMissedFlex').selectOption('weekdays');
  await summary.locator('#remainingTwoRest').check();
  assert.equal(await savedRecords(),oldRecords);
  await summary.getByText('Missed workouts',{exact:true}).click();
  assert.match(await summary.locator('.gWeekMiss').innerText(),/Wed 16 Dec/);
  assert.equal(await summary.locator('#remainingMissedFlex').isVisible(),false);
  await summary.getByRole('button',{name:/Sat 19 Dec · Legs · View in calendar/}).click();
  assert(await page.evaluate(()=>calendarOpen&&calendarDate==='2026-12-19'));
  await page.getByRole('button',{name:'‹ Back to Today'}).click();
  assert.equal(await savedRecords(),oldRecords);
  assert.match(await summary.innerText(),/Sat 19 Dec\s+Legs/i);
  console.log('PASS saved Wednesday miss, Thursday Push, Friday Pull, Saturday Legs, Monday Push across screens and reload');
  // Load the saved 1.37.1 swap with original dates, adjusted dates and undated templates.
  for(const sources of [['2026-12-17','2026-12-18'],['2026-12-18','2026-12-19'],[]]){
   const old=structuredClone(baseline);
   old.coachSequence={schedule:{days:[1,2,3,4,5],splitPreference:'ppl'},from:'2026-12-17',
    pending:[{day:4,source:sources[0],light:false},{day:5,source:sources[1],light:false}],next:1};
   await page.evaluate(old=>localStorage.setItem(KEY,JSON.stringify(old)),old);await page.reload();
   assert.deepEqual(await forecast(),expected);assert.equal(await savedRecords(),oldRecords);
   assert(await page.evaluate(()=>{const once=JSON.stringify(state);reviewLegacyRecords(state);return validBackup(state)&&JSON.stringify(state)===once}));
  }
  const loadQueue=async(saved,queue)=>{
   const old=structuredClone(saved);
   old.coachSequence={schedule:{days:[1,2,3,4,5],splitPreference:'ppl'},from:'2026-12-17',...queue};
   await page.evaluate(old=>localStorage.setItem(KEY,JSON.stringify(old)),old);await page.reload();await page.evaluate(()=>go('Today'));
  };
  // The same three displayed rows can come from a compact recurring queue.
  for(const queue of [{pending:[{day:4}],next:5},{pending:[],next:4},{from:'2026-12-16',pending:[{day:4,source:'2026-12-18'}],next:5}]){
   await loadQueue(baseline,queue);
   assert.deepEqual(await forecast(),expected);assert.equal(await savedRecords(),oldRecords);
  }
  console.log('PASS compact and partly dated pre-update queues automatically recover Saturday Legs');
  // A previously saved calendar edit can have this pattern too. Respect the edit
  // until the athlete requests the correction for a specific date.
  const compact={version:2,pending:[{day:4}],next:5};
  await loadQueue(baseline,compact);
  assert.match(await summary.innerText(),/Sat 19 Dec\s+Push\s+Mon plan/i);
  await summary.getByRole('button',{name:'Restore Legs on Sat 19 Dec'}).click();
  assert.deepEqual(await forecast(),expected);assert.equal(await savedRecords(),oldRecords);
  const stored=await page.evaluate(()=>localStorage.getItem(KEY));
  await page.evaluate(()=>restoreAdjustedWorkout('2026-12-19',3));
  assert.equal(await page.evaluate(()=>localStorage.getItem(KEY)),stored);
  await page.reload();assert.deepEqual(await forecast(),expected);
  await page.evaluate(()=>go('Train'));
  await summary.getByText('Replan week',{exact:true}).click();
  await page.getByRole('button',{name:'Replan remaining workouts'}).click();
  assert.deepEqual(await forecast(),expected);
  console.log('PASS restoring from the adjusted week updates the schedule, survives reload and replan, and ignores duplicate taps');
  await loadQueue(baseline,compact);
  await summary.getByText('Restore a postponed workout',{exact:true}).click();
  await summary.locator('#postponedDate').selectOption('2026-12-19');
  await summary.locator('#postponedDay').selectOption('3');
  await summary.getByRole('button',{name:'Restore workout',exact:true}).click();
  assert.deepEqual(await forecast(),expected);assert.equal(await savedRecords(),oldRecords);
  await loadQueue(baseline,{...compact,pending:[{day:4},{day:5},{day:1},{day:3,source:'2026-12-16',light:true}],next:2});
  await summary.getByRole('button',{name:'Restore Legs on Sat 19 Dec'}).click();
  assert.deepEqual(await forecast(),expected);
  assert(await page.evaluate(()=>state.coachSequence.pending.map(e=>e.day).join() === '4,5,3,1' && state.coachSequence.pending[2].light));
  await loadQueue(baseline,compact);
  assert(await page.evaluate(()=>{
   const old=localStorage.getItem(KEY),fn=Storage.prototype.setItem;
   try{Storage.prototype.setItem=()=>{throw Error('full')};restoreAdjustedWorkout('2026-12-19',3)}
   finally{Storage.prototype.setItem=fn}
   return localStorage.getItem(KEY)===old&&state.coachSequence.next===5&&validBackup(state);
  }));
  await loadQueue(baseline,{version:2,from:'2026-12-19',pending:[{day:1},{day:5,source:'2026-12-22',light:true}],next:2});
  const future=await forecast();
  await summary.getByText('Restore a postponed workout',{exact:true}).click();
  await summary.locator('#postponedDate').selectOption('2026-12-19');
  await summary.locator('#postponedDay').selectOption('2');
  await summary.getByRole('button',{name:'Restore workout',exact:true}).click();
  const after=await forecast();
  assert.deepEqual(after.slice(0,2),future.slice(0,2));
  assert.deepEqual(after.slice(2).map(x=>x[1]),[2,future[2][1],future[3][1]]);
  assert(await page.evaluate(()=>state.coachSequence.pending.some(e=>e.source==='2026-12-22'&&e.day===5&&e.light)));
  await loadQueue(baseline,{pending:[{day:4}],next:5});
  console.log('PASS date selection, preservation of a held lighter session and rollback on failed storage');
  const migrationChecks=await page.evaluate(baseline=>{
   const old={...baseline,coachSequence:{schedule:coachPreferences(),from:'2026-12-17',
    pending:[{day:4,source:'2026-12-17'},{day:5,source:'2026-12-18'}],next:1}};
   const logged=(date,day,scheduleDay)=>({...old.sessions[0],date,day,scheduleDay});
   const afterTwo=structuredClone(old);
   afterTwo.sessions.push(logged('2026-12-17',4,3),logged('2026-12-18',5,4));
   const records=JSON.stringify(afterTwo.sessions);reviewLegacyRecords(afterTwo);
   const repaired=afterTwo.coachSequence.pending[2]?.day===3&&JSON.stringify(afterTwo.sessions)===records;
   const started=structuredClone(old);started.sessions=afterTwo.sessions;started.draft={kind:'planned',date:'2026-12-19',day:1,entries:[]};
   const finished=structuredClone(old);finished.sessions=[...afterTwo.sessions,logged('2026-12-19',1,5)];
   const omitted=structuredClone(old),w=omitted.weekSchedules[0];
   w.entries=w.entries.filter(e=>e.day!==3);w.omitted=[3];w.dropped=[3];
   const different=structuredClone(old);different.coachSequence.pending[1].source='2026-12-22';
   return repaired&&[started,finished,omitted,different].every(example=>{
    const raw=JSON.stringify(example);reviewLegacyRecords(example);return raw===JSON.stringify(example);
   });
  },baseline);
  assert(migrationChecks);
  await page.evaluate(()=>go('Train'));await replace(3);
  assert.deepEqual(await forecast(),[['2026-12-17',3],['2026-12-18',5],['2026-12-19',4],['2026-12-21',1],['2026-12-22',2]]);
  assert.equal(await savedRecords(),oldRecords);
  console.log('PASS pre-update saved swaps repair automatically, a second change keeps every workout once');
  await page.evaluate(saved=>localStorage.setItem(KEY,JSON.stringify(saved)),baseline);
  await page.reload();await page.evaluate(()=>go('Train'));await replace(4);
  const finishSession=()=>page.evaluate(()=>{
   editSet(0,0,'weight','20');editSet(0,0,'reps','10');editSet(0,0,'rir','3');completeSet(0,0,true);closeRest();
   state.draft.reviewOpen=true;state.draft.cardio.status='skipped';finish(true);
  });
  for(const [date,id] of [['2026-12-17',4],['2026-12-18',5]]){
   await at(date);await page.evaluate(()=>{
    if(!state.checkins.some(c=>c.date===today()))state.checkins.push({...state.checkins.at(-1),date:today()});
    document.querySelectorAll('dialog[open]').forEach(d=>d.close());save();go('Train');
   });
   await page.getByRole('button',{name:'Start session',exact:true}).click();
   assert.equal(await page.evaluate(()=>state.draft.day),id);await finishSession();
  }
  assert.deepEqual(await next(),['2026-12-19','Legs']);
  await at('2026-12-21');await page.reload();
  assert.deepEqual(await next(),['2026-12-21','Legs']);
  await page.evaluate(()=>{
   state.checkins.push({...state.checkins.at(-1),date:today()});save();
   document.querySelectorAll('dialog[open]').forEach(d=>d.close());go('Train');
  });
  await page.getByRole('button',{name:'Start session',exact:true}).click();
  assert(await page.evaluate(()=>state.draft.day===3&&state.draft.entries.some(x=>E.library.find(e=>e.id===x.id)?.pattern==='lower')&&validBackup(state)));
  console.log('PASS logging Thursday Push and Friday Pull leaves Legs next on Saturday and opens a Legs session on Monday after a busy weekend');
  await at('2026-12-21');await athlete([1,3,5],[]);await replace(5);
  await page.evaluate(()=>{
   document.getElementById('coachMove1').value='2026-12-23';moveCoachDay(1);
  });
  assert.deepEqual(await next(),['2026-12-21','Pull']);
  assert(await page.evaluate(()=>workoutDay(coachSchedule(today()).entries[1])===5&&validBackup(state)));
  console.log('PASS a calendar swap moves the actual workout after a substitution');
  assert.deepEqual(errors,[]);console.log('PASS overnight draft reload without browser errors');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
