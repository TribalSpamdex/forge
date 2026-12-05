const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict');
const {chromium}=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'playwright'));
const root=path.resolve(__dirname,'..'),server=http.createServer((req,res)=>{try{const file=path.join(root,req.url.split('?')[0]==='/'?'index.html':req.url.split('?')[0]);res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':'text/html');res.end(fs.readFileSync(file))}catch(e){res.statusCode=404;res.end()}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.FORGE_CHROME,headless:true,args:['--no-sandbox']});try{
 const page=await browser.newPage({viewport:{width:393,height:852}}),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:'+server.address().port);
 await page.clock.setFixedTime(new Date('2026-12-07T12:00:00Z'));
 await page.evaluate(()=>{state=initial();p().name='70 minute five-day audit';p().minutes=70;p().days=[1,2,3,4,5];p().goal='muscle';p().experience='experienced';for(const m of ['Quadriceps','Hamstrings','Glutes','Calves'])p().muscles[m]='exclude';state.walkthroughOnLaunch=false;state.checkins=[{date:today(),sleep:8,fatigue:'normal',workload:'normal',soreness:'low',ill:false,level:'normal',detailed:true,muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))}];save();go('Train')});
 assert(await page.evaluate(()=>{const plans=p().days.map(d=>currentPlan(d));return plans.every(xs=>xs.length>=4&&xs.every(x=>x.sets===3&&!x.support)&&!(xs.some(x=>x.muscle==="Chest")&&xs.some(x=>x.muscle==="Back")))&&plans.flat().filter(x=>x.muscle==="Chest"||x.muscle==="Back").reduce((n,x)=>n+x.sets,0)===30&&plans.flat().filter(x=>x.muscle==="Forearms").reduce((n,x)=>n+x.sets,0)===3}));await page.evaluate(()=>startToday());assert(await page.evaluate(()=>state.draft.entries.length>=5&&state.draft.entries.reduce((n,x)=>n+x.sets.filter(s=>!s.warm).length,0)>=15));assert(await page.evaluate(()=>p().minutes===70&&draftDuration().cardio===30&&draftDuration().total===draftDuration().strength+30));assert(await page.evaluate(()=>validBackup(state)));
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
 assert.deepEqual(errors,[]);console.log('PASS actual 70-minute five-day upper-body plans keep push and pull separate and deliver 15 sets each for chest and back and one wrist slot; cardio additive; phone widths; reload, stable exercise choice and backup');
 }finally{await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
