const assert=require("node:assert/strict"),fs=require("node:fs"),http=require("node:http"),path=require("node:path");
const {chromium,webkit}=require(process.env.FORGE_PLAYWRIGHT||"playwright");
const root=path.resolve(__dirname,".."),useWebKit=process.env.FORGE_BROWSER==="webkit";
const server=http.createServer((req,res)=>{
 const file=path.join(root,new URL(req.url,"http://localhost").pathname.slice(1)||"index.html");
 try{res.setHeader("Content-Type",file.endsWith(".js")?"application/javascript":"text/html");res.end(fs.readFileSync(file))}
 catch{res.writeHead(404);res.end()}
});
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const browser=useWebKit?await webkit.launch():await chromium.launch({executablePath:process.env.FORGE_CHROME,args:["--no-sandbox"]});
 try{
  const ctx=await browser.newContext({viewport:{width:393,height:852},isMobile:true,serviceWorkers:"block",timezoneId:"Europe/London"});
  const page=await ctx.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("dialog",d=>d.accept());
  await page.clock.setFixedTime(new Date("2026-12-07T12:00:00Z"));await page.goto("http://127.0.0.1:"+server.address().port);
  await page.evaluate(()=>{
   state=initial();state.walkthroughOnLaunch=false;p().name="Test";p().minutes=70;p().days=[1,3,5];p().cardioMode="custom";p().customCardio=[{type:"Exercise bike",minutes:37}];
   state.checkins=[{date:today(),detailed:true,level:"normal",sleep:8,fatigue:"normal",workload:"normal",ill:false,muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))}];save();go("Train");openCalendar();calendarSelect("2026-12-11");
  });
  await page.getByText("Weights time · 70 min",{exact:true}).click();
  await page.getByLabel("Every Fri (minutes)").fill("45");await page.getByRole("button",{name:"Save weekday",exact:true}).click();
  assert.deepEqual(await page.evaluate(()=>[weightsBudget("2026-12-11"),weightsBudget("2026-12-18"),weightsBudget("2026-12-09"),calendarPreview("2026-12-11").cardio.minutes]),[45,45,70,37]);
  await page.evaluate(()=>calendarSelect("2026-12-09"));await page.getByText("Weights time · 70 min",{exact:true}).click();
  await page.getByLabel("This date only (minutes)").fill("30");await page.getByRole("button",{name:"Save date",exact:true}).click();
  const time=await page.evaluate(()=>["2026-12-09","2026-12-11","2026-12-16"].map(d=>E.sessionDuration(calendarPreview(d).entries).strength));
  assert(time[0]>0&&time[0]<=30&&time[1]>0&&time[1]<=45&&time[2]>45,JSON.stringify(time));
  await page.getByText("Plan time away",{exact:true}).click();await page.locator("#awayFrom").fill("2026-12-11");await page.locator("#awayTo").fill("2026-12-11");
  await page.locator("#awayMove").selectOption("move");await page.getByRole("button",{name:"Preview time away"}).click();
  assert.match(await page.locator("#awayPreview").innerText(),/Sat 12|Sat, 12/);
  assert.equal(await page.evaluate(()=>state.timeAway),undefined);
  await page.getByRole("button",{name:"Save time away"}).click();
  assert.deepEqual(await page.evaluate(()=>[calendarScheduled("2026-12-11"),calendarScheduled("2026-12-12"),calendarPreview("2026-12-11").label]),[false,true,"Planned time away"]);
  const own=await page.evaluate(()=>{
   state.trainingMode="own";
   const ids=["seated-chest-press","seated-row-machine","rope-pushdown"];
   state.customRoutines=[{id:"routine-1",name:"Upper",cardio:"auto",items:ids.map(id=>({id,sets:4,min:8,max:12,weight:null,rest:120}))}];
   state.ownTemplate=[{day:0,routineId:"routine-1"},{day:2,routineId:"routine-1"},{day:4,routineId:"routine-1"}];
   const items=calendarOwnEntries("2026-12-09");save();go("Train");
   return {valid:validBackup(state),size:E.sessionDuration(items.filter(x=>!x.held)).strength,original:ownRoutine("routine-1").items.map(x=>x.sets),moved:ownWeekRows(ownWeek(today())).at(-1).date};
  });
  assert(own.valid&&own.size>0&&own.size<=30);assert.deepEqual(own.original,[4,4,4]);assert.equal(own.moved,"2026-12-12");
  await page.getByText("Weekly muscle balance",{exact:true}).click();await page.getByRole("button",{name:"Next week",exact:true}).click();
  assert.match(await page.locator("details").filter({has:page.getByText("Weekly muscle balance",{exact:true})}).innerText(),/Chest\s+12\s+0\s+12/);
  await page.evaluate(()=>{
   const date="2026-12-07",id="seated-chest-press",set=(w,warm=false)=>({weight:w,reps:10,rir:2,done:true,warm});
   const saveRow=(id,sets)=>({date,gymId:"main",id,sets,complete:true,sessionComplete:true});
   const records=[saveRow(id,[set(10,true),set(40)]),saveRow("rope-pushdown",[set(10)])];state.history=records;
   state.sessions=records.map((r,i)=>({date,gymId:"main",kind:i?"quick":"custom",day:1,exerciseIds:[r.id],...E.recordTotals([r]),cardioMinutes:i?0:37,complete:true,...(i?{}:{ownSlotId:"2026-12-07:routine-1",routineId:"routine-1",plannedMuscleSets:{Chest:4,Back:4,Triceps:4},plannedWorkingSets:1})}));
   state.cardio=[{date,gymId:"main",type:"Exercise bike",minutes:37}];save();go("Progress");chooseCalendarDate(date);
  });
  await page.getByRole("button",{name:/Edit Weights workout.*\(1\)/}).click();
  await page.getByRole("spinbutton",{name:"Weight kg set 2",exact:true}).fill("50");
  await page.getByRole("spinbutton",{name:"Reps set 2",exact:true}).fill("12");
  await page.getByRole("button",{name:"Save weights log",exact:true}).click();
  const corrected=await page.evaluate(()=>({totals:state.sessions.map(s=>s.volume),cardio:state.cardio[0].minutes,load:E.target(E.library.find(x=>x.id==="seated-chest-press"),gymHistory(),"good").weight,valid:validBackup(state),balance:weekMuscleBalance(ownWeek(today())).find(r=>r.muscle==="Chest")}));
  assert.deepEqual(corrected.totals,[600,100]);assert.equal(corrected.cardio,37);assert.equal(corrected.balance.completed,1);assert(corrected.balance.remaining===corrected.balance.planned-1&&corrected.valid&&corrected.load>=50,JSON.stringify(corrected));
  await page.getByRole("button",{name:"Log a weights workout"}).click();
  await page.getByLabel("Workout date",{exact:true}).fill("2026-12-04");await page.locator("#journalExercise").selectOption("rope-pushdown");await page.getByRole("button",{name:"Add exercise",exact:true}).click();
  await page.getByRole("spinbutton",{name:"Weight kg set 1"}).fill("30");await page.getByRole("spinbutton",{name:"Reps set 1"}).fill("12");
  await page.getByRole("button",{name:"Add set",exact:true}).click();await page.getByRole("button",{name:"Save weights log",exact:true}).click();
  await page.reload();
  assert.deepEqual(await page.evaluate(()=>[state.history[0].date,state.sessions[0].sets,state.sessions[0].volume,state.sessions.length,state.history.length,state.timeAway.length,p().weekdayMinutes[5],validBackup(state)]),["2026-12-04",2,720,3,3,1,45,true]);
  await page.clock.setFixedTime(new Date("2026-12-09T12:00:00Z"));await page.evaluate(()=>{
   state.checkins.push({...state.checkins[0],date:today()});save();go("Train");
   ownStartSlot(ownTodaySlot().id,today());customStart();
  });
  const started=await page.evaluate(()=>({sets:state.draft?.entries.map(x=>x.sets.length),target:state.draft?.weightsBudgetMinutes,estimate:draftDuration().strength,cardio:state.draft?.cardio.plan.minutes}));
  assert(started.target===30&&started.estimate<=30&&started.cardio===37,JSON.stringify(started));
  await page.evaluate(()=>{state.draft=null;state.trainingMode="coach";save();go("Train");start(new Date().getDay())});
  assert(await page.evaluate(()=>state.draft?.weightsBudgetMinutes===30&&draftDuration().strength<=30&&state.draft.cardio.plan.minutes===37));
  // A whole week away holds its sessions without generating missed or completed records.
  await page.evaluate(()=>{
   state.draft=null;state.trainingMode="own";save();go("Train");
  });
  const programme=page.locator("#programmeDialog[open]");
  if(await programme.count())await programme.locator('button[onclick="saveProgrammeSetup()"]').click();
  await page.getByText("Plan time away",{exact:true}).click();await page.locator("#awayFrom").fill("2026-12-14");await page.locator("#awayTo").fill("2026-12-20");
  await page.getByRole("button",{name:"Preview time away"}).click();
  assert.match(await page.locator("#awayPreview").innerText(),/First workout back.*Mon.*21/s);
  await page.getByRole("button",{name:"Save time away"}).click();
  await page.reload();
  assert(await page.evaluate(()=>ownWeekRows("2026-12-14").length===0&&ownWeekRows("2026-12-21").length===3&&state.sessions.length===3&&state.checkins.length===2&&validBackup(state)));
  await page.evaluate(()=>{go("Train");removeTimeAway("2026-12-14")});
  assert(await page.evaluate(()=>ownWeekRows("2026-12-14").length===3&&state.timeAway.length===1));
  assert.deepEqual(errors,[]);console.log("PASS calendar budgets and both workout starts, fixed cardio, absence preview and move, next week's muscle sets, old-session correction, Coach load, backdated entry and backup round trip ("+(useWebKit?"WebKit":"Chromium")+")");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
