// Run from the repository after a visual update. The baseline is the last pre-redesign release.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),KEY='forge.local.v1',prior='b823df9499a3c675699fdda7843239547bfcf146';
const load=(file,old)=>old&&!process.env.FORGE_PREVIOUS_DIR?execFileSync('git',['show',prior+':'+file],{cwd:root,encoding:'utf8'}):fs.readFileSync(path.resolve(old?process.env.FORGE_PREVIOUS_DIR:root,file),'utf8');
function shell(old,raw,date='2026-12-17'){
 const store=new Map([['fuel.state.v1','unrelated meal plan'],['unrelated.key','do not change']]);if(raw!=null)store.set(KEY,raw);
 const nodes={},writes=[];
 const stub={addEventListener(){},getElementById(id){return nodes[id]??=Object.create(stub)},querySelector(q){return q.includes('timer-dialog')?stub:null},querySelectorAll(){return []},style:{},dataset:{},reportValidity(){return true},classList:{toggle(){}},setAttribute(){},focus(){},scrollTo(){},showModal(){this.open=true},close(){this.open=false},scrollIntoView(){}};
 const localStorage={getItem(k){return store.get(k)??null},setItem(k,v){assert.equal(k,KEY);writes.push(k);store.set(k,v)}};
 const time=new Date(date+"T16:00:00").getTime();
 const ctx=vm.createContext({console,Date:class extends Date{constructor(...args){super(...(args.length?args:[time]))}static now(){return time}},window:stub,document:stub,navigator:{},setTimeout:()=>0,setInterval:()=>0,clearTimeout(){},clearInterval(){},confirm:()=>true,URL,performance,location:{protocol:'file:'},crypto,localStorage,structuredClone,DOMException});
 const run=s=>vm.runInContext(s,ctx,{filename:old?'previous':'upgrade',displayErrors:true});
 for(const file of ['engine.js','stretches.js'])run(load(file,old));run(load('index.html',old).split('<script>')[1].split('</script>')[0]);
 assert.equal(run('KEY'),KEY);assert.deepEqual(writes,[]);assert.equal(store.get(KEY),raw??undefined);
 return {run,store,writes,get raw(){return store.get(KEY)}};
}
function verify(raw){
 const current=shell(false,raw);
 assert(current.run('storageOK&&validBackup(state)&&!programmeSetupDue()'));
 assert.deepEqual(JSON.parse(current.run('JSON.stringify(state)')),JSON.parse(raw));
 assert.equal(current.raw,raw);assert.equal(current.run('state.profile.splitPreference'),'ppl');
 assert.equal(current.store.get('fuel.state.v1'),'unrelated meal plan');
 return current;
}
function runTest(){
 const old=shell(true);
 old.run(`
 Object.assign(state.profile,{name:"Test athlete",experience:"experienced",days:[1,2,3,4,5],minutes:70,cardio:30,splitPreference:"ppl",cardioMode:"custom",customCardio:[{type:"Exercise bike",minutes:30}]});
 state.walkthroughSeen=true;state.walkthroughOnLaunch=false;
 state.checkins=[{date:today(),level:'normal',sleep:8,detailed:true,fatigue:'normal',workload:'normal',ill:false,missedReviewed:true,muscleSoreness:Object.fromEntries(E.muscles.map(m=>[m,1]))}];
 state.recoveryDate=today();state.dailySteps={[today()]:10023,'2026-12-14':9233};
 state.weigh=[{date:today(),kg:82.5}];state.habits=[{date:today(),protein:true,water:true,produce:false}];
 state.coachMemory=[{date:today(),topic:'progress',question:'Weekly summary',answer:'Synthetic result'}];
 state.machineNotes={'seated-chest-press':'Seat 4'};state.loadSteps={'seated-chest-press':1.25};
 state.gyms={main:gymSnapshot(),'gym-1':{...gymSnapshot(),name:'Second gym'}};
 state.customRoutines=[{name:'Backup routine',id:'routine-101',cardio:'none',items:[{id:'seated-chest-press',sets:3,min:8,max:12,weight:30,rest:120}]}];
 state.timeAway=[{from:'2026-12-24',to:'2026-12-27',move:true}];
 const priorDate='2026-12-14',doneSets=[{warm:false,done:true,reps:12,rir:2,weight:30}];
 state.history=[{id:'seated-chest-press',sets:doneSets,date:priorDate,day:1,gymId:'main',complete:true,sessionComplete:true}];
 state.sessions=[{date:priorDate,day:1,scheduleDay:1,sets:1,reps:12,volume:360,cardioMinutes:24,complete:true,kind:'planned',gymId:'main',coachSchedule:coachPreferences()}];
 state.cardio=[{date:priorDate,type:'Exercise bike',minutes:24}];
 state.athleteId=newPartnerId();state.partnerEnabled=true;
 state.partnerData={...initial(),athleteId:newPartnerId(),walkthroughOnLaunch:false,dailySteps:{[today()]:7110},profile:{...E.defaults(),name:'Test partner'}};
 state.profile.programmeReviewPolicy=2;state.profile.programmeSetupComplete=true;state.profile.programmeReviewCycle=block().cycleStart||'initial';
 go('Today');save();`);
 assert(old.run("validBackup(state)"));const home=verify(old.raw);
 assert.equal(home.run('tab'),'Today');assert(home.run('app.innerHTML.includes("gHero")'));
 const before=JSON.parse(old.raw);
 home.run('for(const date of weekDates())gChoose(date);for(const t of ["Train","Cardio","Coach","Progress","Steps","Settings","Today"])go(t)');
 assert.deepEqual(home.writes,[]);assert.equal(home.raw,old.raw);
 home.run('saveDailySteps(today(),{value:"12,345"})');before.dailySteps['2026-12-17']=12345;
 assert.deepEqual(JSON.parse(home.raw),before);
 const own=JSON.parse(old.raw);own.trainingMode='own';own.ownTemplate=[{day:3,routineId:'routine-101'}];
 const custom=shell(false,JSON.stringify(own));assert(custom.run('storageOK&&validBackup(state)'));assert(custom.run('app.innerHTML.includes("Backup routine")'));
 old.run(`startToday();editSet(0,0,'weight','30');editSet(0,0,'reps','10');editSet(0,0,'rir','2');completeSet(0,0,true);toggleRestPause();toggleWeightsClock();`);
 assert(old.run("state.draft.clockPausedAt&&state.draft.timerPaused>0&&validBackup(state)"));
 const workout=verify(old.raw);assert.equal(workout.run('tab'),'Train');
 assert(workout.run('app.innerHTML.includes("Resume weights clock")&&state.draft.entries[0].sets[0].done'));
 workout.run('go("Today");go("Train")');assert.equal(workout.raw,old.raw);
 workout.run('switchAthlete();');assert.equal(workout.run('p().name'),'Test partner');
 workout.run('switchAthlete();');assert.deepEqual(JSON.parse(workout.raw).draft,JSON.parse(old.raw).draft);
 const reload=verify(workout.raw);reload.run('toggleWeightsClock();stopRest();editSet(0,1,"reps","9")');
 assert.equal(JSON.parse(reload.raw).draft.entries[0].sets[1].reps,"9");assert.deepEqual(JSON.parse(reload.raw).history,JSON.parse(old.raw).history);
 assert.equal(reload.store.get('fuel.state.v1'),'unrelated meal plan');
 const damaged=shell(false,'{broken');assert.equal(damaged.run('storageOK'),false);assert.equal(damaged.run('save()'),false);assert.equal(damaged.raw,'{broken');
 const fresh=shell(false);assert.equal(fresh.run('tab'),'Walkthrough');assert.equal(fresh.run('state.profile.name'),'');
 console.log('PASS upgrade from '+old.run('VERSION')+' to '+home.run('VERSION')+' including profile, schedule, custom workout, partner, draft, two paused timers, history, steps, gyms, Fuel isolation and failed read.');
}
module.exports={shell,verify};if(require.main===module)runTest();
