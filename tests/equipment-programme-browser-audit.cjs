const assert=require("node:assert/strict"),fs=require("node:fs"),http=require("node:http"),path=require("node:path");
const {chromium,webkit}=require(process.env.FORGE_PLAYWRIGHT||(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES?path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,"playwright"):"playwright"));
const root=path.resolve(__dirname,"..");
const useWebKit=process.env.FORGE_BROWSER==="webkit";
let disconnected=false;
const server=http.createServer((req,res)=>{
 if(disconnected){req.socket.destroy();return}
 const pathname=new URL(req.url,"http://localhost").pathname;
 if(pathname==="/FUEL/"){res.setHeader("Content-Type","text/html");return res.end('<h1>Fuel</h1><nav id="nav"><button>Recipes</button></nav>')}
 const file=path.join(root,pathname==="/"?"/index.html":pathname);
 try{res.setHeader("Content-Type",file.endsWith(".js")?"application/javascript":file.endsWith(".mp4")?"video/mp4":"text/html");res.end(fs.readFileSync(file))}catch{res.statusCode=404;res.end()}
});
(async()=>{
 await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const browser=useWebKit?await webkit.launch({headless:true}):await chromium.launch({executablePath:process.env.FORGE_CHROME,headless:true,args:["--no-sandbox"]});
 try{
  const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true});
  const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("dialog",d=>d.accept());
  const origin="http://127.0.0.1:"+server.address().port;
  await page.clock.setFixedTime(new Date("2026-12-07T12:00:00Z"));await page.goto(origin);
  await page.evaluate(()=>{
   state=initial();p().name="Equipment audit";p().minutes=70;p().days=[1,2,4,5];state.walkthroughOnLaunch=false;
   state.checkins=[{date:today(),detailed:true,sleep:8,fatigue:"normal",workload:"normal",ill:false,level:"normal",muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))}];
   save();go("Library");
  });
  await page.getByText("Create a custom exercise",{exact:true}).click();await page.locator("#liftName").fill("Chest press by the window");
  await page.locator("#liftBase").selectOption("seated-chest-press");await page.getByRole("button",{name:"Save exercise",exact:true}).click();
  const id=await page.evaluate(()=>state.customLifts[0].id);assert(await page.evaluate(()=>validBackup(state)));
  await page.reload();assert(await page.evaluate(id=>E.library.some(x=>x.id===id),id));
  await page.evaluate(()=>go("Settings"));await page.getByText("Available weights at Main gym",{exact:true}).click();
  const machine=page.locator("details").filter({has:page.locator("summary",{hasText:/^Machine$/})}).last();
  await machine.locator("summary").click();await machine.locator("input").fill("20,22,26");await machine.getByRole("button",{name:"Save weight list"}).click();
  assert.deepEqual(await page.evaluate(()=>gymInventory()["equipment:Machine"]),[20,22,26]);
  await page.evaluate(()=>go("Train"));
  const template=page.getByText("Ready-made programmes",{exact:true});await template.click();
  const panel=template.locator("..");
  for(let i=0;i<7;i++){await panel.locator("select").selectOption(String(i));assert(await panel.getByRole("button",{name:"Use this programme"}).isEnabled())}
  await panel.locator("select").selectOption("4");await panel.getByRole("button",{name:"Use this programme"}).click();
  assert(await page.evaluate(()=>state.ownTemplate.length===4&&state.customRoutines.length===4&&validBackup(state)));
  await page.evaluate(()=>{selectTrainingMode("coach");go("Train");selectTrainDay(1)});
  const base=await page.evaluate(()=>currentPlan()[0].id);
  await page.getByRole("button",{name:/Alternative exercise for/}).first().click();
  const chooser=page.locator(".altpanel").filter({has:page.locator("select.swap-duration")}).last();
  await chooser.locator("select").selectOption("block");
  const choiceName=await page.evaluate(()=>{const slot=swapSlot(1,currentPlan()[0]);return candidateList(1,0).find(x=>!reservedInOtherSlot(slot,x.id)).name});
  await chooser.locator(".altchoice").getByText(choiceName,{exact:true}).click();
  const kept=await page.evaluate(()=>state.blockSwaps[0].to);
  assert.equal(await page.evaluate(()=>currentPlan()[0].id),kept);await page.reload();
  assert(await page.evaluate(([base,kept])=>{
   const slot=state.blockSwaps[0];const works=recurringChoice(ownDay(today(),7),"coach",slot.day,base)===kept;
   const prior=policyFrame;policyFrame={learning:false,number:99,cycleStart:"2027-03-01"};const ended=recurringChoice("2027-03-02","coach",slot.day,base)===undefined;policyFrame=prior;
   return works&&ended;
  },[base,kept]));
  for(const mode of ["coach","custom","on-day"]){
   await page.evaluate(m=>{p().cardioMode=m;p().customCardio=[{type:"Exercise bike",minutes:30}];state.checkins[0].ill=true;state.checkins[0].level="rest";save();go("Train")},mode);
   await page.getByText("Quick workout",{exact:true}).click();await page.locator("#quick").selectOption(id);await page.getByRole("button",{name:"Start exercise"}).click();
   assert.equal(await page.evaluate(()=>state.draft),null);
  }
  await page.evaluate(()=>{p().cardioMode="coach";state.checkins[0].ill=false;state.checkins[0].level="normal";save();go("Train")});
  await page.getByText("Quick workout",{exact:true}).click();await page.locator("#quick").selectOption(id);await page.getByRole("button",{name:"Start exercise"}).click();
  const weight=page.getByRole("spinbutton",{name:"weight set 1",exact:true}).first();await weight.fill("22");
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).draft.entries[0].sets[0].weight),"22");
  await page.getByRole("spinbutton",{name:"reps set 1",exact:true}).first().fill("12");
  if(!useWebKit){
   const session=await context.newCDPSession(page);
   await session.send("Page.setWebLifecycleState",{state:"frozen"});
   await session.send("Page.setWebLifecycleState",{state:"active"});
  }
  await page.evaluate(()=>openFuel());await page.locator("#fuelDialog form button").click();await page.reload();
  assert.equal(await page.evaluate(()=>state.draft.entries[0].sets[0].reps),"12");
  await page.evaluate(()=>{discard();go("Library")});
  await page.evaluate(async()=>{await navigator.serviceWorker.register("./sw.js");await navigator.serviceWorker.ready});
  await page.reload();await page.evaluate(()=>go("Library"));
  await page.getByText("Technique videos · 25",{exact:true}).click();
  await page.getByRole("button",{name:"Save videos offline"}).click();await page.getByRole("button",{name:"Videos saved offline"}).waitFor();
  // Removing the origin tests the service worker even on WebKit, where Playwright's
  // offline switch can reject a request before the worker receives it.
  disconnected=true;server.closeAllConnections();
  if(!useWebKit)await context.setOffline(true);
  if(!useWebKit&&await page.evaluate(()=>!!document.createElement("video").canPlayType("video/mp4"))){
   await page.getByText("Technique videos · 25",{exact:true}).locator("..").locator("select").selectOption("leg-press");
   await page.locator("#demonstrationPlayer video").evaluate(v=>v.play());
   await page.waitForFunction(()=>document.querySelector("#demonstrationPlayer video")?.currentTime>.25);
  }
  assert.deepEqual(await page.evaluate(async()=>{const r=await fetch("assets/technique/leg-press.mp4",{headers:{Range:"bytes=0-255"}});return [r.status,(await r.arrayBuffer()).byteLength]}),[206,256]);
  await page.reload();assert(await page.evaluate(()=>validBackup(state)&&state.customLifts.length===1&&state.customRoutines.length===4&&state.blockSwaps.length===1));
  disconnected=false;
  if(!useWebKit)await context.setOffline(false);
  assert(await page.evaluate(id=>{
   p().cardioMode="coach";go("Settings");enablePartner();document.getElementById("partnerName").value="Partner audit";addPartner();
   const second=state.partnerData;second.partnerNeedsSetup=false;second.checkins=JSON.parse(JSON.stringify(state.checkins));second.profile.equipment=[...E.equipment];
   state.sessions.push({date:today(),sets:1,reps:10,volume:220,cardioMinutes:0,kind:"quick",day:1,exerciseIds:[id]});save();switchAthlete();
   if(state.customLifts?.length||state.weightInventory)return false;
   startPartnerWorkout();
   const valid=state.draft?.entries[0]?.id===id&&state.draft.entries[0].sets[0].weight===""&&validBackup(state)&&state.partnerData.weightInventory.main["equipment:Machine"].length===3;
   return valid&&validBackup(JSON.parse(JSON.stringify(state)));
  },id));
  assert(await page.evaluate(()=>{resetSession();return state.draft.partnerSession===true&&Array.isArray(state.draft.partnerSkipped)}));
  const firstId="seated-chest-press",secondId="seated-cable-row",lastId="dumbbell-lateral-raise";
  await page.evaluate(ids=>{
   const check={...state.checkins[0]};state=initial();state.walkthroughOnLaunch=false;
   state.profile.name="Two gyms";state.profile.minutes=70;state.checkins=[check];state.trainingMode="own";
   const setup=gymSnapshot();state.gyms={main:{...setup,name:"Home gym"},"gym-2":{...setup,name:"Away gym"}};
   const sets=(weight,reps)=>reps.map(n=>({weight,reps:n,rir:2,done:true,warm:false}));
   state.history=[
    {id:ids[0],date:"2026-12-05",sets:sets(90,[5]),gymId:"gym-2"},
    {id:ids[0],date:"2026-12-02",sets:sets(40,[12,10,9])},
    {id:ids[0],date:"2026-11-30",sets:sets(32,[8]),gymId:"main"}
   ];
   const routine={id:"routine-121",name:"Gym floor",cardio:"none",items:ids.map(id=>({id,sets:3,min:null,max:null,weight:null,rest:null}))};
   state.customRoutines=[routine];state.customBuilder=structuredClone(routine);save();go("Train");
  },[firstId,secondId,lastId]);
  const review=page.locator("#programmeDialog[open]");
  if(await review.count())await review.getByRole("button",{name:"Later",exact:true}).click();
  await page.getByRole("button",{name:"Start workout",exact:true}).click();
  const former=page.locator("#workoutExercise0");
  await former.getByText("Last here · 40 kg · 12 / 10 / 9 reps",{exact:true}).click();
  assert.match(await former.innerText(),/Reps in reserve by set · 2 \/ 2 \/ 2/);
  await page.getByRole("button",{name:"Focus mode",exact:true}).click();
  await page.evaluate(()=>{const s=state.draft.entries[0].sets[0];Object.assign(s,{weight:"40",reps:"12",rir:"2",done:true});save();render()});
  const jump=page.getByRole("combobox",{name:"Jump to exercise or cardio"});
  const beforeJump=await page.evaluate(()=>JSON.stringify(state.draft));
  assert.match(await jump.locator("option").first().innerText(),/1\/3 sets/);
  await jump.selectOption("2");
  assert.equal(await page.locator(".workout-anchor h2").first().innerText(),"Dumbbell lateral raise");
  await jump.selectOption("3");assert(await page.locator("#workoutCardioAnchor").isVisible());
  await jump.selectOption("0");
  assert.equal(await page.evaluate(()=>JSON.stringify(state.draft)),beforeJump);
  await page.getByText("Machine settings & notes",{exact:true}).click();
  const note=page.getByLabel("Seat height, handle position, technique notes");
  await note.fill("Seat 4, handle B");
  await page.reload();
  await page.getByRole("button",{name:"Focus mode",exact:true}).click();
  await page.getByText("Machine settings & notes",{exact:true}).click();
  assert.equal(await note.inputValue(),"Seat 4, handle B");
  await page.getByRole("button",{name:"Do Seated chest press later",exact:true}).click();
  assert.equal(await page.locator(".workout-anchor h2").first().innerText(),"Seated cable row");
  await page.reload();
  const draft=await page.evaluate(()=>state.draft);
  assert.deepEqual(draft.entries.map(x=>x.id),[secondId,lastId,firstId]);
  assert.equal(draft.entries[2].sets[0].done,true);
  assert.deepEqual(draft.resetTemplate.entries.map(x=>x.id),[firstId,secondId,lastId]);
  assert(await page.evaluate(()=>{
   const original=localStorage.getItem(KEY),before=JSON.stringify(state.draft);
   localStorage.setItem(KEY,original+" ");deferExercise(0);resetSession();
   const intact=before===JSON.stringify(state.draft)&&localStorage.getItem(KEY)===original+" ";
   localStorage.setItem(KEY,original);return intact;
  }));
  await page.evaluate(()=>go("Progress"));
  const records=page.locator("#exerciseStatsRows");
  await records.locator("summary").first().click();
  assert.match(await records.innerText(),/40 kg × 12/);assert.doesNotMatch(await records.innerText(),/90 kg/);
  await page.getByLabel("Gym for exercise records").selectOption("gym-2");
  await records.locator("summary").first().click();
  assert.match(await records.innerText(),/90 kg × 5/);assert.doesNotMatch(await records.innerText(),/40 kg/);
  assert.equal(await page.evaluate(()=>gymId()),"main");
  await page.evaluate(()=>{go("Train");resetSession()});
  assert.deepEqual(await page.evaluate(()=>[state.draft.routineId,...state.draft.entries.map(x=>x.id)]),["routine-121",firstId,secondId,lastId]);
  await page.evaluate(()=>{for(const x of state.draft.entries)Object.assign(x.sets[0],{weight:"40",reps:"12",rir:"2",done:true});save()});
  await page.clock.setFixedTime(new Date("2026-12-08T12:00:00Z"));
  await page.evaluate(()=>window.dispatchEvent(new Event("focus")));
  assert.match(await page.locator("#draftDayNotice").innerText(),/save to 2026-12-07/);
  await page.getByRole("button",{name:"Review logged work",exact:true}).click();
  assert.match(await page.locator("#app").innerText(),/Session review · 2026-12-07/i);
  await page.getByRole("button",{name:/Skip feedback .* save/i}).click();
  assert(await page.evaluate(()=>state.draft===null&&state.sessions.at(-1).date==="2026-12-07"&&recoveryDue()));
  assert.deepEqual(await page.evaluate(()=>state.sessions.at(-1).exerciseIds),[firstId,secondId,lastId]);
  const targets=await page.evaluate(id=>{
   const base=E.library.find(x=>x.id===id),lift={...base,sets:2,min:8,max:12,rir:2};
   state.checkins=[{...state.checkins[0],date:today()}];
   state.history=["2026-11-24","2026-12-02","2026-12-05"].map(date=>({id,date,complete:true,sets:[1,2].map(()=>({done:true,warm:false,weight:40,reps:12,rir:3}))}));
   state.sessions=[];state.weightInventory={main:{["lift:"+id]:[40]}};
   const run=manual=>{
    const entry=makeEntry({...lift,manualTargets:manual});
    state.draft={date:today(),day:2,kind:"custom",entries:[entry],replaced:[],cardio:cardioDraft(2,[entry])};
    captureResetTemplate();if(manual)delete state.draft.resetTemplate.entries[0].manualTargets;
    save();resetSession();const next=state.draft.entries[0];
    return [entry.max,next.max,next.manualTargets,loadControl(next,0).includes("13 controlled reps"),validBackup(state)];
   };
   return [run(false),run(true)];
  },firstId);
  assert.deepEqual(targets,[[13,13,false,true,true],[12,12,true,false,true]]);
  const autoDose=await page.evaluate(()=>{
   state=initial();state.trainingMode="own";p().name="Dose check";p().experience="experienced";p().minutes=90;
   state.checkins=[{date:today(),detailed:true,sleep:8,fatigue:"normal",workload:"normal",ill:false,level:"normal",muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))}];
   const item={id:"seated-chest-press",sets:3,min:8,max:12,weight:40,rest:null};
   const b={id:"routine-246",name:"Push",items:[item],cardio:"none"};state.customRoutines=[b];state.customBuilder=b;
   state.ownTemplate=[{day:1,routineId:b.id},{day:4,routineId:b.id}];
   const base=E.doseAnchor(coachingProfile(),today()).targets.Chest;
   const policy={...block(),learning:false,first:ownDay(today(),-40),phase:"build",ledger:[{changes:{Chest:1},reasons:{Chest:"Good recovery."}}],groups:{Chest:{target:base+1}}};
   policyFrame=policy;
   const entries=coachedRoutineEntries(b);
   const raised=entries[0].sets.length,why=entries[0].routineSetReason;
   customStart();const started=state.draft.entries[0].sets.length;
   for(const set of state.draft.entries[0].sets)Object.assign(set,{weight:"40",reps:"12",rir:"3",done:true});
   state.draft.reviewOpen=true;finish(true);
   policyFrame=policy;
   const repeated=coachedRoutineEntries(b)[0].sets.length;
   state.history=[];policy.groups.Chest.target=base-1;policy.ledger=[{changes:{Chest:-1},reasons:{Chest:"Repeated soreness."}}];
   const reduced=coachedRoutineEntries(b)[0];policyFrame=null;
   return [base,raised,why,started,repeated,reduced.sets.length,reduced.routineSetReason,item.sets];
  });
  assert.deepEqual(autoDose,[6,4,"Coach changed Seated chest press from 3 to 4 sets. Good recovery.",4,3,2,"Coach changed Seated chest press from 3 to 2 sets. Repeated soreness.",3]);
  await page.evaluate(()=>{state=initial();p().name="Split test";saveCheckin({sleep:8,fatigue:"normal",workload:"normal",soreness:"low",ill:false,detailed:true,muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))});p().days=[1,2,3,4,5];state.walkthroughOnLaunch=false;save();go("Train");document.querySelectorAll("dialog[open]").forEach(d=>d.close())});
  await page.getByLabel("Coach training split").selectOption("ppl");
  assert.deepEqual(await page.evaluate(()=>E.coachSplit(p())),["Push","Pull","Lower","Push","Pull"]);
  await page.reload();await page.evaluate(()=>{go("Train");document.querySelectorAll("dialog[open]").forEach(d=>d.close())});
  assert.equal(await page.getByLabel("Coach training split").inputValue(),"ppl");
  await page.getByLabel("Coach training split").selectOption("full");
  assert(await page.evaluate(()=>E.weeklyPlan(p()).every(row=>["push","pull","lower"].every(k=>row.items.some(x=>x.pattern===k)))));
  await page.getByRole("button",{name:"My workouts",exact:true}).click();
  await page.getByRole("button",{name:"+ Create workout"}).click();
  await page.getByPlaceholder("e.g. Upper body").fill("Calendar workout");
  await page.getByRole("button",{name:"+ Add",exact:true}).first().click();
  assert(await page.locator(".hero .exercise-muscle").isVisible());
  await page.getByRole("button",{name:"Four-week calendar"}).click();
  await page.getByRole("button",{name:/Back to Train/}).click();
  assert.equal(await page.getByPlaceholder("e.g. Upper body").inputValue(),"Calendar workout");
  await page.getByRole("button",{name:"Save to My workouts"}).click();
  const cells=page.locator(".calendar-grid button");assert.equal(await cells.count(),28);
  await cells.nth(10).click();
  await page.locator(".calendar-preview summary").filter({hasText:"Assign workout"}).click();
  await page.locator("#calendarRoutine").selectOption({label:"Calendar workout"});
  await page.getByRole("button",{name:"Save assignment",exact:true}).click();
  await cells.nth(17).click();
  assert(await page.locator(".calendar-preview").getByRole("heading",{name:"Calendar workout"}).isVisible());
  assert.equal(await page.locator(".calendar-preview .exercise-muscle").count(),1);
  console.log("PASS coach split selection and persistence, custom creation, calendar round trip and recurring assignments");
  const minutes=await page.evaluate(()=>{
   state=initial();p().name="Duration check";p().minutes=70;p().days=[1,2,3,4,5];p().splitPreference="ppl";
   const week=E.weeklyPlan(p()).map(r=>E.sessionDuration(r.items).strength);
   const named=programmeTemplates.map(t=>templateSessions(t).map(items=>E.sessionDuration(items).strength));
   const base=templateSessions(programmeTemplates[6]);applyProgramme(6);
   const saved=state.ownTemplate.map(slot=>ownRoutine(slot.routineId));
   const same=saved.every((r,i)=>r.items.every((item,j)=>item.sets===base[i][j].sets));
   return {week,named,same};
  });
  assert(minutes.week.every(m=>m>=63&&m<=70));
  assert(minutes.named.flat().every(m=>m>0&&m<=70));assert(minutes.same);
  console.log("PASS starting weights minutes",JSON.stringify(minutes));
  await page.clock.setFixedTime(new Date("2026-12-07T12:00:00Z"));
  const planTimes=await page.evaluate(()=>{
   state=initial();p().name="Weights timing";p().minutes=70;p().days=[1,2,3,4,5];
   for(const m of ["Quadriceps","Hamstrings","Glutes","Calves"])p().muscles[m]="exclude";
   state.walkthroughOnLaunch=false;
   saveCheckin({sleep:8,detailed:true,fatigue:"normal",workload:"normal",ill:false,muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))});
   go("Train");const week=p().days.map(day=>estimateDuration(currentPlan(day),null).strength);
   start(1);const starts=draftDuration().strength;discard();return {week,starts};
  });
  assert(planTimes.week.every(t=>t>=65&&t<=70));assert.equal(planTimes.starts,planTimes.week[0]);
  const migration=await page.evaluate(()=>{
   const template=programmeTemplates[3],before=templateSessions(template,true);
   const originals=before.map((items,i)=>({id:"routine-"+(810+i),name:template.name+" · "+(i+1),items:programmeItems(items),cardio:"auto"}));
   originals[1].items[0].weight=17;
   const manual=JSON.stringify(originals[1]);
   state.customRoutines=originals;const ids=originals.map(r=>r.id);upgradeSavedProgrammes();
   const active=availableTemplate(template),target=templateSessions(active).map(programmeItems);
   return {saved:JSON.stringify(state.customRoutines[0].items)===JSON.stringify(target[0]),matched:ids.every((id,i)=>state.customRoutines[i].id===id),
    manual:JSON.stringify(state.customRoutines[1])===manual,fallback:active.name};
  });
  assert.deepEqual(migration,{saved:true,matched:true,manual:true,fallback:"Upper push / pull · four days"});
  const routine=await page.evaluate(()=>{
   p().muscles.Quadriceps="develop";selectTrainingMode("own");
   const id="routine-128",items=["seated-chest-press","leg-press"].map(id=>({id,sets:null,min:null,max:null,weight:null,rest:null}));
   state.customRoutines=[{id,name:"Push and legs",cardio:"none",items}];
   state.ownTemplate=[{day:0,routineId:id},{day:1,routineId:id}];save();go("Today");
   return JSON.stringify(state.customRoutines);
  });
  assert.match(await page.locator(".hero").innerText(),/No cardio scheduled/);
  await page.evaluate(()=>{go("Train");calendarSelect("2026-12-08")});
  const preview=page.locator(".calendar-preview");
  assert.match(await preview.innerText(),/Seated chest press.*4 sets.*8–12 reps/s);
  await page.evaluate(()=>{
   state.checkins[0].muscleSoreness.Chest=8;save();go("Train");customOpen("routine-128");
  });
  await page.getByRole("button",{name:"Start workout",exact:true}).click();
  assert.deepEqual(await page.evaluate(()=>state.draft.entries.map(x=>x.id)),["leg-press"]);
  const started=await page.evaluate(()=>state.draft.weightsStartedAt);assert(started>0);
  await page.clock.setFixedTime(new Date(started+49*60000));
  await page.evaluate(()=>{
   const x=state.draft.entries[0];
   for(const [i,set] of x.sets.entries()){
    Object.assign(set,{weight:"40",reps:"10",rir:"3"});completeSet(0,i,true);
   }
   if(document.getElementById("exerciseFeedbackDialog").open)submitExerciseFeedback(true);
   if(!state.draft.reviewOpen)beginReview();
  });
  const actual=page.getByLabel(/Actual weights time/);
  assert.equal(await actual.inputValue(),"49");
  await actual.fill("45");await actual.blur();
  await page.getByRole("button",{name:"Too long",exact:true}).click();
  await page.getByRole("button",{name:"Save workout",exact:true}).click();
  await page.reload();
  assert(await page.evaluate(saved=>{
   const s=state.sessions.at(-1);return validBackup(state)&&s.actualWeightsMinutes===45&&s.plannedWeightsMinutes>0&&
    s.review.timeFit==="long"&&s.routineId==="routine-128"&&s.cardioMinutes===0&&JSON.stringify(state.customRoutines)===saved;
  },routine));
  assert.match(await page.evaluate(()=>sessionRows()),/Weights 45 min/);
  await page.clock.setFixedTime(new Date("2026-12-14T12:00:00Z"));
  assert(await page.evaluate(()=>{
   state.checkins=[{...state.checkins[0],date:today(),muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))}];
   save();go("Train");customOpen("routine-128");
   const next=coachedRoutineEntries(state.customBuilder);
   return next.some(x=>x?.timeSetChange===-1&&x.timeSetReason.includes("previous weights time"));
  }));
  console.log("PASS five-day weights estimates "+planTimes.week.join(", ")+", active timer prescription, future routine sets and reps, suppressed cardio, partial workout and editable weights clock");
  await page.clock.setFixedTime(new Date("2026-12-07T12:00:00Z"));
  const installWeekFixture=()=>{
   window.weekFixture=()=>{
    state=initial();p().name="Weekly workflows";p().minutes=70;p().days=[1,2,3,4,5];
    for(const m of ["Quadriceps","Hamstrings","Glutes","Calves"])p().muscles[m]="exclude";
    state.walkthroughOnLaunch=false;state.trainingMode="own";
    state.checkins=[{date:today(),detailed:true,sleep:8,fatigue:"normal",workload:"normal",ill:false,level:"normal",muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))}];
    state.customRoutines=["seated-chest-press","seated-row-machine","rope-pushdown"].map((id,i)=>({
     id:"routine-"+(900+i),name:["Chest","Back","Arms"][i],cardio:"none",items:[{id,sets:3,min:8,max:12,weight:null,rest:90}]
    }));
    state.ownTemplate=state.customRoutines.map((r,i)=>({day:2*i,routineId:r.id}));
    calendarOpen=false;save();go("Train");document.querySelectorAll("dialog[open]").forEach(d=>d.close());
   };
  };
  await page.addInitScript(installWeekFixture);await page.evaluate(installWeekFixture);
  await page.evaluate(()=>{weekFixture();selectTrainingMode("coach")});
  const mirrored=await page.evaluate(()=>{
   const rows=currentPlan(1),weights=estimateDuration(rows,null).strength;
   state.customRoutines=[{id:"routine-999",name:"Same Monday",cardio:"none",items:programmeItems(rows)}];
   selectTrainingMode("own");customOpen("routine-999");customStart();
   return {weights,actual:draftDuration().strength,coach:rows.map(x=>x.sets),custom:state.draft.entries.map(x=>x.sets.length)};
  });
  assert(mirrored.weights>=65);assert.equal(mirrored.actual,mirrored.weights);assert.deepEqual(mirrored.custom,mirrored.coach);
  const preset=await page.evaluate(()=>{
   weekFixture();go("Train");previewProgramme("5");
   const preview=document.querySelector("#programmePreview p").textContent;
   applyProgramme(5);const slot=ownTodaySlot();ownStartSlot(slot.id,slot.date);
   const builder=estimateDuration(coachedRoutineEntries(state.customBuilder),null).strength;
   customStart();return {preview,builder,actual:draftDuration().strength};
  });
  assert(preset.preview.includes(preset.actual+" min weights"));assert.equal(preset.builder,preset.actual);
  const switched=await page.evaluate(()=>{
   weekFixture();applyProgramme(0);ownEnsure(ownWeek(today())); // Previously opened weeks from older releases.
   const slot=ownTodaySlot();ownStartSlot(slot.id,slot.date);customClose();
   ownAssign("2026-12-10","routine-902",false);ownAssign("2026-12-18","",false);
   const later="2026-12-24";calendarSelect(later);const chosen=candidateList(later,0)[0];chooseAlternative(later,0,chosen.id);
   applyProgramme(1);
   const dates=ownWeekRows(ownWeek(today())).map(r=>[r.date,ownRoutine(r.routineId).name]);
   return {dates,next:ownWeekRows("2026-12-14").map(r=>r.date),later:calendarPreview(later).entries[0]?.id===chosen.id,valid:validBackup(state)};
  });
  assert.deepEqual(switched.dates,[["2026-12-07","Full body · three days · 1"],["2026-12-09","Full body · three days · 2"],["2026-12-10","Arms"],["2026-12-11","Full body · three days · 3"]]);
  assert.deepEqual(switched.next,["2026-12-14","2026-12-16"]);assert(switched.valid&&switched.later);
  const moved=await page.evaluate(()=>{
   weekFixture();
   const wed="2026-12-09",fri="2026-12-11";
   const picks=[wed,fri].map(d=>{calendarSelect(d);const x=candidateList(d,0)[0];chooseAlternative(d,0,x.id);return x.id});
   const id=ownWeekRows(ownWeek(wed)).find(r=>r.date===wed).id;
   ownMove(id,wed,fri);const after=[fri,wed].map(d=>calendarPreview(d).entries[0].id);
   ownMove(id,fri,"2026-12-15");return {picks,after,cross:calendarPreview("2026-12-15").entries[0].id,valid:validBackup(state)};
  });
  assert.deepEqual(moved.picks,moved.after);assert.equal(moved.cross,moved.picks[0]);assert(moved.valid);
  await page.evaluate(()=>{
   weekFixture();state.customRoutines[0].items[0].weight=42.5;go("Settings");document.getElementById("newGym").value="Work gym";createGym();
   saveWeightList("lift:seated-chest-press","20,30,40,50");customOpen("routine-900");customStart();
  });
  assert.equal(await page.getByRole("spinbutton",{name:"weight set 1",exact:true}).inputValue(),"");
  await page.getByLabel("Available weight at Work gym").selectOption("40");
  assert(await page.evaluate(()=>state.draft.entries[0].sets.every(s=>s.weight===40)&&state.customRoutines[0].items[0].weight===42.5));
  await page.reload();assert(await page.evaluate(()=>validBackup(state)&&state.draft.entries[0].sets[0].weight===40));
  const sided=await page.evaluate(()=>{
   weekFixture();const r=state.customRoutines[0];r.items=[{id:"single-arm-cable-row",sets:2,min:10,max:12,rest:90,weight:null}];
   customOpen(r.id);const builder=estimateDuration(coachedRoutineEntries(state.customBuilder),null).strength;customStart();
   return {builder,active:draftDuration().strength,text:document.querySelector("#workoutExercise0").innerText};
  });
  assert.equal(sided.active,11);assert.equal(sided.builder,11);assert.match(sided.text,/Reps per side/);
  const missed=await page.evaluate(()=>{
   weekFixture();const source=ownTodaySlot();ownMiss(source.id,today(),"work","fixed");
   const slot=ownWeekRows(ownWeek(today())).find(r=>r.carry);
   return {rest:missedDay(),date:slot?.date,src:slot?.carry.source,note:missPlanNote(ownRow(source.id)),valid:validBackup(state),
    effective:slot&&calendarPreview(slot.date).entries.map(x=>x.id),repeat:ownWeekRows("2026-12-14").some(x=>x.carry)};
  });
  assert(missed.valid&&missed.rest&&!missed.repeat);assert.equal(missed.src,"2026-12-07:routine-900");
  assert(missed.effective.includes("seated-chest-press"));assert.match(missed.note,/chest press moves to/i);
  await page.clock.setFixedTime(new Date(missed.date+"T12:00:00Z"));await page.reload();
  assert(await page.evaluate(()=>{
   saveCheckin({sleep:8,detailed:true,fatigue:"normal",workload:"normal",ill:false,muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))});
   const slot=ownTodaySlot(),before=ownRoutine(slot.routineId).items.map(i=>i.id).join();
   ownStartSlot(slot.id,today());customSave();
   const preserved=ownRoutine(slot.routineId).items.map(i=>i.id).join()===before;
   ownStartSlot(slot.id,today());customStart();
   return preserved&&state.draft.entries.some(x=>x.id==="seated-chest-press"&&x.sets.length<=2)&&validBackup(state);
  }));
  await page.clock.setFixedTime(new Date("2026-12-07T12:00:00Z"));
  assert(await page.evaluate(()=>{
   weekFixture();const slot=ownTodaySlot();ownMiss(slot.id,today(),"sore","fixed");
   return missedDay()&&ownWeekRows(ownWeek(today())).every(r=>!r.carry)&&missPlanNote(ownRow(slot.id)).includes("recovery");
  }));
  console.log("PASS first-week preview and start, programme switching with edits, moved alternatives, gym weights, unilateral timing and fixed-week recovery");
  const substitution=await page.evaluate(()=>{
   weekFixture();
   const routine=state.customRoutines[0],original={...routine.items[0],weight:27.5,rest:150};
   routine.items=[original,{...state.customRoutines[2].items[0]}];calendarSelect(today());
   const choice=candidateList(today(),0)[0];chooseAlternative(today(),0,choice.id);
   ownStartSlot(ownTodaySlot().id,today());customName("Monday push");customEdit(1,"sets","4");
   delete state.customBuilder.scheduledDate;save(); // Builders saved by 1.29 had no date.
   return {id:routine.id,original,choice:choice.id};
  });
  await page.reload();await page.evaluate(()=>{go("Train");customSave()});
  const savedSwap=await page.evaluate(id=>{
   const r=ownRoutine(id);const data={name:r.name,first:r.items[0],otherSets:r.items[1].sets,
    today:calendarPreview(today()).entries[0].id,next:calendarPreview(ownDay(today(),7)).entries[0].id};
   customOpen(id);customSave(true);
   const copy=state.customRoutines.at(-1);
   return {...data,copy:copy.items[0].id,copyDetached:!copy.items[0].baseId&&copy.id!==id,valid:validBackup(state)};
  },substitution.id);
  assert.deepEqual(savedSwap,{name:"Monday push",first:substitution.original,otherSets:4,today:substitution.choice,
   next:substitution.original.id,copy:substitution.choice,copyDetached:true,valid:true});
  const setsAfterEdit=await page.evaluate(()=>{
   weekFixture();const r=state.customRoutines[0];
   state.sessions=[{kind:"custom",gymId:"main",routineId:r.id,exerciseIds:[r.items[0].id],sets:3,date:ownDay(today(),-7),review:{timeFit:"long"}}];
   customOpen(r.id);const previous=coachedRoutineEntries(state.customBuilder)[0].sets.length;
   customRemove(0);customAdd("seated-row-machine");customEdit(0,"sets","3");customSave();
   customOpen(r.id);customStart();return [previous,state.draft.entries[0].sets.length];
  });
  assert.deepEqual(setsAfterEdit,[2,3]);
  await page.evaluate(()=>{
   weekFixture();ownStartSlot(ownTodaySlot().id,today());customStart();
   editSet(0,0,"weight","30");editSet(0,0,"reps","10");completeSet(0,0,true);closeRest();beginReview();finish(true);
  });
  await page.reload();
  const partial=await page.evaluate(()=>{
   go("Train");const s=state.sessions.at(-1),slot=ownRow(s.ownSlotId);
   const label=calendarPreview(today()).label,progress=sessionRows(),planner=ownScheduleHTML();
   ownRoutine(slot.routineId).items[0].sets=6;
   return {completed:s.sets,planned:s.plannedWorkingSets,locked:ownDone(slot.id),label,
    progress:progress.includes("Partial · 1 of 3 sets"),planner:planner.includes("Partial · 1 of 3 sets"),
    legacy:ownSessionLabel({...s,plannedWorkingSets:undefined}),valid:validBackup(state)};
  });
  assert.deepEqual(partial,{completed:1,planned:3,locked:true,label:"Partial · 1 of 3 sets",progress:true,planner:true,legacy:"Partial · 1 set logged",valid:true});
  await page.evaluate(()=>{
   weekFixture();const r=state.customRoutines[0];Object.assign(r.items[0],{sets:4,rest:120});
   customOpen(r.id);customStart();
   editSet(0,0,"weight","30");editSet(0,0,"reps","10");completeSet(0,0,true);stopRest();
   // Leave a later set partly typed. A time cut must preserve this row even out of order.
   editSet(0,3,"weight","27.5");editSet(0,3,"reps","8");
  });
  await page.getByText("Short on time?",{exact:true}).click();
  await page.getByLabel("Minutes left").fill("8");await page.getByRole("button",{name:"Preview shorter workout"}).click();
  assert.match(await page.locator("#timeLeftPreview").innerText(),/keep 1 set, drop 2 sets/);
  assert.equal(await page.evaluate(()=>state.draft.entries[0].sets.length),4);
  await page.getByRole("button",{name:"Apply to this workout"}).click();await page.reload();
  const keptSets=await page.evaluate(()=>{
   const d=state.draft,x=d.entries[0],rows=x.sets.map(s=>[s.done,s.weight,s.reps]),saved=ownRoutine(d.routineId).items[0].sets;
   resetSession();return {rows,saved,reset:state.draft.entries[0].sets.length,valid:validBackup(state)};
  });
  assert.deepEqual(keptSets,{rows:[[true,"30","10"],[false,"27.5","8"]],saved:4,reset:4,valid:true});
  console.log("PASS temporary swaps across a saved edit, time feedback after rebuilding a routine, historical partial set counts and shortening a started lift");
  assert.deepEqual(errors,[]);console.log("PASS custom lift, inventory, all seven programmes, recurring swaps and expiry, three rest gates, immediate draft save, Fuel return, offline media ranges, cold reopen, independent partner custom-lift loads, full-set history, gym-specific records, deferred lifts, reset identity, partner order and previous-day saves ("+(useWebKit?"WebKit":"Chromium with freeze/resume")+")");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
