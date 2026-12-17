const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{execFileSync,spawnSync}=require('node:child_process');
const {chromium}=require(process.env.FORGE_PLAYWRIGHT||(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'playwright'):'playwright'));
const root=path.resolve(__dirname,'..'),out=process.env.FORGE_EVIDENCE||path.resolve(root,'../evidence');fs.mkdirSync(out,{recursive:true});const baseline=path.join(out,'baseline');fs.mkdirSync(baseline,{recursive:true});for(const file of ['engine.js','index.html','sw.js','manifest.webmanifest','icon.svg'])fs.writeFileSync(path.join(baseline,file),execFileSync('git',['show',(process.env.FORGE_BASELINE_REF||'16dfc6cd1be3388f34276618e399ccc9de205455')+':'+file],{cwd:root}));
const fixtureRef=process.env.FORGE_BASELINE_REF||'16dfc6cd1be3388f34276618e399ccc9de205455';if(spawnSync('git',['cat-file','-e',fixtureRef+':stretches.js'],{cwd:root}).status===0)fs.writeFileSync(path.join(baseline,'stretches.js'),execFileSync('git',['show',fixtureRef+':stretches.js'],{cwd:root}));
const baselineVersion=fs.readFileSync(path.join(baseline,'index.html'),'utf8').match(/const VERSION="([^"]+)"/)[1];
const E=new Function(fs.readFileSync(path.join(root,'engine.js'),'utf8')+';return Forge')(),results=[],errors=[];let serving=root,brokenAsset=false,candidateVersion=null,missingStretch=false,wrongStretch=false,fuelUnavailable=false;
const server=http.createServer((req,res)=>{try{if(fuelUnavailable&&req.url.split('?')[0]==='/fuel/index.html'){res.writeHead(503,{'Content-Type':'text/html','Cache-Control':'no-store'});res.end('Unavailable');return}let target=path.join(serving,decodeURI(req.url.split('?')[0]));if(fs.statSync(target).isDirectory())target=path.join(target,'index.html');if((brokenAsset&&target.endsWith('engine.js'))||(missingStretch&&target.endsWith('stretches.js'))){res.statusCode=503;res.end('interrupted deployment');return}res.setHeader('Content-Type',target.endsWith('.js')?'application/javascript':target.endsWith('.css')?'text/css':target.endsWith('.webp')?'image/webp':target.endsWith('.woff')?'font/woff':target.endsWith('.svg')?'image/svg+xml':target.endsWith('.webmanifest')?'application/manifest+json':'text/html');res.setHeader('Cache-Control','no-store');let body=fs.readFileSync(target);if(candidateVersion&&/\.(js|html|css)$/.test(target))body=Buffer.from(body.toString().replaceAll(E.version,candidateVersion));if(wrongStretch&&target.endsWith('stretches.js'))body=Buffer.from(body.toString().replace(/const FORGE_STRETCH_VERSION="[^"]+"/,'const FORGE_STRETCH_VERSION="0.0.0"'));res.end(body)}catch(e){res.statusCode=404;res.end('not found')}});
const check=async(name,f)=>{await f();results.push(name);console.log('PASS',name)};
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:process.env.FORGE_CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
try{
 await check('a stale engine cannot render the new calendar or change saved records',async()=>{
  const staleContext=await browser.newContext();
  try{
   const stalePage=await staleContext.newPage();
   stalePage.on('pageerror',e=>errors.push(e.message));
   const saved=JSON.stringify({schema:1,profile:{...E.defaults(),name:'Keep these records',days:[1,2,3,4,5],minutes:70,preferred:['neutral-grip-dumbbell-floor-press']},history:[],cardio:[],weigh:[],walkthroughOnLaunch:false});
   await stalePage.addInitScript(raw=>{if(!localStorage.getItem('forge.local.v1'))localStorage.setItem('forge.local.v1',raw)},saved);
   await stalePage.route('**/engine.js?forge_asset=*',route=>route.fulfill({contentType:'application/javascript',path:path.join(baseline,'engine.js')}));
   await stalePage.goto(url);
   assert(await stalePage.getByRole('heading',{name:'Refresh FORGE',exact:true}).isVisible());
   assert.equal(await stalePage.locator('.calendar-preview').count(),0);
   assert.equal(await stalePage.evaluate(()=>localStorage.getItem(KEY)),saved);
   await stalePage.unroute('**/engine.js?forge_asset=*');
   await stalePage.getByRole('button',{name:'Refresh app',exact:true}).click();
   await stalePage.waitForFunction(()=>matchingRelease===true);
   assert.equal(await stalePage.evaluate(()=>state.profile.name),'Keep these records');
   assert(await stalePage.evaluate(()=>calendarDates().flatMap(date=>calendarPreview(date).entries).every(x=>x.id!=='neutral-grip-dumbbell-floor-press')));
   assert.equal(await stalePage.evaluate(()=>localStorage.getItem(KEY)),saved);
  }finally{await staleContext.close()}
 });
 await check('Fuel header opens a meal planner in place, can retry and returns to the same workout',async()=>{
  const fuelPage=await browser.newPage({viewport:{width:320,height:640}});
  try{
   fuelPage.on('pageerror',e=>errors.push(e.message));
   await fuelPage.goto(url);
   await fuelPage.evaluate(()=>{dismissWalkthroughForever();state.draft={kind:'planned',date:today(),entries:[]};});
   const snapshot=await fuelPage.evaluate(()=>JSON.stringify(state));
   assert(await fuelPage.evaluate(()=>document.querySelector('header').scrollWidth<=innerWidth));
   const launch=fuelPage.getByRole('button',{name:'Fuel',exact:true}),dialog=fuelPage.getByRole('dialog',{name:'Fuel meal planner'});
   fuelUnavailable=true;
   await launch.click();
   await dialog.getByRole('button',{name:'Try again',exact:true}).waitFor();
   fuelUnavailable=false;
   await dialog.getByRole('button',{name:'Try again',exact:true}).click();
   const frame=fuelPage.frameLocator('#fuelFrame');
   await frame.getByRole('button',{name:'FUEL meal plan',exact:true}).waitFor();
   assert(await frame.getByRole('button',{name:'Recipes',exact:true}).isVisible());
   assert.equal(fuelPage.url(),url+'/');
   await dialog.getByRole('button',{name:'Back to FORGE',exact:true}).click();
   assert(!(await dialog.isVisible()));
   assert.equal(await fuelPage.evaluate(()=>JSON.stringify(state)),snapshot);
   await launch.click();
   assert(await frame.getByRole('button',{name:'FUEL meal plan',exact:true}).isVisible());
  }finally{fuelUnavailable=false;await fuelPage.close();}
 });
 await check('manual steps follow the athlete and calendar week across edits, backups and midnight',async()=>{
  const ctx=await browser.newContext({viewport:{width:393,height:852},isMobile:true,timezoneId:'Europe/London'});
  try{
   const page=await ctx.newPage();
   page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
   const button=name=>page.getByRole('button',{name,exact:true}),input=page.locator('#dailyStepCount');
   const total=()=>page.locator('.steps-total').innerText();
   const enter=async value=>{await input.fill(value);await button('Save steps').click()};
   await page.clock.setFixedTime(new Date('2027-01-03T23:55:00Z'));
   await page.goto(url);await page.evaluate(()=>dismissWalkthroughForever());
   await button('Steps').click();
   for(const width of [393,320]){
    await page.setViewportSize({width,height:width===320?568:852});
    const stretch=await button('Stretching').boundingBox(),steps=await button('Steps').boundingBox();
    assert.equal(stretch.width,44);assert(steps.x>=stretch.x+stretch.width&&steps.height>=44);
    assert((await input.boundingBox()).width>=100);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   }
   const rows=page.locator('.steps-day');
   assert.equal(await rows.count(),7);assert.match(await rows.first().innerText(),/Mon,? 28 Dec/);
   assert.match(await rows.last().innerText(),/Sun,? 3 Jan/);assert(await button('Next week').isDisabled());
   assert.equal(await total(),'0');await enter('6,000');await enter('8000');assert.equal(await total(),'8,000');
   await rows.first().click();await enter('2500');assert.equal(await total(),'10,500');
   await rows.nth(1).click();await enter('0');assert.equal(await rows.nth(1).locator('b').innerText(),'0');
   assert.match(await rows.nth(2).innerText(),/Not logged/);
   for(const invalid of ['-10','2.5','1,00','1000000']){
    await enter(invalid);assert.equal(await input.evaluate(el=>el.checkValidity()),false);
    assert.equal(await total(),'10,500');
   }
   await button('Steps').click();await input.fill('8450');
   await page.clock.setFixedTime(new Date('2027-01-04T00:02:00Z'));
   await page.evaluate(()=>refreshWorkoutDate());assert.equal(await input.inputValue(),'8450');
   await button('Save steps').click();assert.equal(await total(),'0');assert.equal(await input.inputValue(),'');
   assert(await rows.nth(1).isDisabled());
   await button('Previous week').click();assert.equal(await total(),'10,950');
   await button('Next week').click();await enter('400');
   await page.reload();await button('Steps').click();assert.equal(await total(),'400');
   const backup=await page.evaluate(()=>JSON.stringify(state));
   assert(await page.evaluate(()=>validBackup(state)));
   assert(await page.evaluate(()=>!validBackup({...state,dailySteps:{'2027-02-30':120}})));
   assert(await page.evaluate(()=>!validBackup({...state,dailySteps:{[today()]:-1}})));
   await page.evaluate(()=>{enablePartner();go('Settings')});
   await page.locator('#partnerName').fill('Second');await page.evaluate(()=>{addPartner();switchAthlete()});
   await button('Steps').click();assert.equal(await total(),'0');await enter('1500');
   await page.evaluate(()=>switchAthlete());await button('Steps').click();assert.equal(await total(),'400');
   await page.evaluate(raw=>restore(new File([raw],'steps-backup.json')),backup);
   await button('Steps').click();await button('Previous week').click();assert.equal(await total(),'10,950');
   await page.evaluate(()=>{localStorage.setItem(KEY,JSON.stringify({...state,dailySteps:{[today()]:999}}))});
   await enter('3200');assert(await page.locator('#reloadSavedCopy').isVisible());
   assert.equal(await total(),'10,950');
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).dailySteps[today()]),999);
  }finally{await ctx.close()}
 });
 const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true,timezoneId:'Europe/London',acceptDownloads:true});
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());await page.clock.setFixedTime(new Date('2026-12-01T12:00:00Z'));await page.goto(url);
 await check('ten-page guide covers introduction and partners and fits phones and keeps arrow navigation',async()=>{
  assert.equal(await page.evaluate(()=>walkPages.length),10);
  for(const viewport of [{width:393,height:852},{width:320,height:568}]){
   await page.setViewportSize(viewport);await page.evaluate(()=>{walkStep=0;render()});
   for(let i=0;i<10;i++){
    assert.equal(await page.evaluate(()=>walkStep),i);assert(await page.locator('.walk-screen').isVisible());
    const sizes=await page.locator('.walk-content').evaluate(el=>({scroll:el.scrollHeight,visible:el.clientHeight}));assert(sizes.scroll<=sizes.visible+1,'Page '+(i+1)+' needs internal scrolling at '+viewport.width);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    const box=await page.locator('.walk-shell').boundingBox();assert(box.y>=0&&box.y+box.height<=viewport.height+1);
    assert(await page.getByRole('button',{name:i===9?'Finish walkthrough':'Next page',exact:true}).isVisible());
    if(i<9)await page.getByRole('button',{name:'Next page',exact:true}).click();
   }
   await page.getByRole('button',{name:'Previous page',exact:true}).click();assert.equal(await page.evaluate(()=>walkStep),8);
   await page.getByLabel('Choose walkthrough page').selectOption('2');assert.equal(await page.evaluate(()=>walkStep),2);
   await page.screenshot({path:path.join(out,'compact-walkthrough-'+viewport.width+'.png')});
  }
  await page.setViewportSize({width:393,height:852});await page.evaluate(()=>{setWalkthroughOnLaunch(false);closeWalkthrough()});
  await page.reload();assert(!(await page.locator('.walk-screen').isVisible()));
  await page.evaluate(()=>openWalkthrough());assert(await page.locator('.walk-screen').isVisible());
  await page.getByRole('button',{name:'Do not show again',exact:true}).click();assert.equal(await page.evaluate(()=>state.walkthroughOnLaunch),false);
 });
 await page.evaluate(()=>{state.profile.name='Audit profile';save();go('Today')});
 await check('mandatory daily soreness ratings, persistence and next day',async()=>{assert(await page.locator('#recoveryDialog').isVisible());await page.locator('#checkSleep').fill('5');await page.locator('#checkFatigue').selectOption('high');await page.getByRole('button',{name:'Save & update plan'}).click();assert(await page.locator('#recoveryDialog').isVisible());await page.getByRole('button',{name:'All muscles: no soreness'}).click();await page.getByLabel('Chest soreness',{exact:true}).selectOption('4');await page.getByRole('button',{name:'Save & update plan'}).click();assert(!(await page.locator('#recoveryDialog').isVisible()));assert(await page.evaluate(()=>recoveryCompleted()));assert.equal(await page.evaluate(()=>todayCheck().muscleSoreness.Chest),4);await page.reload();assert(!(await page.locator('#recoveryDialog').isVisible()));await page.getByRole('button',{name:'Edit',exact:true}).click();assert.equal(await page.getByLabel('Chest soreness',{exact:true}).inputValue(),'4');await page.getByRole('button',{name:'All muscles: no soreness'}).click();await page.locator('#checkSleep').fill('8');await page.locator('#checkFatigue').selectOption('normal');await page.getByRole('button',{name:'Save & update plan'}).click();await page.clock.setFixedTime(new Date('2026-12-02T12:00:00Z'));await page.evaluate(()=>go('Today'));assert(await page.locator('#recoveryDialog').isVisible());await page.keyboard.press('Escape');assert(await page.locator('#recoveryDialog').isVisible());await page.evaluate(()=>{startToday()});assert.equal(await page.evaluate(()=>state.draft),null);await page.clock.setFixedTime(new Date('2026-12-01T12:00:00Z'));await page.evaluate(()=>go('Today'));assert(!(await page.locator('#recoveryDialog').isVisible()))});
 await check('all main screens render without horizontal overflow',async()=>{for(const tab of ['Today','Train','Cardio','Progress','Coach','Settings','Library']){await page.evaluate(t=>go(t),tab);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),tab)}await page.evaluate(()=>go('Today'));await page.evaluate(()=>scrollTo(0,0));assert(await page.getByText('Cardio logged on 0 days this week',{exact:true}).isVisible());await page.screenshot({path:path.join(out,'today-iphone15.png'),fullPage:true})});
 await check('report miss and then change availability through rendered controls',async()=>{await page.getByRole('button',{name:'I missed / cannot do a workout'}).click();await page.locator('#missedDate').selectOption('2026-12-01');await page.locator('#missedReason').selectOption('time');await page.locator('#missedFlex').selectOption('fixed');await page.getByRole('button',{name:'Replan my week',exact:true}).click();assert.equal(await page.evaluate(()=>weekSchedule().missed.length),1);const old=await page.evaluate(()=>weekSchedule().entries.length);await page.getByLabel('Availability for the rest of this week').selectOption('flexible');assert((await page.evaluate(()=>weekSchedule().entries.length))>old);await page.getByRole('button',{name:'Four-week calendar',exact:true}).click();assert(await page.getByRole('button',{name:/Wednesday.*2 Dec/}).isVisible());await page.getByRole('button',{name:/Back to Today/}).click();await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:path.join(out,'adjusted-week-iphone15.png'),fullPage:true})});
 await check('future adjusted preview cannot start today',async()=>{await page.evaluate(()=>{go('Train');selectTrainDay(4);start(4)});assert.equal(await page.evaluate(()=>state.draft),null);assert(await page.getByRole('button',{name:'Start session',exact:true}).isDisabled())});
 await check('adjustment survives reload and appears on Coach',async()=>{await page.reload();assert.equal(await page.evaluate(()=>weekSchedule().missed.length),1);await page.evaluate(()=>go('Coach'));assert(await page.getByRole('heading',{name:'Adjusted training week'}).isVisible())});
 await check('old and new backups validate; invalid dates and identity reject',async()=>{assert(await page.evaluate(()=>validBackup(state)));assert(await page.evaluate(()=>{let v=initial();delete v.weekSchedules;return validBackup(v)}));assert(!(await page.evaluate(()=>{let v=initial();v.sessions=[{date:'2026-02-31',day:2,kind:'planned',sets:1,reps:10,volume:20,cardioMinutes:0}];return validBackup(v)})));assert(!(await page.evaluate(()=>{let v=initial();v.sessions=[{date:today(),day:9,kind:'oops',sets:1,reps:10,volume:20,cardioMinutes:0}];return validBackup(v)})))});
 await check('illness report rests and explicit reassessment clears it',async()=>{await page.evaluate(()=>{state=initial();state.profile.name='Audit profile';state.walkthroughOnLaunch=false;state.checkins=[{date:today(),sleep:"8",fatigue:"normal",workload:"normal",soreness:"low",ill:false,detailed:true,level:"normal",muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0])),soreMuscles:[]}];save();go('Today')});await page.getByRole('button',{name:'I missed / cannot do a workout'}).click();await page.locator('#missedReason').selectOption('ill');await page.locator('#missedDate').selectOption('2026-12-01');await page.getByRole('button',{name:'Replan my week',exact:true}).click();assert.equal(await page.evaluate(()=>readiness().level),'rest');assert.equal(await page.evaluate(()=>state.checkins.filter(x=>x.date===today()).length),1);await page.evaluate(()=>setRecovery('good'));assert.equal(await page.evaluate(()=>readiness().level),'normal');assert(await page.evaluate(()=>validBackup(state)))});
 await check('schedule write failure rolls back both schedule and checkins',async()=>{await page.evaluate(()=>{state=initial();state.profile.name='Audit profile';state.walkthroughOnLaunch=false;state.checkins=[{date:today(),sleep:"8",fatigue:"normal",workload:"normal",soreness:"low",ill:false,detailed:true,level:"normal",muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0])),soreMuscles:[]}];save();go('Today');toggleMissedWorkout();document.getElementById('missedDate').value=today();document.getElementById('missedReason').value='tired';const set=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('quota')};reportMissedWorkout();Storage.prototype.setItem=set;storageOK=true});assert.equal(await page.evaluate(()=>state.weekSchedules.length),0);assert.equal(await page.evaluate(()=>state.checkins.length),1)});
 await check('normal session set logging, rest timer, draft refresh and finish',async()=>{await page.evaluate(()=>{startToday();editSet(0,0,'weight','20');editSet(0,0,'reps','15');editSet(0,0,'rir','3');completeSet(0,0,true)});assert(await page.locator('#restOverlay').isVisible());await page.evaluate(()=>closeRest());assert(await page.evaluate(()=>{const live=document.getElementById('liveCoach0'),rest=live.closest('.workout-anchor').firstElementChild;return rest.classList.contains('rest-local')&&!!rest.querySelector('button')&&live.nextElementSibling.tagName==='DETAILS'}));assert(await page.evaluate(()=>state.draft.entries[0].sets[0].done));await page.reload();await page.evaluate(()=>go('Train'));assert(await page.evaluate(()=>state.draft.entries[0].sets[0].done));await page.evaluate(()=>{state.draft.reviewOpen=true;state.draft.cardio.status='skipped';finish(true)});assert.equal(await page.evaluate(()=>state.sessions.length),1);assert.equal(await page.evaluate(()=>state.sessions[0].kind),'planned');assert(await page.evaluate(()=>validBackup(state)))});
 await check('interrupted edits retry without a reload and a stale tab cannot overwrite newer records',async()=>{
  const ctx=await browser.newContext(),editing=await ctx.newPage();
  try{
   await editing.goto(url);
   await editing.evaluate(()=>{state=initial();p().name="Original";state.walkthroughOnLaunch=false;save();go("Settings")});
   await editing.locator('#name').fill("Changed");
   await editing.evaluate(()=>{window.normalWrite=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error("simulated quota")};profileSave()});
   assert(await editing.locator('#saveIssue').isVisible());
   assert.deepEqual(await editing.evaluate(()=>[p().name,JSON.parse(localStorage.getItem(KEY)).profile.name]),["Original","Original"]);
   await editing.evaluate(()=>{Storage.prototype.setItem=window.normalWrite;profileSave()});
   assert.equal(await editing.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).profile.name),"Changed");
   assert(await editing.locator('#saveIssue').isHidden());
   await editing.evaluate(()=>{
    const entry=makeEntry({...E.library.find(x=>x.id==="seated-chest-press"),min:8,max:12,sets:2,rir:3});
    state.draft={date:today(),day:new Date().getDay(),kind:"quick",entries:[entry],replaced:[],cardio:cardioDraft(new Date().getDay(),[entry])};
    save();go("Train");Storage.prototype.setItem=()=>{throw Error("simulated interruption")};
    editSet(0,0,"weight","42.5");Storage.prototype.setItem=window.normalWrite;
   });
   await editing.getByRole("button",{name:"Retry save",exact:true}).click();
   assert.equal(await editing.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).draft.entries[0].sets[0].weight),"42.5");
   const other=await ctx.newPage();await other.goto(url);
   await other.evaluate(()=>{p().name="Other tab";save()});
   assert.equal(await editing.evaluate(()=>save()),false);
   assert.match(await editing.locator('#saveIssueText').innerText(),/Another FORGE window/);
   assert(await editing.locator('#retryLocalSave').isHidden());
   assert.equal(await editing.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).profile.name),"Other tab");
  }finally{await ctx.close()}
 });
 await check('early finish keeps completed exercise evidence, partial session status and recoverable older records',async()=>{
  const ctx=await browser.newContext(),early=await ctx.newPage();
  try{
   await early.goto(url);
   const result=await early.evaluate(()=>{
    state=initial();p().name="Early finish";state.walkthroughOnLaunch=false;
    const entries=["seated-chest-press","seated-cable-row"].map((id,i)=>{
     const entry=makeEntry({...E.library.find(x=>x.id===id),min:8,max:12,sets:3,rir:3});
     entry.sets.forEach((s,j)=>Object.assign(s,{weight:"40",reps:"12",rir:"3",done:i===0||j===0}));return entry;
    });
    state.draft={date:today(),day:new Date().getDay(),kind:"planned",entries,replaced:[],reviewOpen:true,cardio:{...cardioDraft(new Date().getDay(),entries),status:"skipped"}};
    captureResetTemplate();finish(true);
    const saved=JSON.parse(localStorage.getItem(KEY));
    const old=structuredClone(saved);old.history.forEach(h=>{h.complete=false;delete h.sessionComplete});
    reviewLegacyRecords(old);
    const policy=E.periodisation(saved.history,[],ownDay(today(),7),saved.sessions,saved.profile);
    return {records:saved.history.map(h=>[h.sets.length,h.complete,h.sessionComplete]),session:saved.sessions[0].complete,sets:saved.sessions[0].sets,corrected:old.history.map(h=>h.complete),completed:policy.induction.completed,weeks:policy.activeWeeks,valid:validBackup(saved)};
   });
   assert.deepEqual(result,{records:[[3,true,false],[1,false,false]],session:false,sets:4,corrected:[true,false],completed:0,weeks:0,valid:true});
   await early.evaluate(()=>go("Today"));
   const hero=early.locator(".card.hero").first();
   assert.match(await hero.innerText(),/2 exercises · 4 working sets logged/);
   await early.evaluate(()=>{
    state.cardio.push({date:today(),type:"Exercise bike",minutes:22});
    render();
   });
   assert.match(await hero.innerText(),/Exercise bike · 22 min/);
   assert.equal(await hero.locator(".play-button").count(),0);
   const report=await early.evaluate(()=>{
    const preview=calendarPreview(today());
    const nextWeek=ownDay(ownWeek(today()),7);
    const recap=E.coachingReport(p(),state.history,state.sessions,state.checkins,state.cardio,nextWeek,gymId());
    return {sets:preview.entries.map(x=>x.sets),cardio:preview.cardio,weeklySets:recap.sets,weeklyMinutes:recap.cardioMinutes};
   });
   assert.deepEqual(report,{sets:[3,1],cardio:"Exercise bike · 22 min",weeklySets:4,weeklyMinutes:22});
   await early.evaluate(()=>{
    const entry=makeEntry({...E.library.find(x=>x.id==="seated-cable-row"),sets:2,min:8,max:12,rir:3});
    entry.sets.forEach(s=>Object.assign(s,{weight:"40",reps:"12",rir:"3",done:true}));
    state.draft={date:today(),day:new Date().getDay(),kind:"quick",entries:[entry],replaced:[],reviewOpen:true,cardio:{status:"skipped"}};
    captureResetTemplate();finish(true);
   });
   await early.reload();
   await early.evaluate(()=>go("Today"));
   assert.match(await hero.innerText(),/2 exercises · 6 working sets logged/);
   const reopened=await early.evaluate(()=>{
    const day=calendarPreview(today());
    const weekly=E.coachingReport(p(),state.history,state.sessions,state.checkins,state.cardio,ownDay(ownWeek(today()),7),gymId());
    return {lifts:day.entries.map(x=>[x.id,x.sets]),sessions:state.sessions.length,progress:E.recordTotals(state.history).sets,weekly:weekly.sets};
   });
   assert.deepEqual(reopened,{lifts:[["seated-chest-press",3],["seated-cable-row",3]],sessions:2,progress:6,weekly:6});
  }finally{await ctx.close()}
 });
 await check('overnight workout survives the Sunday to Monday rollover and counts in the correct week',async()=>{
  const ctx=await browser.newContext({timezoneId:"Europe/London"}),night=await ctx.newPage();
  try{
  await night.clock.setFixedTime(new Date("2026-12-06T23:50:00Z"));
  await night.goto(url);
  await night.evaluate(()=>{
   state=initial();p().name="Overnight";state.walkthroughOnLaunch=false;
   const entry=makeEntry({...E.library.find(x=>x.id==="seated-cable-row"),sets:2,min:8,max:12,rir:3});
   entry.sets.forEach(s=>Object.assign(s,{weight:"40",reps:"10",rir:"2",done:true}));
   const cardio={plan:{type:"Exercise bike",minutes:30},status:"completed",actual:{type:"Exercise bike",minutes:18,effort:"moderate"}};
   state.draft={date:today(),day:0,kind:"quick",entries:[entry],replaced:[],cardio};
   captureResetTemplate();save();go("Today");
  });
  await night.clock.setFixedTime(new Date("2026-12-07T08:00:00Z"));
  await night.evaluate(()=>window.dispatchEvent(new Event("focus")));
  const hero=night.locator(".card.hero").first();
  assert.match(await hero.innerText(),/Sun 6 Dec/i);
  assert.match(await hero.innerText(),/18 min/);
  assert.doesNotMatch(await hero.innerText(),/30 min/);
  await hero.locator(".play-button").click();
  assert.match(await night.locator("#draftDayNotice").innerText(),/save to 2026-12-06/);
  await night.getByRole("button",{name:"Review logged work",exact:true}).click();
  await night.getByRole("button",{name:/Skip feedback .* save/i}).click();
  await night.reload();
  const totals=await night.evaluate(()=>{
   const recap=E.coachingReport(p(),state.history,state.sessions,state.checkins,state.cardio,today(),gymId());
   const day=calendarPreview("2026-12-06"),week=weeklySummary();
   return [day.entries[0].sets,day.cardio,recap.sets,recap.cardioMinutes,week.strength.size,week.cardioDates.size,state.sessions.at(-1).date];
  });
  assert.deepEqual(totals,[2,"Exercise bike · 18 min",2,18,0,0,"2026-12-06"]);
  }finally{await ctx.close()}
 });
 await check('time-left preview protects logged work, prioritises lifts and preserves cardio records',async()=>{
  const ctx=await browser.newContext(),short=await ctx.newPage();
  try{
   await short.goto(url);
   await short.evaluate(()=>{
    state=initial();p().name="Time check";state.walkthroughOnLaunch=false;
    p().muscles.Back="priority";
    const entries=["seated-chest-press","dumbbell-lateral-raise","seated-cable-row"].map(id=>makeEntry({...E.library.find(x=>x.id===id),sets:3,min:8,max:12,rir:3}));
    Object.assign(entries[0].sets[0],{done:true,weight:"40",reps:"12"});
    state.draft={date:today(),kind:"quick",day:new Date().getDay(),entries,replaced:[],cardio:{plan:{type:"Exercise bike",minutes:30,effort:"moderate",format:"steady"},status:"pending",actual:null}};
    captureResetTemplate();save();go("Train");
   });
   const snapshot=await short.evaluate(()=>JSON.stringify(state.draft));
   await short.getByText("Short on time?",{exact:true}).click();
   const minutes=short.getByLabel("Minutes left"),preview=short.getByRole("button",{name:"Preview shorter workout"}),apply=short.getByRole("button",{name:"Apply to this workout"});
   await minutes.fill("1");await preview.click();assert.equal(await apply.count(),0);
   await minutes.fill("240");await preview.click();assert.match(await short.locator("#timeLeftPreview").innerText(),/already fits/);
   const budget=await short.evaluate(()=>E.sessionDuration(durationEntries([state.draft.entries[0],state.draft.entries[2]]).map(x=>({...x,sets:x.sets.filter(s=>!s.done)}))).strength);
   await minutes.fill(String(budget));await preview.click();
   assert.match(await short.locator("#timeLeftPreview").innerText(),/Dumbbell lateral raise · drop 3 sets/i);
   assert.match(await short.locator("#timeLeftPreview").innerText(),/Seated cable row · keep 3 sets/i);
   assert.equal(await short.evaluate(()=>JSON.stringify(state.draft)),snapshot);
   await apply.click();await short.reload();
   const result=await short.evaluate(()=>[state.draft.entries.map(x=>x.id),state.draft.entries[0].sets[0].reps,state.draft.cardio.status,state.draft.resetTemplate.entries.length,validBackup(state)]);
   assert.deepEqual(result,[["seated-chest-press","seated-cable-row"],"12","skipped",3,true]);
   const checks=await short.evaluate(()=>{
    const d=structuredClone(state.draft);d.entries=[];d.cardio.status="pending";
    const steady=timeLeftProposal(d,12).cardioMinutes;
    d.cardio.plan.intervals={};const intervals=timeLeftProposal(d,12).cardioMinutes;
    d.cardio.status="completed";const finished=timeLeftProposal(d,12).total;
    d.cardio.status="pending";d.cardio.actual={minutes:35};const started=timeLeftProposal(d,12).total;
    return [steady,intervals,finished,started];
   });
   assert.deepEqual(checks,[12,0,0,35]);
   const saved=await short.evaluate(()=>{
    for(const x of state.draft.entries)for(const s of x.sets)Object.assign(s,{weight:"40",reps:"12",rir:"3",done:true});
    state.draft.reviewOpen=true;finish(true);
    return [state.sessions.at(-1).sets,state.sessions.at(-1).complete,state.cardio.length,validBackup(state)];
   });
   assert.deepEqual(saved,[6,false,0,true]);
   await short.reload();
   const historyCheck=await short.evaluate(()=>{
    const date=ownDay(ownWeek(today()),7);
    const report=(sessions)=>E.coachingReport(p(),state.history,sessions,state.checkins,state.cardio,date,gymId());
    const withLimit=report(state.sessions),old=state.sessions.map(({timeLimitMinutes,...s})=>s),withoutLimit=report(old);
    return {limit:state.sessions.at(-1).timeLimitMinutes,label:sessionRows().includes("Shortened with "+state.sessions.at(-1).timeLimitMinutes+" min left"),
     count:withLimit.timeLimitedSessions,legacyCount:withoutLimit.timeLimitedSessions,weekNote:withLimit.notes.includes("You shortened one workout for time this week."),
     hard:withLimit.hardReviews,reduced:withLimit.reducedDays,adjustmentsMatch:JSON.stringify(withLimit.review.adjustments)===JSON.stringify(withoutLimit.review.adjustments)};
   });
   assert.deepEqual(historyCheck,{limit:budget,label:true,count:1,legacyCount:0,weekNote:true,hard:0,reduced:0,adjustmentsMatch:true});


  }finally{await ctx.close()}
 });
 await check('extra sets can be undone and cardio comparisons use the local gym and known settings',async()=>{
  const ctx=await browser.newContext(),audit=await ctx.newPage();audit.on("dialog",d=>d.accept());
  try{
   await audit.goto(url);
   await audit.evaluate(()=>{
    state=initial();p().name="Gym check";state.walkthroughOnLaunch=false;
    state.checkins=[{date:today(),detailed:true,level:"normal",sleep:8,fatigue:"normal",workload:"normal",ill:false,muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))}];
    const entry=makeEntry({...E.library.find(x=>x.id==="seated-cable-row"),sets:2,min:8,max:12,rir:3});
    Object.assign(entry.sets[0],{done:true,weight:"40",reps:"12",rir:"3"});
    state.draft={date:today(),kind:"quick",day:new Date().getDay(),entries:[entry],replaced:[],cardio:cardioDraft(new Date().getDay(),[entry])};
    captureResetTemplate();save();go("Train");
   });
   const before=await audit.evaluate(()=>JSON.stringify(state.draft.entries[0].sets));
   await audit.getByRole("button",{name:"+ Set",exact:true}).click();
   await audit.getByRole("button",{name:"+ Warm-up",exact:true}).click();
   await audit.reload();
   await audit.getByRole("button",{name:/Remove extra warm-up/}).click();
   await audit.getByRole("button",{name:/Remove extra set/}).click();
   await audit.evaluate(()=>removeAddedSet(0,0));
   assert.equal(await audit.evaluate(()=>JSON.stringify(state.draft.entries[0].sets)),before);
   const results=await audit.evaluate(()=>{
    const row={type:"Exercise bike",minutes:30,format:"steady",effort:"moderate",resistance:4};
    const day=n=>ownDay(today(),n);
    state.cardio=[{...row,date:day(-2),speed:20},{...row,date:day(-4),speed:16},{...row,date:day(-1),speed:30,gymId:"away"}];
    const panel=document.createElement("div");panel.innerHTML=cardioInsights();
    const compare=rows=>E.cardioComparison(rows,"Exercise bike");
    const unknown=state.cardio.map(x=>({...x,resistance:""}));
    const unclassified=state.cardio.map(x=>({...x,format:"unclassified"}));
    return [panel.textContent.includes("2 sessions · 60 minutes"),panel.textContent.includes("+25%"),panel.textContent.includes(day(-1)),compare(unknown).previous,compare(unclassified).previous];
   });
   assert.deepEqual(results,[true,true,false,null,null]);
   await audit.evaluate(()=>{state.draft=null;save();go("Cardio")});
   await audit.getByText("Log completed cardio manually",{exact:true}).click();
   await audit.locator("#ct").selectOption("Incline treadmill");
   await audit.locator("#cdate").fill(await audit.evaluate(()=>ownDay(today(),-3)));
   await audit.locator("#cm").fill("25");await audit.locator("#cf").selectOption("steady");
   await audit.getByLabel("Incline (%) (optional)",{exact:true}).fill("0");
   await audit.getByRole("button",{name:"Save completed cardio"}).click();
   await audit.reload();
   assert.equal(await audit.evaluate(()=>state.cardio.find(x=>x.type==="Incline treadmill")?.incline),0);
  }finally{await ctx.close()}
 });
 await check('backup download and restore round trip preserve saved records',async()=>{const snapshot=await page.evaluate(()=>JSON.stringify(state));await page.evaluate(()=>go('Settings'));const downloadPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Export backup',exact:true}).click();const download=await downloadPromise;const location=path.join(out,'synthetic-profile-backup.json');await download.saveAs(location);assert.deepEqual(JSON.parse(fs.readFileSync(location,'utf8')),JSON.parse(snapshot));await page.evaluate(async s=>restore({text:async()=>s}),snapshot);assert.equal(await page.evaluate(()=>state.sessions.length),1)});
 await check('session reset and discard preserve saved history',async()=>{await page.evaluate(()=>{go('Train');document.getElementById('quick').value=E.library.find(x=>E.eligible(p(),x)).id;quickStart()});const before=await page.evaluate(()=>state.history.length);await page.evaluate(()=>resetSession());assert.equal(await page.evaluate(()=>state.history.length),before);await page.evaluate(()=>discard());assert.equal(await page.evaluate(()=>state.draft),null)});
 await check('phone screens fit at narrow width',async()=>{await page.setViewportSize({width:320,height:568});for(const tab of ['Today','Train','Cardio','Progress','Coach','Settings']){await page.evaluate(t=>go(t),tab);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),tab)}await page.setViewportSize({width:393,height:852})});
 await check('update button identifies latest release without changing records',async()=>{await page.evaluate(()=>go('Settings'));const before=await page.evaluate(()=>JSON.stringify(state));await page.getByRole('button',{name:'Check for updates',exact:true}).click();await page.waitForFunction(()=>!updateBusy);assert.match(await page.locator('#notice').innerText(),/and FUEL are up to date/);assert.equal(await page.evaluate(()=>JSON.stringify(state)),before)});
 await check('share uses only public app link',async()=>{await page.evaluate(()=>{window.__shared=null;Object.defineProperty(navigator,'share',{configurable:true,value:async x=>window.__shared=x})});await page.getByRole('button',{name:'Share app',exact:true}).click();assert.deepEqual(await page.evaluate(()=>window.__shared),{title:'FORGE',text:'Independent strength and fitness coach',url:'https://tribalspamdex.github.io/forge/'})});
 await check('full reset confirmation removes test profile and schedules',async()=>{await page.getByText('Full app reset',{exact:true}).click();await page.locator('#resetConfirm').fill('RESET');await page.locator('#fullResetButton').click();assert.equal(await page.evaluate(()=>state.profile.name),'');assert.equal(await page.evaluate(()=>state.history.length),0);assert.equal(await page.evaluate(()=>state.weekSchedules.length),0)});
 await check('custom routine targets persist and custom training does not fulfil coach template',async()=>{await page.evaluate(()=>{state.profile.name='Custom audit';state.walkthroughOnLaunch=false;state.checkins=[{date:today(),sleep:'8',fatigue:'normal',workload:'normal',soreness:'low',ill:false,detailed:true,level:'normal',muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0])),soreMuscles:[]}];selectTrainingMode('own');go('Train');customOpen();customName('Upper body audit');const x=E.library.find(x=>E.eligible(p(),x));customAdd(x.id);customEdit(0,'sets','3');customEdit(0,'weight','20');customCardio('none');customSave();customOpen(state.customRoutines[0].id);customStart();editSet(0,0,'reps','15');editSet(0,0,'rir','3');completeSet(0,0,true);closeRest();state.draft.reviewOpen=true;finish(true);selectTrainingMode('coach')});assert.equal(await page.evaluate(()=>state.sessions[0].kind),'custom');assert(!(await page.evaluate(()=>completedTemplateDays().has(2))));assert(await page.evaluate(()=>validBackup(state)));await page.reload();assert.equal(await page.evaluate(()=>state.customRoutines[0].items[0].weight),20)});
 await check('exercise replacement keeps completed work and pain blocks new sets',async()=>{await page.evaluate(()=>{go('Train');document.getElementById('quick').value=E.library.find(x=>E.eligible(p(),x)).id;quickStart();editSet(0,0,'weight','20');editSet(0,0,'reps','15');editSet(0,0,'rir','3');completeSet(0,0,true);closeRest();Object.assign(state.draft.entries[0],{max:29,volumeTrial:true,frequencyTrial:true});const alternative=candidateList(-1,0)[0];if(!alternative)throw Error('no alternative');chooseAlternative(-1,0,alternative.id)});assert.equal(await page.evaluate(()=>state.draft.replaced[0].sets.length),1);assert(await page.evaluate(()=>{const x=state.draft.entries[0];return x.max===E.repRange(p(),x)[1]&&x.volumeTrial&&x.frequencyTrial&&state.draft.replaced[0].complete===false}));await page.evaluate(()=>{editSet(0,0,'weight','20');editSet(0,0,'reps','15');pain(0,true);completeSet(0,0,true)});assert(!(await page.evaluate(()=>state.draft.entries[0].sets[0].done)));await page.evaluate(()=>discard())});
 await check('gym-specific unavailable equipment stays in its own gym',async()=>{await page.evaluate(()=>{go('Settings');document.getElementById('newGym').value='Audit gym two';createGym();go('Train');document.getElementById('quick').value=E.library.find(x=>E.eligible(p(),x)).id;quickStart();window.__unavailable=state.draft.entries[0].id;notAtGym(-1,0);discard()});assert(await page.evaluate(()=>p().unavailable.includes(window.__unavailable)));await page.evaluate(()=>switchGym('main'));assert(!(await page.evaluate(()=>p().unavailable.includes(window.__unavailable))));assert(await page.evaluate(()=>validBackup(state)))});
 await check('cardio-only completion saves actual duration without strength credit',async()=>{await page.evaluate(()=>{startCardioOnly();document.getElementById('scm').value='30';completeSessionCardio();finish(true)});assert.equal(await page.evaluate(()=>state.cardio.at(-1).minutes),30);assert.equal(await page.evaluate(()=>state.sessions.at(-1).sets),0);assert(await page.evaluate(()=>validBackup(state)))});
 await check('custom planner moves routine and backdated cardio persists',async()=>{await page.evaluate(()=>{state=initial();state.profile.name='Planner audit';state.walkthroughOnLaunch=false;state.checkins=[{date:today(),sleep:"8",fatigue:"normal",workload:"normal",soreness:"low",ill:false,detailed:true,level:"normal",muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0])),soreMuscles:[]}];state.trainingMode='own';const item={id:E.library.find(x=>E.eligible(p(),x)).id,sets:2,min:10,max:12,weight:null,rest:null};state.customRoutines=[{id:'routine-1',name:'Workout A',items:[item],cardio:'none'},{id:'routine-2',name:'Workout B',items:[item],cardio:'none'}];save();go('Train')});await page.evaluate(()=>{ownAssign('2026-12-02','routine-1',true);ownAssign('2026-12-04','routine-2',true);const r=ownWeekRows(ownWeek(today())).find(r=>r.routineId==='routine-1');ownMove(r.id,r.date,'2026-12-01')});await page.getByText('Manage weekly schedule',{exact:true}).click();assert(await page.getByRole('heading',{name:'My weekly planner'}).isVisible());await page.reload();await page.evaluate(()=>go('Train'));assert.equal(await page.evaluate(()=>ownTodaySlot().routineId),'routine-1');assert(await page.evaluate(()=>validBackup(state)));await page.evaluate(()=>go('Cardio'));await page.getByText('Log completed cardio manually',{exact:true}).click();await page.locator('#cdate').fill('2026-11-29');await page.locator('#ct').selectOption('Outdoor running');await page.locator('#cm').fill('30');await page.locator('#cd').fill('5');await page.getByRole('button',{name:'Save completed cardio'}).click();assert.equal(await page.evaluate(()=>state.cardio[0].date),'2026-11-29');await page.reload();assert.equal(await page.evaluate(()=>state.cardio[0].type),'Outdoor running');assert(await page.evaluate(()=>validBackup(state)))});
 await check('last working set prompts feedback, saves coach signals and goes directly to review',async()=>{await page.evaluate(()=>{state=initial();state.profile.name='Feedback audit';state.walkthroughOnLaunch=false;state.checkins=[{date:today(),sleep:"8",fatigue:"normal",workload:"normal",soreness:"low",ill:false,detailed:true,level:"normal",muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0])),soreMuscles:[]}];state.trainingMode='own';const x=E.library.find(x=>E.eligible(p(),x));state.customBuilder={id:'',name:'Feedback test',items:[{id:x.id,sets:2,min:10,max:12,weight:20,rest:90}],cardio:'none'};save();go('Train');customStart();const indexes=state.draft.entries[0].sets.map((s,i)=>s.warm?-1:i).filter(i=>i>=0);for(const j of indexes){editSet(0,j,'weight','20');editSet(0,j,'reps','12');editSet(0,j,'rir','3');completeSet(0,j,true);if(j!==indexes.at(-1))closeRest()}});assert(await page.locator('#exerciseFeedbackDialog').isVisible());assert(!(await page.locator('#restOverlay').isVisible()));await page.reload();assert(await page.locator('#exerciseFeedbackDialog').isVisible());await page.locator('#exerciseFeedbackDialog').getByRole('button',{name:'Too easy',exact:true}).click();await page.locator('#exerciseFeedbackDialog').getByRole('button',{name:'Too short',exact:true}).click();await page.locator('#exerciseFeedbackDialog').getByRole('button',{name:'Strong pump',exact:true}).click();await page.locator('#exerciseFeedbackDialog').getByRole('button',{name:'Mild burn',exact:true}).click();await page.getByRole('button',{name:'Save & continue',exact:true}).click();assert(await page.getByRole('heading',{name:'How did it go?'}).isVisible());await page.getByRole('button',{name:'Good / normal',exact:true}).click();await page.getByRole('button',{name:'Save workout',exact:true}).click();assert.equal(await page.evaluate(()=>state.history[0].feedback),'easy');assert.equal(await page.evaluate(()=>state.history[0].restFeedback),'short');assert.equal(await page.evaluate(()=>state.history[0].pump),'strong');assert.equal(await page.evaluate(()=>state.history[0].burn),'mild');assert.equal(await page.evaluate(()=>state.sessions[0].review.feeling),'okay');assert(await page.evaluate(()=>validBackup(state)))});
 await check('weekly report compares each metric independently through the Coach screen',async()=>{await page.evaluate(()=>{state=initial();state.profile.name='Weekly audit';state.walkthroughOnLaunch=false;const x=E.library[0];state.history=[{id:x.id,date:'2026-11-24',sets:[{done:true,warm:false,weight:20,reps:12,rir:3}]}];state.checkins=[{date:'2026-11-17',level:'normal'}];save();go('Coach')});const card=page.locator('section').filter({has:page.getByRole('heading',{name:'Weekly coaching report',exact:true})});const row=card.locator('.weekly-stat').filter({has:page.getByText('Working sets',{exact:true})});assert.deepEqual(await row.locator('span,small').allTextContents(),['1','—','—']);const cardioRow=card.locator('.weekly-stat').filter({has:page.getByText('Cardio',{exact:true})});assert.deepEqual(await cardioRow.locator('span,small').allTextContents(),['—','—','—']);await card.screenshot({path:path.join(out,'weekly-report-iphone15.png')});await page.reload();await page.evaluate(()=>go('Coach'));assert.equal(await page.evaluate(()=>E.coachingReport(p(),state.history,state.sessions,state.checkins,state.cardio,today()).comparisons.sets),false)});
 await check('session cardio alternatives preserve equipment and rollback failed permanent changes',async()=>{await page.evaluate(()=>{state=initial();state.profile.name='Cardio audit';state.walkthroughOnLaunch=false;state.checkins=[{date:today(),sleep:'8',fatigue:'normal',workload:'normal',soreness:'low',ill:false,detailed:true,level:'normal',muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0])),soreMuscles:[]}];p().cardioEquipment=['Exercise bike','Cross trainer','Rowing'];save();startCardioOnly();window.__equipment=JSON.stringify(p().cardioEquipment);window.__original=state.draft.cardio.plan.type;showCardioAlternatives()});await page.getByRole('button',{name:'⇄ Change cardio exercise',exact:true}).click();assert(await page.locator('#cardioAlternatives').isVisible());await page.locator('#cardioAlternatives button').first().click();assert.notEqual(await page.evaluate(()=>state.draft.cardio.plan.type),await page.evaluate(()=>window.__original));assert.equal(await page.evaluate(()=>JSON.stringify(p().cardioEquipment)),await page.evaluate(()=>window.__equipment));await page.reload();assert.equal(await page.evaluate(()=>JSON.stringify(p().cardioEquipment)),await page.evaluate(()=>JSON.stringify(['Exercise bike','Cross trainer','Rowing'])));const before=await page.evaluate(()=>JSON.stringify(state));await page.evaluate(()=>{const set=Storage.prototype.setItem;try{Storage.prototype.setItem=()=>{throw Error('quota')};cardioNotAtGym()}finally{Storage.prototype.setItem=set;storageOK=true}});assert.equal(await page.evaluate(()=>JSON.stringify(state)),before);await page.evaluate(()=>{document.getElementById('notice').textContent='';document.querySelector('.cardio-switch').open=true;scrollTo(0,0)});await page.screenshot({path:path.join(out,'cardio-alternatives-iphone15.png'),fullPage:true});await page.evaluate(()=>discard())});
 await check('adaptive muscle panel exposes uncertainty without render writes',async()=>{await page.evaluate(()=>{state=initial();state.profile.name='Periodisation audit';state.walkthroughOnLaunch=false;state.checkins=[{date:today(),level:'normal',detailed:true,sleep:8,fatigue:'normal',workload:'normal',ill:false,muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))}];save();go('Coach')});const before=await page.evaluate(()=>JSON.stringify(state));assert(await page.getByRole('heading',{name:'Introduction · one week',exact:true}).isVisible());await page.getByText('Muscle volume & recovery',{exact:true}).click();const details=page.locator('details').filter({has:page.getByText('Muscle volume & recovery',{exact:true})}).first();assert.equal(await details.locator('details.list').count(),11);await details.locator('details.list summary').first().click();assert((await details.innerText()).includes('Unknown'));assert.equal(await page.evaluate(()=>JSON.stringify(state)),before);for(const width of [393,320]){await page.setViewportSize({width,height:width===320?568:852});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.screenshot({path:path.join(out,'periodisation-'+width+'.png'),fullPage:true})}await page.setViewportSize({width:393,height:852});await page.reload();assert.equal(await page.evaluate(()=>JSON.stringify(state)),before)});
 await check('anchor backup rejects corrupt targets and accepts additive legacy data',async()=>{assert(await page.evaluate(()=>{const s=JSON.parse(JSON.stringify(state));s.sessions=[{date:today(),sets:1,reps:12,volume:240,cardioMinutes:0,doseAnchor:E.doseAnchor(p(),today())}];if(!validBackup(s))return false;s.sessions[0].doseAnchor.targets.Chest=-1;if(validBackup(s))return false;delete s.sessions[0].doseAnchor;return validBackup(s)}))});
 await check('Coach starts the build after one week with fewer than six sessions',async()=>{await page.evaluate(()=>{state.history=['2026-11-17','2026-11-19','2026-11-21','2026-11-24','2026-11-26'].map(date=>({id:E.library[0].id,date,complete:true,sets:[{done:true,warm:false,weight:20,reps:12,rir:3}]}));state.sessions=[];save();go('Coach')});assert(await page.getByRole('heading',{name:'Build phase',exact:true}).isVisible());assert.equal(await page.evaluate(()=>block().learning),false);await page.reload();await page.evaluate(()=>go('Coach'));assert.equal(await page.evaluate(()=>block().induction.completed),5)});
 await check('completed introduction starts build and block controls preserve data',async()=>{await page.evaluate(()=>{state.history=['2026-11-17','2026-11-19','2026-11-21','2026-11-24','2026-11-26','2026-11-28'].map(date=>({id:E.library[0].id,date,gymId:'main',complete:true,sets:[{done:true,warm:false,weight:20,reps:12,rir:3}]}));save();go('Coach')});assert(await page.getByRole('heading',{name:'Build phase',exact:true}).isVisible());await page.getByText('Training block settings',{exact:true}).click();await page.getByLabel('Block outline including a lighter week').selectOption('6');assert.equal(await page.evaluate(()=>state.profile.blockLength),6);await page.getByRole('button',{name:'Allow one more build week',exact:true}).click();assert.equal(await page.evaluate(()=>block().length),7);await page.getByText('Training block settings',{exact:true}).click();const before=await page.evaluate(()=>JSON.stringify(state.history));await page.getByRole('button',{name:'Start a lighter phase',exact:true}).click();assert(await page.getByRole('heading',{name:'Planned lighter week',exact:true}).isVisible());assert.equal(await page.evaluate(()=>JSON.stringify(state.history)),before);await page.reload();await page.evaluate(()=>go('Coach'));assert(await page.getByRole('heading',{name:'Planned lighter week',exact:true}).isVisible());assert(await page.evaluate(()=>validBackup(state)));await page.evaluate(()=>{const saved=JSON.stringify(state),old=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('synthetic full storage')};setBlockLength(7);Storage.prototype.setItem=old;if(JSON.stringify(state)!==saved)throw Error('Failed block save changed state')})});
 await check('large-history Coach render remains pure with scoped derived cache',async()=>{const timing=await page.evaluate(()=>{state.history=Array.from({length:10000},(_,i)=>({id:E.library[i%30].id,date:new Date(Date.UTC(2025,0,1+Math.floor(i/30))).toISOString().slice(0,10),gymId:'main',sets:[{done:true,warm:false,weight:20,reps:12,rir:3}]}));save();const before=JSON.stringify(state),times=[];for(let i=0;i<3;i++){const t=performance.now();go('Coach');times.push(performance.now()-t);if(JSON.stringify(state)!==before)throw Error('Render mutated history');if(policyFrame!==null)throw Error('Derived cache escaped render')}return {records:state.history.length,renderMs:times}});fs.writeFileSync(path.join(out,'render-performance.json'),JSON.stringify(timing,null,2));assert(timing.renderMs.every(Number.isFinite))});
 await check('corrupt local records keep original bytes available for recovery export',async()=>{const corrupt=JSON.stringify({schema:1,profile:E.defaults(),history:[null],cardio:[],weigh:[]});await page.evaluate(s=>localStorage.setItem('forge.local.v1',s),corrupt);await page.reload();assert.equal(await page.evaluate(()=>storageOK),false);assert.equal(await page.evaluate(()=>unreadableSnapshot),corrupt);assert.equal(await page.evaluate(()=>localStorage.getItem(KEY)),corrupt);assert(await page.getByRole('heading',{name:'Settings',exact:true}).isVisible());const d=page.waitForEvent('download');await page.getByRole('button',{name:'Export backup',exact:true}).click();const download=await d;const target=path.join(out,'synthetic-recovery-export.json');await download.saveAs(target);assert.equal(fs.readFileSync(target,'utf8'),corrupt)});
 await context.close();
 // Two real worker generations on a synthetic origin, with network failure during installation.
 const swctx=await browser.newContext({viewport:{width:393,height:852},timezoneId:'Europe/London'}),swpage=await swctx.newPage();swpage.on('pageerror',e=>errors.push(e.message));serving=baseline;
 await swpage.goto(url);await swpage.evaluate(()=>{state.profile.name='Upgrade audit';state.walkthroughOnLaunch=false;save()});await swpage.evaluate(async()=>{await navigator.serviceWorker.register('./sw.js');await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Worker installation timeout')),10000))])});await swpage.reload();
 await check('old release works offline before update',async()=>{await swctx.setOffline(true);await swpage.reload();assert.equal(await swpage.evaluate(()=>VERSION),baselineVersion);assert.equal(await swpage.evaluate(()=>state.profile.name),'Upgrade audit');await swctx.setOffline(false)});
 serving=root;brokenAsset=true;
 await check('interrupted update keeps prior installed shell usable',async()=>{await swpage.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update().catch(()=>{});if(r.installing){const w=r.installing;await new Promise(resolve=>{w.addEventListener('statechange',()=>{if(['redundant','activated'].includes(w.state))resolve()})})}});await swctx.setOffline(true);await swpage.reload();assert.equal(await swpage.evaluate(()=>VERSION),baselineVersion);assert.equal(await swpage.evaluate(()=>state.profile.name),'Upgrade audit');await swctx.setOffline(false)});
 brokenAsset=false;
 for(const fault of ['missing','mismatched']){missingStretch=fault==='missing';wrongStretch=fault==='mismatched';await check(fault+' stretching asset cannot replace a working offline release',async()=>{await swpage.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update().catch(()=>{});if(r.installing){const w=r.installing;await new Promise(resolve=>w.addEventListener('statechange',()=>{if(['redundant','activated'].includes(w.state))resolve()}))}});await swctx.setOffline(true);await swpage.reload();assert.equal(await swpage.evaluate(()=>VERSION),baselineVersion);assert.equal(await swpage.evaluate(()=>state.profile.name),'Upgrade audit');await swctx.setOffline(false)})}missingStretch=false;wrongStretch=false;
 await check('real update button upgrades old release and preserves profile',async()=>{await swpage.evaluate(()=>{void updateApp()});await swpage.waitForFunction(expected=>VERSION===expected,E.version,{timeout:20000});assert.equal(await swpage.evaluate(()=>E.version),E.version);assert.equal(await swpage.evaluate(()=>state.profile.name),'Upgrade audit');await swpage.waitForFunction(async expected=>{const r=await navigator.serviceWorker.getRegistration();return r?.active?.state==='activated'&&!r.installing&&!r.waiting&&await caches.has('forge-'+expected)},E.version)});
 await check('new installed release reopens offline with matching engine',async()=>{await swctx.setOffline(true);await swpage.reload();assert.equal(await swpage.evaluate(()=>VERSION),E.version);assert.equal(await swpage.evaluate(()=>E.version),E.version);assert.equal(await swpage.evaluate(()=>state.profile.name),'Upgrade audit');await swpage.evaluate(()=>scrollTo(0,0));await swpage.screenshot({path:path.join(out,'offline-upgraded-iphone15.png'),fullPage:true});await swctx.setOffline(false)});
 await check('the FORGE update installs the real meal planner before its first offline use',async()=>{
  await swctx.setOffline(true);
  await swpage.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());openFuel()});
  const frame=swpage.frameLocator('#fuelFrame');
  await frame.getByRole('button',{name:'Generate weekly plan',exact:true}).click();
  await frame.getByRole('button',{name:'Settings',exact:true}).click();
  assert.equal(await frame.getByRole('button',{name:'Check for updates'}).count(),0);
  const meals=await swpage.evaluate(()=>localStorage.getItem('fuel.state.v1'));
  assert.equal(JSON.parse(meals).week.l.length,3);
  await swpage.getByRole('button',{name:'Back to FORGE',exact:true}).click();
  await swpage.reload();
  assert.equal(await swpage.evaluate(()=>localStorage.getItem('fuel.state.v1')),meals);
  await swctx.setOffline(false);
 });
 await check('step entries save and reopen offline after upgrading',async()=>{
  await swctx.setOffline(true);await swpage.getByRole('button',{name:'Log steps',exact:true}).click();
  await swpage.locator('#dailyStepCount').fill('9500');await swpage.getByRole('button',{name:'Save steps'}).click();
  await swpage.reload();await swpage.getByRole('button',{name:'Log steps',exact:true}).click();assert.equal(await swpage.locator('#dailyStepCount').inputValue(),'9500');
  assert.equal(await swpage.locator('.steps-total').innerText(),'9,500');
  await swpage.getByRole('button',{name:'Train',exact:true}).click();assert(await swpage.locator('#recoveryDialog').isVisible());await swctx.setOffline(false);
 });
 await check('stretch library illustrations and instructions reopen fully offline after upgrading',async()=>{await swctx.setOffline(true);await swpage.reload();await swpage.evaluate(()=>{openStretching();chooseStretchGroup(ForgeStretch.groups.find(g=>g.name==='Chest').id);chooseStretch('chest-seated')});assert.equal(await swpage.evaluate(()=>ForgeStretch.version),E.version);assert(await swpage.getByRole('img',{name:'Position guide: Seated chest opener',exact:true}).isVisible());assert.equal(await swpage.locator('.stretch-steps li').count(),3);assert(await swpage.evaluate(()=>ForgeStretch.groups.every(g=>ForgeStretch.items.filter(x=>x.groups.includes(g.name)).length===10)));await swpage.evaluate(()=>{for(const g of ForgeStretch.groups){chooseStretchGroup(g.id);for(const x of ForgeStretch.items.filter(x=>x.groups.includes(g.name))){chooseStretch(x.id);if(!document.querySelector('.stretch-picture')||document.querySelectorAll('.stretch-steps li').length!==3)throw Error('Offline detail failed '+x.id)}}});await swctx.setOffline(false)});
 await check('both partner profiles survive installed offline reload and switching',async()=>{await swpage.evaluate(()=>{enablePartner();state.partnerData={...initial(),athleteId:newPartnerId(),walkthroughOnLaunch:false};state.partnerData.profile.name='Offline partner';save();go('Settings')});await swctx.setOffline(true);await swpage.reload();assert.equal(await swpage.evaluate(()=>state.partnerData.profile.name),'Offline partner');await swpage.evaluate(()=>{switchAthlete();document.getElementById('recoveryDialog').close();go('Settings')});assert.equal(await swpage.evaluate(()=>state.profile.name),'Offline partner');await swpage.reload();assert.equal(await swpage.evaluate(()=>state.profile.name),'Offline partner');await swpage.evaluate(()=>{switchAthlete();document.getElementById('recoveryDialog').close();go('Settings')});assert.equal(await swpage.evaluate(()=>state.profile.name),'Upgrade audit');assert(await swpage.evaluate(()=>validBackup(state)));await swctx.setOffline(false)});
 candidateVersion='1.99.0';brokenAsset=true;
 await check('current update button waits for complete install and rejects failed upgrade',async()=>{await swpage.evaluate(()=>updateApp());assert.equal(await swpage.evaluate(()=>VERSION),E.version);assert.match(await swpage.locator('#notice').innerText(),/Could not verify/);await swctx.setOffline(true);await swpage.reload();assert.equal(await swpage.evaluate(()=>VERSION),E.version);assert.equal(await swpage.evaluate(()=>E.version),E.version);await swctx.setOffline(false)});
 brokenAsset=false;
 await check('current update button activates a complete matching shell',async()=>{await swpage.evaluate(()=>{void updateApp()});await swpage.waitForFunction(()=>VERSION==='1.99.0');assert.equal(await swpage.evaluate(()=>E.version),'1.99.0');assert.equal(await swpage.evaluate(()=>state.profile.name),'Upgrade audit');await swctx.setOffline(true);await swpage.reload();assert.equal(await swpage.evaluate(()=>VERSION),'1.99.0');assert.equal(await swpage.evaluate(()=>E.version),'1.99.0');await swctx.setOffline(false)});
 await check('worker keeps only current and preceding complete release',async()=>assert.deepEqual((await swpage.evaluate(()=>caches.keys())).filter(k=>k.startsWith('forge-')).sort(),['forge-'+E.version,'forge-1.99.0']));
 candidateVersion=null;
 await swctx.close();assert.deepEqual(errors,[]);results.push('no uncaught browser errors');
}finally{await browser.close();server.close();fs.writeFileSync(path.join(out,'browser-audit-results.json'),JSON.stringify({date:new Date().toISOString(),passed:results.length,results,errors},null,2))}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
