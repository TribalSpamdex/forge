const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads');
const E = new Function(fs.readFileSync(path.join(__dirname, '../engine.js'), 'utf8') + ';return Forge')();
const dates = Array.from({length: 366}, (_, i) => new Date(Date.UTC(2025, 0, 6 + i)).toISOString().slice(0, 10));
const profiles = [
  {name:'Five days, full gym', days:[1,2,3,4,5], minutes:70},
  {name:'Four days, returning beginner', days:[1,2,4,5], minutes:45, experience:'new'},
  {name:'Three days, rotating work shifts', days:[2,4,6], minutes:50, work:'manual'},
  {name:'Two days, dumbbells and bench', days:[1,5], minutes:30, equipment:['Dumbbells','Bodyweight']},
  {name:'Five days, upper-body focus', days:[1,2,3,4,5], minutes:70, upper:true},
  {name:'Four days, machines with outages', days:[1,3,4,6], minutes:55, equipment:['Machine','Cable']},
  {name:'One day, short sessions', days:[6], minutes:20},
  {name:'Five days, long sessions and frequent cardio', days:[1,2,4,5,6], minutes:100, goal:'fitness'},
  {name:'Three days, second gym and travel breaks', days:[0,2,4], minutes:60, second:true},
  {name:'Four days, personal routines', days:[1,3,5,6], minutes:65, own:true}
];
const exercises = new Map(E.library.map(x => [x.id, x]));
const zero = Object.fromEntries(E.muscles.map(m => [m,0]));
const counts = () => ({users:0,userDays:0,strengthSessions:0,workingSets:0,cardioSessions:0,missed:0,severeDays:0,phaseReviews:0,
  engineWorkouts:0,loadChecks:0,deloads:0,trialChecks:0,checkpoints:0,storageChecks:0,weeklyVariationChecks:0,maxProfileCharacters:0,assertions:0});
function add(total, row) {
  for (const key of Object.keys(total)) total[key] = key==='maxProfileCharacters'?Math.max(total[key],row[key]):total[key]+row[key];
}
function rng(seed) {
  return () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
}

function simulate(user, returnRecords=false) {
  const scenario = profiles[user % profiles.length], roll = rng((user + 1) * 104729), stats = counts();
  const p = {...E.defaults(), experience:'experienced', goal:['muscle','strength','balanced','fitness'][user % 4], ...scenario,
    cardio: [0,20,30,40][user % 4], blockLength:4 + user % 5, repStyle:['auto','moderate','higher'][user % 3]};
  delete p.name;
  if (scenario.upper) for (const m of ['Quadriceps','Hamstrings','Glutes','Calves']) p.muscles[m] = 'exclude';
  const priority = ['Chest','Back','Shoulders','Biceps','Triceps','Glutes','Quadriceps'][Math.floor(user / 10) % 7];
  if (p.muscles[priority] !== 'exclude') p.muscles[priority] = 'priority';
  const cardioMode = user % 3;
  if (cardioMode === 1) {p.cardioMode='on-day'; p.cardioDays=[0,2,4,6];}
  if (cardioMode === 2) {p.cardioMode='custom'; p.customCardio=[{type:'Exercise bike',minutes:25}];}
  const history=[], archive=[], cardio=[], checks=[], weights=new Map(), policies=new Map(), choiceByGym=new Map();
  let sessions=[];
  let policy, schedule, gym='main', testDay, audited=false, weeklyPlans=new Map(), missedThisWeek=false;
  const check = (v, msg, day) => {stats.assertions++; if(!v)throw Error('User '+user+' ('+scenario.name+'), '+dates[day]+': '+msg);};
  const startHoliday = 75 + Math.floor(roll() * 175), illnessStart = 30 + Math.floor(roll()*290);
  const soreMuscle = E.muscles[Math.floor(roll()*E.muscles.length)];
  stats.users++;
  for (let i=0; i<365; i++) {
    const date=dates[i], weekday=(i+1)%7, restBreak=i>=startHoliday&&i<startHoliday+user%13;
    const ill=i>=illnessStart&&i<illnessStart+3, fatigue=roll()<(scenario.work==='manual'?.12:.05);
    const soreness = roll()<.075 ? 4+Math.floor(roll()*5) : roll()<.45 ? 2 : 0;
    const ratings = {...zero,[soreMuscle]:soreness};
    const recovery = {date,ill,sleep:fatigue?5.5:7+roll(),fatigue:fatigue?'high':'normal',soreness:soreness>=7?'high':soreness>=4?'normal':'low',
      workload:fatigue?'heavy':'normal',detailed:true,muscleSoreness:ratings};
    recovery.level = E.readiness(recovery, checks.slice(-3)).level;
    checks.push(recovery);
    if (checks.length>90)checks.shift();
    stats.userDays++;
    if (recovery.level==='rest'||soreness>=7)stats.severeDays++;
    if (i%7===0) {
      gym=scenario.second&&Math.floor(i/21)%2?'gym-1':'main';
      p.unavailable=scenario.name.includes('outages')&&i%28===0?['seated-chest-press','leg-press','seated-row-machine']:[];
      const previous=policies.get(gym);
      policy=E.periodisation(history,checks,date,sessions,p,gym);
      policies.set(gym,policy);
      stats.phaseReviews++;
      if (previous&&policy.number>previous.number) {
        const recent=policy.outcomes.filter(x=>x.number>=previous.number);
        check(recent.length>0&&recent.every(x=>x.reason==='Planned lighter week completed'),'only logged deloads may advance a block',i);
        stats.deloads+=recent.length;
      }
      check(new Set(policy.transitions.map(x=>x.effective+' '+x.to+' '+x.from)).size===policy.transitions.length,'repeated phase transition',i);
      weeklyPlans=new Map(E.weeklyPlan(p).map(row=>[row.day,row.items]));
      const used=new Set([...weeklyPlans.values()].flat().map(x=>x.id)),seen=new Set();
      for(const items of weeklyPlans.values())for(const [j,x] of items.entries()){
        if(seen.has(x.id)){
          const unused=E.library.some(y=>!used.has(y.id)&&y.muscle===x.muscle&&y.pattern===x.pattern&&E.eligible(p,y)
            &&E.repRange(p,y).join()===E.repRange(p,x).join()
            &&E.sessionDuration(items.map((entry,k)=>k===j?{...x,...y}:entry)).strength<=p.minutes);
          check(!unused,'repeated exercise despite a suitable unused variation',i);
        }
        seen.add(x.id);
      }
      stats.weeklyVariationChecks++;
      schedule=E.effectiveWeek(p,date);
      testDay=p.days[Math.floor(roll()*p.days.length)];
      missedThisWeek=false;
      audited=false;
      if(i%28===0){
        const a=E.doseAnchor(p,date,policy.targets,policy);
        check(E.validDoseAnchor(JSON.parse(JSON.stringify(a))),'phase and dose checkpoint round trip',i);
        stats.checkpoints++;
      }
    }
    let slot=schedule.entries.find(x=>x.date===date);
    if(slot&&!missedThisWeek&&(restBreak||ill||roll()<.035)){
      const adjusted=E.missedWorkoutPlan(p,date,date,ill?'ill':'work',user%2?'flexible':'fixed',schedule,sessions,history);
      check(!!adjusted&&E.validWeekSchedule(adjusted),'missed strength day can be rescheduled',i);
      if(adjusted){
        check(!adjusted.entries.some(x=>x.date===date),'missed date must stay clear',i);
        check(E.missedDayCardio().minutes===0,'missed date must cancel cardio',i);
        schedule=adjusted;slot=null;stats.missed++;missedThisWeek=true;
      }
    }
    const isTraining=!!slot&&!restBreak&&recovery.level!=='rest', recent=checks.slice(-4,-1);
    let plan=[];
    if (isTraining) {
      const useEngine=!audited&&(slot.day===testDay||i%7>=5);
      if(useEngine){
        plan=E.adaptedPlan(p,slot.day,history,recovery,recent,date,checks,gym,sessions,policy);
        stats.engineWorkouts++;audited=true;
      }else{
        // Generate ordinary log data between fully calculated workouts.
        plan=weeklyPlans.get(slot.day).filter(x=>E.exerciseSoreness(x,recovery)<7).map(x=>{
          const light=recovery.level==='reduced'||['recovery','reentry'].includes(policy.phase)||slot.light;
          return E.sorenessPrescription(light?{...x,sets:Math.max(1,Math.ceil(x.sets*.65)),rir:4,adapted:true}:x,recovery,x.sets);
        });
      }
      check(new Set(plan.map(x=>x.id)).size===plan.length,'duplicate exercise within a workout',i);
      if(useEngine&&plan.length){
        const x=plan[Math.floor(roll()*plan.length)],step=[.25,1,2.5,5][user%4];
        const load=E.guardedLoad(x,history,step,recovery.level==='normal'?'good':'poor',{p,history,checks,sessions,policy,gym,date,check:recovery,recent});
        if(load.suggested!=null&&E.loadDelta(x,load.suggested,load.weight)>0)check(load.decision.allowIncrease&&!x.adapted,'unsafe load increase',i);
        if(load.repTargets)check(load.repTargets.every(r=>Number.isInteger(r)&&r>=x.min&&r<=x.max),'rep increase outside the range',i);
        stats.loadChecks++;
        if(i%3===user%3){
          const choices=E.alternatives(p,x), alternative=choices.find(y=>E.compatibleTrial(x,y)&&!plan.some(z=>z.id===y.id)&&E.exerciseSoreness(y,recovery)<4);
          if(alternative&&!x.adapted&&!x.support){
            const previous=choiceByGym.get(gym)||[];
            const saved=E.recordExerciseTrial(previous,gym,slot.day,x.id,alternative.id,date);
            const slotChoice=E.exerciseSlotChoice(saved,gym,slot.day,x.id);
            check(E.validExerciseChoices(saved)&&E.exerciseSlotChoice(saved,'gym-999',slot.day,x.id)===undefined,'trial must remain valid and gym-specific',i);
            check(E.recordExerciseTrial(saved,gym,slot.day,x.id,alternative.id,date).at(-1).trial.dates.length===slotChoice.trial.dates.length,'same-day replay cannot count twice',i);
            choiceByGym.set(gym,saved);stats.trialChecks++;
          }
        }
      }
      let sum=0;
      for(const x of plan){
        check(E.eligible(p,x)&&E.exerciseSoreness(x,recovery)<7,'ineligible or severely sore exercise',i);
        check(Number.isInteger(x.sets)&&x.sets>=1&&x.sets<=8,'invalid working set count',i);
        if(recovery.level==='reduced')check(x.adapted&&x.rir>=4,'reduced day must keep work lighter',i);
        const key=gym+':'+x.id,prev=weights.get(key)||{weight:5+Math.floor(roll()*20),reps:x.min};
        const light=x.adapted||x.support, progress=!light&&roll()<.23, fatigueSets=light?4:2+user%2;
        const weight=light?Math.max(1,Math.round(prev.weight*.65)):progress&&prev.reps>=x.max?prev.weight+1:prev.weight;
        const reps=light?x.min:progress?(prev.reps>=x.max?x.min:prev.reps+1):Math.min(x.max,Math.max(x.min,prev.reps));
        if(!light)weights.set(key,{weight,reps});
        const sets=Array.from({length:x.sets},()=>({done:true,warm:false,weight,reps,rir:fatigueSets}));
        history.push({id:x.id,date,gymId:gym,adapted:!!x.adapted,support:!!x.support,sets,complete:true,prescribedSets:sets.length,
          feedback:'right',restFeedback:roll()<.06?'short':'right',pump:roll()<.33?'none':'mild',burn:roll()<.48?'none':'mild'});
        sum+=sets.length;
      }
      if(sum){
        stats.strengthSessions++;stats.workingSets+=sum;
        const latest=sessions.at(-1), anchor=latest?.doseAnchor?.from===schedule.week&&latest.gymId===gym?latest.doseAnchor:E.doseAnchor(p,date,policy.targets,policy);
        const record={date,day:slot.day,gymId:gym,sets:sum,complete:true,kind:scenario.own?'custom':'planned',doseAnchor:anchor,
          reps:history.slice(-plan.length).reduce((n,h)=>n+E.totals(h.sets).reps,0),volume:history.slice(-plan.length).reduce((n,h)=>n+E.totals(h.sets).volume,0),cardioMinutes:0};
        archive.push(record);
        sessions=E.compactDoseAnchors([...sessions,record]);
      }
    }
    const wasMissed=E.missedTrainingDay(schedule,date);
    const c=restBreak?E.missedDayCardio():E.cardio(p,recovery.level==='normal'?'good':'poor',cardio,weekday,plan.some(x=>x.pattern==='lower'),{
      date,gymId:gym,check:recovery,checks,sessions,strength:plan.length>0,allHistory:cardio,weekSchedule:schedule
    });
    check(Number.isFinite(c.minutes)&&c.minutes>=0&&c.minutes<=120,'invalid cardio minutes',i);
    if(wasMissed||ill&&p.cardioMode!=='custom')check(c.minutes===0,'cardio prescribed on a missed/ill day',i);
    if(!ill&&c.minutes>0&&(c.type||c.onDay)){
      cardio.push({date,gymId:gym,type:c.type||'Exercise bike',minutes:c.minutes,format:c.format,effort:c.effort||'moderate'});
      stats.cardioSessions++;
    }
  }
  assert.equal(stats.userDays,365);
  assert(stats.engineWorkouts>=10,'too few live coaching evaluations for '+user);
  const snapshot={profile:{...p,name:scenario.name},history,sessions,checkins:checks,cardio};
  const tailPolicy=E.periodisation(history,checks,dates[365],sessions,p,gym),archivePolicy=E.periodisation(history,checks,dates[365],archive,p,gym);
  check(JSON.stringify(tailPolicy)===JSON.stringify(archivePolicy),'checkpoint compaction changes year-end coach replay',365);
  stats.maxProfileCharacters=JSON.stringify(snapshot).length;
  check(stats.maxProfileCharacters<=2_000_000,'annual profile too large to pair with another on-device',365);
  stats.storageChecks++;
  if(returnRecords)return {compacted:snapshot,legacy:{...snapshot,sessions:archive}};
  return stats;
}

if (require.main!==module) {
  module.exports={simulate};
} else if (!isMainThread) {
  const total=counts(),perProfile={};
  for(let id=workerData.start;id<workerData.users;id+=workerData.workers) {
    const result=simulate(id),name=profiles[id%profiles.length].name;
    perProfile[name]??=counts();
    add(perProfile[name],result);add(total,result);
    if(total.users%10===0)parentPort.postMessage({progress:total.users,last:id});
  }
  parentPort.postMessage({total,perProfile});
} else {
  const users=Number(process.env.FORGE_USERS||1000),workers=Math.min(users,Number(process.env.FORGE_STRESS_WORKERS||Math.max(1,os.availableParallelism()-1)));
  assert(Number.isSafeInteger(users)&&users>=1&&Number.isSafeInteger(workers)&&workers>=1);
  const started=Date.now(),jobs=[];
  for(let start=0;start<workers;start++)jobs.push(new Promise((resolve,reject)=>{
    const thread=new Worker(__filename,{workerData:{start,workers,users}});
    thread.on('message',m=>m.total?resolve(m):console.error('Worker '+start+' completed '+m.progress+' users (through '+m.last+')'));
    thread.on('error',reject);
    thread.on('exit',code=>{if(code)reject(Error('Worker '+start+' exited with code '+code));});
  }));
  Promise.all(jobs).then(results=>{
    const total=counts(),perProfile={};
    for(const r of results){
      add(total,r.total);
      for(const [name,value] of Object.entries(r.perProfile)){perProfile[name]??=counts();add(perProfile[name],value);}
    }
    assert.equal(total.users,users);
    assert.equal(total.userDays,users*365);
    const result={version:E.version,...total,perProfile,wallSeconds:Math.round((Date.now()-started)/1000)};
    if(process.env.FORGE_EVIDENCE){fs.mkdirSync(process.env.FORGE_EVIDENCE,{recursive:true});fs.writeFileSync(path.join(process.env.FORGE_EVIDENCE,'thousand-athletes.json'),JSON.stringify(result,null,2));}
    console.log(JSON.stringify(result,null,2));
  }).catch(e=>{console.error(e);process.exit(1);});
}
