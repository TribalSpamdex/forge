const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const {chromium}=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'playwright'));
const root=path.resolve(__dirname,'..'),server=http.createServer((req,res)=>{try{const file=path.join(root,req.url.split('?')[0]==='/'?'index.html':req.url.split('?')[0]);res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':'text/html');res.end(fs.readFileSync(file))}catch(e){res.statusCode=404;res.end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.FORGE_CHROME,headless:true,args:['--no-sandbox']});try{
 const page=await browser.newPage({viewport:{width:393,height:852}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port);
 await page.clock.setFixedTime(new Date('2026-12-05T12:00:00Z'));
 await page.evaluate(()=>{state=initial();p().name='Ahead setup';p().days=[1,3,5];state.walkthroughOnLaunch=false;state.history=[{id:E.library[0].id,date:'2026-11-30',complete:true,sets:[{done:true,warm:false,weight:20,reps:12,rir:3}]}];save();go('Train')});
 assert(await page.locator('#programmeDialog').isVisible());assert.equal(await page.locator('#recoveryDialog[open]').count(),0);assert.equal(await page.evaluate(()=>block().induction.remaining),2);
 await page.getByRole('button',{name:'Save programme',exact:true}).click();assert.equal(await page.evaluate(()=>p().programmeReviewCycle),'2026-12-07');await page.evaluate(()=>{saveCheckin({sleep:8,fatigue:'normal',workload:'normal',soreness:'low',ill:false,detailed:true,muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))});document.getElementById('recoveryDialog').close()});assert.equal(await page.locator('.calendar-grid button').count(),0);await page.getByRole('button',{name:'Four-week calendar',exact:true}).click();assert.equal(await page.locator('.calendar-grid button').count(),28);
 const before=await page.evaluate(()=>JSON.stringify(state));await page.getByRole('button',{name:/Monday.*7 Dec/}).click();assert.equal(await page.evaluate(()=>calendarDate),'2026-12-07');assert.equal(await page.evaluate(()=>state.draft),null);assert.equal(await page.evaluate(()=>JSON.stringify(state)),before);assert.equal(await page.locator('.forge-week').count(),0);
 const preview=page.locator('.calendar-preview');
 const muscles=await page.evaluate(()=>calendarPreview(calendarDate).entries.map(x=>x.muscle));
 assert(muscles.includes('Chest'));
 assert.deepEqual(await preview.locator('.exercise-muscle').allTextContents(),muscles);
 await page.getByRole('button',{name:'Back to Train'}).click();assert(await page.getByRole('button',{name:'Set up next programme'}).isVisible());await page.evaluate(()=>go('Today'));await page.getByRole('button',{name:'Four-week calendar',exact:true}).click();
 assert.deepEqual(await preview.locator('.exercise-muscle').allTextContents(),muscles);
 await page.evaluate(()=>go('Train'));await page.getByRole('button',{name:'Four-week calendar',exact:true}).click();
 const fixture=await page.evaluate(()=>{
  const date=calendarDate,index=calendarPreview(date).entries.findIndex((_,i)=>candidateList(date,i).length);
  const original=calendarPreview(date).entries[index],choice=candidateList(date,index)[0];
  return {index,original:original.id,choice:choice.id,name:choice.name};
 });
 await preview.getByRole('button',{name:'⇄ Alternative',exact:true}).nth(fixture.index).click();
 await preview.locator('.altchoice').getByText(fixture.name,{exact:true}).click();
 assert(await preview.getByText(fixture.name,{exact:true}).isVisible());
 assert.equal(await page.evaluate(()=>state.calendarSwaps.length),1);
 assert(await page.evaluate(({choice})=>!calendarPreview('2026-12-14').entries.some(x=>x.baseId!==x.id&&x.id===choice),fixture));
 await page.reload();
 await page.evaluate(()=>{go('Train');document.getElementById('recoveryDialog').close();calendarSelect('2026-12-07');document.getElementById('recoveryDialog').close()});
 assert(await preview.getByText(fixture.name,{exact:true}).isVisible());
 const unavailable=await page.evaluate(()=>calendarPreview(calendarDate).entries.at(-1).id);
 await preview.getByRole('button',{name:'⊘ Not at my gym',exact:true}).last().click();
 assert(await page.evaluate(id=>p().unavailable.includes(id)&&!calendarPreview(calendarDate).entries.some(x=>x.id===id),unavailable));
 for(const width of [320,393]){await page.setViewportSize({width,height:852});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
 await page.clock.setFixedTime(new Date('2026-12-07T12:00:00Z'));await page.evaluate(()=>{state.checkins=[{date:today(),sleep:8,fatigue:'normal',workload:'normal',soreness:'low',ill:false,level:'normal',detailed:true,muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))}];save();go('Train');selectTrainDay(1)});assert.equal(await page.locator('#programmeDialog[open]').count(),0);assert.equal(await page.evaluate(()=>programmeSetupDue()),false);
 const planned=await page.evaluate(()=>currentPlan(1).map(x=>({name:x.name,muscle:x.muscle})));
 for(const {name,muscle} of planned){
  const row=page.locator('.list').filter({has:page.getByRole('button',{name:'Alternative exercise for '+name,exact:true})});
  assert.equal(await row.locator('.exercise-muscle').innerText(),muscle);
 }
 await page.evaluate(()=>startToday());assert(await page.evaluate(id=>state.draft?.entries.some(x=>x.id===id),fixture.choice));
 assert.deepEqual(await page.locator('.workout-anchor .exercise-muscle').allTextContents(),await page.evaluate(()=>state.draft.entries.map(x=>x.muscle)));
 console.log('PASS primary-muscle labels in Today, Train and the active workout');
 assert(await page.evaluate(()=>{
  const retired=E.library.filter(E.retiredExercise);
  if(retired.length<10||retired.some(x=>E.eligible(p(),x)||E.alternatives(p(),x).some(E.retiredExercise)))return false;
  state.history.push({id:'dumbbell-floor-press',date:'2026-12-04',complete:true,sets:[{done:true,warm:false,weight:20,reps:12,rir:3}]});
  return validBackup(state)&&calendarPreview('2026-12-04').entries[0]?.name==='Dumbbell floor press';
 }));await page.getByRole('button',{name:'Four-week calendar',exact:true}).click();assert.equal(await page.locator('.calendar-grid button').count(),28);
 await page.getByRole('button',{name:'Back to workout'}).click();
 await page.evaluate(()=>{state.draft.entries[0].sets.forEach(s=>s.done=true);focusMode=false;render()});
 await page.getByRole('button',{name:'Focus mode',exact:true}).click();
 assert.equal(await page.evaluate(()=>focusIndex),1);
 const originalDraft=await page.evaluate(()=>JSON.stringify(state.draft));
 await page.clock.setFixedTime(new Date('2026-12-08T12:00:00Z'));
 await page.evaluate(()=>{openCalendar();calendarSelect(today())});
 assert.equal(await page.locator('.calendar-preview .alternative').count(),0);
 assert(await page.evaluate(()=>calendarPreview(today()).entries!==state.draft.entries));
 await page.getByRole('button',{name:/Monday.*7 Dec/}).click();
 assert(await page.getByText('Unfinished workout',{exact:true}).isVisible());
 assert.equal(await page.locator('.calendar-preview .not-at-gym').count(),0);
 assert.equal(await page.evaluate(()=>JSON.stringify(state.draft)),originalDraft);
 assert.deepEqual(errors,[]);console.log('PASS Saturday setup for Monday without recovery prerequisite; Train calendar/date previews preserve state; 320/393 widths; date-specific swaps persist and carry into Monday; gym exclusions; retired lifts retained in history; active-draft calendar');
 }finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
