const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require(path.join(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'playwright'));
const {simulate}=require('./thousand-athletes-stress.cjs');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 try{
  const file=path.join(root,req.url.split('?')[0]==='/'?'index.html':req.url.split('?')[0]);
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':'text/html');
  res.end(fs.readFileSync(file));
 }catch(e){res.statusCode=404;res.end();}
});
(async()=>{
 const recordings=[simulate(0,true).legacy,simulate(20,true).legacy];
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({executablePath:process.env.FORGE_CHROME,headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:393,height:852}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('dialog',d=>d.accept());
  await page.clock.setFixedTime(new Date('2026-01-06T12:00:00Z'));
  await page.goto('http://127.0.0.1:'+server.address().port);
  const result=await page.evaluate(async rows=>{
   const make=(data,name,id)=>({...initial(),...data,profile:{...data.profile,name},walkthroughOnLaunch:false,athleteId:'athlete-'+id});
   const first=make(rows[0],'First athlete','11111111-1111-1111-1111-111111111111');
   const second=make(rows[1],'Second athlete','22222222-2222-2222-2222-222222222222');
   const original={...first,partnerEnabled:true,partnerData:second,partnerTransfers:[]};
   const evaluate=x=>E.periodisation(x.history,x.checkins,today(),x.sessions,x.profile,x.activeGym);
   const before=[evaluate(first),evaluate(second)];
   const backup=JSON.stringify(original);
   let quotaExceeded=false;
   try{localStorage.setItem('forge-size-probe',backup)}catch(e){quotaExceeded=e.name==='QuotaExceededError'}
   localStorage.removeItem('forge-size-probe');
   await restore(new File([backup],'annual-backup.json',{type:'application/json'}));
   const stored=localStorage.getItem(KEY),saved=stored&&JSON.parse(stored);
   const noAnchor=items=>items.map(({doseAnchor,...session})=>session);
   const matches=(newer,older)=>JSON.stringify(newer.history)===JSON.stringify(older.history)
    &&JSON.stringify(newer.cardio)===JSON.stringify(older.cardio)&&JSON.stringify(noAnchor(newer.sessions))===JSON.stringify(noAnchor(older.sessions));
   return {
    quotaExceeded, beforeCharacters:backup.length,afterCharacters:stored?.length,
    validated:validBackup(saved),recordsKept:!!saved?.partnerData&&matches(saved,first)&&matches(saved.partnerData,second),
    coachingKept:!!saved?.partnerData&&[saved,saved.partnerData].every((x,i)=>JSON.stringify(evaluate(x))===JSON.stringify(before[i])),
    sessionCounts:[first.sessions.length,second.sessions.length]
   };
  },recordings);
  assert(result.quotaExceeded,JSON.stringify(result));
  assert(result.validated&&result.recordsKept&&result.coachingKept,JSON.stringify(result));
  assert(result.afterCharacters<result.beforeCharacters*.5,JSON.stringify(result));
  await page.reload();
  await page.evaluate(()=>switchAthlete());
  assert(await page.evaluate(()=>p().name==='Second athlete'&&state.partnerData.profile.name==='First athlete'&&validBackup(state)));
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(result,null,2));
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()});
