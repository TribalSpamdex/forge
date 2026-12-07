const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const {chromium}=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'playwright'));
const root=path.resolve(__dirname,'..'),server=http.createServer((req,res)=>{try{const file=path.join(root,req.url.split('?')[0]==='/'?'index.html':req.url.split('?')[0]);res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':'text/html');res.end(fs.readFileSync(file))}catch(e){res.statusCode=404;res.end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.FORGE_CHROME,headless:true,args:['--no-sandbox']});try{
 const page=await browser.newPage({viewport:{width:393,height:852}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.clock.setFixedTime(new Date('2026-12-07T12:00:00Z'));await page.goto('http://127.0.0.1:'+server.address().port);
 await page.evaluate(()=>{state=initial();p().name='Calendar audit';state.walkthroughOnLaunch=false;state.checkins=[{date:today(),sleep:8,fatigue:'normal',workload:'normal',soreness:'low',ill:false,level:'normal',detailed:true,muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))}];save();go('Today')});
 assert.equal(await page.locator('.week-strip .week-day').count(),7);assert.equal(await page.locator('.calendar-preview').count(),0);await page.locator('.week-day').nth(2).click();assert(await page.evaluate(()=>calendarDate===weekDates()[2]));assert.equal(await page.locator('.calendar-grid button').count(),28);const before=await page.evaluate(()=>JSON.stringify(state));const dates=await page.evaluate(()=>calendarDates());assert.equal(new Set(dates).size,28);
 for(const date of dates){await page.locator('.calendar-grid button').nth(dates.indexOf(date)).click();assert.equal(await page.evaluate(()=>calendarDate),date);assert.equal(await page.locator('.calendar-grid button[aria-pressed="true"]').count(),1);assert(await page.locator('.calendar-preview h3').isVisible());assert.equal(await page.evaluate(()=>JSON.stringify(state)),before)}
 for(const width of [320,393]){await page.setViewportSize({width,height:852});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert((await page.locator('.calendar-grid').boundingBox()).height<270)}
 await page.getByRole('button',{name:'Back to today',exact:true}).click();assert(await page.evaluate(()=>calendarDate===today()));
 const outcome=await page.evaluate(()=>{const date=calendarDates().find(d=>d>today()&&calendarScheduled(d));const a=calendarPreview(date);state.checkins[0].muscleSoreness=Object.fromEntries(E.muscles.map(m=>[m,9]));const b=calendarPreview(date);if(!b.entries.some((_,i)=>candidateList(date,i).length))throw Error("Future alternatives wrongly blocked by today’s soreness");return {before:a.entries.length,future:b.entries.length,today:calendarPreview(today()).entries.length}});assert(outcome.before>0);assert(outcome.future>0,'Future work stays provisional until that day’s recovery check');assert.equal(outcome.today,0,'Today must respect actual severe soreness');
 assert(await page.evaluate(()=>{const date=calendarDates().at(-1);state.trainingMode='own';state.customRoutines=[{id:'routine-123',name:'Calendar routine',items:[{id:E.library[0].id,sets:2,min:10,max:15,weight:null,rest:null}],cardio:'auto'}];state.ownWeeks=[{week:ownWeek(date),entries:[{id:date+':routine-123',date,routineId:'routine-123'}]}];return calendarPreview(date).entries[0]?.name===E.library[0].name}));
 const custom=await page.evaluate(()=>{
  state.checkins[0].muscleSoreness=Object.fromEntries(E.muscles.map(m=>[m,0]));
  const date=calendarDates().at(-1),original=state.customRoutines[0].items[0].id;
  calendarSelect(date);
  const choice=candidateList(date,0)[0];
  return {date,original,choice:choice.id,name:choice.name};
 });
 const preview=page.locator('.calendar-preview');
 await preview.getByRole('button',{name:'⇄ Alternative',exact:true}).click();
 await preview.locator('.altchoice').getByText(custom.name,{exact:true}).click();
 assert(await preview.getByText(custom.name,{exact:true}).isVisible());
 assert(await page.evaluate(({date,original,choice})=>{
  const routine=state.customRoutines[0];
  customOpen(routine.id,date);
  return state.customBuilder.items[0].id===choice&&routine.items[0].id===original&&validBackup(state);
 },custom));
 const legacy=await page.evaluate(date=>{
  const routine=state.customRoutines[0],id='neutral-grip-dumbbell-floor-press';
  routine.items=[{id,sets:4,min:8,max:12,weight:35,rest:150}];
  const preview=calendarPreview(date).entries[0];
  customOpen(routine.id,date);
  const item=state.customBuilder.items[0];
  return !!preview&&preview.id!==id&&E.eligible(p(),preview)&&preview.savedSets===4&&preview.sets===2&&item.sets===4&&item.id===preview.id&&item.weight===null&&routine.items[0].id===id&&validBackup(state);
 },custom.date);
 assert(legacy);
 await page.clock.setFixedTime(new Date('2026-12-28T12:00:00Z'));assert(await page.evaluate(()=>calendarDates().includes('2027-01-01')&&new Set(calendarDates()).size===28));
 assert.deepEqual(errors,[]);console.log('PASS 28 clickable dated previews; read-only navigation; 320/393px compact layout; live recovery refresh; dated custom swap opens in builder while saved routine stays intact; legacy floor press replaced without transferring its load');
 }finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
