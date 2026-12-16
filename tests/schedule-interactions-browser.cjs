const fs=require('node:fs'), http=require('node:http'), path=require('node:path'), assert=require('node:assert/strict');
const {chromium}=require(process.env.FORGE_PLAYWRIGHT||'playwright');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const file=path.join(root,pathname==='/'?'index.html':pathname);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':'text/html');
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
  assert.deepEqual(errors,[]);console.log('PASS overnight draft reload without browser errors');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
