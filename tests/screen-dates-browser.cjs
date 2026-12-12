const {chromium}=require(process.env.FORGE_PLAYWRIGHT||'playwright'),fs=require('fs'),http=require('http'),assert=require('node:assert/strict'),path=require('path');
const server=http.createServer((req,res)=>{
 const uri=new URL(req.url,'http://local').pathname;
 const file=path.join(__dirname,'..',uri==='/'?'index.html':uri);
 if(!fs.existsSync(file)){res.writeHead(404);res.end();return}
 res.setHeader('Content-Type',file.endsWith('.js')?'application/javascript':'text/html');res.end(fs.readFileSync(file));
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:process.env.FORGE_CHROME,args:['--no-sandbox']});
 const errors=[];
 try{
 const dates=['2026-03-29T00:55Z','2026-03-29T01:05Z','2026-03-29T23:30Z','2026-10-25T00:55Z','2026-10-25T01:05Z','2026-12-31T23:59Z','2027-01-01T00:03Z','2028-02-29T12:00Z'];
 let screens=0;
 await Promise.all(['Europe/London','America/Los_Angeles','Pacific/Auckland'].map(async(timezoneId,i)=>{
 const width=[393,320,375][i];const p=await b.newPage({viewport:{width,height:800},timezoneId,isMobile:true,hasTouch:true});
 p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.goto('http://127.0.0.1:'+server.address().port);
 for(const instant of dates){
  await p.clock.setFixedTime(new Date(instant));
  const expected=new Intl.DateTimeFormat('sv-SE',{timeZone:timezoneId}).format(new Date(instant));
  const outcome=await p.evaluate(()=>{
   state={...initial(),profile:{...E.defaults(),name:'Test athlete',days:[1,2,3,4,5],minutes:70,splitPreference:'ppl'},walkthroughOnLaunch:false};
   state.checkins=[{date:today(),level:'normal',sleep:8,fatigue:'normal',workload:'normal',soreness:'low',ill:false,detailed:true,muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,0]))}];
   save();go('Train');startRollingWeek();
   const dates=calendarDates(), issues=[];
   if(dates.length!==28||dates.some((date,i)=>date!==ownDay(dates[0],i))||!currentPlan().length||!validBackup(state))issues.push('dates or plan');
   const raw=localStorage.getItem(KEY);
   const tabs=['Today','Train','Cardio','Coach','Progress','Library','Settings','Stretching','Walkthrough'];
   for(const t of tabs){go(t);if(!app.textContent.trim()||document.documentElement.scrollWidth>innerWidth+1)issues.push([t,document.documentElement.scrollWidth,innerWidth]);}
   go('Train');openCalendar();if(document.documentElement.scrollWidth>innerWidth+1)issues.push(['Calendar',document.documentElement.scrollWidth,innerWidth]);
   if(localStorage.getItem(KEY)!==raw)issues.push('read-only navigation mutated records');
   return {date:today(),issues};
  });
  assert.equal(outcome.date,expected);
  if(outcome.issues.length)errors.push([timezoneId,instant,outcome.issues]);screens+=10;
 }
 await p.close();
 }));
 console.log(JSON.stringify({screens,errors:errors.slice(0,4),count:errors.length}));assert.equal(errors.length,0);
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
