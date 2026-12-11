const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const {chromium}=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'playwright'));
const root=path.resolve(__dirname,'..'),errors=[];
const server=http.createServer((q,r)=>{try{let p=path.join(root,q.url.split('?')[0]);if(fs.statSync(p).isDirectory())p=path.join(p,'index.html');r.setHeader('Content-Type',p.endsWith('.js')?'application/javascript':'text/html');r.end(fs.readFileSync(p))}catch{r.statusCode=404;r.end('missing')}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({executablePath:process.env.FORGE_CHROME,args:['--no-sandbox']});try{const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await p.goto('http://127.0.0.1:'+server.address().port);await p.evaluate(()=>{state={...initial(),profile:{...E.defaults(),name:'Ben',days:[1,2,3,4,5],minutes:70,splitPreference:'ppl'},walkthroughOnLaunch:false};save();go('Train');document.getElementById('recoveryDialog').close()});
 const before=await p.evaluate(()=>JSON.stringify(p()));
 const result=await p.evaluate(()=>{
  setCoachMoveWeek(2);leaveCoachDay(1);
  setCoachMoveWeek(1);const w=coachMoveSchedule();document.getElementById('coachMove5').value=ownDay(w.week,5);moveCoachDay(5);
  return {valid:validBackup(state),week:coachMoveSchedule(),options:document.getElementById('coachMove5').options.length,profile:JSON.stringify(p())};
 });assert(result.valid);assert.equal(result.options,7);assert.equal(result.week.entries.find(e=>e.day===5).date,new Date(Date.parse(result.week.week)+5*864e5).toISOString().slice(0,10));assert.equal(result.profile,before);
 await p.reload();assert(await p.evaluate(()=>validBackup(state)));assert.equal(await p.evaluate(()=>JSON.stringify(p())),before);
 const checks=await p.evaluate(()=>{state.history=Array.from({length:5},(_,i)=>({id:E.library[0].id,date:ownDay(today(),-5+i),sets:[{done:true,warm:false,weight:20,reps:10}]}));return {blocked:!strengthRestOK(),history:state.history.length}});assert(checks.blocked);assert.equal(checks.history,5);assert.deepEqual(errors,[]);console.log('PASS mobile seven-day moves, cross-week rest, explicit rest, persisted plan, backup validation and actual-day start guard');
}finally{await b.close();server.close()}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
