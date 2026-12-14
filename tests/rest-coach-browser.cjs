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
   const entries=["seated-chest-press","assisted-pull-up"].map(id=>{
    state.loadSteps[id]=2.5;
    return makeEntry({...E.library.find(x=>x.id===id),sets:3,min:8,max:12,rir:2});
   });
   state.draft={kind:"custom",date:today(),day:1,entries,replaced:[],cardio:{plan:{type:null,minutes:0,effort:"easy"},status:"pending"}};
   captureResetTemplate();save();go("Train");
  });
  const card=i=>page.locator("#workoutExercise"+i);
  const btn=i=>card(i).locator(".rest-local button");
  for(const width of [320,393]){
   await page.setViewportSize({width,height:width===320?568:852});
   for(const i of [0,1]){
    assert.equal(await btn(i).count(),1);
    const c=await card(i).boundingBox(),b=await btn(i).boundingBox();
    assert(b.y-c.y<30&&c.x+c.width-b.x-b.width<30&&b.height>=44&&b.x+b.width<=width);
   }
  }
  await btn(1).click();assert.match(await page.locator("#restTitle").innerText(),/assisted/i);
  await byButton("End timer").click();
  const tick=async(i,j,rir)=>{
   for(const [k,v] of Object.entries({weight:50,reps:10,rir}))await card(i).getByLabel(k+" set "+j,{exact:true}).fill(String(v));
   await card(i).getByLabel("Complete set "+j,{exact:true}).check();
  };
  await tick(0,1,0);
  const coach=page.locator("#restCoach");
  assert.equal(await coach.locator("p").innerText(),await page.locator("#liveCoach0 p").innerText());
  assert.match(await coach.innerText(),/47.5 kg/);
  for(const [width,height] of [[393,852],[320,568]]){
   await page.setViewportSize({width,height});
   assert(await page.evaluate(()=>{const d=document.querySelector(".timer-dialog");return d.scrollWidth<=d.clientWidth+1&&document.getElementById("restCoach").getBoundingClientRect().bottom<innerHeight}));
   if(process.env.FORGE_EVIDENCE)await page.screenshot({path:path.join(process.env.FORGE_EVIDENCE,"timer"+width+".png")});
  }
  const end=await page.evaluate(()=>timerEnd);
  await coach.locator("button").click();
  assert.match(await coach.innerText(),/Next set updated/);
  assert.equal(await page.evaluate(()=>timerEnd),end);
  await byButton("Pause").click();await byButton("Back to workout").click();await page.reload();
  assert.equal(await card(0).getByLabel("weight set 2",{exact:true}).inputValue(),"47.5");
  await btn(0).click();assert(await byButton("Resume").isVisible());
  await byButton("End timer").click();
  await tick(1,1,0);assert.match(await coach.innerText(),/52.5 kg/);
  assert.equal(await coach.locator("p").innerText(),await page.locator("#liveCoach1 p").innerText());
  await byButton("End timer").click();await tick(0,2,3);
  assert.equal(await coach.locator("p").innerText(),await page.locator("#liveCoach0 p").innerText());
  await byButton("End timer").click();await tick(0,3,2);
  assert(await page.locator("#exerciseFeedbackDialog").isVisible());
  assert(await page.locator("#restOverlay").isHidden());
  assert.deepEqual(errors,[]);
  console.log("PASS top-right Rest, mobile widths, suggested loads, assisted machine, pause, resume, reload and final feedback");
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
