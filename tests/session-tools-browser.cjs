const assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const {webkit,chromium}=require(process.env.FORGE_PLAYWRIGHT||"playwright");
const root=path.resolve(__dirname,".."),safari=process.env.FORGE_BROWSER==="webkit";
const server=http.createServer((req,res)=>{
 const file=path.join(root,new URL(req.url,"http://localhost").pathname.slice(1)||"index.html");
 try{res.setHeader("Content-Type",file.endsWith(".js")?"application/javascript":"text/html");res.end(fs.readFileSync(file))}
 catch{res.writeHead(404);res.end()}
});
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const browser=safari?await webkit.launch():await chromium.launch({executablePath:process.env.FORGE_CHROME,args:["--no-sandbox"]});
 try{
  const ctx=await browser.newContext({viewport:{width:393,height:852},timezoneId:"Europe/London",isMobile:true,serviceWorkers:"block"}),page=await ctx.newPage(),errors=[];
  page.on("dialog",d=>d.accept());page.on("pageerror",e=>errors.push(e.message));page.setDefaultTimeout(8000);
  const clock=time=>page.clock.setFixedTime(new Date("2026-12-07T"+time+":00Z"));
  await clock("12:00");await page.goto("http://127.0.0.1:"+server.address().port);
  const byButton=name=>page.getByRole("button",{name,exact:true});
  await page.evaluate(()=>{
   state=initial();state.walkthroughOnLaunch=false;p().name="Test";p().minutes=70;p().days=[1,3,5];
   state.checkins=[{date:today(),detailed:true,level:"normal",sleep:8,fatigue:"normal",workload:"normal",ill:false,muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))}];
   state.gyms={main:gymSnapshot(),"gym-2":{...gymSnapshot(),name:"Away gym"}};
   const id="assisted-pull-up",set=(kg,reps,warm=false)=>({weight:kg,reps,done:true,warm});
   const r={id,date:ownDay(today(),-1),gymId:"main",sets:[set(10,20,true),set(25,12),set(20,8)]};
   state.history=[r,{...r,gymId:"gym-2",sets:[set(10,16)]}];
   state.sessions=[{date:r.date,gymId:"main",kind:"custom",sets:2,reps:20,volume:0,cardioMinutes:31,cardioType:"Exercise bike",exerciseIds:[id],day:0,name:"Sunday upper"}];
   state.cardio=[{date:r.date,type:"Exercise bike",gymId:"main",minutes:31,effort:"moderate",format:"steady",prescribedMinutes:30},{date:r.date,gymId:"outdoor",type:"Outdoor running",minutes:20,manual:true,effort:"easy"}];
   save();go("Progress");chooseCalendarDate(r.date);
  });
  await page.getByText("Lift goals · Main gym",{exact:true}).click();
  await page.getByLabel("Find an exercise").fill("assisted pull-up");await page.locator("#goalExercise").selectOption("assisted-pull-up");
  await page.getByLabel("Maximum assistance (kg)").fill("20");await page.getByLabel("Target reps").fill("10");await byButton("Save lift goal").click();
  assert.match(await page.locator("#liftGoals").innerText(),/In progress/);assert.match(await page.locator("#liftGoals").innerText(),/20 kg assistance × 8/);
  await byButton("Edit goal").click();await page.getByLabel("Target reps").fill("8");await byButton("Save lift goal").click();assert.match(await page.locator("#liftGoals").innerText(),/Reached/);
  const snapshot=await page.evaluate(()=>JSON.stringify(state.history));
  await byButton("Edit cardio log").first().click();await page.getByRole("dialog",{name:"Edit cardio log"}).getByLabel("Minutes",{exact:true}).fill("34");
  await byButton("Save cardio changes").click();
  assert.deepEqual(await page.evaluate(()=>[state.cardio[0].minutes,state.sessions[0].cardioMinutes,state.cardio[0].prescribedMinutes,journalGroups(state.cardio[0].date)[0].session,validBackup(state)]),[34,34,30,0,true]);
  assert.equal(await page.evaluate(()=>JSON.stringify(state.history)),snapshot);
  await byButton("Save session 1 as routine").click();await page.getByLabel("Routine name").fill("Sunday repeat");await byButton("Save to My Workouts").click();
  assert.deepEqual(await page.evaluate(()=>[state.customRoutines[0].name,state.customRoutines[0].items[0],state.customRoutines[0].cardio,state.sessions.length,state.ownTemplate.length]),
   ["Sunday repeat",{id:"assisted-pull-up",sets:2,min:8,max:12,weight:null,rest:null},"auto",1,0]);
  await byButton("Edit cardio log").last().click();await page.getByRole("dialog",{name:"Edit cardio log"}).getByLabel("Activity date").fill("2026-12-05");await byButton("Save cardio changes").click();
  await byButton("Edit cardio log").click();await byButton("Remove cardio entry").click();
  assert.deepEqual(await page.evaluate(()=>[state.cardio.length,state.cardio[0].minutes,state.sessions.length]),[1,34,1]);
  await page.evaluate(()=>{go("Train")});
  await page.getByText("Weekly muscle balance",{exact:true}).click();await byButton("Next week").click();
  assert(await page.evaluate(()=>weekMuscleBalance("2026-12-14").some(r=>r.planned>0&&r.completed===0)));
  await page.evaluate(()=>{
   const id="assisted-pull-up",x=E.library.find(v=>v.id===id);
   const entry=makeEntry({...x,min:8,max:12,sets:3});state.draft={kind:"custom",date:today(),day:1,entries:[entry],replaced:[],cardio:{plan:{type:null,minutes:0,effort:"easy"},status:"pending"}};
   captureResetTemplate();save();go("Train");
  });
  assert.match(await page.locator("#app").innerText(),/Personal goal · 20 kg assistance × 8/);
  assert.deepEqual(await page.evaluate(()=>{
   const original=safeLive;let calls=0;safeLive=(...args)=>{calls++;return original(...args)};
   try{for(let i=0;i<16;i++)showTimer();return [calls,document.querySelector("#restLabel0").textContent.endsWith("sec recommended")]}
   finally{safeLive=original}
  }),[0,true]);
  const logSet=i=>page.evaluate(i=>{editSet(0,i,"weight","20");editSet(0,i,"reps","10");completeSet(0,i,true);stopRest()},i);
  await clock("12:05");await logSet(0);await clock("12:10");await byButton("Pause weights clock").click();
  await page.reload();await page.evaluate(()=>go("Train"));assert(await byButton("Resume weights clock").isVisible());
  await page.evaluate(()=>completeSet(0,1,true));assert.equal(await page.evaluate(()=>state.draft.entries[0].sets[1].done),false);
  await clock("12:30");await byButton("Resume weights clock").click();await clock("12:40");await logSet(1);
  assert.deepEqual(await page.evaluate(()=>[measuredWeightsMinutes(state.draft),state.draft.weightsPauseTotal]),[20,1200000]);
  await clock("12:42");await byButton("Pause weights clock").click();await clock("12:52");await byButton("Resume weights clock").click();
  assert.equal(await page.evaluate(()=>measuredWeightsMinutes(state.draft)),20);
  await byButton("Finish workout").click();assert.equal(await page.locator("#weightsActual").inputValue(),"20");await byButton("Save workout").click();
  await page.reload();assert(await page.evaluate(()=>validBackup(state)&&state.liftGoals.length===1&&state.customRoutines.length===1&&state.sessions.at(-1).actualWeightsMinutes===20));
  await page.evaluate(()=>{go("Progress");chooseCalendarDate("2026-12-06")});await byButton("Edit cardio log").click();await byButton("Remove cardio entry").click();
  assert(await page.evaluate(()=>state.sessions[0].sets===2&&state.sessions[0].cardioMinutes===0&&state.history.length===3&&validBackup(state)));
  await page.evaluate(()=>{
   const templ=coachSchedule(today()).entries.find(x=>x.date===today());
   state.sessions.push({kind:"planned",date:today(),day:templ.day,sets:1,reps:10,volume:100,cardioMinutes:0,plannedMuscleSets:{Chest:4},gymId:"main"});
   p().days=[1];save();go("Train");
  });
  assert.equal(await page.evaluate(()=>weekMuscleBalance(ownWeek(today())).find(r=>r.muscle==="Chest").planned),4);
  await page.evaluate(()=>{
   const date="2026-12-06",summary={date,gymId:"main",kind:"custom",day:0,sets:0,reps:0,volume:0,cardioMinutes:25,cardioType:"Exercise bike"};
   state.sessions.push({...summary,name:"First ride"},{...summary,name:"Second ride"});
   const ride={date,gymId:"main",type:"Exercise bike",minutes:25,effort:"easy",format:"steady"};
   state.cardio=[{...ride},{...ride}];save();go("Progress");chooseCalendarDate(date);
  });
  await byButton("Edit cardio log").last().click();
  let dialog=page.getByRole("dialog",{name:"Edit cardio log"});await dialog.getByLabel("Minutes",{exact:true}).fill("28");
  await byButton("Save cardio changes").click();assert(await dialog.isVisible());assert(await page.evaluate(()=>state.cardio.every(x=>x.minutes===25)));
  const second=await dialog.getByLabel("Original session").locator("option").filter({hasText:"Second ride"}).getAttribute("value");await dialog.getByLabel("Original session").selectOption(second);
  await byButton("Save cardio changes").click();
  assert.deepEqual(await page.evaluate(()=>state.sessions.slice(-2).map(s=>s.cardioMinutes)),[25,28]);
  await byButton("Edit cardio log").last().click();await byButton("Remove cardio entry").click();assert(await page.evaluate(()=>state.cardio.length===1&&state.sessions.at(-1).name==="First ride"&&validBackup(state)));
  assert.deepEqual(errors,[]);console.log("PASS gym-scoped load and rep goals, assistance and warm-ups, linked and manual cardio corrections, reusable session, persistent clock pauses, historical corrections and Coach week targets ("+(safari?"WebKit":"Chromium")+")");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
